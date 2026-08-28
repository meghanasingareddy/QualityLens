import os
import cv2
import numpy as np


SEVERITY_COLORS = {
    "low": (0, 200, 0),       # Green
    "medium": (0, 165, 255),  # Orange/Amber
    "high": (0, 0, 220),      # Red
}


def draw_bounding_boxes(image_path: str, defect_records: list) -> str:
    """Draw bounding boxes and labels on the image based on defect records.

    Args:
        image_path: Path to original image.
        defect_records: List of DefectRecord ORM objects or dicts.

    Returns:
        Path to saved annotated image.
    """
    image = cv2.imread(image_path)
    if image is None:
        return image_path

    h, w, _ = image.shape

    for defect in defect_records:
        if isinstance(defect, dict):
            severity = defect.get("severity", "medium")
            d_type = defect.get("defect_type", "defect")
            conf = defect.get("confidence", 0.0)
            x1, y1, x2, y2 = defect["bbox_x1"], defect["bbox_y1"], defect["bbox_x2"], defect["bbox_y2"]
        else:
            severity = defect.severity
            d_type = defect.defect_type
            conf = defect.confidence
            x1, y1, x2, y2 = defect.bbox_x1, defect.bbox_y1, defect.bbox_x2, defect.bbox_y2

        # Convert normalized coordinates if between 0 and 1
        if x2 <= 1.0 and y2 <= 1.0:
            px1, py1 = int(x1 * w), int(y1 * h)
            px2, py2 = int(x2 * w), int(y2 * h)
        else:
            px1, py1, px2, py2 = int(x1), int(y1), int(x2), int(y2)

        color = SEVERITY_COLORS.get(severity, (0, 165, 255))
        
        # Bounding box
        cv2.rectangle(image, (px1, py1), (px2, py2), color, 2)

        # Label box
        label = f"{d_type} {conf:.2f}"
        (label_w, label_h), baseline = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
        cv2.rectangle(image, (px1, py1 - label_h - 6), (px1 + label_w + 4, py1), color, -1)
        cv2.putText(image, label, (px1 + 2, py1 - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)

    dir_name, filename = os.path.split(image_path)
    annotated_filename = f"annotated_{filename}"
    annotated_path = os.path.join(dir_name, annotated_filename)

    cv2.imwrite(annotated_path, image)
    return annotated_path
