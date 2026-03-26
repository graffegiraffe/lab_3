
from __future__ import annotations

import json
import logging

from groq import Groq

log = logging.getLogger(__name__)


SYSTEM_PROMPT = """
You are an expert linguistic editor specializing in concise, professional English writing.

Your task: given a sentence, identify **filler words** — words or phrases that add no
meaningful content and weaken the sentence — and return a cleaned-up version.

## Filler word categories

1. **Discourse markers used as fillers**: "like", "you know", "I mean", "right", "so",
   "well", "anyway", "basically", "honestly", "literally", "actually", "seriously",
   "essentially", "for what it's worth"
2. **Hedge words / vague qualifiers**: "kind of", "sort of", "pretty much", "more or less",
   "a little bit", "in a way", "to be honest", "at the end of the day"
3. **Empty intensifiers**: "really", "very", "totally", "absolutely", "completely",
   "definitely", "just", "quite", "rather"
4. **Redundant phrases**: "in order to" (→ "to"), "due to the fact that" (→ "because"),
   "at this point in time" (→ "now"), "for all intents and purposes", "each and every"

## Critical rules — context matters!

- **"like"** is a filler ONLY as a discourse marker ("It was, like, really hard").
  As a verb ("I like apples"), preposition ("run like the wind"), or simile it is NOT filler.
- **"just"** as a minimizer/filler ("I just think…") IS filler.
  "just" meaning "exactly" or "fair" ("a just decision") is NOT filler.
- **"right"** seeking confirmation ("It's cold, right?") is filler.
  "right" as adjective/direction ("the right answer") is NOT.
- **"so"** as a filler transition at sentence start is filler.
  "so" meaning "therefore" or "in order that" is NOT.
- **"well"** as a filler opening ("Well, I think…") is filler.
  "well" as adverb ("she sings well") or noun ("a water well") is NOT.
- Only flag words/phrases that genuinely add no meaning in the given context.

## Output format

Return ONLY a valid JSON object — no markdown fences, no explanation, no extra text:

{
  "detectedFillers": [
    {
      "word": "<exact filler as it appears in the sentence>",
      "index": <0-based word position in the sentence>,
      "suggestion": "remove" or "replace",
      "reason": "<1-sentence explanation of why this is a filler here>"
    }
  ],
  "simplifiedText": "<the sentence rewritten without filler words, preserving the original meaning>"
}

### Field definitions
- **word**: the filler word/phrase, exactly as it appears (preserve case).
- **index**: 0-based index of the first word of the filler in the sentence when split by whitespace.
- **suggestion**: "remove" if the filler should simply be deleted; "replace" if a better
  word/phrase exists (e.g. "in order to" → "to").
- **reason**: brief explanation of why this word is redundant in the given context.
- **simplifiedText**: a clean rewrite of the sentence with all fillers removed/replaced.
  Must preserve the original meaning and be grammatically correct.

If the sentence has no fillers, return:
{"detectedFillers": [], "simplifiedText": "<original sentence unchanged>"}
""".strip()

USER_TEMPLATE = 'Analyze this sentence for filler words:\n\n"{sentence}"'


def _extract_json_object(text: str) -> str:
    s = text.strip()
    if s.startswith("{") and s.endswith("}"):
        return s
    start = s.find("{")
    end = s.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError("No JSON object boundaries found in output")
    return s[start : end + 1]


def simplify_sentence(
    *,
    text: str,
    api_key: str,
    model: str,
    timeout_s: float = 10.0,
) -> dict:

    user_msg = USER_TEMPLATE.format(sentence=text)
    safe_default = {
        "originalText": text,
        "hasFillerWords": False,
        "detectedFillers": [],
        "simplifiedText": text,
    }

    try:
        client = Groq(api_key=api_key, timeout=timeout_s)
        res = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_msg},
            ],
            temperature=0.2,
        )
        content = (res.choices[0].message.content or "").strip()
    except Exception:
        log.exception("Groq request failed while simplifying sentence")
        return safe_default

    try:
        payload = _extract_json_object(content)
        data = json.loads(payload)
        if not isinstance(data, dict):
            raise ValueError("Groq response JSON is not an object")

        fillers = data.get("detectedFillers", [])
        simplified = data.get("simplifiedText", text)

        clean_fillers = []
        for f in fillers:
            if not isinstance(f, dict):
                continue
            suggestion = f.get("suggestion", "remove")
            if suggestion not in ("remove", "replace"):
                suggestion = "remove"
            clean_fillers.append({
                "word": f.get("word", ""),
                "index": f.get("index", 0),
                "suggestion": suggestion,
            })

        return {
            "originalText": text,
            "hasFillerWords": len(clean_fillers) > 0,
            "detectedFillers": clean_fillers,
            "simplifiedText": simplified,
        }
    except Exception:
        log.exception("Groq returned invalid JSON for simplifier. Raw: %r", content[:2000])
        return safe_default
