# QualityLens

> AI-Assisted PCB Quality Inspection & Decision Support Platform

QualityLens is a computer vision web platform for electronics manufacturing quality control. The platform detects PCB defects, classifies severity, explains root causes in plain language, and provides actionable decision support for quality inspectors.

---

## Key Features

- **Automated Defect Detection**: Multi-class object detection using YOLOv8 for 6 PCB defect categories.
- **Visual Bounding Box Overlay**: Interactive canvas component displaying severity-coded bounding boxes on high-resolution PCB scans.
- **Language-Assisted Diagnostics**: Plain-language explanation generator converting coordinate and class data into inspector-friendly narratives.
- **Severity & Action Engine**: Dynamic scoring evaluating defect type, confidence, and relative area to recommend operator actions.
- **Analytics Dashboard**: Real-time KPI summary, daily defect trends, and severity distribution charts.
- **Review Queue**: Human-in-the-loop audit interface for inspector feedback, label corrections, and false-positive flagging.

---

## Architecture Overview

QualityLens uses a decoupled layered architecture with a Next.js frontend, FastAPI backend, YOLOv8 computer vision engine, and PostgreSQL database.

![QualityLens Architecture Diagram](./docs/architecture.jpg)

### System Workflow

1. **Ingestion**: The user uploads a PCB image with optional batch and line metadata.
2. **Inference**: FastAPI passes the image to the YOLOv8 model for object detection.
3. **Scoring & Explanation**: The backend calculates severity levels and generates plain-language diagnostic descriptions.
4. **Annotation**: OpenCV renders severity-coded bounding boxes and labels onto the image.
5. **Persistence**: Inspection logs and defect records are stored in PostgreSQL.
6. **Presentation**: The Next.js frontend renders the interactive inspection report and analytics.

---

## Database Schema

The database uses PostgreSQL with SQLAlchemy 2.0 ORM across three core tables.

![QualityLens Database Schema Diagram](./docs/database_schema.jpg)

### Table Summary

| Table | Description | Primary Key | Key Fields |
|---|---|---|---|
| `inspections` | Master log for uploaded PCB scans | `id` (UUID) | `image_filename`, `status`, `overall_severity`, `overall_action`, `total_defects` |
| `defect_records` | Individual defect bounding boxes | `id` (UUID) | `inspection_id`, `defect_type`, `severity`, `confidence`, `bbox_x1..y2`, `explanation` |
| `review_feedback` | Inspector feedback and corrections | `id` (UUID) | `inspection_id`, `reviewer_name`, `corrected_label`, `corrected_severity`, `is_false_positive` |

---

## Defect Taxonomy

The platform identifies 6 standard PCB manufacturing defect classes:

| Defect Class | Default Severity | Root Cause Hypothesis | Recommended Action |
|---|---|---|---|
| **Missing Hole** (`missing_hole`) | High | Drill bit breakage, missed CNC step, or CAM data error | Reject |
| **Open Circuit** (`open_circuit`) | High | Over-etching, physical handling damage, or resist scratch | Reject |
| **Short Circuit** (`short`) | High | Under-etching, solder bridging, or plating residue | Reject |
| **Mouse Bite** (`mouse_bite`) | Medium | Imprecise depanelization, routing wear, or resist chipping | Rework |
| **Spurious Copper** (`spurious_copper`) | Medium | Incomplete etching bath, copper splash, or film defect | Manual Review |
| **Spur** (`spur`) | Low | Minor etching irregularity or exposure pinhole | Accept |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, Recharts |
| Backend | FastAPI, SQLAlchemy 2.0 (Async), Pydantic v2, OpenCV |
| ML Pipeline | YOLOv8 (Ultralytics), PyTorch, NumPy |
| Database | PostgreSQL 16 |
| Containerization | Docker, Docker Compose |

---

## Quick Start

### Docker Setup

```bash
git clone https://github.com/meghanasingareddy/QualityLens.git
cd QualityLens

cp .env.example .env
docker-compose up --build
```

Access points:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- API Documentation: `http://localhost:8000/docs`

---

## API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/inspections/upload` | Upload image and run inspection pipeline |
| `GET` | `/api/inspections` | List inspection history with filters |
| `GET` | `/api/inspections/{id}` | Retrieve detailed inspection report |
| `GET` | `/api/inspections/{id}/annotated` | Serve image with bounding box overlays |
| `POST` | `/api/inspections/{id}/flag` | Flag inspection for manual review queue |
| `GET` | `/api/reviews/queue` | List inspections awaiting review |
| `POST` | `/api/reviews/{id}` | Submit inspector feedback and corrections |
| `GET` | `/api/analytics/summary` | Retrieve dashboard KPI metrics |
| `GET` | `/api/analytics/defect-trends` | Retrieve defect counts over time |
| `GET` | `/api/analytics/severity-distribution` | Retrieve severity distribution |

---

## License

Distributed under the MIT License. See `LICENSE` for details.
