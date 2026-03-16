from fastapi import APIRouter
from app.models.chat_models import ImageGenerationRequest
from app.services.pollinations import generate_and_save

router = APIRouter()


@router.post("/api/generate-image")
async def generate_image(req: ImageGenerationRequest):
    path = await generate_and_save(
        prompt=req.prompt,
        session_id=req.session_id,
        slide_id=req.slide_id,
        template=req.style_hint or "tech_dark",
    )
    return {"path": path, "success": path is not None}
