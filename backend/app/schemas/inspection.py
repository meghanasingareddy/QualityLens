from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class DefectRecordResponse(BaseModel):
    """Response schema for a single defect record."""
    id: str
    inspection_id: str
    defect_type: str
    severity: str
    action: str
    confidence: float
    bbox_x1: float
    bbox_y1: float
    bbox_x2: float
    bbox_y2: float
    explanation: str
    cause_hypothesis: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class InspectionCreate(BaseModel):
    """Request schema for creating an inspection (metadata only, file is multipart)."""
    operator_name: Optional[str] = None
    batch_id: Optional[str] = None
    line_id: Optional[str] = None
    notes: Optional[str] = None


class InspectionResponse(BaseModel):
    """Full inspection response including all defect records."""
    id: str
    image_filename: str
    image_path: str
    status: str
    overall_severity: Optional[str] = None
    overall_action: Optional[str] = None
    total_defects: int
    inference_time_ms: Optional[float] = None
    operator_name: Optional[str] = None
    batch_id: Optional[str] = None
    line_id: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    defect_records: list[DefectRecordResponse] = []

    model_config = {"from_attributes": True}


class InspectionListItem(BaseModel):
    """Inspection summary for list views (without defect records)."""
    id: str
    image_filename: str
    status: str
    overall_severity: Optional[str] = None
    overall_action: Optional[str] = None
    total_defects: int
    inference_time_ms: Optional[float] = None
    operator_name: Optional[str] = None
    batch_id: Optional[str] = None
    line_id: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class InspectionListPaginated(BaseModel):
    """Paginated list of inspections."""
    items: list[InspectionListItem]
    total: int
    page: int
    per_page: int
