from pydantic import BaseModel


class ChatRequest(BaseModel):
    prompt: str
    session_id: str
    model: str
    language: str = "en"
    template: str = "tech_dark"
    visual_mode: str = "ai"
    force_slide: bool = True


class SlideGenerationRequest(BaseModel):
    prompt: str
    session_id: str
    model: str
    language: str = "en"
    template: str = "tech_dark"
    visual_mode: str = "ai"


class ImageGenerationRequest(BaseModel):
    prompt: str
    session_id: str
    slide_id: int
    style_hint: str = ""


class PDFExportRequest(BaseModel):
    session_id: str
    slide_images: list[str]  # base64 PNG data URLs
    title: str = "presentation"
