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
- Persistent session messaging API and frontend chat component with periodic refresh.
- Accepted-session workspace join links.
- Authenticated session WebSocket relays for code updates and cursor-position events between connected participants. The UI currently displays the latest remote cursor line/column as text rather than a Monaco remote-caret decoration.
- Initial WebRTC peer-to-peer audio/video and screen-sharing controls; reliable connectivity may require TURN configuration and further testing.
- Monaco-based code workspace with session-scoped code broadcasts. Code execution is not implemented.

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

## 9. Manual Verification Status

The project owner has manually confirmed that the deployed frontend and backend open and that the following core workflows work in the current hosted build:
- Student/mentor registration and login.
- Student session booking and mentor accept/reject workflow.

The following areas should be demonstrated separately before claiming full end-to-end verification: messaging, two-user WebSocket code/cursor collaboration, WebRTC audio/video and screen sharing, and behavior on restrictive networks. Deployment status alone is not a substitute for these checks.

## 10. Screenshots and Demonstration
Screenshots and a recorded demo should be added after running the application in a browser. Suggested captures:
1. Landing page and account registration.
2. Mentor listing and student session request.
3. Mentor session management view.
4. Messaging interface.
5. Code workspace.

**Demo video:** Not yet supplied. Add the final recording URL here when available.

## 11. Deployment
A Render Blueprint configuration is included in `render.yaml` for a PostgreSQL database, FastAPI backend, and Next.js frontend. The Render account currently has configured frontend and backend services, and their latest deployments were reported as live by Render.

- Frontend URL: https://mentor-platform-web.onrender.com
- Backend URL: https://mentor-platform-api-b6lg.onrender.com
- API documentation: https://mentor-platform-api-b6lg.onrender.com/docs
- Backend health: https://mentor-platform-api-b6lg.onrender.com/health

These links establish deployed service endpoints, not proof that every application workflow has passed end-to-end browser testing.

## 12. Limitations and Future Scope
The current repository is an MVP. Remote cursor positions are relayed and displayed as line/column text, but a visual remote caret is not implemented. Sandboxed code execution, production-grade WebRTC signaling/TURN reliability, email verification, password reset, moderation, rate limiting, automated test coverage, and production security hardening remain future work. Session code sharing uses an in-memory WebSocket room and therefore needs a multi-instance-safe pub/sub layer before horizontal scaling. Review token storage, CORS configuration, and database migrations before production use.

## 13. Conclusion
MentorLink demonstrates a foundation for a one-to-one mentoring platform. The current MVP covers role-based access, mentor discovery, session workflow, messaging endpoints/interface, and an individual code editor. Further end-to-end testing, screenshots, and a demo recording are still needed before presenting it as a complete submission. The hosted MVP URLs are listed above, but deployment alone does not establish that every workflow is production-ready.

## Repository
[GitHub — MentorLink](https://github.com/manaswimadhavi2125-debug/MentorLink)
