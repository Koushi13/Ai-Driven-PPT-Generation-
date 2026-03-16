import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.utils.file_manager import ensure_dirs
from app.utils.session_manager import cleanup_expired
from app.routers import chat, slides, models, sessions, images, export

# Create required directories immediately at import time so StaticFiles mount succeeds
ensure_dirs()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: start background cleanup loop
    task = asyncio.create_task(_cleanup_loop())
    yield
    # Shutdown
    task.cancel()


async def _cleanup_loop():
    """Background task: clean expired session temp files every hour."""
    while True:
        await asyncio.sleep(3600)
        try:
            deleted = cleanup_expired()
            if deleted:
                print(f"[cleanup] Removed {deleted} expired sessions")
        except Exception as e:
            print(f"[cleanup] Error: {e}")


app = FastAPI(
    title="AI-Driven PPT Generation",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve generated images as static files
app.mount("/temp", StaticFiles(directory=settings.TEMP_DIR), name="temp")

# Routers
app.include_router(chat.router)
app.include_router(slides.router)
app.include_router(models.router)
app.include_router(sessions.router)
app.include_router(images.router)
app.include_router(export.router)


@app.get("/")
async def root():
    return {"status": "ok", "service": "AI PPT Generator"}


@app.get("/health")
async def health():
    return {"status": "ok"}
