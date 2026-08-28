import uuid
from sqlalchemy import Column, String, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class ReviewFeedback(Base):
    __tablename__ = "review_feedbacks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    inspection_id = Column(UUID(as_uuid=True), ForeignKey("inspections.id"), nullable=False)
    defect_record_id = Column(UUID(as_uuid=True), ForeignKey("defect_records.id"), nullable=True)
    reviewer_name = Column(String(100), nullable=False)
    original_label = Column(String(30), nullable=True)
    corrected_label = Column(String(30), nullable=True)
    original_severity = Column(String(10), nullable=True)
    corrected_severity = Column(String(10), nullable=True)
    original_action = Column(String(20), nullable=True)
    corrected_action = Column(String(20), nullable=True)
    is_false_positive = Column(Boolean, default=False)
    reviewer_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    inspection = relationship("Inspection", back_populates="review_feedbacks")
    defect_record = relationship("DefectRecord", back_populates="review_feedbacks")
