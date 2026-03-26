
from __future__ import annotations

import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.session import get_db
from app.models.document import Document
from app.models.sentence import Sentence
from app.utils.nlp_labels import dep_description, pos_description, tag_description

router = APIRouter(prefix="/documents", tags=["export"])


async def _load_document_full(db: AsyncSession, document_id: int) -> Document:
    stmt = (
        select(Document)
        .where(Document.id == document_id)
        .options(
            selectinload(Document.sentences).selectinload(Sentence.tokens)
        )
    )
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    return doc


@router.get("/{document_id}/export")
async def export_document(
    document_id: int,
    format: str = "json",
    db: AsyncSession = Depends(get_db),
) -> StreamingResponse:

    if format not in ("json", "txt"):
        raise HTTPException(status_code=400, detail="Invalid format. Use 'json' or 'txt'.")

    doc = await _load_document_full(db, document_id)
    safe_name = doc.filename.replace(" ", "_").replace(".txt", "")

    if format == "json":
        payload = _build_json_payload(doc)
        content = json.dumps(payload, indent=2, ensure_ascii=False)
        media_type = "application/json"
        filename = f"{safe_name}_analysis.json"
    else:
        content = _build_txt_payload(doc)
        media_type = "text/plain; charset=utf-8"
        filename = f"{safe_name}_analysis.txt"

    return StreamingResponse(
        iter([content]),
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _build_json_payload(doc: Document) -> dict:
    sentences_data = []
    for sent in sorted(doc.sentences, key=lambda s: s.index):
        tokens_data = [
            {
                "index": tok.index,
                "text": tok.text,
                "lemma": tok.lemma,
                "pos": tok.pos,
                "pos_full": pos_description(tok.pos),
                "tag": tok.tag,
                "tag_full": tag_description(tok.tag),
                "dep": tok.dep,
                "dep_full": dep_description(tok.dep),
                "head_index": tok.head_index,
                "is_stop": tok.is_stop,
                "is_punct": tok.is_punct,
                "entity_type": tok.ent_type,
            }
            for tok in sorted(sent.tokens, key=lambda t: t.index)
        ]
        sentences_data.append(
            {
                "index": sent.index,
                "text": sent.text,
                "complexity_score": sent.complexity_score,
                "token_count": sent.token_count,
                "tokens": tokens_data,
            }
        )

    return {
        "document": {
            "id": doc.id,
            "filename": doc.filename,
            "uploaded_at": doc.uploaded_at.isoformat(),
            "word_count": doc.word_count,
            "sentence_count": doc.sentence_count,
        },
        "exported_at": datetime.utcnow().isoformat() + "Z",
        "sentences": sentences_data,
    }


def _build_txt_payload(doc: Document) -> str:
    lines: list[str] = []
    lines.append("=" * 70)
    lines.append("SYNTACTIC ANALYSIS REPORT")
    lines.append("=" * 70)
    lines.append(f"Document : {doc.filename}")
    lines.append(f"Words    : {doc.word_count}")
    lines.append(f"Sentences: {doc.sentence_count}")
    lines.append(f"Exported : {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}")
    lines.append("")

    for sent in sorted(doc.sentences, key=lambda s: s.index):
        lines.append("-" * 70)
        lines.append(f"[Sentence {sent.index + 1}] (complexity: {sent.complexity_score:.1f})")
        lines.append(sent.text)
        lines.append("")
        cols = [
            f"{'#':<4}", f"{'Token':<18}", f"{'Lemma':<18}",
            f"{'POS (full)':<28}", f"{'Tag (full)':<40}",
            f"{'Dep (full)':<38}", f"{'Head':<6}",
        ]
        header = " ".join(cols)
        lines.append(header)
        lines.append("-" * len(header))
        for tok in sorted(sent.tokens, key=lambda t: t.index):
            lines.append(
                f"{tok.index:<4} {tok.text:<18} {tok.lemma:<18} "
                f"{pos_description(tok.pos):<28} {tag_description(tok.tag):<40} "
                f"{dep_description(tok.dep):<38} {tok.head_index:<6}"
            )
        lines.append("")

    lines.append("=" * 70)
    lines.append("END OF REPORT")
    return "\n".join(lines)
