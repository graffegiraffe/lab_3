from __future__ import annotations

from typing import Any

from fastapi import APIRouter

from app.config.settings import Settings
from app.schemas.parasites import AnalyzeParasitesRequest, AnalyzeParasitesResponse, ParasiteItem
from app.services.parasite_analyzer import analyze_parasites, collect_tree_node_ids

router = APIRouter(tags=["parasites"])


def _count_nodes(node: dict[str, Any]) -> int:
    children = node.get("children") or []
    if not isinstance(children, list):
        return 1
    return 1 + sum(_count_nodes(c) for c in children if isinstance(c, dict))


@router.post("/analyze-parasites", response_model=AnalyzeParasitesResponse)
async def analyze_parasites_endpoint(body: AnalyzeParasitesRequest) -> AnalyzeParasitesResponse:
    settings = Settings()
    total_nodes = _count_nodes(body.tree) if isinstance(body.tree, dict) else 0
    known_ids = collect_tree_node_ids(body.tree) if isinstance(body.tree, dict) else set()
    if not settings.groq_api_key:
        return AnalyzeParasitesResponse(parasites=[], purity_score=100)

    parasites_raw = analyze_parasites(
        sentence=body.sentence,
        tree=body.tree,
        api_key=settings.groq_api_key,
        model=settings.groq_model,
        timeout_s=10.0,
    )

    parasites: list[ParasiteItem] = []
    for item in parasites_raw:
        if not isinstance(item, dict):
            continue
        try:
            parsed = ParasiteItem.model_validate(item)
            if known_ids and parsed.node_id not in known_ids:
                continue
            parasites.append(parsed)
        except Exception:
            continue

    if total_nodes <= 0:
        purity_score = 100
    else:
        purity = (1 - (len(parasites) / total_nodes)) * 100
        purity_score = int(round(purity))
        purity_score = max(0, min(100, purity_score))

    return AnalyzeParasitesResponse(parasites=parasites, purity_score=purity_score)

