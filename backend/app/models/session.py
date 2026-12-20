
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.user import User
from app.models.session import MentoringSession
from app.schemas import SessionCreate, SessionPublic
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/sessions", tags=["Mentoring Sessions"])


# Student requests a session
@router.post("", response_model=SessionPublic, status_code=201)
def create_session(
    payload: SessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Only students can request sessions")

    mentor = db.get(User, payload.mentor_id)

    if mentor is None or mentor.role != "mentor":
        raise HTTPException(status_code=404, detail="Mentor not found")

    session = MentoringSession(
        topic=payload.topic.strip(),
        scheduled_at=payload.scheduled_at,
        mentor_id=mentor.id,
        student_id=current_user.id,
        status="requested"
    )

    db.add(session)
    db.commit()
    db.refresh(session)

    return session


# Student and mentor view their sessions
@router.get("/me", response_model=list[SessionPublic])
def my_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(MentoringSession)

    if current_user.role == "mentor":
        query = query.filter(MentoringSession.mentor_id == current_user.id)
    else:
        query = query.filter(MentoringSession.student_id == current_user.id)

    return query.order_by(MentoringSession.scheduled_at.asc()).all()


# Mentor accepts a session
@router.patch("/{session_id}/accept", response_model=SessionPublic)
def accept_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "mentor":
        raise HTTPException(status_code=403, detail="Only mentors can accept sessions")

    session = db.get(MentoringSession, session_id)

    if session is None or session.mentor_id != current_user.id:
        raise HTTPException(status_code=404, detail="Session not found")

    if session.status != "requested":
        raise HTTPException(status_code=400, detail="Session is not awaiting approval")

    session.status = "accepted"
    db.commit()
    db.refresh(session)

    return session


# Mentor rejects a session
@router.patch("/{session_id}/reject", response_model=SessionPublic)
def reject_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "mentor":
        raise HTTPException(status_code=403, detail="Only mentors can reject sessions")

    session = db.get(MentoringSession, session_id)

    if session is None or session.mentor_id != current_user.id:
        raise HTTPException(status_code=404, detail="Session not found")

    if session.status != "requested":
        raise HTTPException(status_code=400, detail="Session is not awaiting approval")

    session.status = "rejected"
    db.commit()
    db.refresh(session)

    return session


# Student cancels a session
@router.patch("/{session_id}/cancel", response_model=SessionPublic)
def cancel_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Only students can cancel sessions")

    session = db.get(MentoringSession, session_id)

    if session is None or session.student_id != current_user.id:
        raise HTTPException(status_code=404, detail="Session not found")

    if session.status not in ["requested", "accepted"]:
        raise HTTPException(status_code=400, detail="This session cannot be cancelled")

    session.status = "cancelled"
    db.commit()
    db.refresh(session)

    return session
