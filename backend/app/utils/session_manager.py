"""In-memory session registry with temp file cleanup."""
import os
import shutil
import time
from threading import Lock
from app.config import settings

_sessions: dict[str, float] = {}  # session_id -> created_at timestamp
_lock = Lock()


def register(session_id: str) -> None:
    with _lock:
        _sessions[session_id] = time.time()


def cleanup_expired() -> int:
    """Delete sessions older than SESSION_TTL_HOURS. Returns count deleted."""
    ttl = settings.SESSION_TTL_HOURS * 3600
    now = time.time()
    deleted = 0
    with _lock:
        expired = [sid for sid, ts in _sessions.items() if now - ts > ttl]
        for sid in expired:
            _delete_session_files(sid)
            del _sessions[sid]
            deleted += 1
    return deleted


def delete(session_id: str) -> None:
    with _lock:
        _delete_session_files(session_id)
        _sessions.pop(session_id, None)


def _delete_session_files(session_id: str) -> None:
    temp_path = os.path.join(settings.TEMP_DIR, session_id)
    if os.path.isdir(temp_path):
        shutil.rmtree(temp_path, ignore_errors=True)
