"""
routers/report.py
------------------
GET /report/{id}          -> full report + entities (for the viewer page)
GET /report/{id}/file      -> streams the original uploaded file (PDF/image)
GET /report/{id}/pages     -> page/word position metadata used for overlays
"""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Report
from app.schemas import ReportOut

router = APIRouter(tags=["Report"])


@router.get("/report/{report_id}", response_model=ReportOut)
def get_report(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    return report


@router.get("/report/{report_id}/file")
def get_report_file(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    media_type = "application/pdf" if report.file_type == "pdf" else "image/*"
    return FileResponse(report.file_path, media_type=media_type, filename=report.original_filename)


@router.get("/report/{report_id}/pages")
def get_report_pages(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    return report.page_dimensions or {"pages": [], "words": []}
