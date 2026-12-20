from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.user import User
from app.schemas import UserPublic

router = APIRouter(prefix="/mentors", tags=["Mentors"])

@router.get("", response_model=list[UserPublic])
def list_mentors(db: Session = Depends(get_db)):
    return db.query(User).filter(User.role == "mentor").order_by(User.name.asc()).all()
