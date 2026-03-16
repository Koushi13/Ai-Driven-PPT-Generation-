import os
import uvicorn


def _env_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


if __name__ == "__main__":
    host = os.getenv("BACKEND_HOST", "127.0.0.1")
    port = int(os.getenv("BACKEND_PORT", "8000"))
    # Keep reload off by default to avoid stale reloader/worker process drift.
    # Set BACKEND_RELOAD=true explicitly when hot reload is needed.
    reload_enabled = _env_bool("BACKEND_RELOAD", False)

    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=reload_enabled,
        log_level="info",
    )
