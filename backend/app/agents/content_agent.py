"""
Node 1 — Extract topic and generate slide outline.
Optionally enriched with RAG context.
"""
import json
import re

from app.agents.state import PresentationState
from app.config import settings
from app.services.ollama_service import chat_completion

SYSTEM_EN = """\
You are a professional presentation expert. Given a user request, extract the topic and create a structured slide outline.
Return ONLY valid JSON — no markdown fences, no extra text.
Schema:
{
  "topic": "clear concise topic name",
  "outline": ["section 1 title", "section 2 title", ...],
  "slide_count": <number between 6 and 15>
}"""

SYSTEM_TANGLISH = """\
நீங்கள் ஒரு professional presentation expert. Given a user request, extract the topic and create a structured slide outline.
Mix Tamil words naturally in English sentences. Use Tamil script for key concepts.
Return ONLY valid JSON — no markdown fences.
Schema:
{
  "topic": "clear concise topic name",
  "outline": ["section 1 title", "section 2 title", ...],
  "slide_count": <number between 6 and 15>
}"""


def _extract_json(text: str) -> dict:
    """Try to extract JSON even if wrapped in markdown fences."""
    text = text.strip()
    # Remove ```json ... ``` fences
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return json.loads(text)


def run_content_agent(state: PresentationState) -> dict:
    language = state.get("language", "en")
    system_prompt = SYSTEM_TANGLISH if language == "tanglish" else SYSTEM_EN

    # Inject RAG context if available
    rag_ctx = state.get("rag_context", [])
    user_msg = state["user_prompt"]
    if rag_ctx:
        ctx_block = "\n".join(f"- {c}" for c in rag_ctx[:3])
        user_msg = f"{user_msg}\n\nRelevant context:\n{ctx_block}"

    max_attempts = max(1, getattr(settings, "AGENT_MAX_RETRIES", 1))
    for attempt in range(max_attempts):
        try:
            response_text = chat_completion(
                model=state["model_name"],
                system_prompt=system_prompt,
                user_prompt=user_msg,
                temperature=0.3,
                response_format="json",
                timeout=getattr(settings, "LLM_CALL_TIMEOUT_SECONDS", 35.0),
            )
            data = _extract_json(response_text)
            topic = data.get("topic", "Presentation")
            outline = data.get("outline", [])[:settings.MAX_SLIDES]
            if not outline:
                raise ValueError("Empty outline")
            return {"topic": topic, "outline": outline}
        except Exception as e:
            if attempt == max_attempts - 1:
                return {
                    "topic": "Presentation",
                    "outline": ["Introduction", "Key Concepts", "Details", "Benefits", "Challenges", "Conclusion"],
                    "errors": [f"content_agent fallback after {attempt+1} attempts: {e}"],
                }
