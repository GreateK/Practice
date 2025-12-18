from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.db.models import Student, User, Teacher
from app.schemas.User import UserRead, TeacherRead
from app.core.security import get_current_user

router = APIRouter()


@router.get("/{class_id}/students/{student_id}", response_model=list[UserRead])
async def get_students_of_class(
    class_id: int,
    student_id: int,
    _: User = Depends(get_current_user),  # Просто вызов функции проверки
    db: AsyncSession = Depends(get_db),     # нам не важно значение переменной, поэтому _
):
    result = await db.execute(
        select(User)
        .join(Student)
        .where(
            Student.id == student_id,
            Student.class_id == class_id
        )
    )
    students = result.scalars().all()

    return students


@router.get("/students/{teacher_id}", response_model=list[TeacherRead])
async def get_teacher_by_id(
    teacher_id: int,
    _: User = Depends(get_current_user),  # Просто вызов функции проверки
    db: AsyncSession = Depends(get_db),     # нам не важно значение переменной, поэтому _
):
    result = await db.execute(
        select(User)
        .join(Teacher)
        .where(
            Teacher.id == teacher_id,
        )
    )
    teacher = result.scalars().all()

    return teacher
