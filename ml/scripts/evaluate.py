import argparse
import os

try:
    from ultralytics import YOLO
except ImportError:
    YOLO = None


def main():
    parser = argparse.ArgumentParser(description="Evaluate YOLOv8 PCB Defect Detection Model")
    parser.add_argument("--model", required=True, help="Path to trained model weights (.pt)")
    parser.add_argument("--data", default="data/dataset.yaml", help="Path to dataset.yaml")
    parser.add_argument("--imgsz", type=int, default=640, help="Image resolution")
    parser.add_argument("--split", default="test", help="Split to evaluate (val or test)")
    args = parser.parse_args()

    if YOLO is None:
        print("Ultralytics package is not installed.")
        return

    if not os.path.exists(args.model):
        print(f"Model file {args.model} not found.")
        return

    print(f"Evaluating {args.model} on {args.split} split...")
    model = YOLO(args.model)

    metrics = model.val(data=args.data, imgsz=args.imgsz, split=args.split)

    print("\n--- Evaluation Summary ---")
    print(f"mAP@50:      {metrics.box.map50:.4f}")
    print(f"mAP@50-95:   {metrics.box.map:.4f}")
    print(f"Precision:   {metrics.box.mp:.4f}")
    print(f"Recall:      {metrics.box.mr:.4f}")


if __name__ == "__main__":
    main()
