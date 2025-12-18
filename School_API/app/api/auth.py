from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.security import get_current_user
from app.db.models import User, Student, Teacher
from app.schemas.User import StudentCreate, TeacherCreate, UserLogin, UserRead
from app.core.security import hash_password, verify_password, create_access_token
from sqlalchemy import select

router = APIRouter(prefix="/auth")



@router.post("/register/student", response_model=UserRead)
async def register_student(data: StudentCreate, session: AsyncSession = Depends(get_db)):
    # Проверка Email

    existing = await session.execute(
        select(User).where(User.email == data.email)
    )
    user = existing.scalar_one_or_none()
    if user:
        raise HTTPException(status_code=400, detail="Email already exists")
    print('Тип объекта дата -', type(data))
    print("PASSWORD RAW:", repr(data.password))
    print('Хеш пароля:', hash_password(data.password))
    # Создание User
    user = User(
        email=data.email,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        role="student",
    )
    session.add(user)
    await session.flush()  # чтобы user.id появился

    # Создание Student
    student = Student(
        user_id=user.id,
        class_id=data.class_id
    )
    session.add(student)
    await session.commit()

    return user


@router.post("/register/teacher", response_model=UserRead)
async def register_teacher(data: TeacherCreate, session: AsyncSession = Depends(get_db)):
    existing = await session.execute(
        select(User).where(User.email == data.email)
    )
    if existing.first():
        raise HTTPException(status_code=400, detail="Email already exists")

    user = User(
        email=data.email,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        role="teacher",
    )
    session.add(user)
    await session.flush()

    teacher = Teacher(user_id=user.id)
    session.add(teacher)
    await session.commit()

    return user


@router.post("/login")
async def login(
    data: UserLogin,
    response: Response,
    session: AsyncSession = Depends(get_db)
):
    result = await session.execute(
        select(User).where(User.email == data.email)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token({"user_id": user.id})

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=False,
        samesite="lax",
    )

    return {
        "message": "Logged in",
        "user": UserRead.from_orm(user),
    }



@router.post("/logout")
def logout(response: Response):
    response.delete_cookie("access_token")
    return {"message": "Logged out"}


@router.get("/me", response_model=UserRead)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user
