import httpx
from fastapi import APIRouter
from app.config import settings

router = APIRouter()


@router.get("/api/models")
async def list_models():
    """Return available models from the local Ollama instance."""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(f"{settings.OLLAMA_BASE_URL}/api/tags", timeout=5.0)
            resp.raise_for_status()
            data = resp.json()
            models = data.get("models", [])
            return [{"name": m["name"], "size": m.get("size"), "modified_at": m.get("modified_at")} for m in models]
    except Exception:
        # Return static fallback list when Ollama not reachable
        fallback = [
            "gemma3:12b-cloud", "gemma3:27b-cloud", "gemma3:4b-cloud",
            "ministral-3:14b-cloud", "ministral-3:8b-cloud", "ministral-3:3b-cloud",
            "gemini-3-flash-preview:cloud", "mistral-large-3:675b-cloud",
            "qwen3.5:397b-cloud", "deepseek-v3.1:671b-cloud", "kimi-k2:1t-cloud",
            "devstral-2:123b-cloud", "devstral-small-2:24b-cloud",
            "glm-5:cloud", "cogito-2.1:671b-cloud",
        ]
        return [{"name": m} for m in fallback]
