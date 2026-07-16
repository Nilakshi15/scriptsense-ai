"""
schemas.py
----------
Pydantic models used for request validation and API responses.
Kept separate from the SQLAlchemy models (app/models.py) so the DB schema
and the public API contract can evolve independently.
"""

from typing import Optional, List
from pydantic import BaseModel, Field


class Position(BaseModel):
    page: int = 0
    x: float = 0
    y: float = 0
    width: float = 0
    height: float = 0


class EntityOut(BaseModel):
    id: str
    name: str
    category: str
    current_value: Optional[str] = None
    normal_range: Optional[str] = None
    severity: Optional[str] = None
    is_abnormal: bool = False
    simple_explanation: Optional[str] = None
    why_it_matters: Optional[str] = None
    general_advice: Optional[str] = None
    when_to_consult_doctor: Optional[str] = None
    position: Optional[Position] = None
    matched_text: Optional[str] = None

    class Config:
        from_attributes = True


class ReportOut(BaseModel):
    id: str
    original_filename: str
    file_type: str
    status: str
    raw_text: Optional[str] = None
    ai_summary: Optional[str] = None
    ai_recommendation: Optional[str] = None
    entities: List[EntityOut] = []

    class Config:
        from_attributes = True


class UploadResponse(BaseModel):
    report_id: str
    original_filename: str
    file_type: str
    message: str


class OCRResponse(BaseModel):
    report_id: str
    raw_text: str
    status: str


class AnalyzeResponse(BaseModel):
    report_id: str
    ai_summary: str
    ai_recommendation: str
    entities: List[EntityOut]
    disclaimer: str = Field(
        default="This information is for educational purposes only and does not "
        "replace professional medical advice."
    )


class DownloadRequest(BaseModel):
    report_id: str
