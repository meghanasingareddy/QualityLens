import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import func

from app.database import get_db
from app.config import settings
from app.models.inspection import Inspection, DefectRecord
from app.schemas.inspection import (
    InspectionResponse,
    InspectionListItem,
    InspectionListPaginated,
)
from app.services.inspection_service import process_inspection

router = APIRouter(prefix="/api/inspections", tags=["Inspections"])


@router.post("/upload", response_model=InspectionResponse)
async def upload_inspection(
    file: UploadFile = File(...),
    operator_name: str = Form(None),
    batch_id: str = Form(None),
    line_id: str = Form(None),
    notes: str = Form(None),
    db: AsyncSession = Depends(get_db),
):
    """Upload PCB image, trigger defect detection, and save inspection results."""
    ext = file.filename.split(".")[-1].lower() if "." in file.filename else ""
    allowed = settings.ALLOWED_EXTENSIONS.split(",")
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"Invalid file extension. Allowed: {settings.ALLOWED_EXTENSIONS}")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    unique_filename = f"{uuid.uuid4().hex}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)

    with open(file_path, "wb") as f:
        content = await file.read()
        if len(content) > settings.MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="File size exceeds maximum allowed size.")
        f.write(content)

    metadata = {
        "operator_name": operator_name,
        "batch_id": batch_id,
        "line_id": line_id,
        "notes": notes,
    }

    inspection = await process_inspection(file_path, file.filename, metadata, db)
    
    # Reload with defect records
    res = await db.execute(
        select(Inspection)
        .options(selectinload(Inspection.defect_records))
        .where(Inspection.id == inspection.id)
    )
    return res.scalar_one()


@router.get("", response_model=InspectionListPaginated)
async def list_inspections(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    status: str = Query(None),
    severity: str = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """List inspections with pagination and optional status/severity filters."""
    stmt = select(Inspection)
    if status:
        stmt = stmt.where(Inspection.status == status)
    if severity:
        stmt = stmt.where(Inspection.overall_severity == severity)

    # Count total
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_res = await db.execute(count_stmt)
    total = total_res.scalar() or 0

    # Paginate
    stmt = stmt.order_by(Inspection.created_at.desc()).offset((page - 1) * per_page).limit(per_page)
    res = await db.execute(stmt)
    items = res.scalars().all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "per_page": per_page,
    }


@router.get("/{inspection_id}", response_model=InspectionResponse)
async def get_inspection(inspection_id: str, db: AsyncSession = Depends(get_db)):
    """Get single inspection details with all defect records."""
    try:
        u_id = uuid.UUID(inspection_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid inspection ID format.")

    res = await db.execute(
        select(Inspection)
        .options(selectinload(Inspection.defect_records))
        .where(Inspection.id == u_id)
    )
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found.")

    return inspection


@router.delete("/{inspection_id}")
async def delete_inspection(inspection_id: str, db: AsyncSession = Depends(get_db)):
    """Delete an inspection and its associated files and records."""
    try:
        u_id = uuid.UUID(inspection_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid inspection ID format.")

    res = await db.execute(select(Inspection).where(Inspection.id == u_id))
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found.")

    if os.path.exists(inspection.image_path):
        try:
            os.remove(inspection.image_path)
            annotated_path = os.path.join(
                os.path.dirname(inspection.image_path),
                f"annotated_{os.path.basename(inspection.image_path)}",
            )
            if os.path.exists(annotated_path):
                os.remove(annotated_path)
        except Exception:
            pass

    await db.delete(inspection)
    await db.commit()
    return {"message": "Inspection deleted successfully."}


@router.get("/{inspection_id}/image")
async def get_inspection_image(inspection_id: str, db: AsyncSession = Depends(get_db)):
    """Serve the original uploaded PCB image."""
    try:
        u_id = uuid.UUID(inspection_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid inspection ID format.")

    res = await db.execute(select(Inspection).where(Inspection.id == u_id))
    inspection = res.scalar_one_or_none()

    if not inspection or not os.path.exists(inspection.image_path):
        raise HTTPException(status_code=404, detail="Image file not found.")

    return FileResponse(inspection.image_path)


@router.get("/{inspection_id}/annotated")
async def get_annotated_image(inspection_id: str, db: AsyncSession = Depends(get_db)):
    """Serve the image annotated with defect bounding boxes."""
    try:
        u_id = uuid.UUID(inspection_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid inspection ID format.")

    res = await db.execute(select(Inspection).where(Inspection.id == u_id))
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found.")

    dir_name, filename = os.path.split(inspection.image_path)
    annotated_path = os.path.join(dir_name, f"annotated_{filename}")

    if not os.path.exists(annotated_path):
        return FileResponse(inspection.image_path)

    return FileResponse(annotated_path)


@router.post("/{inspection_id}/flag")
async def flag_inspection(inspection_id: str, db: AsyncSession = Depends(get_db)):
    """Flag an inspection for reviewer queue."""
    try:
        u_id = uuid.UUID(inspection_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid inspection ID format.")

    res = await db.execute(select(Inspection).where(Inspection.id == u_id))
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found.")

    inspection.status = "flagged"
    await db.commit()
    return {"message": "Inspection flagged for review."}
