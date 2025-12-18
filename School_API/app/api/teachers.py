from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.db.models import Student, User
from app.core.security import get_current_user
from app.core.dependencies import teacher_owns_class, require_role
from app.schemas.User import UserRead

router = APIRouter(prefix="/teacher")


@router.get("/{class_id}/students", response_model=list[UserRead])
async def get_students_of_class(
    class_id: int,
    _: User = Depends(teacher_owns_class),  # Просто вызов функции проверки
    db: AsyncSession = Depends(get_db),     # нам не важно значение переменной, поэтому _
):
    result = await db.execute(
        select(User)
        .join(Student)
        .where(Student.class_id == class_id)
    )
    students = result.scalars().all()

    return students



