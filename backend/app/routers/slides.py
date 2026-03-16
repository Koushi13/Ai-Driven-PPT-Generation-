import asyncio
from fastapi import APIRouter, HTTPException
from app.models.chat_models import SlideGenerationRequest
from app.config import settings
from app.services.llm_service import run_slide_generation
from app.services.rag_service import retrieve_context
from app.utils.session_manager import register

router = APIRouter()


@router.post("/api/generate-slides")
async def generate_slides(req: SlideGenerationRequest):
    """
    Non-streaming endpoint: runs the full LangGraph pipeline and returns JSON.
    Good for polling-based frontends or direct API calls.
    """
    register(req.session_id)

    # Optional RAG context enrichment
    rag_ctx = retrieve_context(req.prompt)

    try:
        loop = asyncio.get_running_loop()
        presentation = await asyncio.wait_for(
            loop.run_in_executor(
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
            ),
            timeout=getattr(settings, "SLIDE_GENERATION_TIMEOUT_SECONDS", 120),
        )
    except asyncio.TimeoutError as e:
        raise HTTPException(status_code=504, detail="Slide generation timed out. Try a shorter prompt or a faster model.") from e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    if not presentation:
        raise HTTPException(status_code=500, detail="Slide generation returned empty result")

    return presentation
