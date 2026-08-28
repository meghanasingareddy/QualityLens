import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from app.database import get_db
from app.models.inspection import Inspection, DefectRecord
from app.models.review import ReviewFeedback
from app.schemas.review import ReviewCreate, ReviewResponse, ReviewStats
from app.schemas.inspection import InspectionListPaginated

router = APIRouter(prefix="/api/reviews", tags=["Reviews"])


@router.get("/queue", response_model=InspectionListPaginated)
async def get_review_queue(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Get inspections flagged for manual review."""
    stmt = select(Inspection).where(Inspection.status == "flagged")

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_res = await db.execute(count_stmt)
    total = total_res.scalar() or 0

    stmt = stmt.order_by(Inspection.created_at.desc()).offset((page - 1) * per_page).limit(per_page)
    res = await db.execute(stmt)
    items = res.scalars().all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "per_page": per_page,
    }


@router.post("/{inspection_id}", response_model=ReviewResponse)
async def submit_review(
    inspection_id: str,
    review_data: ReviewCreate,
    db: AsyncSession = Depends(get_db),
):
    """Submit reviewer feedback for an inspection."""
    try:
        u_insp_id = uuid.UUID(inspection_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid inspection ID format.")

    res = await db.execute(select(Inspection).where(Inspection.id == u_insp_id))
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found.")

    u_defect_id = None
    original_label = None
    original_severity = None
    original_action = None

    if review_data.defect_record_id:
        try:
            u_defect_id = uuid.UUID(review_data.defect_record_id)
            d_res = await db.execute(select(DefectRecord).where(DefectRecord.id == u_defect_id))
            defect_rec = d_res.scalar_one_or_none()
            if defect_rec:
                original_label = defect_rec.defect_type
                original_severity = defect_rec.severity
                original_action = defect_rec.action

                # Apply corrections to the defect record if provided
                if review_data.corrected_label:
                    defect_rec.defect_type = review_data.corrected_label
                if review_data.corrected_severity:
                    defect_rec.severity = review_data.corrected_severity
                if review_data.corrected_action:
                    defect_rec.action = review_data.corrected_action
        except ValueError:
            pass

    feedback = ReviewFeedback(
        inspection_id=u_insp_id,
        defect_record_id=u_defect_id,
        reviewer_name=review_data.reviewer_name,
        original_label=original_label,
        corrected_label=review_data.corrected_label,
        original_severity=original_severity,
        corrected_severity=review_data.corrected_severity,
        original_action=original_action,
        corrected_action=review_data.corrected_action,
        is_false_positive=review_data.is_false_positive,
        reviewer_notes=review_data.reviewer_notes,
    )

    db.add(feedback)
    inspection.status = "reviewed"
    await db.commit()
    await db.refresh(feedback)

    return feedback


@router.get("/stats", response_model=ReviewStats)
async def get_review_stats(db: AsyncSession = Depends(get_db)):
    """Get reviewer correction statistics."""
    res_total = await db.execute(select(func.count(ReviewFeedback.id)))
    total_reviews = res_total.scalar() or 0

    res_fp = await db.execute(
        select(func.count(ReviewFeedback.id)).where(ReviewFeedback.is_false_positive == True)
    )
    fp_count = res_fp.scalar() or 0

    res_corrections = await db.execute(
        select(func.count(ReviewFeedback.id)).where(
            (ReviewFeedback.corrected_label.isnot(None))
            | (ReviewFeedback.corrected_severity.isnot(None))
            | (ReviewFeedback.is_false_positive == True)
        )
    )
    corrections_count = res_corrections.scalar() or 0

    rate = round((corrections_count / total_reviews * 100), 2) if total_reviews > 0 else 0.0

    return {
        "total_reviews": total_reviews,
        "corrections_count": corrections_count,
        "false_positive_count": fp_count,
        "correction_rate": rate,
    }
