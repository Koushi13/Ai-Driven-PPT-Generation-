"""
Node 2 — Generate the full slide JSON structure from the topic + outline.
This is the most complex agent; uses JsonOutputParser with retry.
"""
import json
import re

from app.agents.state import PresentationState
from app.config import settings
from app.services.ollama_service import chat_completion

SCHEMA_EXAMPLE = """{
  "presentation": {
    "title": "Presentation Title",
    "template": "tech_dark",
    "language": "en",
    "slides": [
      {
        "id": 1,
        "type": "title",
        "title": "Main Title",
        "subtitle": "Subtitle or tagline",
        "content": null,
        "diagram": null,
        "table": null,
        "notes": "Speaker notes here"
      },
      {
        "id": 2,
        "type": "content",
        "title": "Section Title",
        "subtitle": null,
        "content": ["Bullet point 1", "Bullet point 2", "Bullet point 3"],
        "diagram": null,
        "table": null,
        "notes": null
      },
      {
        "id": 3,
        "type": "diagram",
        "title": "Process Flow",
        "subtitle": null,
        "content": null,
        "diagram": {"type": "flowchart", "mermaid_dsl": "graph TD\\n  A[Start] --> B[Process]\\n  B --> C[End]"},
        "table": null,
        "notes": null
      },
      {
        "id": 4,
        "type": "table",
        "title": "Comparison",
        "subtitle": null,
        "content": null,
        "diagram": null,
        "table": {"headers": ["Col1", "Col2", "Col3"], "rows": [["r1c1","r1c2","r1c3"],["r2c1","r2c2","r2c3"]]},
        "notes": null
      }
    ]
  }
}"""

SYSTEM_BASE = f"""\
You are a professional presentation designer. Create a complete PowerPoint slide deck in JSON.
Rules:
- Return ONLY valid JSON, no markdown fences, no explanation
- First slide must be type "title"
- Last slide must be type "content" with title "Conclusion" or "Summary"
- Mix slide types: use "content" for bullets, "diagram" for flows/processes, "table" for comparisons, "timeline" for sequences
- Avoid repetitive bullet-only decks; prioritize visual storytelling and structured information layout
- For diagram slides, write valid Mermaid DSL (graph TD syntax)
- At least 40 percent of slides should be non-content types when topic allows (diagram/table/timeline/architecture)
- Each "content" slide should have 3-4 bullet points
- Keep bullets concise (max 10 words each)
- "template" and "language" fields must match the requested values

JSON Schema to follow exactly:
{SCHEMA_EXAMPLE}"""

SYSTEM_TANGLISH_SUFFIX = """
IMPORTANT: Since language is "tanglish", mix Tamil words naturally within English bullet points.
Use Tamil script for key terms. Example: "இந்த process மிகவும் efficient ஆகும்"
Keep technical terms in English."""


def _extract_json(text: str) -> dict:
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.MULTILINE)
    text = re.sub(r"```\s*$", "", text, flags=re.MULTILINE)
    # Find first { to last }
    start = text.find("{")
    end = text.rfind("}") + 1
    if start >= 0 and end > start:
        text = text[start:end]
    return json.loads(text)


def run_structure_agent(state: PresentationState) -> dict:
    language = state.get("language", "en")
    topic = state.get("topic", "Presentation")
    outline = state.get("outline", [])
    template = state.get("template", "tech_dark")
    visual_mode = state.get("visual_mode", "ai")
    retry_count = state.get("retry_count", 0)

    system_prompt = SYSTEM_BASE
    if language == "tanglish":
        system_prompt += SYSTEM_TANGLISH_SUFFIX
    if visual_mode == "svg":
        system_prompt += "\nIMPORTANT: visual_mode is svg. Emphasize diagram/table/timeline slides over image-heavy framing."
    else:
        system_prompt += "\nIMPORTANT: visual_mode is ai. You may include image-friendly title and section slides."

    outline_str = "\n".join(f"{i+1}. {s}" for i, s in enumerate(outline))
    user_msg = (
        f"Topic: {topic}\n"
        f"Template: {template}\n"
        f"Language: {language}\n"
        f"Visual mode: {visual_mode}\n"
        f"Outline sections to cover:\n{outline_str}\n\n"
        f"Generate {len(outline) + 2} slides (title + {len(outline)} content slides + conclusion). "
        f"Include at least 1 diagram slide and 1 table slide if relevant."
    )

    max_attempts = max(1, getattr(settings, "AGENT_MAX_RETRIES", 1))
    for attempt in range(max_attempts):
        try:
            response_text = chat_completion(
                model=state["model_name"],
                system_prompt=system_prompt,
                user_prompt=user_msg,
                temperature=0.4,
                timeout=getattr(settings, "LLM_CALL_TIMEOUT_SECONDS", 35.0),
            )
            data = _extract_json(response_text)
            # Validate minimal structure
            pres = data.get("presentation", {})
            slides = pres.get("slides", [])
            if not slides or len(slides) < 3:
                raise ValueError(f"Too few slides: {len(slides)}")
            return {"slide_structure": data, "retry_count": retry_count}
        except Exception as e:
            retry_count += 1
            if attempt == max_attempts - 1:
                # Return a fallback minimal structure
                return {
                    "slide_structure": _fallback_structure(topic, template, language, outline),
                    "retry_count": retry_count,
                    "errors": [f"structure_agent used fallback: {e}"],
                }


def _fallback_structure(topic: str, template: str, language: str, outline: list[str]) -> dict:
    slides = [{"id": 1, "type": "title", "title": topic, "subtitle": "AI-Generated Presentation", "content": None, "diagram": None, "table": None, "notes": None}]
    for i, section in enumerate(outline[:12], start=2):
        slides.append({
            "id": i, "type": "content", "title": section,
            "subtitle": None,
            "content": [f"Key point about {section}", f"Important aspect of {section}", f"Consider {section} in context"],
            "diagram": None, "table": None, "notes": None,
        })
    slides.append({
        "id": len(slides) + 1, "type": "content", "title": "Conclusion",
        "subtitle": None,
        "content": [f"Summary of {topic}", "Key takeaways", "Next steps"],
        "diagram": None, "table": None, "notes": None,
    })
    return {"presentation": {"title": topic, "template": template, "language": language, "slides": slides}}
