<div align="center">

# 🔬 QualityLens

### AI-Assisted PCB Quality Inspection & Decision Support Platform

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![YOLOv8](https://img.shields.io/badge/YOLOv8-Ultralytics-00FFFF?style=for-the-badge)](https://docs.ultralytics.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

*An intelligent computer-vision web platform designed for electronics manufacturing quality control. QualityLens detects PCB defects, classifies severity, explains root causes in plain language, and guides operators with actionable decision support.*

[Features](#-key-features) • [Architecture](#-architecture-overview) • [Database Schema](#-database-schema) • [Defect Taxonomy](#-defect-taxonomy--decision-support) • [Quick Start](#-quick-start) • [ML Pipeline](#-ml-pipeline)

---

</div>

## 📌 Executive Summary

Manual Printed Circuit Board (PCB) quality inspection is slow, prone to fatigue, and inconsistent across shifts. Traditional rule-based Automated Optical Inspection (AOI) struggles with minor visual variations. 

**QualityLens** bridges the gap between raw computer vision detection and operator decision-making. Instead of stopping at *"Defect Found"*, QualityLens provides **language-assisted decision support**:
1. **What defect is this?** (Multi-class YOLOv8 object detection)
2. **How severe is it?** (Rule-based severity scoring: Low, Medium, High)
3. **What probably caused it?** (Plain-language root cause explanation)
4. **What should the operator do next?** (Recommended action: Accept, Rework, Reject, or Manual Review)
5. **Has this happened before?** (Traceable image history & analytics dashboard)

---

## 🔥 Key Features

- 🎯 **Real-Time Defect Detection**: YOLOv8 computer vision model pinpointing 6 critical PCB manufacturing defect types.
- 📐 **Interactive Bounding Box Canvas**: Responsive canvas component rendering color-coded bounding boxes by severity level (`Green` = Low, `Amber` = Medium, `Red` = High).
- 💬 **Plain-Language Explanations**: Automated template-driven explanation generator converting coordinate & bounding box data into readable diagnostic narratives.
- ⚡ **Severity & Action Engine**: Dynamic scoring evaluating defect type, model confidence, and relative area to assign severity and operator recommendations.
- 📊 **Analytics Dashboard**: Real-time KPI summary, daily defect trends, and severity breakdowns powered by **Recharts**.
- 📋 **Traceable Inspection History**: Paginated, filterable audit log tracking operator names, batch numbers, line IDs, and timestamps.
- 👁️ **Human-in-the-Loop Review Queue**: Inspector feedback interface allowing operators to correct model labels, adjust severity, or flag false positives for continuous learning.

---

## 🏗️ Architecture Overview

QualityLens follows a decoupled, production-grade layered architecture built with **Next.js 14** (App Router), **FastAPI**, **PostgreSQL**, and **YOLOv8**.

```mermaid
graph TB
    subgraph Frontend["Frontend (Next.js 14 + Tailwind CSS)"]
        Upload["Upload Page (/)"]
        Results["Results Viewer (/inspect/id)"]
        History["History Log (/history)"]
        Dashboard["Analytics Dashboard (/dashboard)"]
        Review["Review Queue (/review)"]
    end

    subgraph Backend["Backend API (FastAPI)"]
        Router["REST API Endpoints"]
        InspService["Inspection Orchestrator"]
        DetectService["Detection Service"]
        SevService["Severity Engine"]
        ExpService["Explanation Engine"]
        CVUtil["OpenCV Renderer"]
    end

    subgraph ML["ML Pipeline"]
        YOLO["YOLOv8 Detector"]
    end

    subgraph Storage["Persistence & Storage"]
        PG[(PostgreSQL Database)]
        Disk[("Uploads Directory (Images)")]
    end

    Upload --> Router
    Router --> InspService
    InspService --> DetectService
    DetectService --> YOLO
    YOLO --> SevService
    SevService --> ExpService
    ExpService --> CVUtil
    CVUtil --> Disk
    InspService --> PG
    
    Results <-- API Calls --> Router
    History <-- API Calls --> Router
    Dashboard <-- API Calls --> Router
    Review <-- API Calls --> Router
```

### Component Flow

1. **Upload & Ingestion**: The inspector uploads a high-resolution PCB scan image with optional metadata (Operator Name, Batch ID, Line ID).
2. **Inference & Scoring**: FastAPI passes the image to the **YOLOv8** model to extract bounding box coordinates, class labels, and confidence scores.
3. **Severity & Explanation Engine**: The backend computes defect severity and generates plain-language diagnostic descriptions and recommended actions.
4. **Image Annotation**: **OpenCV** draws severity-coded bounding boxes and labels onto the image, saving an annotated copy.
5. **Data Persistence**: Records are stored in **PostgreSQL** via SQLAlchemy 2.0 async sessions.
6. **Visualization**: The inspector receives a structured inspection report on the Next.js frontend.

---

## 🗄️ Database Schema

The database consists of 3 relational tables managing inspections, detected defect instances, and reviewer feedback.

```mermaid
erDiagram
    INSPECTIONS {
        uuid id PK
        string image_filename
        string image_path
        string status "pending | completed | reviewed | flagged"
        string overall_severity "low | medium | high | critical"
        string overall_action "accept | rework | reject | manual_review"
        int total_defects
        float inference_time_ms
        string operator_name
        string batch_id
        string line_id
        text notes
        timestamp created_at
        timestamp updated_at
    }

    DEFECT_RECORDS {
        uuid id PK
        uuid inspection_id FK
        string defect_type
        string severity "low | medium | high"
        string action "accept | rework | reject | manual_review"
        float confidence
        float bbox_x1
        float bbox_y1
        float bbox_x2
        float bbox_y2
        text explanation
        text cause_hypothesis
        timestamp created_at
    }

    REVIEW_FEEDBACK {
        uuid id PK
        uuid inspection_id FK
        uuid defect_record_id FK
        string reviewer_name
        string original_label
        string corrected_label
        string original_severity
        string corrected_severity
        string original_action
        string corrected_action
        boolean is_false_positive
        text reviewer_notes
        timestamp created_at
    }

    INSPECTIONS ||--o{ DEFECT_RECORDS : "contains 0..*"
    INSPECTIONS ||--o{ REVIEW_FEEDBACK : "receives 0..*"
    DEFECT_RECORDS ||--o{ REVIEW_FEEDBACK : "targets 0..*"
```

### Table Definitions

| Table | Primary Key | Description |
|---|---|---|
| `inspections` | `id` (UUID) | Master record for each uploaded PCB image, storing status, overall severity, overall action verdict, total defect count, and operational metadata. |
| `defect_records` | `id` (UUID) | Individual bounding box detections containing defect class, confidence, normalized coordinates $(x_1, y_1, x_2, y_2)$, severity, explanation narrative, and root cause hypothesis. |
| `review_feedback` | `id` (UUID) | Human-in-the-loop audit logs recording inspector overrides, corrected labels/severities, false positive flags, and notes for active learning. |

---

## 🏷️ Defect Taxonomy & Decision Support

QualityLens detects and analyzes the **6 standard PCB defect categories** derived from industrial inspection datasets (PKU-Market-PCB / DeepPCB):

| Defect Class | Default Severity | Explanation Summary | Root Cause Hypothesis | Recommended Action |
|---|---|---|---|---|
| **Missing Hole** (`missing_hole`) | 🔴 **High** | Drill hole is missing at pad position; prevents component pin mounting. | Drill bit breakage, missed CNC drilling step, or CAM data error. | **Reject** |
| **Open Circuit** (`open_circuit`) | 🔴 **High** | Complete break across conductive trace; interrupts electrical continuity. | Over-etching, physical handling damage, or photoresist scratch. | **Reject** |
| **Short Circuit** (`short`) | 🔴 **High** | Unintended copper bridge between traces; causes electrical short. | Under-etching, solder bridging, or copper plating contamination. | **Reject** |
| **Mouse Bite** (`mouse_bite`) | 🟠 **Medium** | Jagged erosion along trace edge; reduces current capacity. | Imprecise depanelization, V-groove routing wear, or resist chipping. | **Rework** |
| **Spurious Copper** (`spurious_copper`) | 🟠 **Medium** | Floating copper island/residue in non-conductive region. | Incomplete etching bath, copper splash, or film defect. | **Manual Review** |
| **Spur** (`spur`) | 🟢 **Low** | Minor pointed copper protrusion along trace; non-critical. | Irregular etching bath, exposure pinholes, or minor dust. | **Accept** |

---

## 🛠️ Tech Stack

```text
QualityLens Workspace
├── 🎨 Frontend:      Next.js 14 (App Router), TypeScript, Tailwind CSS, Recharts, Lucide Icons
├── ⚙️ Backend:       FastAPI, SQLAlchemy 2.0 (Async), Pydantic v2, OpenCV, Uvicorn
├── 🧠 Machine Learning: YOLOv8 (Ultralytics PyTorch), NumPy, Matplotlib, SciKit-Learn
└── 🐳 Infrastructure: PostgreSQL 16, Docker & Docker Compose
```

---

## ⚡ Quick Start

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed & running
- [Node.js 18+](https://nodejs.org/) & [Python 3.11+](https://www.python.org/) (for local development without Docker)

### Option 1: Run with Docker Compose (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/meghanasingareddy/QualityLens.git
cd QualityLens

# 2. Copy environment template
cp .env.example .env

# 3. Build and launch services
docker-compose up --build
```

Access the application:
- 🌐 **Frontend App**: `http://localhost:3000`
- ⚡ **FastAPI Backend**: `http://localhost:8000`
- 📄 **Interactive API Docs**: `http://localhost:8000/docs`

---

### Option 2: Local Development Setup

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup

```bash
cd frontend

# Install Node dependencies
npm install

# Start Next.js dev server
npm run dev
```

---

## 🧪 ML Pipeline

The `ml/` directory contains tools to prepare data, train YOLOv8, and evaluate performance.

```bash
cd ml

# 1. Install ML requirements
pip install -r requirements.txt

# 2. Download PKU-Market-PCB dataset
python scripts/download_dataset.py --source roboflow

# 3. Convert VOC XML annotations to YOLO format & split train/val/test
python scripts/prepare_data.py --raw-dir data/raw --out-dir data/processed

# 4. Train YOLOv8 model for 100 epochs
python scripts/train.py --model yolov8s.pt --epochs 100 --batch 16 --name pcb_defect_v1

# 5. Evaluate trained model on test set
python scripts/evaluate.py --model runs/detect/pcb_defect_v1/weights/best.pt
```

---

## 📡 API Endpoint Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/inspections/upload` | Ingest PCB image, execute detection pipeline, store results |
| `GET` | `/api/inspections` | Fetch paginated inspection history (filterable by status/severity) |
| `GET` | `/api/inspections/{id}` | Get detailed inspection record with bounding boxes & explanations |
| `DELETE` | `/api/inspections/{id}` | Delete inspection record and associated files |
| `GET` | `/api/inspections/{id}/annotated` | Serve image with bounding box visual overlays |
| `POST` | `/api/inspections/{id}/flag` | Flag inspection for manual review queue |
| `GET` | `/api/reviews/queue` | List inspections awaiting reviewer confirmation |
| `POST` | `/api/reviews/{id}` | Submit inspector feedback and label/severity corrections |
| `GET` | `/api/analytics/summary` | Fetch dashboard KPI summary statistics |
| `GET` | `/api/analytics/defect-trends` | Get daily defect counts grouped by class |
| `GET` | `/api/analytics/severity-distribution` | Get defect counts grouped by severity level |

---

## 🤝 Contributing

Contributions are welcome! Please feel free to open an Issue or submit a Pull Request.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

<div align="center">
  <sub>Built with ❤️ for AI-assisted manufacturing quality control.</sub>
</div>
