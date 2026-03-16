"""Temp directory helpers."""
import os
from app.config import settings


def ensure_temp_dir(session_id: str) -> str:
    path = os.path.join(settings.TEMP_DIR, session_id)
    os.makedirs(path, exist_ok=True)
    return path


def ensure_dirs() -> None:
    os.makedirs(settings.TEMP_DIR, exist_ok=True)
    os.makedirs(settings.CHROMA_DB_PATH, exist_ok=True)
