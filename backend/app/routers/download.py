"""
routers/download.py
--------------------
POST /download/{report_id}
Generates (or regenerates) the AI summary PDF via ReportLab and returns it
as a downloadable file.
"""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Report, MedicalEntity
from app.services.pdf_service import generate_summary_pdf

router = APIRouter(tags=["Download"])


@router.post("/download/{report_id}")
def download_summary(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    if report.status != "analyzed":
        raise HTTPException(
            status_code=400, detail="Report must be analyzed before downloading a summary."
        )

    entities = db.query(MedicalEntity).filter(MedicalEntity.report_id == report.id).all()

    try:
        pdf_path = generate_summary_pdf(report, entities)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {exc}") from exc

    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=f"ScriptSense_Summary_{report.original_filename.rsplit('.', 1)[0]}.pdf",
    )
