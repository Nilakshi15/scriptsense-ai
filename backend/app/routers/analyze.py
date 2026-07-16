"""
routers/analyze.py
-------------------
POST /analyze
Sends the OCR'd text to Gemini, parses the structured response, matches
each entity to a position on the original document, and persists
MedicalEntity rows.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Report, MedicalEntity
from app.schemas import AnalyzeResponse
from app.services.gemini_service import analyze_report_text
from app.services.highlight_service import attach_positions

router = APIRouter(tags=["Analyze"])


@router.post("/analyze/{report_id}", response_model=AnalyzeResponse)
def analyze_report(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    if not report.raw_text:
        raise HTTPException(
            status_code=400, detail="Report has not been OCR'd yet. Call /ocr first."
        )

    try:
        result = analyze_report_text(report.raw_text)
    except Exception as exc:  # noqa: BLE001
        report.status = "failed"
        db.commit()
        raise HTTPException(status_code=502, detail=f"AI analysis failed: {exc}") from exc

    words = (report.page_dimensions or {}).get("words", [])
    entities_data = attach_positions(result.get("entities", []), words)

    # Replace any previous entities for this report (re-analysis support)
    db.query(MedicalEntity).filter(MedicalEntity.report_id == report.id).delete()

    saved_entities = []
    for e in entities_data:
        entity = MedicalEntity(
            report_id=report.id,
            name=e.get("name", "Unknown"),
            category=e.get("category", "biomarker"),
            current_value=e.get("current_value"),
            normal_range=e.get("normal_range"),
            severity=e.get("severity", "normal"),
            is_abnormal=1 if e.get("is_abnormal") else 0,
            simple_explanation=e.get("what_is_it"),
            why_it_matters=e.get("why_it_matters"),
            general_advice=e.get("general_advice"),
            when_to_consult_doctor=e.get("when_to_consult_doctor"),
            position=e.get("position"),
            matched_text=e.get("matched_text"),
        )
        db.add(entity)
        saved_entities.append(entity)

    report.ai_summary = result.get("summary", "")
    report.ai_recommendation = result.get("recommendation", "")
    report.status = "analyzed"
    db.commit()
    db.refresh(report)
    for e in saved_entities:
        db.refresh(e)

    return AnalyzeResponse(
        report_id=report.id,
        ai_summary=report.ai_summary,
        ai_recommendation=report.ai_recommendation,
        entities=saved_entities,
    )
