
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class DetectedFiller(BaseModel):
    word: str = Field(description="The filler word/phrase detected.")
    index: int = Field(description="Word-level position (0-based) in the original sentence.")
    suggestion: Literal["remove", "replace"] = Field(
        description="Whether to remove the filler entirely or replace it with a better alternative."
    )


class SimplifyRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=10_000, description="English sentence to simplify.")


class SimplifyResponse(BaseModel):
    originalText: str
    hasFillerWords: bool
    detectedFillers: list[DetectedFiller]
    simplifiedText: str
