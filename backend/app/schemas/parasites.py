from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class ParasiteItem(BaseModel):
    node_id: str
    word: str
    parasite_type: str
    reason: str
    suggestion: str


class AnalyzeParasitesRequest(BaseModel):
    sentence: str = Field(min_length=1)
    tree: dict[str, Any]


class AnalyzeParasitesResponse(BaseModel):
    parasites: list[ParasiteItem]
    purity_score: int

