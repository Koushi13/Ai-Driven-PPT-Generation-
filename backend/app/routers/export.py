from fastapi import APIRouter
from fastapi.responses import Response
from app.models.chat_models import PDFExportRequest
from app.services.export_service import build_pdf

router = APIRouter()


@router.post("/api/export/pdf")
async def export_pdf(req: PDFExportRequest):
    pdf_bytes = build_pdf(req.slide_images, req.title)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{req.title}.pdf"'},
    )
