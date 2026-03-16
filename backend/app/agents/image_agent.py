"""
Node 3 - Generate slide background images when visual_mode is set to AI.
"""

import asyncio
import logging
from concurrent.futures import ThreadPoolExecutor

from app.agents.state import PresentationState
from app.services.pollinations import generate_and_save

logger = logging.getLogger(__name__)


def _build_image_prompts(slides: list, topic: str) -> list[dict]:
    """Choose which slides get background images and build prompts."""
    prompts: list[dict] = []
    for slide in slides:
        stype = slide.get("type", "content")
        slide_id = slide.get("id", 0)
        if stype in ("title", "architecture"):
            prompt = f"{topic}, {slide.get('title', '')}"
            prompts.append({"slide_id": slide_id, "prompt": prompt})
        elif stype == "content" and slide_id > 0 and slide_id % 3 == 0:
            prompt = f"{slide.get('title', topic)}, abstract visual representation"
            prompts.append({"slide_id": slide_id, "prompt": prompt})
    return prompts


def run_image_agent(state: PresentationState) -> dict:
    if state.get("visual_mode", "ai") != "ai":
        return {"image_prompts": []}

    slide_structure = state.get("slide_structure")
    if not slide_structure:
        return {"image_prompts": [], "errors": ["image_agent: no slide_structure"]}

    slides = slide_structure.get("presentation", {}).get("slides", [])
    topic = state.get("topic", "presentation")
    prompts = _build_image_prompts(slides, topic)

    if not prompts:
        return {"image_prompts": []}

    async def _run_all() -> list:
        sem = asyncio.Semaphore(2)

        async def _generate(item: dict) -> dict:
            async with sem:
                path = await generate_and_save(
                    prompt=item["prompt"],
                    session_id=state["session_id"],
                    slide_id=item["slide_id"],
                    template=state["template"],
                )
                return {"slide_id": item["slide_id"], "saved_path": path}

        return await asyncio.gather(*[_generate(item) for item in prompts])

    def _run_async_safely() -> list:
        try:
            asyncio.get_running_loop()
            has_running_loop = True
        except RuntimeError:
            has_running_loop = False

        if not has_running_loop:
            return asyncio.run(_run_all())

        # If called from an active event loop thread, run asyncio.run in a worker thread.
        with ThreadPoolExecutor(max_workers=1) as pool:
            return pool.submit(lambda: asyncio.run(_run_all())).result()

    try:
        image_results = _run_async_safely()
    except Exception as exc:
        logger.error("image_agent failed: %s", exc)
        return {"image_prompts": [], "errors": [f"image_agent error: {exc}"]}

    return {"image_prompts": image_results}
