from fastapi import Depends, HTTPException, status
from app.core.security import get_current_user
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.models import User, Student, Teacher, Class
from app.db.session import get_db


# Универсальная проверка роли пользователя
def require_role(*roles: str):
    def role_checker(
        user: User = Depends(get_current_user)
    ) -> User:
        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Недостаточные права доступа"
            )
        return user

    return role_checker


# Проверка на то, админ ли или учитель пользователь
def require_teacher_or_admin(
    user: User = Depends(get_current_user),
) -> User:
    if user.role not in ("teacher", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only teacher or admin allowed"
        )
    return user


# Функция проверки того, что учитель ведет у этого класса
async def teacher_owns_class(
    class_id: int,
    teacher_user: User = Depends(require_role('teacher')),
    db: AsyncSession = Depends(get_db),
):
    # Получаем профиль учителя
    result = await db.execute(
        select(Teacher).where(Teacher.user_id == teacher_user.id)
    )
    teacher = result.scalar_one_or_none()

    if not teacher:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Профиль пользователя не найден",
        )

    # Проверяем, что учитель ведет у этого класса
    result = await db.execute(
        select(Class).where(
            Class.id == class_id,
            Class.class_teacher_id == teacher.id,
        )
    )
    class_ = result.scalar_one_or_none()

    if not class_:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You have no access to this class",
        )

    return teacher


async def can_update_student(
    student_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    student = await db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if user.role == "admin":
        return student

    if user.role == "student" and student.user_id == user.id:
        return student

    raise HTTPException(status_code=403, detail="Not enough permissions")
