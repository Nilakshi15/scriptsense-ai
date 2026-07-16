"""
ocr_service.py
---------------
Extracts text (and word-level bounding boxes, needed later for highlight
overlays) from uploaded reports.

- PDFs  -> PyMuPDF (fitz). Handles both text-based and scanned PDFs: if a
           page has no extractable text layer, it is rasterised and passed
           through EasyOCR as a fallback.
- Images -> EasyOCR.

EasyOCR's reader is expensive to initialise (loads a deep-learning model),
so it is created lazily and cached as a module-level singleton.
"""

from functools import lru_cache
from typing import List, Dict, Any

import fitz  # PyMuPDF

from app.config import settings


@lru_cache(maxsize=1)
def get_easyocr_reader():
    """Lazily instantiate the EasyOCR reader (only when an image is OCR'd)."""
    import easyocr  # imported here so PDF-only deployments don't pay the cost

    return easyocr.Reader(settings.OCR_LANGUAGES, gpu=False)


def extract_from_pdf(file_path: str) -> Dict[str, Any]:
    """
    Returns:
        {
            "text": "<full extracted text>",
            "pages": [{"width": w, "height": h}, ...],
            "words": [{"text": str, "page": int, "x": .., "y": .., "width": .., "height": ..}]
        }
    """
    doc = fitz.open(file_path)
    full_text_parts: List[str] = []
    pages_meta: List[Dict[str, float]] = []
    words: List[Dict[str, Any]] = []

    for page_index, page in enumerate(doc):
        pages_meta.append({"width": page.rect.width, "height": page.rect.height})
        page_text = page.get_text("text")

        if page_text.strip():
            full_text_parts.append(page_text)
            # word-level boxes: (x0, y0, x1, y1, "word", block_no, line_no, word_no)
            for w in page.get_text("words"):
                x0, y0, x1, y1, word = w[0], w[1], w[2], w[3], w[4]
                words.append(
                    {
                        "text": word,
                        "page": page_index,
                        "x": x0,
                        "y": y0,
                        "width": x1 - x0,
                        "height": y1 - y0,
                    }
                )
        else:
            # Scanned page with no text layer -> rasterise + OCR fallback
            pix = page.get_pixmap(dpi=200)
            img_bytes = pix.tobytes("png")
            ocr_result = _ocr_image_bytes(img_bytes, page_index, scale=200 / 72)
            full_text_parts.append(ocr_result["text"])
            words.extend(ocr_result["words"])

    doc.close()
    return {"text": "\n".join(full_text_parts), "pages": pages_meta, "words": words}


def extract_from_image(file_path: str) -> Dict[str, Any]:
    with open(file_path, "rb") as f:
        img_bytes = f.read()
    result = _ocr_image_bytes(img_bytes, page_index=0)
    # Determine image dimensions for the frontend overlay scaling
    from PIL import Image
    import io

    with Image.open(io.BytesIO(img_bytes)) as im:
        width, height = im.size

    return {
        "text": result["text"],
        "pages": [{"width": width, "height": height}],
        "words": result["words"],
    }


def _ocr_image_bytes(img_bytes: bytes, page_index: int, scale: float = 1.0) -> Dict[str, Any]:
    reader = get_easyocr_reader()
    detections = reader.readtext(img_bytes)  # [(bbox, text, confidence), ...]

    text_parts = []
    words = []
    for bbox, text, confidence in detections:
        if confidence < 0.3:
            continue
        xs = [p[0] for p in bbox]
        ys = [p[1] for p in bbox]
        x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys)
        words.append(
            {
                "text": text,
                "page": page_index,
                "x": x0 / scale,
                "y": y0 / scale,
                "width": (x1 - x0) / scale,
                "height": (y1 - y0) / scale,
            }
        )
        text_parts.append(text)

    return {"text": " ".join(text_parts), "words": words}


def run_ocr(file_path: str, file_type: str) -> Dict[str, Any]:
    if file_type == "pdf":
        return extract_from_pdf(file_path)
    return extract_from_image(file_path)
