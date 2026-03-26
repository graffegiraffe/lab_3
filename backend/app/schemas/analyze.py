
from __future__ import annotations

from pydantic import BaseModel, Field

from app.utils.nlp_labels import dep_description, pos_description, tag_description


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=500_000, description="Plain English text to analyse.")


class TokenResult(BaseModel):
    index: int
    text: str
    lemma: str
    pos: str
    pos_full: str
    tag: str
    tag_full: str
    dep: str
    dep_full: str
    head_index: int
    is_stop: bool
    is_punct: bool
    ent_type: str

    @classmethod
    def from_token_data(cls, td: object) -> TokenResult:
        return cls(
            index=td.index,
            text=td.text,
            lemma=td.lemma,
            pos=td.pos,
            pos_full=pos_description(td.pos),
            tag=td.tag,
            tag_full=tag_description(td.tag),
            dep=td.dep,
            dep_full=dep_description(td.dep),
            head_index=td.head_index,
            is_stop=td.is_stop,
            is_punct=td.is_punct,
            ent_type=td.ent_type,
        )


class ConstituencyNodeSchema(BaseModel):
    label: str
    text: str
    children: list[ConstituencyNodeSchema] = Field(default_factory=list)
    start: int = 0
    end: int = 0

    @classmethod
    def from_dataclass(cls, node: object) -> ConstituencyNodeSchema | None:
        if node is None:
            return None
        return cls(
            label=node.label,
            text=node.text,
            children=[cls.from_dataclass(c) for c in node.children],
            start=node.start,
            end=node.end,
        )


class SentenceResult(BaseModel):
    index: int
    text: str
    complexity_score: float
    token_count: int
    tokens: list[TokenResult]
    constituency_tree: ConstituencyNodeSchema | None = None


class AnalyzeResponse(BaseModel):
    sentence_count: int
    token_count: int
    parse_duration_ms: float
    sentences: list[SentenceResult]
