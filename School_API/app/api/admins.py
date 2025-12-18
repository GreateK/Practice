from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
import app.services.student_service as student_service

from app.db.session import get_db
from app.db.models import Student, User, Teacher
from app.core.dependencies import require_role
from app.schemas.User import (
    StudentCreate,
    StudentRead,
    StudentUpdate,
    StudentRemoveResponse,
    TeacherRead)

router = APIRouter()


@router.post("/students")
async def create_student(
    data: StudentCreate,
    _: User = Depends(require_role('admin')),  # Проверка прав админа
    db: AsyncSession = Depends(get_db),
):
    return await student_service.create_student(data, db)


@router.put("/{student_id}", response_model=StudentRead)
async def update_student_profile(
    student_id: int,
    data: StudentUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_role('admin')),
):
    result = await db.execute(
        select(Student)
        .where(Student.id == student_id)
        .options(selectinload(Student.user))
    )
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if data.class_id is not None:
        student.class_id = data.class_id

    if data.full_name is not None:
        student.user.full_name = data.full_name

    if data.email is not None:
        student.user.email = data.email

    await db.commit()
    await db.refresh(student)

    return StudentRead(
        id=student.id,
        class_id=student.class_id,
        email=student.user.email,
        full_name=student.user.full_name,
    )


@router.delete(
    "/{student_id}/remove-from-class",
    response_model=StudentRemoveResponse
)
async def remove_student_from_class(
    student_id: int,
    db: AsyncSession = Depends(get_db),
    _: None = Depends(require_role('admin')),
):
    result = await db.execute(
        select(Student).where(Student.id == student_id)
    )
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    if student.class_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Student is not assigned to any class"
        )

    student.class_id = None
    await db.commit()

    return StudentRemoveResponse(
        student_id=student.id
    )


@router.get("/teachers_list", response_model=list[TeacherRead])
async def get_teachers_list(
    _: User = Depends(require_role('admin')),  # Просто вызов функции проверки
    db: AsyncSession = Depends(get_db),        # нам не важно значение переменной, поэтому _
):
    result = await db.execute(
        select(User)
        .join(Teacher)
    )
    teachers = result.scalars().all()

    return teachers
