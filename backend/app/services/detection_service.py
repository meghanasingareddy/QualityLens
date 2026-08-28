import time
import random
import cv2
from app.ml.model_loader import model_loader

PCB_DEFECT_CLASSES = [
    "missing_hole",
    "mouse_bite",
    "open_circuit",
    "short",
    "spur",
    "spurious_copper",
]


def detect_defects(image_path: str) -> tuple[list[dict], float]:
    """Run object detection on a PCB image.

    Uses YOLOv8 if loaded, otherwise falls back to realistic mock detections for development.

    Returns:
        tuple: (list of defect dicts, inference_time_ms)
    """
    start_time = time.time()
    model = model_loader.load_model()

    if model is not None:
        results = model(image_path)
        inference_time_ms = (time.time() - start_time) * 1000

        detections = []
        img = cv2.imread(image_path)
        h, w = img.shape[:2] if img is not None else (640, 640)

        for r in results:
            for box in r.boxes:
                cls_id = int(box.cls[0])
                defect_type = PCB_DEFECT_CLASSES[cls_id] if cls_id < len(PCB_DEFECT_CLASSES) else "defect"
                conf = float(box.conf[0])
                coords = box.xyxyn[0].tolist()  # normalized x1, y1, x2, y2

                detections.append({
                    "defect_type": defect_type,
                    "confidence": round(conf, 4),
                    "bbox_x1": round(coords[0], 4),
                    "bbox_y1": round(coords[1], 4),
                    "bbox_x2": round(coords[2], 4),
                    "bbox_y2": round(coords[3], 4),
                    "bbox_area_ratio": round((coords[2] - coords[0]) * (coords[3] - coords[1]), 4),
                })

        return detections, round(inference_time_ms, 2)

    # Demo / Mock Mode
    inference_time_ms = round(random.uniform(120.0, 350.0), 2)
    num_defects = random.choices([0, 1, 2, 3], weights=[0.1, 0.4, 0.3, 0.2])[0]

    detections = []
    selected_classes = random.sample(PCB_DEFECT_CLASSES, min(num_defects, len(PCB_DEFECT_CLASSES)))

    for d_type in selected_classes:
        x1 = round(random.uniform(0.1, 0.7), 4)
        y1 = round(random.uniform(0.1, 0.7), 4)
        w_box = round(random.uniform(0.05, 0.15), 4)
        h_box = round(random.uniform(0.05, 0.15), 4)
        x2 = min(round(x1 + w_box, 4), 0.98)
        y2 = min(round(y1 + h_box, 4), 0.98)

        detections.append({
            "defect_type": d_type,
            "confidence": round(random.uniform(0.65, 0.96), 4),
            "bbox_x1": x1,
            "bbox_y1": y1,
            "bbox_x2": x2,
            "bbox_y2": y2,
            "bbox_area_ratio": round(w_box * h_box, 4),
        })

    return detections, inference_time_ms
