from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.db.models import Schedule
from app.schemas.Subjects import ScheduleCreate, ScheduleRead
from app.core.dependencies import require_teacher_or_admin

router = APIRouter(prefix="/schedule")


@router.post("/", response_model=ScheduleRead)
async def create_schedule(
    data: ScheduleCreate,
    db: AsyncSession = Depends(get_db),
    _: Schedule = Depends(require_teacher_or_admin),
):
    lesson = Schedule(**data.dict())
    db.add(lesson)
    await db.commit()
    await db.refresh(lesson)
    return lesson


@router.get("/day/{weekday}", response_model=list[ScheduleRead])
async def get_day_schedule(
    weekday: int,
    db: AsyncSession = Depends(get_db),
    _: Schedule = Depends(require_teacher_or_admin),
):
    result = await db.execute(
        select(Schedule).where(Schedule.weekday == weekday)
    )
    return result.scalars().all()


