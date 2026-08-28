import os
import shutil
import random
import xml.etree.ElementTree as ET
import argparse

CLASSES = ["missing_hole", "mouse_bite", "open_circuit", "short", "spur", "spurious_copper"]


def convert_voc_to_yolo(xml_path: str) -> list[str]:
    """Convert Pascal VOC XML bounding box annotations to YOLO format lines."""
    tree = ET.parse(xml_path)
    root = tree.getroot()
    size = root.find("size")
    if size is None:
        return []

    w = float(size.find("width").text)
    h = float(size.find("height").text)
    if w == 0 or h == 0:
        return []

    yolo_lines = []
    for obj in root.findall("object"):
        cls_name = obj.find("name").text
        if cls_name not in CLASSES:
            continue
        cls_id = CLASSES.index(cls_name)

        bbox = obj.find("bndbox")
        xmin = float(bbox.find("xmin").text)
        ymin = float(bbox.find("ymin").text)
        xmax = float(bbox.find("xmax").text)
        ymax = float(bbox.find("ymax").text)

        x_center = ((xmin + xmax) / 2.0) / w
        y_center = ((ymin + ymax) / 2.0) / h
        box_w = (xmax - xmin) / w
        box_h = (ymax - ymin) / h

        yolo_lines.append(f"{cls_id} {x_center:.6f} {y_center:.6f} {box_w:.6f} {box_h:.6f}\n")

    return yolo_lines


def main():
    parser = argparse.ArgumentParser(description="Prepare PCB defect dataset for YOLOv8")
    parser.add_argument("--raw-dir", default="../data/raw", help="Path to raw dataset directory")
    parser.add_argument("--out-dir", default="../data/processed", help="Output directory for train/val/test splits")
    parser.add_argument("--train-ratio", type=float, default=0.7)
    parser.add_argument("--val-ratio", type=float, default=0.2)
    args = parser.parse_args()

    print(f"Preparing dataset from {args.raw_dir} -> {args.out_dir}")

    # Ensure output directories exist
    for split in ["train", "val", "test"]:
        os.makedirs(os.path.join(args.out_dir, "images", split), exist_ok=True)
        os.makedirs(os.path.join(args.out_dir, "labels", split), exist_ok=True)

    images_dir = os.path.join(args.raw_dir, "images")
    annotations_dir = os.path.join(args.raw_dir, "Annotations")

    if not os.path.exists(images_dir):
        print(f"Raw images directory {images_dir} does not exist. Please run download_dataset.py first.")
        return

    all_images = [f for f in os.listdir(images_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    random.shuffle(all_images)

    total = len(all_images)
    n_train = int(total * args.train_ratio)
    n_val = int(total * args.val_ratio)

    splits = {
        "train": all_images[:n_train],
        "val": all_images[n_train:n_train + n_val],
        "test": all_images[n_train + n_val:],
    }

    counts = {"train": 0, "val": 0, "test": 0}

    for split, img_list in splits.items():
        for img_name in img_list:
            src_img_path = os.path.join(images_dir, img_name)
            dst_img_path = os.path.join(args.out_dir, "images", split, img_name)
            shutil.copy(src_img_path, dst_img_path)

            # Check matching XML or TXT
            base_name = os.path.splitext(img_name)[0]
            xml_path = os.path.join(annotations_dir, f"{base_name}.xml")
            txt_path = os.path.join(annotations_dir, f"{base_name}.txt")

            dst_txt_path = os.path.join(args.out_dir, "labels", split, f"{base_name}.txt")

            if os.path.exists(xml_path):
                yolo_lines = convert_voc_to_yolo(xml_path)
                with open(dst_txt_path, "w") as f:
                    f.writelines(yolo_lines)
            elif os.path.exists(txt_path):
                shutil.copy(txt_path, dst_txt_path)
            else:
                # Create empty label file if no defects
                open(dst_txt_path, "w").close()

            counts[split] += 1

    print("\nDataset preparation completed!")
    print(f"Train: {counts['train']} | Val: {counts['val']} | Test: {counts['test']}")


if __name__ == "__main__":
    main()
