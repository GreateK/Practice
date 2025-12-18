from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, teachers, common, admins, schedule, attendance

app = FastAPI()

origins = [
    "http://127.0.0.1:5501",
    "http://localhost:5501",
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://127.0.0.1:5174",
    "http://localhost:5174",
    "http://localhost:3000",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, tags=["auth"])
app.include_router(teachers.router, tags=["teachers_abilities"])
app.include_router(admins.router, tags=["admins_abilities"])
app.include_router(common.router, tags=["common_abilities"])
app.include_router(schedule.router, tags=["schedule_abilities"])
app.include_router(attendance.router, tags=["attendance_abilities"])
