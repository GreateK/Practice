from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.schemas.Subjects import AttendanceRead, AttendanceCreate
from app.db.models import Attendance

from app.db.session import get_db
from app.core.dependencies import require_teacher_or_admin

router = APIRouter(prefix="/attendance")


@router.post("/mark")
async def mark_attendance(
    data: AttendanceCreate,
    db: AsyncSession = Depends(get_db),
    user = Depends(require_teacher_or_admin),
):
    attendance = Attendance(
        **data.dict(),
        teacher_id=user.teacher_profile.id if user.role == "teacher" else None
    )
    db.add(attendance)
    await db.commit()
    await db.refresh(attendance)
    return attendance
