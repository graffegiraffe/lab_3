
from __future__ import annotations

from fastapi import APIRouter

from app.config.settings import Settings
from app.schemas.simplifier import SimplifyRequest, SimplifyResponse
from app.services.simplifier_service import simplify_sentence

router = APIRouter(tags=["simplifier"])


@router.post("/simplify", response_model=SimplifyResponse)
async def simplify_endpoint(body: SimplifyRequest) -> SimplifyResponse:
    settings = Settings()

    if not settings.groq_api_key:
        return SimplifyResponse(
            originalText=body.text,
            hasFillerWords=False,
            detectedFillers=[],
            simplifiedText=body.text,
        )

    result = simplify_sentence(
        text=body.text,
        api_key=settings.groq_api_key,
        model=settings.groq_model,
        timeout_s=10.0,
    )

    try:
        return SimplifyResponse.model_validate(result)
    except Exception:
        return SimplifyResponse(
            originalText=body.text,
            hasFillerWords=False,
            detectedFillers=[],
            simplifiedText=body.text,
        )
