"""
highlight_service.py
---------------------
Bridges the gap between Gemini's textual output and the OCR word/box data,
so the frontend can draw a highlight rectangle directly on top of the
original uploaded report at the correct location.

Strategy: for each entity's `matched_text`, find the best contiguous run of
OCR words whose concatenated text matches it (case-insensitive, punctuation-
tolerant), then merge their bounding boxes into a single highlight box.
This is intentionally simple/heuristic rather than a full alignment
algorithm, which keeps it fast and dependency-free.
"""

import re
from typing import List, Dict, Any, Optional

def _normalize(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def find_position_for_text(words: List[Dict[str, Any]], matched_text: Optional[str]) -> Optional[Dict[str, Any]]:
    if not matched_text or not words:
        return None

    target = _normalize(matched_text)
    if not target:
        return None

    # Try windows of increasing size (up to 8 words) to find a contiguous
    # sequence whose normalized concatenation contains/matches the target.
    n = len(words)
    best_box = None

    for window in range(1, 9):
        for start in range(0, n - window + 1):
            chunk = words[start : start + window]
            # all words in a chunk must be on the same page for a valid box
            if len({w["page"] for w in chunk}) > 1:
                continue
            concat = _normalize("".join(w["text"] for w in chunk))
            if not concat:
                continue
            if concat == target or (len(target) > 3 and target in concat):
                xs0 = min(w["x"] for w in chunk)
                ys0 = min(w["y"] for w in chunk)
                xs1 = max(w["x"] + w["width"] for w in chunk)
                ys1 = max(w["y"] + w["height"] for w in chunk)
                best_box = {
                    "page": chunk[0]["page"],
                    "x": xs0,
                    "y": ys0,
                    "width": xs1 - xs0,
                    "height": ys1 - ys0,
                }
                return best_box  # first (shortest window) match wins

    return best_box


def attach_positions(entities: List[Dict[str, Any]], words: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    for entity in entities:
        entity["position"] = find_position_for_text(words, entity.get("matched_text") or entity.get("name"))
    return entities
