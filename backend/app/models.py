"""
models.py
---------
SQLAlchemy ORM models for ScriptSense.

Report        -> one row per uploaded medical report
MedicalEntity -> one row per AI-detected entity (biomarker/disease/medicine),
                 linked to the parent report via a foreign key
"""

import uuid
from datetime import datetime

from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Float, Integer, JSON
from sqlalchemy.orm import relationship

from app.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Report(Base):
    __tablename__ = "reports"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    original_filename = Column(String, nullable=False)
    stored_filename = Column(String, nullable=False)
    file_type = Column(String, nullable=False)  # "pdf" | "image"
    file_path = Column(String, nullable=False)

    raw_text = Column(Text, nullable=True)          # OCR output
    page_dimensions = Column(JSON, nullable=True)    # {"width":..,"height":..} per page

    ai_summary = Column(Text, nullable=True)
    ai_recommendation = Column(Text, nullable=True)
    status = Column(String, default="uploaded")      # uploaded|ocr_done|analyzed|failed

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    entities = relationship(
        "MedicalEntity", back_populates="report", cascade="all, delete-orphan"
    )


class MedicalEntity(Base):
    __tablename__ = "medical_entities"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    report_id = Column(String, ForeignKey("reports.id"), nullable=False)

    name = Column(String, nullable=False)
    category = Column(String, nullable=False)   # biomarker | disease | medicine
    current_value = Column(String, nullable=True)
    normal_range = Column(String, nullable=True)
    severity = Column(String, nullable=True)     # normal | mild | moderate | severe
    is_abnormal = Column(Integer, default=0)     # 0/1 flag for quick filtering

    simple_explanation = Column(Text, nullable=True)
    why_it_matters = Column(Text, nullable=True)
    general_advice = Column(Text, nullable=True)
    when_to_consult_doctor = Column(Text, nullable=True)

    # Bounding box / position data used to render highlight overlays.
    # Stored as JSON: {"page": 0, "x": 0, "y": 0, "width": 0, "height": 0}
    position = Column(JSON, nullable=True)
    matched_text = Column(String, nullable=True)  # exact substring matched in raw_text

    report = relationship("Report", back_populates="entities")
