from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.user import User
from app.models.session import MentoringSession
from app.models.message import Message
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/sessions", tags=["Chat"])

class MessageCreate(BaseModel):
    content: str

class MessagePublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    session_id: int
    sender_id: int
    content: str
    created_at: datetime

def get_chat_session(session_id: int, db: Session, user: User) -> MentoringSession:
    s = db.get(MentoringSession, session_id)
    if s is None:
        raise HTTPException(status_code=404, detail="Session not found")
    if user.id not in (s.mentor_id, s.student_id):
        raise HTTPException(status_code=403, detail="Not your session")
    if s.status != "accepted":
        raise HTTPException(status_code=400, detail="Chat is available after the session is accepted")
    return s

@router.get("/{session_id}/messages", response_model=list[MessagePublic])
def list_messages(session_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    get_chat_session(session_id, db, current_user)
    return db.query(Message).filter(Message.session_id == session_id).order_by(Message.created_at.asc()).all()

@router.post("/{session_id}/messages", response_model=MessagePublic, status_code=201)
def send_message(session_id: int, payload: MessageCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    get_chat_session(session_id, db, current_user)
    text = payload.content.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Message is empty")
    msg = Message(session_id=session_id, sender_id=current_user.id, content=text[:2000])
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg