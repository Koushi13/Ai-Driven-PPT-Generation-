"""
Core LangGraph workflow: content → structure → image → assembly.
Compiled once at startup with MemorySaver for per-session memory.
Compatible with LangGraph 1.x.
"""
from langgraph.graph import StateGraph, END, START
from langgraph.checkpoint.memory import MemorySaver

from app.agents.state import PresentationState
from app.agents.content_agent import run_content_agent
from app.agents.structure_agent import run_structure_agent
from app.agents.image_agent import run_image_agent
from app.agents.assembly_agent import run_assembly_agent

# ── Build the graph (LangGraph 1.x API) ───────────────────────────────────────
_builder = StateGraph(PresentationState)

_builder.add_node("content_agent", run_content_agent)
_builder.add_node("structure_agent", run_structure_agent)
_builder.add_node("image_agent", run_image_agent)
_builder.add_node("assembly_agent", run_assembly_agent)

_builder.add_edge(START, "content_agent")
_builder.add_edge("content_agent", "structure_agent")
_builder.add_edge("structure_agent", "image_agent")
_builder.add_edge("image_agent", "assembly_agent")
_builder.add_edge("assembly_agent", END)

# Compile with in-memory checkpointer for per-session memory
_memory = MemorySaver()
graph = _builder.compile(checkpointer=_memory)


def run_slide_generation(
    prompt: str,
    session_id: str,
    model_name: str,
    language: str,
    template: str,
    visual_mode: str,
    rag_context: list[str] | None = None,
) -> dict:
    """
    Run the full slide generation graph.
    Returns the final_presentation dict or raises on failure.
    """
    initial_state: PresentationState = {
        "user_prompt": prompt,
        "session_id": session_id,
        "model_name": model_name,
        "language": language,
        "template": template,
        "visual_mode": visual_mode,
        "topic": "",
        "outline": [],
        "rag_context": rag_context or [],
        "slide_structure": None,
        "image_prompts": [],
        "final_presentation": None,
        "errors": [],
        "retry_count": 0,
    }

    config = {"configurable": {"thread_id": session_id}}
    result = graph.invoke(initial_state, config=config)
    return result.get("final_presentation") or {}
