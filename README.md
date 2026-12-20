# Mentor–Student Platform (MVP Starter)

A full-stack starter for a one-to-one mentoring platform.

## Included
- FastAPI backend with JWT authentication and hashed passwords
- Student and mentor roles
- PostgreSQL database with SQLAlchemy
- Mentor directory
- Student session booking and session lists
- Next.js + TypeScript + Tailwind frontend
- Monaco code workspace with session-scoped code and cursor-position broadcasts over an authenticated FastAPI WebSocket (no code execution)
- Accepted-session workspace join links and an initial peer-to-peer WebRTC video/screen-sharing interface
- Render Blueprint (`render.yaml`)
- Environment examples and Git ignore rules

## Important scope note
This is a working MVP foundation, not a finished production platform. Code and cursor-position events are relayed to the other connected participant over an authenticated WebSocket. The current cursor UI displays the latest remote line and column as text; it does not render a remote caret decoration. Code execution is not implemented. WebRTC uses a basic peer-to-peer signaling flow and a public STUN server; a TURN service and broader cross-network testing are needed for reliable production calls. Session chat messages are stored by the API and refreshed by polling. Email verification, password reset, moderation, rate limiting, automated tests and production security hardening remain outstanding.

## Requirements
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+ (or a hosted PostgreSQL database)
- Git

## 1. Run the backend locally

Open a terminal in `backend/`.

### Windows Command Prompt
```bat
py -3.11 -m venv venv
venv\Scripts\activate.bat
python -m pip install -r requirements.txt
copy .env.example .env
```

Edit `backend/.env` and set a strong `SECRET_KEY` and your PostgreSQL `DATABASE_URL`.
Example:
```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/mentor_platform
SECRET_KEY=replace-this-with-a-long-random-secret
ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=http://localhost:3000
```

Create a database named `mentor_platform` in pgAdmin, then run:
```bat
uvicorn app.main:app --reload
```
Backend: http://127.0.0.1:8000
API docs: http://127.0.0.1:8000/docs

If PostgreSQL is not ready yet, the backend defaults to a local SQLite file so you can still test the app. Change `DATABASE_URL` to PostgreSQL when ready.

## 2. Run the frontend locally

Open a second terminal in `frontend/`.
```bat
npm install
copy .env.local.example .env.local
npm run dev
```
Open http://localhost:3000

The frontend expects the backend at `http://127.0.0.1:8000` by default.

## 3. First use
1. Open the frontend.
2. Register one account with role `mentor`.
3. Register another account with role `student` using a different email.
4. Sign in as the student and book a session with the mentor.
5. Open an accepted session and use **Join session workspace** to share code and cursor-position events and access the initial WebRTC call controls. Both participants must join the same accepted session. The workspace also works in personal mode without a session.

## 4. GitHub repository

The project is already committed to the following repository:

https://github.com/manaswimadhavi2125-debug/MentorLink

The repository contains the `frontend/` and `backend/` source folders, this README, the project report, and the Render Blueprint. Keep `.env`, passwords, API keys, and database credentials out of GitHub. `.gitignore` is included to protect local environment files.

## 5. Deployment on Render

The repository includes `render.yaml`. The currently configured Render services are linked below in the submission section. Render is configured for automatic deployment from the `main` branch. If deployment configuration is changed, verify the new deployment and test the affected workflows before submission.

For a fresh deployment, configure the backend `DATABASE_URL`, a strong `SECRET_KEY`, exact `CORS_ORIGINS`, and the frontend `NEXT_PUBLIC_API_URL`. The frontend API URL is embedded at build time, so changing it requires a new frontend build.

## API overview
- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /mentors`
- `POST /sessions` (student only)
- `GET /sessions/me` (signed-in user)

Interactive API docs: `/docs`.

## Before real users
- Use secure, production-grade session/token storage (prefer HttpOnly secure cookies)
- Add rate limiting, email verification, password reset and audit logging
- Add authorization tests and automated tests
- Configure exact CORS origins
- Add privacy policy, terms and data deletion workflow
- Add a rendered remote cursor decoration, implement sandboxed code execution, harden WebRTC with TURN and signaling tests, and review chat polling/media permissions
- Review database backups, monitoring and deployment security

## Internship submission documentation

- [Project report](PROJECT_REPORT.md) — introduction, problem statement, use cases, architecture, technology stack, implemented features, limitations, and conclusion.
- Screenshots and demo recording: genuine screenshots and a recorded demo still need to be added; they are not included in this repository yet.


## Submission checklist

Before submitting, open the deployed frontend and capture genuine screenshots of the landing page, student/mentor registration or login, mentor directory, session request/management, messaging, and workspace. Do not use mock screenshots as proof of a working feature. If a workflow cannot be demonstrated, describe it as pending rather than claiming it is complete.

- [ ] Verify student registration and login.
- [ ] Verify mentor registration and login with a separate account.
- [ ] Verify mentor discovery and a session request.
- [ ] Verify mentor accept/reject and student session view.
- [ ] Verify messaging and shared workspace with two signed-in participants.
- [ ] Verify video calling on the network/devices available; TURN may be required.
- [ ] Add genuine screenshots and a short demo recording link to the project report.
- [ ] Recheck all deployment links immediately before submission.

## Verified deployment links

- Frontend: https://mentor-platform-web.onrender.com
- Backend: https://mentor-platform-api-b6lg.onrender.com
- API documentation: https://mentor-platform-api-b6lg.onrender.com/docs
- Backend health endpoint: https://mentor-platform-api-b6lg.onrender.com/health

The Render services are configured for automatic deployment from the `main` branch. These URLs identify the configured services; test account creation, login, session workflows, chat, WebSocket collaboration and video calling in a real browser before treating the whole application as acceptance-tested.

## Current project status

This repository contains a deployed MVP. Student/mentor accounts, session request and decision workflows, persistent chat API, a Monaco editor, authenticated session WebSocket broadcasts for code and cursor-position events, and an initial WebRTC video/screen-sharing interface are present. Code execution, a rendered remote caret, robust TURN-backed calls, automated end-to-end tests, screenshots and a demo recording are not complete. Review [PROJECT_REPORT.md](PROJECT_REPORT.md) before submission.
