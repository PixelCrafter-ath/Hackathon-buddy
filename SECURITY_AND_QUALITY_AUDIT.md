# Hackathon Buddy — Security, Functionality & Production Readiness Audit

**Audit Date:** 2026-12-25  
**Scope:** Full-stack inspection of `client/` and `server/`, automated unit/security/authorization tests, frontend production build, and systematic remediation of confirmed vulnerabilities.

---

## 1. Project Architecture Overview

| Layer | Technology | Key Files |
|---|---|---|
| **Frontend** | React 18, Vite 4, Tailwind CSS 3, React Router v6, Axios, Socket.IO Client, Monaco Editor | [App.jsx](file:///d:/Freelance_Work/hackathon-buddy/client/src/App.jsx), [AuthContext.jsx](file:///d:/Freelance_Work/hackathon-buddy/client/src/context/AuthContext.jsx), [api.js](file:///d:/Freelance_Work/hackathon-buddy/client/src/services/api.js), [socket.js](file:///d:/Freelance_Work/hackathon-buddy/client/src/services/socket.js) |
| **Backend** | Node.js, Express 4, Mongoose 7 (MongoDB), JWT (`jsonwebtoken`), `bcryptjs`, Socket.IO 4 | [server.js](file:///d:/Freelance_Work/hackathon-buddy/server/server.js), [auth.js](file:///d:/Freelance_Work/hackathon-buddy/server/middleware/auth.js) |
| **Database Models** | MongoDB via Mongoose (`User`, `Project`, `Message`) | [User.js](file:///d:/Freelance_Work/hackathon-buddy/server/models/User.js), [Project.js](file:///d:/Freelance_Work/hackathon-buddy/server/models/Project.js), [Message.js](file:///d:/Freelance_Work/hackathon-buddy/server/models/Message.js) |
| **Real-time** | Socket.IO default namespace (project & private chat) + `/editor` namespace | [server.js](file:///d:/Freelance_Work/hackathon-buddy/server/server.js), [editorSocket.js](file:///d:/Freelance_Work/hackathon-buddy/server/sockets/editorSocket.js) |
| **Integrations** | GitHub OAuth & Contents API, Google Gemini (`@google/generative-ai`), Hackathon scrapers/feeds | [githubController.js](file:///d:/Freelance_Work/hackathon-buddy/server/controllers/githubController.js), [aiService.js](file:///d:/Freelance_Work/hackathon-buddy/server/services/aiService.js), [hackathonController.js](file:///d:/Freelance_Work/hackathon-buddy/server/controllers/hackathonController.js) |

---

## 2. Security Audit Findings

### Critical Issues Found & Fixed

1. **CRITICAL — Unauthenticated Socket.IO Chat & Editor Namespaces + Sender Impersonation**
   - **Location:** [server.js](file:///d:/Freelance_Work/hackathon-buddy/server/server.js), [editorSocket.js](file:///d:/Freelance_Work/hackathon-buddy/server/sockets/editorSocket.js)
   - **Problem:** Neither the root chat namespace nor `/editor` verified JWTs. Any unauthenticated client could `join_room` / `join_editor` for any `projectId` or private chat `id1_id2`, read `room_history`, inject `code_update` events, and emit `send_message` with a spoofed `sender: { id, name }`.
   - **Impact:** Full confidentiality & integrity compromise of private chats, project chats, and live collaborative code rooms.
   - **Fix:** Added [socketAuth.js](file:///d:/Freelance_Work/hackathon-buddy/server/middleware/socketAuth.js) (`socketAuth` JWT verification + `authorizeRoomAccess` checking private room participant IDs and project membership), derived `sender` strictly from `socket.user`, and updated [socket.js](file:///d:/Freelance_Work/hackathon-buddy/client/src/services/socket.js) and [EditorPage.jsx](file:///d:/Freelance_Work/hackathon-buddy/client/src/pages/EditorPage.jsx) to pass JWTs on handshake.

2. **CRITICAL — GitHub Access Token Exposure in User Queries**
   - **Location:** [User.js](file:///d:/Freelance_Work/hackathon-buddy/server/models/User.js), [userController.js](file:///d:/Freelance_Work/hackathon-buddy/server/controllers/userController.js), [matchService.js](file:///d:/Freelance_Work/hackathon-buddy/server/services/matchService.js)
   - **Problem:** `githubAccessToken` was stored on `User` without `select: false`, and queries only excluded `-password`. Endpoints such as `GET /api/users/all` and `GET /api/users/:id` returned other users' GitHub OAuth tokens.
   - **Impact:** Full GitHub account & repository compromise for any user who linked GitHub.
   - **Fix:** Marked `githubAccessToken: { type: String, select: false }` in `User.js`, added `-githubAccessToken` exclusions across user/match queries, and updated [githubController.js](file:///d:/Freelance_Work/hackathon-buddy/server/controllers/githubController.js) to explicitly `.select('+githubAccessToken')` only when performing authorized repo operations.

3. **CRITICAL — GitHub OAuth `state` IDOR, `postMessage('*', ...)` Token Leak & Missing Repo Membership Checks**
   - **Location:** [githubController.js](file:///d:/Freelance_Work/hackathon-buddy/server/controllers/githubController.js), [api.js](file:///d:/Freelance_Work/hackathon-buddy/client/src/services/api.js)
   - **Problem:**
     - `githubLogin` accepted an unverified `userId` query param as `state`, allowing an attacker to link their GitHub account to any victim's `userId`.
     - `githubCallback` sent the raw `accessToken` via `window.opener.postMessage(..., '*')` using unescaped string interpolation.
     - `getFiles`, `getFile`, and `updateFile` never verified that `req.user._id` belonged to `project.createdBy` or `project.teamMembers`, allowing any authenticated user to read or overwrite files in another team's linked repository.
   - **Fix:** Signed `state` with a short-lived JWT after verifying the caller's token in `githubLogin`; validated the JWT `state` in `githubCallback`; removed `accessToken` from `postMessage` and restricted `targetOrigin` to `CLIENT_URL`; added `isProjectMember()` (`403`) and null checks (`404`) on all repo endpoints.

4. **CRITICAL — Hardcoded JWT Fallback Secret (`'secret'`)**
   - **Location:** [auth.js](file:///d:/Freelance_Work/hackathon-buddy/server/middleware/auth.js), [authController.js](file:///d:/Freelance_Work/hackathon-buddy/server/controllers/authController.js)
   - **Problem:** Both files fell back to `'secret'` if `process.env.JWT_SECRET` was missing, enabling trivial JWT forgery.
   - **Fix:** Centralized token signing/verification in [jwt.js](file:///d:/Freelance_Work/hackathon-buddy/server/utils/jwt.js), which throws immediately if `JWT_SECRET` is unset.

---

## 3. Authentication & Authorization Findings

- **Password Hashing:** `bcryptjs` with 10 salt rounds in `User.pre('save')` — **PASS**.
- **NoSQL Operator Injection in Auth (FIXED):** `authController.js` previously passed raw `req.body.email` into `User.findOne({ email })` without type checks. Now strictly validates `typeof === 'string'`, email format, and password length (`6–128`).
- **Auth Rate Limiting (FIXED):** Added sliding-window rate limiting (`30` requests / `15 min` per IP) to `/api/auth/login` and `/api/auth/register` in [routes/auth.js](file:///d:/Freelance_Work/hackathon-buddy/server/routes/auth.js).
- **Project Authorization (FIXED):** `approveJoinRequest` and `rejectJoinRequest` now return `403` (previously `401`) for non-creators, and `getProjects` masks applicant details/messages in `pendingRequests` for non-creators.
- **Token Storage (REMAINING):** JWTs are stored in `localStorage` (`hb_token`). While protected against XSS in our own React templates, migrating to `HttpOnly; Secure; SameSite=Lax` cookies is recommended for production.

---

## 4. API Security Findings

- **ReDoS / Regex Injection (FIXED):** `userController.js` (`getAllUsers`) passed unescaped `search` and `skill` query strings into `RegExp`/`$regex`. Added `escapeRegex()` in [security.js](file:///d:/Freelance_Work/hackathon-buddy/server/middleware/security.js).
- **ObjectId CastError Handling (FIXED):** Added `isValidObjectId()` checks on `:id` / `:userId` / `:projectId` params across `userController.js`, `projectController.js`, and `githubController.js` so malformed IDs return `400` instead of `500`.
- **Security Headers & Body Limits (FIXED):** Added `securityHeaders` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, removed `X-Powered-By`) and `express.json({ limit: '100kb' })` in [server.js](file:///d:/Freelance_Work/hackathon-buddy/server/server.js).
- **Public Hackathon Endpoint:** `/api/hackathons` is intentionally public for landing-page discovery; external scraping/RSS calls have no server-side cache (see Performance).

---

## 5. Socket.IO Security Findings

- **Handshake Authentication (FIXED):** `io.use(socketAuth)` and `io.of('/editor').use(socketAuth)` reject unauthenticated connections.
- **Room-Level Authorization (FIXED):** `join_room` and `join_editor` validate `authorizeRoomAccess(socket.user._id, roomId)` before joining.
- **Sender Spoofing & Cross-Room Leakage (FIXED):** `send_message` and `cursor_move` ignore client-supplied `sender`/`userId` and use `socket.user`. Added `leave_room` emission on unmount in [Chat.jsx](file:///d:/Freelance_Work/hackathon-buddy/client/src/pages/Chat.jsx) and [PrivateChat.jsx](file:///d:/Freelance_Work/hackathon-buddy/client/src/pages/PrivateChat.jsx).
- **Editor Socket URL Bug (FIXED):** [EditorPage.jsx](file:///d:/Freelance_Work/hackathon-buddy/client/src/pages/EditorPage.jsx) previously connected to relative `io('/editor')` instead of `${import.meta.env.VITE_SOCKET_URL}/editor`.

---

## 6. Frontend Findings

- **Corrupted `localStorage` Crash (FIXED):** [AuthContext.jsx](file:///d:/Freelance_Work/hackathon-buddy/client/src/context/AuthContext.jsx) now wraps `JSON.parse(saved)` in `try/catch`.
- **Stale Token on `401` (FIXED):** [api.js](file:///d:/Freelance_Work/hackathon-buddy/client/src/services/api.js) now clears `hb_token`/`hb_user` when protected endpoints return `401`.
- **Vite Production Build:** **PASS** (`vite build` transformed `2275` modules cleanly in `7.15s`).
- **Bundle Size Note:** Main JS chunk is `502.80 kB` (`150.22 kB` gzip) due to Monaco/charts; code-splitting with `React.lazy()` is recommended.

---

## 7. Backend & Database Findings

- **Race Condition on Team Approval (FIXED):** `approveJoinRequest` in [projectController.js](file:///d:/Freelance_Work/hackathon-buddy/server/controllers/projectController.js) now uses an atomic `Project.findOneAndUpdate` with `$expr: { $lt: [{ $size: '$teamMembers' }, '$maxTeamSize'] }` so concurrent approvals cannot exceed `maxTeamSize`.
- **Orphaned Project Prevention (FIXED):** `leaveProject` now prevents `createdBy` from leaving without transferring ownership (`400`).
- **Missing Pagination / Indexes (REMAINING):** `GET /api/projects` and `GET /api/users/all` currently return unbounded collections. Add `.limit()` / cursor pagination and indexes on `User.role`, `User.skills`, and `Project.createdAt`.

---

## 8. Complete Workflow & Automated Test Results

Tests were executed using Node's built-in test runner (`node --test tests/*.test.js`) in `server/` and `npm run build` in `client/`. Live MongoDB (`localhost:27017` unreachable) and external network services (GitHub OAuth, Gemini API, Devpost/Devfolio) are unavailable in this sandbox environment.

| Test / Workflow | Status | Evidence / Notes |
|---|---|---|
| JWT secret enforcement & token verification | **PASS** | `server/tests/securityAndWorkflows.test.js` (`getJwtSecret`, `signAuthToken`, `verifyAuthToken`) |
| Security headers, rate limiter, `escapeRegex`, `isValidObjectId` | **PASS** | `server/tests/securityAndWorkflows.test.js` |
| Auth NoSQL operator injection & input validation | **PASS** | `authController.login` / `register` return `400` on `{ $ne: null }`, bad email, short password |
| `protect` middleware missing/invalid token rejection | **PASS** | Returns `401` |
| Project creator authorization & invalid ObjectId checks | **PASS** | Non-creator `approve`/`reject` returns `403`; creator `leave` returns `400`; bad ID returns `400` (with `Project.findById` stubbed) |
| GitHub OAuth signed `state` & repo membership enforcement | **PASS** | Unauthenticated `githubLogin` returns `401`; forged `state` rejected; non-member `getFiles`/`updateFile` returns `403` |
| Socket.IO JWT auth & private/project room authorization | **PASS** | Missing token rejected; 3rd-party private room join & non-member project room join return `false` |
| Matching algorithm (`calculateMatchScore`, `calculateProjectScore`) | **PASS** | Deterministic 0–100 scoring & shared skills/interests verified |
| Frontend production build (`vite build`) | **PASS** | `2275` modules transformed, exit code `0` |
| Live MongoDB CRUD & concurrent DB transactions | **BLOCKED** | No MongoDB instance reachable on `localhost:27017` / no external network in sandbox |
| Live GitHub OAuth, Gemini AI, & Hackathon feed scraping | **BLOCKED** | External network access disabled in sandbox |
| Browser E2E UI tests | **NOT TESTED** | No Playwright/Cypress harness installed in repo |

---

## 9. Issues Fixed vs. Remaining

### Fixed in This Audit
- Added `server/utils/jwt.js` (removed `'secret'` JWT fallback).
- Added `server/middleware/security.js` (security headers, auth rate limiter, `escapeRegex`, `isValidObjectId`).
- Added `server/middleware/socketAuth.js` and secured both chat and `/editor` Socket.IO namespaces.
- Protected `User.githubAccessToken` with `select: false` and excluded it from user/match responses.
- Fixed GitHub OAuth `state` IDOR, `postMessage` token leak/XSS, and missing project membership checks in `githubController.js`.
- Added strict input validation & NoSQL injection guards in `authController.js` and `userController.js`.
- Added atomic `maxTeamSize` enforcement and creator-leave guard in `projectController.js`.
- Updated frontend `socket.js`, `api.js`, `AuthContext.jsx`, `EditorPage.jsx`, `Chat.jsx`, and `PrivateChat.jsx`.
- Added `server/tests/securityAndWorkflows.test.js` (`8/8` passing).

### Remaining Recommendations
1. **LOW/MEDIUM:** Migrate JWT storage from `localStorage` to `HttpOnly; Secure; SameSite=Lax` cookies with CSRF protection.
2. **MEDIUM:** Add pagination (`page`, `limit`) to `/api/projects`, `/api/users/all`, and chat history.
3. **MEDIUM:** Add in-memory/Redis caching (e.g., 5–10 min TTL) for `/api/hackathons` external feeds.
4. **LOW:** Add route-level `React.lazy()` code-splitting in `client/src/App.jsx` to reduce the `502.80 kB` main bundle.
5. **QA:** Run full live-DB integration tests against a staging MongoDB instance and add Playwright E2E tests for Registration → Login → Project → Chat → Editor flows.

