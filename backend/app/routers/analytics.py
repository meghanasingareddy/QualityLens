from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.analytics_service import (
    get_summary_stats,
    get_defect_trends,
    get_severity_distribution,
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/summary")
async def analytics_summary(db: AsyncSession = Depends(get_db)):
    """Get high-level summary KPIs for dashboard."""
    return await get_summary_stats(db)


@router.get("/defect-trends")
async def analytics_defect_trends(
    days: int = Query(30, ge=1, le=365),
    db: AsyncSession = Depends(get_db),
):
    """Get daily defect counts grouped by type."""
    return await get_defect_trends(db, days)


@router.get("/severity-distribution")
async def analytics_severity_distribution(db: AsyncSession = Depends(get_db)):
    """Get defect counts grouped by severity level."""
    return await get_severity_distribution(db)
