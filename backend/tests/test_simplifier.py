"""Unit tests for the filler-word simplifier service."""
from __future__ import annotations

import json
from unittest.mock import MagicMock, patch

import pytest

from app.services.simplifier_service import simplify_sentence, _extract_json_object


# ---------------------------------------------------------------------------
# Helper: build a fake Groq response
# ---------------------------------------------------------------------------
def _fake_groq_response(content: str) -> MagicMock:
    choice = MagicMock()
    choice.message.content = content
    resp = MagicMock()
    resp.choices = [choice]
    return resp


# ---------------------------------------------------------------------------
# 1. Sentence WITH filler words
# ---------------------------------------------------------------------------
@patch("app.services.simplifier_service.Groq")
def test_fillers_detected(mock_groq_cls: MagicMock) -> None:
    llm_output = json.dumps({
        "detectedFillers": [
            {"word": "basically", "index": 3, "suggestion": "remove", "reason": "empty filler"},
            {"word": "like", "index": 6, "suggestion": "remove", "reason": "discourse marker"},
        ],
        "simplifiedText": "The project is done.",
    })
    mock_groq_cls.return_value.chat.completions.create.return_value = _fake_groq_response(llm_output)

    result = simplify_sentence(
        text="The project is basically, like, done.",
        api_key="test-key",
        model="test-model",
    )

    assert result["originalText"] == "The project is basically, like, done."
    assert result["hasFillerWords"] is True
    assert len(result["detectedFillers"]) == 2
    assert result["detectedFillers"][0]["word"] == "basically"
    assert result["detectedFillers"][0]["suggestion"] == "remove"
    assert result["detectedFillers"][1]["word"] == "like"
    assert result["simplifiedText"] == "The project is done."


# ---------------------------------------------------------------------------
# 2. Sentence WITHOUT filler words
# ---------------------------------------------------------------------------
@patch("app.services.simplifier_service.Groq")
def test_no_fillers(mock_groq_cls: MagicMock) -> None:
    llm_output = json.dumps({
        "detectedFillers": [],
        "simplifiedText": "I like apples.",
    })
    mock_groq_cls.return_value.chat.completions.create.return_value = _fake_groq_response(llm_output)

    result = simplify_sentence(text="I like apples.", api_key="test-key", model="test-model")

    assert result["originalText"] == "I like apples."
    assert result["hasFillerWords"] is False
    assert result["detectedFillers"] == []
    assert result["simplifiedText"] == "I like apples."


# ---------------------------------------------------------------------------
# 3. Edge case: "like" used as a verb (NOT a filler)
# ---------------------------------------------------------------------------
@patch("app.services.simplifier_service.Groq")
def test_like_as_verb_not_filler(mock_groq_cls: MagicMock) -> None:
    """The LLM should recognise 'like' as a verb and return no fillers."""
    llm_output = json.dumps({
        "detectedFillers": [],
        "simplifiedText": "I like apples.",
    })
    mock_groq_cls.return_value.chat.completions.create.return_value = _fake_groq_response(llm_output)

    result = simplify_sentence(text="I like apples.", api_key="test-key", model="test-model")

    assert result["hasFillerWords"] is False
    assert result["detectedFillers"] == []


# ---------------------------------------------------------------------------
# 4. Edge case: "replace" suggestion for redundant phrase
# ---------------------------------------------------------------------------
@patch("app.services.simplifier_service.Groq")
def test_replace_suggestion(mock_groq_cls: MagicMock) -> None:
    llm_output = json.dumps({
        "detectedFillers": [
            {"word": "in order to", "index": 2, "suggestion": "replace", "reason": "redundant phrase → 'to'"},
        ],
        "simplifiedText": "We need to finish this.",
    })
    mock_groq_cls.return_value.chat.completions.create.return_value = _fake_groq_response(llm_output)

    result = simplify_sentence(
        text="We need in order to finish this.",
        api_key="test-key",
        model="test-model",
    )

    assert result["hasFillerWords"] is True
    assert result["detectedFillers"][0]["suggestion"] == "replace"


# ---------------------------------------------------------------------------
# 5. Groq returns invalid JSON → safe fallback
# ---------------------------------------------------------------------------
@patch("app.services.simplifier_service.Groq")
def test_invalid_json_returns_safe_default(mock_groq_cls: MagicMock) -> None:
    mock_groq_cls.return_value.chat.completions.create.return_value = _fake_groq_response("NOT JSON AT ALL")

    result = simplify_sentence(text="Hello world.", api_key="test-key", model="test-model")

    assert result["hasFillerWords"] is False
    assert result["detectedFillers"] == []
    assert result["simplifiedText"] == "Hello world."


# ---------------------------------------------------------------------------
# 6. Groq connection failure → safe fallback
# ---------------------------------------------------------------------------
@patch("app.services.simplifier_service.Groq")
def test_groq_exception_returns_safe_default(mock_groq_cls: MagicMock) -> None:
    mock_groq_cls.return_value.chat.completions.create.side_effect = RuntimeError("timeout")

    result = simplify_sentence(text="Hello world.", api_key="test-key", model="test-model")

    assert result["hasFillerWords"] is False
    assert result["simplifiedText"] == "Hello world."


# ---------------------------------------------------------------------------
# 7. _extract_json_object handles wrapped output
# ---------------------------------------------------------------------------
def test_extract_json_object_with_extra_text() -> None:
    raw = 'Here is the result:\n{"detectedFillers": [], "simplifiedText": "ok"}\nDone!'
    extracted = _extract_json_object(raw)
    data = json.loads(extracted)
    assert data["simplifiedText"] == "ok"


def test_extract_json_object_raises_on_no_json() -> None:
    with pytest.raises(ValueError, match="No JSON object"):
        _extract_json_object("no json here")
