import argparse
import os

try:
    from ultralytics import YOLO
except ImportError:
    YOLO = None


def main():
    parser = argparse.ArgumentParser(description="Train YOLOv8 for PCB Defect Detection")
    parser.add_argument("--model", default="yolov8s.pt", help="Base model weights")
    parser.add_argument("--data", default="data/dataset.yaml", help="Path to dataset.yaml")
    parser.add_argument("--epochs", type=int, default=100, help="Number of training epochs")
    parser.add_argument("--imgsz", type=int, default=640, help="Image resolution")
    parser.add_argument("--batch", type=int, default=16, help="Batch size")
    parser.add_argument("--patience", type=int, default=15, help="Early stopping patience")
    parser.add_argument("--name", default="pcb_defect_v1", help="Experiment run name")
    parser.add_argument("--device", default="", help="CUDA device or cpu")
    args = parser.parse_args()

    if YOLO is None:
        print("Ultralytics package is not installed. Install via `pip install ultralytics`.")
        return

    print(f"Starting YOLOv8 training on {args.data} for {args.epochs} epochs...")
    model = YOLO(args.model)

    results = model.train(
        data=args.data,
        epochs=args.epochs,
        imgsz=args.imgsz,
        batch=args.batch,
        patience=args.patience,
        name=args.name,
        device=args.device,
        augment=True,
        hsv_h=0.015,
        hsv_s=0.7,
        hsv_v=0.4,
        degrees=10,
        translate=0.1,
        scale=0.5,
        flipud=0.5,
        fliplr=0.5,
        mosaic=1.0,
        mixup=0.1,
    )

    print(f"Training completed successfully! Best model saved to runs/detect/{args.name}/weights/best.pt")


if __name__ == "__main__":
    main()
