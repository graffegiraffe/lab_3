from __future__ import annotations

import json
import logging
from typing import Any

from groq import Groq

log = logging.getLogger(__name__)


PROMPT_TEMPLATE = """
Ты — лингвистический анализатор. Тебе дано семантическое дерево предложения.
Твоя задача — находить семантические паразиты (даже если предложение в целом грамматически корректно).
Будь строгим: пустые интенсификаторы, размытые существительные и плеоназмы считаются паразитами.
Возвращай ТОЛЬКО узлы из дерева (node_id должен существовать в JSON).

Предложение: "{sentence}"

Дерево (JSON):
{tree_json}

Найди узлы, которые являются семантическими паразитами. Паразит — это:
- Плеоназм (избыточное слово): "свободная вакансия", "первый дебют"
- Номинализация (глагол заменён тяжёлым существительным): "осуществить
  проверку" вместо "проверить"
- Пустой интенсификатор: "очень", "достаточно", "в целом", "так сказать",
  "на самом деле"
- Тавтология: "более лучше", "соединить вместе"
- Размытое существительное без конкретики: "вещи", "факторы", "аспекты",
  "моменты"

Верни ТОЛЬКО валидный JSON массив без пояснений, без markdown, без
дополнительного текста:
[
  {{
    "node_id": "<id узла из дерева>",
    "word": "<слово>",
    "parasite_type": "<тип паразита на русском>",
    "reason": "<короткое объяснение почему это паразит, 1 предложение>",
    "suggestion": "<конкретная замена или 'удалить'>"
  }}
]
Если паразитов нет — верни: []

Проверка качества (внутренняя, не выводи её):
- Если в дереве есть слова вроде «очень», «достаточно», «в целом», «так сказать», «на самом деле»,
  то почти всегда хотя бы одно из них является паразитом и должно попасть в список.
""".strip()


def _extract_json_array(text: str) -> str:

    s = text.strip()
    if s.startswith("[") and s.endswith("]"):
        return s
    start = s.find("[")
    end = s.rfind("]")
    if start == -1 or end == -1 or end <= start:
        raise ValueError("No JSON array boundaries found in output")
    return s[start : end + 1]


def analyze_parasites(
    *,
    sentence: str,
    tree: dict[str, Any],
    api_key: str,
    model: str,
    timeout_s: float = 10.0,
) -> list[dict[str, Any]]:

    tree_json = json.dumps(tree, ensure_ascii=False, indent=2)
    prompt = PROMPT_TEMPLATE.format(sentence=sentence, tree_json=tree_json)

    try:
        client = Groq(api_key=api_key, timeout=timeout_s)
        res = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "user", "content": prompt},
            ],
            temperature=0.2,
        )
        content = (res.choices[0].message.content or "").strip()
    except Exception:
        log.exception("Groq request failed while analyzing parasites")
        return []

    try:
        payload = _extract_json_array(content)
        data = json.loads(payload)
        if not isinstance(data, list):
            raise ValueError("Groq response JSON is not an array")
        return data
    except Exception:
        log.exception("Groq returned invalid JSON for parasites. Raw output: %r", content[:2000])
        return []


def collect_tree_node_ids(tree: dict[str, Any]) -> set[str]:
    ids: set[str] = set()

    def walk(node: Any) -> None:
        if not isinstance(node, dict):
            return
        nid = node.get("node_id")
        if isinstance(nid, str):
            ids.add(nid)
        children = node.get("children") or []
        if isinstance(children, list):
            for c in children:
                walk(c)

    walk(tree)
    return ids

