from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
import jwt
from jwt import InvalidTokenError
from app.core.config import settings
from app.db.database import SessionLocal
from app.models.user import User
from app.models.session import MentoringSession

router = APIRouter()
rooms: dict[int, set[WebSocket]] = {}

@router.websocket("/ws/sessions/{session_id}")
async def session_realtime(websocket: WebSocket, session_id: int, token: str = ""):
    await websocket.accept()
    db: Session = SessionLocal()
    try:
        try:
            payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
            user_id = int(payload.get("sub", "0"))
        except (InvalidTokenError, ValueError, TypeError):
            await websocket.close(code=4401, reason="Sign in required")
            return
        user = db.get(User, user_id)
        session = db.get(MentoringSession, session_id)
        if user is None or session is None or user.id not in (session.student_id, session.mentor_id):
            await websocket.close(code=4403, reason="Not a participant in this session")
            return
        if session.status != "accepted":
            await websocket.close(code=4403, reason="Session must be accepted first")
            return
        room = rooms.setdefault(session_id, set())
        room.add(websocket)
        await websocket.send_json({"type": "presence", "message": "Connected to the live session"})
        while True:
            message = await websocket.receive_json()
            if not isinstance(message, dict) or message.get("type") not in {"code", "signal", "chat", "cursor"}:
                continue
            message["sender_id"] = user.id
            for peer in list(room):
                if peer is not websocket:
                    try:
                        await peer.send_json(message)
                    except Exception:
                        room.discard(peer)
    except WebSocketDisconnect:
        pass
    finally:
        if session_id in rooms:
            rooms[session_id].discard(websocket)
            if not rooms[session_id]:
                rooms.pop(session_id, None)
        db.close()
