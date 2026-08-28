import argparse
import os
import sys

def download_kaggle(out_dir):
    try:
        import kaggle
        print("Authenticating with Kaggle API...")
        kaggle.api.authenticate()
        print(f"Downloading akhatova/pcb-defects to {out_dir}...")
        kaggle.api.dataset_download_files('akhatova/pcb-defects', path=out_dir, unzip=True)
        print(f"Successfully downloaded and unzipped Kaggle dataset to {out_dir}")
    except Exception as e:
        print("Failed to download from Kaggle.")
        print("Ensure you have set up your kaggle.json API key in the appropriate directory (~/.kaggle/kaggle.json).")
        print(f"Error details: {e}")

def download_roboflow(out_dir, api_key=None, workspace=None, project=None, version=None):
    if not all([api_key, workspace, project, version]):
        print("Error: Roboflow download requires --api-key, --workspace, --project, and --version arguments.")
        return
    try:
        from roboflow import Roboflow
        rf = Roboflow(api_key=api_key)
        proj = rf.workspace(workspace).project(project)
        dataset = proj.version(version).download("yolov8", location=out_dir)
        print(f"Successfully downloaded Roboflow dataset to {out_dir}")
    except Exception as e:
        print("Failed to download from Roboflow.")
        print(f"Error details: {e}")

def manual_instructions():
    print("=== Manual Download Instructions ===")
    print("1. Go to: https://www.kaggle.com/datasets/akhatova/pcb-defects")
    print("2. Download the ZIP file.")
    print("3. Extract the contents into 'ml/data/raw/'")
    print("4. Ensure 'ml/data/raw/' contains your images and annotations (e.g. XMLs).")

def main():
    parser = argparse.ArgumentParser(description='Download PCB Dataset')
    parser.add_argument('--source', choices=['kaggle', 'roboflow', 'manual'], default='kaggle',
                        help='Source to download the dataset from')
    parser.add_argument('--out_dir', default='data/raw', help='Output directory for raw data')
    
    # Roboflow specific args
    parser.add_argument('--api-key', help='Roboflow API Key')
    parser.add_argument('--workspace', help='Roboflow Workspace ID')
    parser.add_argument('--project', help='Roboflow Project ID')
    parser.add_argument('--version', type=int, help='Roboflow Dataset Version')
    
    args = parser.parse_args()
    
    # Make sure output directory exists
    os.makedirs(args.out_dir, exist_ok=True)
    
    if args.source == 'kaggle':
        download_kaggle(args.out_dir)
    elif args.source == 'roboflow':
        download_roboflow(args.out_dir, args.api_key, args.workspace, args.project, args.version)
    else:
        manual_instructions()

if __name__ == '__main__':
    main()
