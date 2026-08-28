import uuid
from sqlalchemy import Column, String, Float, Integer, Text, DateTime, text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class Inspection(Base):
    __tablename__ = "inspections"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"), default=uuid.uuid4)
    image_filename = Column(String(255), nullable=False)
    image_path = Column(String(500), nullable=False)
    status = Column(String(20), default="pending")  # pending, completed, reviewed, flagged
    overall_severity = Column(String(10), nullable=True)  # low, medium, high, critical
    overall_action = Column(String(20), nullable=True)  # accept, rework, reject, manual_review
    total_defects = Column(Integer, default=0)
    inference_time_ms = Column(Float, nullable=True)
    operator_name = Column(String(100), nullable=True)
    batch_id = Column(String(50), nullable=True)
    line_id = Column(String(50), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    defect_records = relationship("DefectRecord", back_populates="inspection", cascade="all, delete-orphan")
    review_feedbacks = relationship("ReviewFeedback", back_populates="inspection", cascade="all, delete-orphan")

class DefectRecord(Base):
    __tablename__ = "defect_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    inspection_id = Column(UUID(as_uuid=True), ForeignKey("inspections.id", ondelete="CASCADE"), nullable=False)
    defect_type = Column(String(30), nullable=False)
    severity = Column(String(10), nullable=False)
    action = Column(String(20), nullable=False)
    confidence = Column(Float, nullable=False)
    bbox_x1 = Column(Float, nullable=False)
    bbox_y1 = Column(Float, nullable=False)
    bbox_x2 = Column(Float, nullable=False)
    bbox_y2 = Column(Float, nullable=False)
    explanation = Column(Text, nullable=False)
    cause_hypothesis = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    inspection = relationship("Inspection", back_populates="defect_records")
    review_feedbacks = relationship("ReviewFeedback", back_populates="defect_record")
