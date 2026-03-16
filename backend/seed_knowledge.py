"""
Run once to seed the RAG knowledge base with presentation best practices.
Usage: python seed_knowledge.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.services.rag_service import index_documents

KNOWLEDGE = [
    "Effective presentations have a clear narrative arc: introduction, problem, solution, benefits, and conclusion.",
    "Use the rule of three: group ideas into sets of three for better retention and comprehension.",
    "Each slide should convey one key message. Avoid cramming multiple ideas onto a single slide.",
    "Bullet points should be concise — ideally under 10 words each. Use fragments, not full sentences.",
    "Data visualization: use bar charts for comparisons, line charts for trends, pie charts only for part-to-whole relationships with few categories.",
    "Architecture diagrams should show components as boxes, connections as arrows, and group related components in containers.",
    "Process flowcharts use diamond shapes for decisions, rectangles for processes, ovals for start/end points.",
    "Timeline slides work best for showing evolution, history, or project phases with clear date markers.",
    "Table slides are ideal for feature comparisons, pricing tiers, or structured data with clear row/column meaning.",
    "Title slides set the tone: use a compelling headline, optional subtitle, and minimal visual clutter.",
    "Use contrast to create visual hierarchy: large bold headings, smaller body text, and accent colors for emphasis.",
    "White space (negative space) improves readability. Do not fill every inch of the slide.",
    "Consistent color palette across all slides creates professional appearance. Limit to 3-4 colors.",
    "Font pairing: use one font for headings (bold/display) and one for body text (readable at small sizes).",
    "Speaker notes should summarize talking points, not repeat slide text verbatim.",
    "Technology presentations benefit from architecture diagrams showing system components and data flows.",
    "Business presentations should include executive summary, problem statement, proposed solution, ROI, and next steps.",
    "Medical/healthcare presentations need clear data sources, statistical significance, and visual patient journey maps.",
    "Educational presentations benefit from progressive disclosure: reveal content step by step.",
    "For AI/ML topics: include problem definition, dataset overview, model architecture diagram, results comparison table, and future work.",
    "For software architecture: include component diagram, sequence diagram for key flows, deployment diagram, and technology stack table.",
    "For business strategy: include market analysis table, SWOT diagram, roadmap timeline, and KPI metrics slide.",
]

if __name__ == "__main__":
    print("Seeding RAG knowledge base...")
    success = index_documents(KNOWLEDGE)
    if success:
        print(f"Successfully indexed {len(KNOWLEDGE)} knowledge chunks.")
    else:
        print("Failed to index — Ollama embedding model may not be running.")
        print("Run: ollama pull nomic-embed-text")
