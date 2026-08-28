from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, cast, Date
from app.models.inspection import Inspection, DefectRecord
from app.models.review import ReviewFeedback


async def get_summary_stats(db: AsyncSession) -> dict:
    """Get high-level KPI metrics for the analytics dashboard."""
    # Total inspections
    res_total = await db.execute(select(func.count(Inspection.id)))
    total_inspections = res_total.scalar() or 0

    # Total defects & inspections with defects
    res_defects = await db.execute(select(func.sum(Inspection.total_defects)))
    total_defects = res_defects.scalar() or 0

    res_defective_inspections = await db.execute(
        select(func.count(Inspection.id)).where(Inspection.total_defects > 0)
    )
    defective_inspections = res_defective_inspections.scalar() or 0

    defect_rate = round((defective_inspections / total_inspections * 100), 2) if total_inspections > 0 else 0.0

    # Avg inference time
    res_avg_time = await db.execute(select(func.avg(Inspection.inference_time_ms)))
    avg_inference_time = round(res_avg_time.scalar() or 0.0, 2)

    # Review correction rate
    res_reviews = await db.execute(select(func.count(ReviewFeedback.id)))
    total_reviews = res_reviews.scalar() or 0

    res_corrections = await db.execute(
        select(func.count(ReviewFeedback.id)).where(
            (ReviewFeedback.corrected_label.isnot(None))
            | (ReviewFeedback.is_false_positive == True)
        )
    )
    total_corrections = res_corrections.scalar() or 0

    correction_rate = round((total_corrections / total_reviews * 100), 2) if total_reviews > 0 else 0.0

    return {
        "total_inspections": total_inspections,
        "total_defects": total_defects,
        "defect_rate": defect_rate,
        "avg_inference_time_ms": avg_inference_time,
        "review_correction_rate": correction_rate,
    }


async def get_defect_trends(db: AsyncSession, days: int = 30) -> list[dict]:
    """Get daily defect counts grouped by defect type."""
    stmt = (
        select(
            cast(DefectRecord.created_at, Date).label("date"),
            DefectRecord.defect_type,
            func.count(DefectRecord.id).label("count"),
        )
        .group_by("date", DefectRecord.defect_type)
        .order_by("date")
    )
    res = await db.execute(stmt)
    rows = res.all()

    return [
        {"date": str(row.date), "defect_type": row.defect_type, "count": row.count}
        for row in rows
    ]


async def get_severity_distribution(db: AsyncSession) -> list[dict]:
    """Get defect counts grouped by severity."""
    stmt = (
        select(DefectRecord.severity, func.count(DefectRecord.id).label("count"))
        .group_by(DefectRecord.severity)
    )
    res = await db.execute(stmt)
    rows = res.all()

    return [{"severity": row.severity, "count": row.count} for row in rows]
