from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import Base, engine
from app.models.user import User
from app.models.session import MentoringSession  # noqa: F401 - registers models
from app.routers import auth, mentors, sessions
from app.models.message import Message  # noqa: F401
from app.routers import messages, realtime

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Mentor–Student Platform API",
    description="API for one-to-one mentoring, mentor discovery and session requests.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins if "*" not in settings.allowed_origins else ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(mentors.router)
app.include_router(sessions.router)
app.include_router(messages.router)
app.include_router(realtime.router)

@app.get("/", tags=["Status"])
def home():
    return {"message": "Welcome to Mentor–Student Platform", "status": "running"}

@app.get("/health", tags=["Status"])
def health():
    return {"status": "healthy"}
