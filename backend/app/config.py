import json
from pydantic_settings import BaseSettings
from pydantic import field_validator


class Settings(BaseSettings):
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_CLOUD_API_KEY: str = ""
    POLLINATIONS_API_KEY: str = ""
    ENABLE_RAG: bool = False
    DEFAULT_MODEL: str = "gemma3:12b-cloud"
    LLM_CALL_TIMEOUT_SECONDS: float = 35.0
    LLM_STREAM_TIMEOUT_SECONDS: float = 120.0
    AGENT_MAX_RETRIES: int = 1
    SLIDE_GENERATION_TIMEOUT_SECONDS: int = 120
    IMAGE_HTTP_TIMEOUT_SECONDS: float = 8.0
    IMAGE_MAX_RETRIES: int = 1
    TEMP_DIR: str = "./temp"
    CHROMA_DB_PATH: str = "./chroma_db"
    MAX_SLIDES: int = 15
    SESSION_TTL_HOURS: int = 24
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors(cls, v):
        if isinstance(v, str):
            try:
                return json.loads(v)
            except Exception:
                return [o.strip() for o in v.split(",")]
        return v

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
