
from __future__ import annotations

import time

from fastapi import APIRouter

from app.schemas.analyze import (
    AnalyzeRequest,
    AnalyzeResponse,
    ConstituencyNodeSchema,
    SentenceResult,
    TokenResult,
)
from app.services.complexity_service import compute_raw_complexity, normalise_scores
from app.services.nlp_service import process_text

router = APIRouter(prefix="/analyze", tags=["analyze"])


@router.post("", response_model=AnalyzeResponse)
async def analyze_text(body: AnalyzeRequest) -> AnalyzeResponse:

    t_start = time.perf_counter()

    sentence_data_list = await process_text(body.text)

    raw_scores = [compute_raw_complexity(sd.tokens) for sd in sentence_data_list]
    normalised = normalise_scores(raw_scores)

    sentences: list[SentenceResult] = []
    total_tokens = 0
    for sd, norm_score in zip(sentence_data_list, normalised, strict=True):
        tokens = [TokenResult.from_token_data(td) for td in sd.tokens]
        total_tokens += len(tokens)
        sentences.append(
            SentenceResult(
                index=sd.index,
                text=sd.text,
                complexity_score=round(norm_score, 2),
                token_count=len(tokens),
                tokens=tokens,
                constituency_tree=ConstituencyNodeSchema.from_dataclass(sd.constituency_tree),
            )
        )

    duration_ms = (time.perf_counter() - t_start) * 1000
    return AnalyzeResponse(
        sentence_count=len(sentences),
        token_count=total_tokens,
        parse_duration_ms=round(duration_ms, 1),
        sentences=sentences,
    )
