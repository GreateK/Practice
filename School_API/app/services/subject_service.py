# app/services/subject_service.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.models import Subject, Student, Teacher, User, Class


# Сервис доступа к спискам предметов разных пользователей
async def get_subjects_for_user(
    user: User,
    db: AsyncSession
):
    if user.role == "admin":
        return await get_all_subjects(db)

    if user.role == "teacher":
        return await get_subjects_for_teacher(user.id, db)

    if user.role == "student":
        return await get_subjects_for_student(user.id, db)

    return []


async def get_all_subjects(db: AsyncSession):
    result = await db.execute(select(Subject))
    return result.scalars().all()


async def get_subjects_for_teacher(user_id: int, db: AsyncSession):
    result = await db.execute(
        select(Subject)
        .join(Teacher)
        .where(Teacher.user_id == user_id)
    )
    return result.scalars().all()


async def get_subjects_for_student(user_id: int, db: AsyncSession):
    result = await db.execute(
        select(Subject)
        .join(Teacher)
        .join(Class)
        .join(Student)
        .where(Student.user_id == user_id)
    )
    return result.scalars().all()


# Сервис для создания дисциплины
async def create_subject():
    pass