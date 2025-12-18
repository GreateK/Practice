from sqlalchemy import Column, Integer, String, Text, DateTime, Date, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base
from pydantic import BaseModel


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(Text, nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)
    created_at = Column(DateTime(timezone=False), server_default=func.now())

    teacher_profile = relationship("Teacher", uselist=False, back_populates="user")
    student_profile = relationship("Student", uselist=False, back_populates="user")


class Teacher(Base):
    __tablename__ = "teachers"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)

    user = relationship("User", back_populates="teacher_profile")
    classes = relationship("Class", back_populates="class_teacher")
    subjects = relationship("Subject", back_populates="teacher")
    grades = relationship("Grade", back_populates="teacher")
    attendance_records = relationship("Attendance", back_populates="teacher")


class Class(Base):
    __tablename__ = "classes"

    id = Column(Integer, primary_key=True)
    name = Column(String(20), nullable=False)
    class_teacher_id = Column(Integer, ForeignKey("teachers.id"))

    class_teacher = relationship("Teacher", back_populates="classes")
    students = relationship("Student", back_populates="class_")
    schedule = relationship("Schedule", back_populates="class_")


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    class_id = Column(Integer, ForeignKey("classes.id"))

    user = relationship("User", back_populates="student_profile")
    class_ = relationship("Class", back_populates="students")
    grades = relationship("Grade", back_populates="student")
    attendance_records = relationship("Attendance", back_populates="student")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False)
    teacher_id = Column(Integer, ForeignKey("teachers.id"))

    teacher = relationship("Teacher", back_populates="subjects")
    schedule = relationship("Schedule", back_populates="subject")
    grades = relationship("Grade", back_populates="subject")
    attendance_records = relationship("Attendance", back_populates="subject")


class Schedule(Base):
    __tablename__ = "schedule"

    id = Column(Integer, primary_key=True)
    class_id = Column(Integer, ForeignKey("classes.id"))
    subject_id = Column(Integer, ForeignKey("subjects.id"))
    weekday = Column(Integer)
    lesson_number = Column(Integer)

    class_ = relationship("Class", back_populates="schedule")
    subject = relationship("Subject", back_populates="schedule")


class Grade(Base):
    __tablename__ = "grades"

    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    subject_id = Column(Integer, ForeignKey("subjects.id"))
    teacher_id = Column(Integer, ForeignKey("teachers.id"))
    grade = Column(Integer)
    lesson_date = Column(Date, nullable=False)
    comment = Column(Text)

    student = relationship("Student", back_populates="grades")
    subject = relationship("Subject", back_populates="grades")
    teacher = relationship("Teacher", back_populates="grades")


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    subject_id = Column(Integer, ForeignKey("subjects.id"))
    teacher_id = Column(Integer, ForeignKey("teachers.id"))
    status = Column(String(20))
    lesson_date = Column(Date, nullable=False)

    student = relationship("Student", back_populates="attendance_records")
    subject = relationship("Subject", back_populates="attendance_records")
    teacher = relationship("Teacher", back_populates="attendance_records")
