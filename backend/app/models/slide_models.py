from typing import Literal, Optional
from pydantic import BaseModel


class DiagramData(BaseModel):
    type: Literal["flowchart", "architecture", "sequence", "timeline", "graph"] = "flowchart"
    mermaid_dsl: str


class TableData(BaseModel):
    headers: list[str]
    rows: list[list[str]]


class SlideData(BaseModel):
    id: int
    type: Literal["title", "content", "diagram", "table", "architecture", "timeline"]
    title: str
    subtitle: Optional[str] = None
    content: Optional[list[str]] = None
    diagram: Optional[DiagramData] = None
    table: Optional[TableData] = None
    background_image_url: Optional[str] = None
    notes: Optional[str] = None


class PresentationData(BaseModel):
    title: str
    template: str
    language: str
    slides: list[SlideData]


class PresentationJSON(BaseModel):
    presentation: PresentationData
