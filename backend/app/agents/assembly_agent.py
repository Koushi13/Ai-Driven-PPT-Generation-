"""
Node 4 — Validate and assemble the final presentation JSON,
injecting background image paths from image_agent results.
"""
from app.agents.state import PresentationState


def run_assembly_agent(state: PresentationState) -> dict:
    slide_structure = state.get("slide_structure", {})
    image_prompts = state.get("image_prompts", [])

    if not slide_structure:
        return {
            "final_presentation": None,
            "errors": ["assembly_agent: no slide_structure available"],
        }

    # Build lookup: slide_id -> saved_path
    img_map: dict[int, str] = {}
    for item in image_prompts:
        sid = item.get("slide_id")
        path = item.get("saved_path")
        if sid and path:
            img_map[sid] = path

    # Inject background image URLs into each slide
    pres = slide_structure.get("presentation", {})
    slides = pres.get("slides", [])

    for slide in slides:
        slide_id = slide.get("id")
        if slide_id in img_map:
            slide["background_image_url"] = img_map[slide_id]
        else:
            slide.setdefault("background_image_url", None)

        # Ensure required fields exist
        slide.setdefault("subtitle", None)
        slide.setdefault("content", None)
        slide.setdefault("diagram", None)
        slide.setdefault("table", None)
        slide.setdefault("notes", None)

    pres["slides"] = slides
    slide_structure["presentation"] = pres

    return {"final_presentation": slide_structure}
