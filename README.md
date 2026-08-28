# QualityLens

**AI-Assisted PCB Quality Inspection Platform**

A web platform where quality inspectors upload PCB images, the system detects defects, classifies severity, explains likely causes in plain language, and recommends the next action.

## Features

- 🔍 **Defect Detection** — YOLOv8-powered PCB defect detection with 6 defect classes
- 📊 **Severity Scoring** — Rule-based severity assessment (low/medium/high)
- 💬 **Plain-Language Explanations** — What the defect is, what caused it, and what to do
- ✅ **Recommended Actions** — Accept, rework, reject, or flag for manual review
- 📋 **Inspection History** — Searchable, filterable log of all inspections
- 📈 **Analytics Dashboard** — Defect trends, severity distribution, KPI metrics
- 👁️ **Reviewer Flow** — Correction workflow for flagged inspections

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, Tailwind CSS, Recharts, shadcn/ui |
| Backend | FastAPI, SQLAlchemy 2.0, Pydantic v2 |
| ML/CV | YOLOv8 (Ultralytics), OpenCV |
| Database | PostgreSQL |
| Deployment | Docker Compose |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for frontend dev)
- Python 3.11+ (for backend dev)

### Run with Docker

```bash
# Clone and enter directory
cd QualityLens

# Copy environment template
cp .env.example .env

# Start all services
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Local Development

**Backend:**
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Database:**
```bash
# Start PostgreSQL only
docker-compose up db
```

## ML Pipeline

```bash
cd ml

# Download dataset
python scripts/download_dataset.py --source kaggle

# Prepare data (split & convert annotations)
python scripts/prepare_data.py

# Train model
python scripts/train.py --epochs 100 --batch 16

# Evaluate
python scripts/evaluate.py --model runs/detect/pcb_defect_v1/weights/best.pt
```

## Defect Classes

| Defect | Description | Default Severity |
|---|---|---|
| Missing Hole | Drill hole absent from pad | High |
| Mouse Bite | Irregular edge erosion on trace | Medium |
| Open Circuit | Broken conductor trace | High |
| Short | Unintended copper bridge | High |
| Spur | Small copper protrusion | Low |
| Spurious Copper | Unexpected copper residue | Medium |

## Project Structure

```
QualityLens/
├── backend/          # FastAPI backend
│   ├── app/          # Application code
│   │   ├── models/   # SQLAlchemy ORM models
│   │   ├── schemas/  # Pydantic schemas
│   │   ├── routers/  # API endpoints
│   │   ├── services/ # Business logic
│   │   └── ml/       # Model loading & utilities
│   ├── uploads/      # Uploaded images
│   └── models/       # Trained model weights
├── frontend/         # Next.js frontend
│   └── src/
│       ├── app/      # Pages (App Router)
│       ├── components/
│       ├── lib/      # API client & utilities
│       └── types/    # TypeScript interfaces
├── ml/               # ML training pipeline
│   ├── scripts/      # Training & evaluation scripts
│   ├── data/         # Datasets (gitignored)
│   └── configs/      # Model configurations
└── docker-compose.yml
```

## License

MIT
