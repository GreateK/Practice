from pydantic import BaseModel, EmailStr, field_validator, Field
from typing import Optional, List
from datetime import datetime, date
import enum


class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str

class StudentCreate(UserCreate):
    class_id: int

class TeacherCreate(UserCreate):
    pass  # ничего не меняется, просто наследуем


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserRead(UserBase):
    id: int
    role: str

    model_config = {
        "from_attributes": True
    }


class ScheduleCreate(BaseModel):
    class_id: int
    subject_id: int
    weekday: int        # 1–7
    lesson_number: int  # 1–8


class ScheduleRead(ScheduleCreate):
    id: int


class GradeCreate(BaseModel):
    student_id: int
    subject_id: int
    grade: int
    lesson_date: date
    comment: Optional[str] = None


class GradeRead(GradeCreate):
    id: int
    teacher_id: int


class AttendanceCreate(BaseModel):
    student_id: int
    subject_id: int
    status: str        # present / absent
    lesson_date: date


class AttendanceRead(AttendanceCreate):
    id: int
    teacher_id: int
    