import operator
from typing import Annotated, Any, Optional
from typing_extensions import TypedDict


class PresentationState(TypedDict):
    # ── Inputs ──────────────────────────────────────────────────
    user_prompt: str
    session_id: str
    model_name: str
    language: str          # "en" | "tanglish"
    template: str
    visual_mode: str       # "ai" | "svg"

    # ── Intermediate ────────────────────────────────────────────
    topic: str
    outline: list[str]
    rag_context: list[str]
    slide_structure: Optional[dict[str, Any]]
    image_prompts: list[dict[str, Any]]  # [{slide_id, prompt, saved_path}]

    # ── Output ───────────────────────────────────────────────────
    final_presentation: Optional[dict[str, Any]]

    # ── Control ──────────────────────────────────────────────────
    errors: Annotated[list[str], operator.add]
    retry_count: int
