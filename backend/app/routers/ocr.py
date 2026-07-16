"""
routers/ocr.py
---------------
POST /ocr
Runs OCR (PyMuPDF for PDFs, EasyOCR for images) on a previously uploaded
report, stores the extracted text + word-position data, and updates status.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Report
from app.schemas import OCRResponse
from app.services.ocr_service import run_ocr

router = APIRouter(tags=["OCR"])


@router.post("/ocr/{report_id}", response_model=OCRResponse)
def run_ocr_on_report(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    try:
        result = run_ocr(report.file_path, report.file_type)
    except Exception as exc:  # noqa: BLE001 - surface OCR failures clearly to the client
        report.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"OCR failed: {exc}") from exc

    report.raw_text = result["text"]
    report.page_dimensions = {"pages": result["pages"], "words": result["words"]}
    report.status = "ocr_done"
    db.commit()
    db.refresh(report)

    return OCRResponse(report_id=report.id, raw_text=report.raw_text, status=report.status)
