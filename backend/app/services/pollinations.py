"""Pollinations.ai image generation service with graceful placeholder fallback."""

import asyncio
import hashlib
import logging
import os
import random
import urllib.parse

import httpx
from PIL import Image, ImageDraw, ImageFilter

from app.config import settings

logger = logging.getLogger(__name__)

STYLE_HINTS = {
    "tech_dark": "dark background, neon circuits, deep navy, tech aesthetic, no text",
    "corporate_blue": "professional blue abstract, geometric patterns, clean, no text",
    "creative_gradient": "vibrant magenta-orange gradient, abstract art, no text",
    "minimal_mono": "minimal white abstract, subtle texture, monochrome, no text",
    "tamil_heritage": "Indian geometric kolam patterns, earthy gold terracotta, no text",
}

PALETTE_BY_TEMPLATE = {
    "tech_dark": ((10, 18, 38), (27, 65, 110), (21, 181, 215)),
    "corporate_blue": ((14, 43, 76), (33, 104, 163), (126, 182, 232)),
    "creative_gradient": ((99, 20, 122), (215, 49, 95), (246, 173, 85)),
    "minimal_mono": ((236, 239, 241), (189, 198, 207), (127, 140, 141)),
    "tamil_heritage": ((99, 53, 27), (166, 111, 71), (214, 172, 92)),
}


def _output_paths(session_id: str, slide_id: int) -> tuple[str, str]:
    save_dir = os.path.join(settings.TEMP_DIR, session_id)
    os.makedirs(save_dir, exist_ok=True)
    save_path = os.path.join(save_dir, f"slide{slide_id}_bg.png")
    public_path = f"/temp/{session_id}/slide{slide_id}_bg.png"
    return save_path, public_path


def _hex_color(rgb: tuple[int, int, int]) -> tuple[int, int, int, int]:
    return (rgb[0], rgb[1], rgb[2], 255)


def _build_placeholder(save_path: str, prompt: str, template: str) -> None:
    width, height = 1280, 720
    c1, c2, c3 = PALETTE_BY_TEMPLATE.get(template, PALETTE_BY_TEMPLATE["tech_dark"])

    img = Image.new("RGBA", (width, height), _hex_color(c1))
    draw = ImageDraw.Draw(img, "RGBA")

    # Vertical gradient base
    for y in range(height):
        ratio = y / max(height - 1, 1)
        r = int(c1[0] * (1 - ratio) + c2[0] * ratio)
        g = int(c1[1] * (1 - ratio) + c2[1] * ratio)
        b = int(c1[2] * (1 - ratio) + c2[2] * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

    # Deterministic abstract blobs based on prompt
    seed = int(hashlib.sha256(prompt.encode("utf-8")).hexdigest(), 16)
    rng = random.Random(seed)

    for _ in range(14):
        radius = rng.randint(70, 260)
        x = rng.randint(-100, width)
        y = rng.randint(-100, height)
        alpha = rng.randint(25, 85)
        color = (
            int(c2[0] * 0.5 + c3[0] * 0.5),
            int(c2[1] * 0.5 + c3[1] * 0.5),
            int(c2[2] * 0.5 + c3[2] * 0.5),
            alpha,
        )
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=color)

    # Add soft diagonal line accents
    for i in range(6):
        y0 = int((i + 1) * height / 7)
        draw.line(
            [(-100, y0 + rng.randint(-20, 20)), (width + 100, y0 - rng.randint(-20, 20))],
            fill=(c3[0], c3[1], c3[2], 45),
            width=2,
        )

    img = img.filter(ImageFilter.GaussianBlur(radius=1.5))
    img.convert("RGB").save(save_path, format="PNG", optimize=True)


async def generate_and_save(
    prompt: str,
    session_id: str,
    slide_id: int,
    template: str = "tech_dark",
) -> str | None:
    """Generate an image via Pollinations, or fallback to a local abstract placeholder."""
    style = STYLE_HINTS.get(template, "abstract background, no text")
    full_prompt = f"{prompt}, {style}, presentation background, 16:9, high quality"
    encoded = urllib.parse.quote(full_prompt)
    url = f"https://image.pollinations.ai/prompt/{encoded}?width=1280&height=720&model=flux&nologo=true"

    save_path, public_path = _output_paths(session_id, slide_id)

    max_attempts = max(1, getattr(settings, "IMAGE_MAX_RETRIES", 1))
    async with httpx.AsyncClient() as client:
        for attempt in range(max_attempts):
            try:
                resp = await client.get(url, timeout=getattr(settings, "IMAGE_HTTP_TIMEOUT_SECONDS", 8.0), follow_redirects=True)
                if resp.status_code == 200 and len(resp.content) > 1000:
                    with open(save_path, "wb") as handle:
                        handle.write(resp.content)
                    return public_path
                logger.warning(
                    "Pollinations returned invalid image for slide %s (status=%s len=%s attempt=%s)",
                    slide_id,
                    resp.status_code,
                    len(resp.content),
                    attempt + 1,
                )
            except Exception as exc:
                logger.warning("Pollinations request failed for slide %s (attempt %s): %s", slide_id, attempt + 1, exc)

            if attempt < max_attempts - 1:
                await asyncio.sleep(1.0 * (attempt + 1))

    try:
        _build_placeholder(save_path, prompt, template)
        logger.info("Using placeholder background for slide %s", slide_id)
        return public_path
    except Exception as exc:
        logger.error("Failed to create placeholder for slide %s: %s", slide_id, exc)
        return None
