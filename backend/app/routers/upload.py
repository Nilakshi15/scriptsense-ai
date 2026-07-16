"""
routers/upload.py
------------------
POST /upload
Accepts a PDF/JPG/PNG medical report, stores it on disk, and creates a
Report row in the database with status="uploaded".
"""

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Report
from app.schemas import UploadResponse
from app.utils.file_utils import save_upload

router = APIRouter(tags=["Upload"])


@router.post("/upload", response_model=UploadResponse)
async def upload_report(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided.")

    stored_filename, file_path, file_type = await save_upload(file)

    report = Report(
        original_filename=file.filename,
        stored_filename=stored_filename,
        file_type=file_type,
        file_path=file_path,
        status="uploaded",
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return UploadResponse(
        report_id=report.id,
        original_filename=report.original_filename,
        file_type=report.file_type,
        message="File uploaded successfully.",
    )
