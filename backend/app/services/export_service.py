"""PDF export: receives base64 PNG slide images and assembles a PDF via reportlab canvas."""

import base64
import io
import logging

from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

logger = logging.getLogger(__name__)


def build_pdf(slide_images: list[str], title: str = "presentation") -> bytes:
    """
    slide_images: list of base64 data URLs (data:image/png;base64,...)
    Returns PDF bytes.
    """
    buffer = io.BytesIO()
    page_w, page_h = landscape(A4)

    pdf = canvas.Canvas(buffer, pagesize=(page_w, page_h))
    pdf.setTitle(title)

    rendered_pages = 0
    for i, data_url in enumerate(slide_images):
        try:
            if "," in data_url:
                b64 = data_url.split(",", 1)[1]
            else:
                b64 = data_url

            img_bytes = base64.b64decode(b64)
            img_reader = ImageReader(io.BytesIO(img_bytes))

            pdf.drawImage(
                img_reader,
                0,
                0,
                width=page_w,
                height=page_h,
                preserveAspectRatio=False,
                mask="auto",
            )
            pdf.showPage()
            rendered_pages += 1
        except Exception as exc:
            logger.warning("Skipping slide %d in PDF - decode/render error: %s", i, exc)
            continue

    if rendered_pages == 0:
        raise ValueError("No valid slide images to assemble into PDF")

    pdf.save()
    return buffer.getvalue()