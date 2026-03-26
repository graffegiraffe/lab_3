
from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass, field
from functools import partial

import spacy
from spacy.language import Language

log = logging.getLogger(__name__)

_nlp: Language | None = None
_benepar_available: bool = False


def load_model(model_name: str) -> None:
    global _nlp, _benepar_available
    _nlp = spacy.load(model_name)

    try:
        import benepar

        if "benepar" not in _nlp.pipe_names:
            _nlp.add_pipe("benepar", config={"model": "benepar_en3"})
        _benepar_available = True
        log.info("benepar constituency parser loaded successfully")
    except Exception:
        _benepar_available = False
        log.warning("benepar not available — constituency trees will be disabled")


def get_nlp() -> Language:
    if _nlp is None:
        raise RuntimeError("spaCy model not loaded. Call load_model() during app startup.")
    return _nlp


def is_benepar_available() -> bool:
    return _benepar_available

@dataclass
class TokenData:
    index: int
    text: str
    lemma: str
    pos: str
    tag: str
    dep: str
    head_index: int
    is_stop: bool
    is_punct: bool
    ent_type: str


@dataclass
class ConstituencyNode:
    label: str
    text: str
    children: list[ConstituencyNode] = field(default_factory=list)
    start: int = 0
    end: int = 0


@dataclass
class SentenceData:
    index: int
    text: str
    tokens: list[TokenData] = field(default_factory=list)
    constituency_tree: ConstituencyNode | None = None


def _build_constituency_tree(sent) -> ConstituencyNode | None:

    if not _benepar_available:
        return None

    try:
        parse_string = sent._.parse_string
    except Exception:
        return None

    if not parse_string:
        return None

    try:
        from nltk import Tree as NltkTree

        nltk_tree = NltkTree.fromstring(parse_string)
        offset = sent.start
        pos_counter = [0]

        def _convert(node) -> ConstituencyNode:
            if isinstance(node, str):
                idx = pos_counter[0]
                pos_counter[0] += 1
                return ConstituencyNode(
                    label=node,
                    text=node,
                    children=[],
                    start=idx,
                    end=idx + 1,
                )

            label = node.label()
            children = [_convert(child) for child in node]

            if not children:
                idx = pos_counter[0]
                pos_counter[0] += 1
                return ConstituencyNode(label=label, text="", start=idx, end=idx + 1)

            start = children[0].start
            end = children[-1].end
            text = " ".join(c.text for c in children)
            return ConstituencyNode(
                label=label,
                text=text,
                children=children,
                start=start,
                end=end,
            )

        return _convert(nltk_tree)

    except Exception:
        log.exception("Failed to build constituency tree from parse_string")
        return None

def _parse_sync(text: str) -> list[SentenceData]:
    nlp = get_nlp()
    doc = nlp(text)
    sentences: list[SentenceData] = []
    for sent_idx, sent in enumerate(doc.sents):
        tokens: list[TokenData] = []
        offset = sent.start
        for tok in sent:
            tokens.append(
                TokenData(
                    index=tok.i - offset,
                    text=tok.text,
                    lemma=tok.lemma_,
                    pos=tok.pos_,
                    tag=tok.tag_,
                    dep=tok.dep_,
                    head_index=tok.head.i - offset,
                    is_stop=tok.is_stop,
                    is_punct=tok.is_punct,
                    ent_type=tok.ent_type_,
                )
            )

        constituency_tree = _build_constituency_tree(sent)

        sentences.append(SentenceData(
            index=sent_idx,
            text=sent.text,
            tokens=tokens,
            constituency_tree=constituency_tree,
        ))
    return sentences


async def process_text(text: str) -> list[SentenceData]:
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(None, partial(_parse_sync, text))
