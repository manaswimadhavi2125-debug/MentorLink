# MentorLink — Project Report

## 1. Introduction
MentorLink is a full-stack web application MVP that connects students with mentors for one-to-one learning. It provides role-based accounts, mentor discovery, mentoring-session requests and status management, a messaging interface, and a browser-based code workspace.

## 2. Problem Statement and Research
Students can find it difficult to identify suitable mentors and coordinate focused learning sessions. MentorLink addresses this by bringing mentor discovery, session requests, and learning tools into one web application. This report describes the implemented MVP and distinguishes it from proposed future enhancements.

## 3. Objectives
- Provide separate student and mentor account roles.
- Allow students to browse mentors and request sessions.
- Allow mentors to review and accept or reject session requests.
- Allow students to cancel eligible requests or accepted sessions.
- Provide a messaging interface and a code workspace for learning activities.

## 4. Use Cases
| Actor | Use case |
|---|---|
| Student | Register, sign in, browse mentors, request a session, view sessions, cancel an eligible session, use the code workspace |
| Mentor | Register, sign in, view assigned session requests, accept or reject requests, use the messaging interface |
| Visitor | View the landing page and create an account |

## 5. Technology Stack
- **Frontend:** Next.js 14, React 18, TypeScript, Tailwind CSS
- **Code editor:** Monaco Editor through `@monaco-editor/react`
- **Backend:** Python, FastAPI, Uvicorn
- **Database layer:** SQLAlchemy; PostgreSQL supported, with local SQLite fallback as described in the README
- **Authentication:** JWT access tokens and Argon2 password hashing
- **Deployment configuration:** Render Blueprint (`render.yaml`)

## 6. System Architecture
The Next.js frontend calls the FastAPI REST API. The API validates input, authenticates users, applies student/mentor role checks, and stores user, session, and message data through SQLAlchemy. The API exposes interactive OpenAPI documentation at `/docs` when running.

## 7. Implemented Features
- Student and mentor registration and login.
- Password hashing and JWT-based authenticated API requests.
- Mentor directory endpoint.
- Session request creation and per-user session listing.
- Mentor accept/reject actions and student cancellation.
- Persistent session messaging API and frontend chat component with periodic refresh.\n- Accepted-session workspace join links.\n- Initial WebRTC peer-to-peer audio/video and screen-sharing controls; reliable connectivity may require TURN configuration.
- Monaco-based code workspace (standalone editor; not synchronized collaborative editing).

## 8. API Overview
- `GET /health` — service health check.
- `POST /auth/register` — create an account.
- `POST /auth/login` — authenticate and receive an access token.
- `GET /auth/me` — retrieve the authenticated user.
- `GET /mentors` — list mentors.
- `POST /sessions` — request a mentoring session (student).
- `GET /sessions/me` — list the signed-in user's sessions.
- `PATCH /sessions/{id}/accept` and `/reject` — mentor session decisions.
- `PATCH /sessions/{id}/cancel` — student cancellation.

## 9. Screenshots and Demonstration
Screenshots and a recorded demo should be added after running the application in a browser. Suggested captures:
1. Landing page and account registration.
2. Mentor listing and student session request.
3. Mentor session management view.
4. Messaging interface.
5. Code workspace.

**Demo video:** Not yet supplied. Add the final recording URL here when available.

## 10. Deployment
A Render Blueprint configuration is included in `render.yaml` for a PostgreSQL database, FastAPI backend, and Next.js frontend. A configuration file is not proof of a completed deployment. Public deployment URLs must be added here only after the services are deployed and smoke-tested.

- Frontend URL: Pending deployment.
- Backend URL: Pending deployment.
- API documentation: `<backend-url>/docs` after deployment.

## 11. Limitations and Future Scope
The current repository is an MVP. Cursor-position synchronization, sandboxed code execution, production-grade WebRTC signaling/TURN reliability, email verification, password reset, moderation, rate limiting, automated test coverage, and production security hardening remain future work. Session code sharing uses an in-memory WebSocket room and therefore needs a multi-instance-safe pub/sub layer before horizontal scaling. Review token storage, CORS configuration, and database migrations before production use.

## 12. Conclusion
MentorLink demonstrates a foundation for a one-to-one mentoring platform. The current MVP covers role-based access, mentor discovery, session workflow, messaging endpoints/interface, and an individual code editor. Further testing, screenshots, a demo recording, and verified hosting are needed before presenting it as a fully deployed production system.

## Repository
[GitHub — MentorLink](https://github.com/manaswimadhavi2125-debug/MentorLink)
