from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ReviewCreate(BaseModel):
    """Request schema for submitting a review."""
    reviewer_name: str
    defect_record_id: Optional[str] = None
    corrected_label: Optional[str] = None
    corrected_severity: Optional[str] = None
    corrected_action: Optional[str] = None
    is_false_positive: bool = False
    reviewer_notes: Optional[str] = None


class ReviewResponse(BaseModel):
    """Response schema for a review feedback record."""
    id: str
    inspection_id: str
    defect_record_id: Optional[str] = None
    reviewer_name: str
    original_label: Optional[str] = None
    corrected_label: Optional[str] = None
    original_severity: Optional[str] = None
    corrected_severity: Optional[str] = None
    original_action: Optional[str] = None
    corrected_action: Optional[str] = None
    is_false_positive: bool
    reviewer_notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ReviewStats(BaseModel):
    """Aggregated review statistics."""
    total_reviews: int
    corrections_count: int
    false_positive_count: int
    correction_rate: float
