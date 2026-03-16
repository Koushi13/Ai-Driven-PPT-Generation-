"""
SSE streaming chat endpoint.
Detects slide generation intent and returns slide JSON when done.
"""

import asyncio
import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.config import settings
from app.models.chat_models import ChatRequest
from app.services.llm_service import run_slide_generation
from app.services.ollama_service import stream_chat_completion
from app.services.rag_service import retrieve_context
from app.utils.session_manager import register

router = APIRouter()

_SLIDE_KEYWORDS = {
    "slide",
    "slides",
    "presentation",
    "ppt",
    "powerpoint",
    "deck",
    "tayarikka",
    "uruvakka",
}

_SLIDE_ACTION_KEYWORDS = {
    "prepare",
    "create",
    "generate",
    "make",
    "build",
    "design",
    "present",
}


def _is_slide_request(prompt: str) -> bool:
    words = set(prompt.lower().split())
    has_slide_noun = bool(words & _SLIDE_KEYWORDS)
    lower = prompt.lower()
    has_action = bool(words & _SLIDE_ACTION_KEYWORDS)
    has_ppt_context = any(kw in lower for kw in ("slide", "presentation", "ppt", "powerpoint", "deck"))
    return has_slide_noun or (has_action and has_ppt_context)


def _sse(obj: dict) -> str:
    try:
        return f"data: {json.dumps(obj, ensure_ascii=False)}\n\n"
    except (TypeError, ValueError):
        return f"data: {json.dumps({'type': 'error', 'content': 'serialization error'})}\n\n"


async def _stream_slide_response(req: ChatRequest):
    yield _sse({"type": "text", "content": f"Generating your presentation on **{req.prompt.strip()}**...\n\n"})
    yield _sse({"type": "progress", "content": {"percent": 5, "stage": "Understanding prompt"}})
    await asyncio.sleep(0.01)

    rag_ctx = retrieve_context(req.prompt)
    yield _sse({"type": "progress", "content": {"percent": 15, "stage": "Preparing context"}})

    loop = asyncio.get_event_loop()
    generation_task = loop.run_in_executor(
        None,
        lambda: run_slide_generation(
            prompt=req.prompt,
            session_id=req.session_id,
            model_name=req.model,
            language=req.language,
            template=req.template,
            visual_mode=req.visual_mode,
            rag_context=rag_ctx,
        ),
    )

    try:
        deadline = loop.time() + getattr(settings, "SLIDE_GENERATION_TIMEOUT_SECONDS", 120)
        progress = 25
        yield _sse({"type": "progress", "content": {"percent": progress, "stage": "Generating slide content"}})

        while True:
            remaining = deadline - loop.time()
            if remaining <= 0:
                raise asyncio.TimeoutError

            done, _ = await asyncio.wait({generation_task}, timeout=min(2.0, remaining))
            if done:
                presentation = generation_task.result()
                break

            progress = min(progress + 6, 85)
            yield _sse({"type": "progress", "content": {"percent": progress, "stage": "Building slides..."}})

        yield _sse({"type": "progress", "content": {"percent": 95, "stage": "Finalizing output"}})
        slide_count = len(presentation.get("presentation", {}).get("slides", []))
        yield _sse({"type": "text", "content": f"Created {slide_count} slides. Preview updated on the right!\n"})
        yield _sse({"type": "slide_json", "content": presentation})
        yield _sse({"type": "progress", "content": {"percent": 100, "stage": "Done"}})
    except asyncio.TimeoutError:
        try:
            generation_task.cancel()
        except Exception:
            pass
        yield _sse({"type": "error", "content": "Slide generation timed out. Try a shorter prompt or a faster model."})
    except Exception as exc:
        yield _sse({"type": "error", "content": f"Slide generation failed: {exc}"})


async def _stream_general_chat(req: ChatRequest):
    system = "You are a helpful AI assistant for creating presentations. Be concise and helpful."
    if req.language == "tanglish":
        system += " Mix Tamil words naturally in your English responses. Use Tamil script for key concepts."

    try:
        async for chunk in stream_chat_completion(
            model=req.model,
            system_prompt=system,
            user_prompt=req.prompt,
            temperature=0.7,
            timeout=getattr(settings, "LLM_STREAM_TIMEOUT_SECONDS", 120.0),
        ):
            yield _sse({"type": "text", "content": chunk})
    except Exception as exc:
        yield _sse({"type": "error", "content": str(exc)})


async def _stream_chat_response(req: ChatRequest):
    is_slide = bool(req.force_slide) or _is_slide_request(req.prompt)
    if is_slide:
        async for event in _stream_slide_response(req):
            yield event
    else:
        async for event in _stream_general_chat(req):
            yield event
    yield _sse({"type": "done"})


@router.post("/api/chat")
async def chat(req: ChatRequest):
    register(req.session_id)
    return StreamingResponse(
        _stream_chat_response(req),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )

