from pydantic import BaseModel, EmailStr, field_validator, Field
from typing import Optional, List
from datetime import datetime
import enum


class UserBase(BaseModel):
    email: EmailStr
    full_name: str


class UserCreate(UserBase):
    password: str


class StudentCreate(UserCreate):
    class_id: int


class StudentRead(UserBase):
    class_id: int

    model_config = {
        "from_attributes": True
    }


class StudentUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    class_id: Optional[int] = None


class StudentRemoveResponse(BaseModel):
    student_id: int


class TeacherCreate(UserCreate):
    pass  # ничего не меняется, просто наследуем


class TeacherRead(UserBase):
    pass

    model_config = {
        "from_attributes": True
    }


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserRead(UserBase):
    id: int
    role: str

    model_config = {
        "from_attributes": True
    }
