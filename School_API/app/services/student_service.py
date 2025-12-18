# app/services/student_service.py
from app.db.models import User, Student
from app.core.security import hash_password
from app.schemas.User import StudentCreate, StudentUpdate
from sqlalchemy.ext.asyncio import AsyncSession


async def create_student(data: StudentCreate, db: AsyncSession):
    user = User(
        email=data.email,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        role="student",
    )
    db.add(user)
    await db.flush()

    student = Student(
        user_id=user.id,
        class_id=data.class_id
    )
    db.add(student)
    await db.commit()

    return student


async def update_student(
    student: Student,
    data: StudentUpdate,
    db: AsyncSession,
) -> Student:

    if data.full_name is not None:
        user = await db.get(User, student.user_id)
        user.full_name = data.full_name

    if data.class_id is not None:
        student.class_id = data.class_id

    await db.commit()
    return student
