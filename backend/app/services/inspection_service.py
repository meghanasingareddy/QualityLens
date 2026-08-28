import os
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.models.inspection import Inspection, DefectRecord
from app.services.detection_service import detect_defects
from app.services.severity_service import (
    compute_severity,
    compute_action,
    compute_overall_severity,
    compute_overall_action,
)
from app.services.explanation_service import generate_explanation
from app.ml.image_utils import draw_bounding_boxes


async def process_inspection(
    image_path: str,
    image_filename: str,
    metadata: dict,
    db: AsyncSession,
) -> Inspection:
    """Orchestrates full inspection pipeline: detect -> score -> explain -> save."""
    # 1. Run Detection
    detections, inference_time_ms = detect_defects(image_path)

    # 2. Process Defect Records
    defect_objects = []
    for d in detections:
        d_type = d["defect_type"]
        conf = d["confidence"]
        bbox = (d["bbox_x1"], d["bbox_y1"], d["bbox_x2"], d["bbox_y2"])
        area_ratio = d["bbox_area_ratio"]

        severity = compute_severity(d_type, conf, area_ratio)
        action = compute_action(severity, d_type)
        explanation, cause = generate_explanation(d_type, bbox, conf)

        rec = DefectRecord(
            defect_type=d_type,
            severity=severity,
            action=action,
            confidence=conf,
            bbox_x1=bbox[0],
            bbox_y1=bbox[1],
            bbox_x2=bbox[2],
            bbox_y2=bbox[3],
            explanation=explanation,
            cause_hypothesis=cause,
        )
        defect_objects.append(rec)

    # 3. Overall Stats
    overall_sev = compute_overall_severity(defect_objects)
    overall_act = compute_overall_action(defect_objects)

    # 4. Generate Annotated Image
    draw_bounding_boxes(image_path, defect_objects)

    # 5. Create & Save Inspection Record
    inspection = Inspection(
        image_filename=image_filename,
        image_path=image_path,
        status="completed",
        overall_severity=overall_sev,
        overall_action=overall_act,
        total_defects=len(defect_objects),
        inference_time_ms=inference_time_ms,
        operator_name=metadata.get("operator_name"),
        batch_id=metadata.get("batch_id"),
        line_id=metadata.get("line_id"),
        notes=metadata.get("notes"),
        defect_records=defect_objects,
    )

    db.add(inspection)
    await db.commit()
    await db.refresh(inspection)

    return inspection
