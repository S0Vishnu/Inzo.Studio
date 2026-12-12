# Admin portal guide

The Inzo.Studio admin portal lets authenticated users manage **services** (What we do), **portfolio projects** (Recent Works), and **client stories** shown on the homepage. The public site reads stories from the API; only signed-in admins can create, update, or delete them.

This document covers setup, how authentication works, API usage, and how to extend the portal safely.

## Quick start

### 1. Environment

Copy `.env.example` to `.env` in the project root and set at least:

| Variable | Purpose |
|----------|---------|
| `JWT_SECRET` | Signs login tokens. Use a long random string in production. |
| `ADMIN_USERNAME` | Initial admin username (used only when the database has **no** admin user yet). |
| `ADMIN_PASSWORD` | Initial admin password (same seeding rule). |
| `PORT` | API port (default `3001`). |
| `DATABASE_PATH` | Optional. SQLite file path (Docker uses `/data/data.sqlite`). |

Contact email variables (`SMTP_*`, `CONTACT_*`) are unrelated to admin login; they power the public contact form.

### 2. Run locally

```bash
npm install
npm run dev
```

- Public site: [http://127.0.0.1:5173](http://127.0.0.1:5173)
- API (proxied through Vite): `/api/*` → `http://localhost:3001`
- Admin login: [http://127.0.0.1:5173/admin/login](http://127.0.0.1:5173/admin/login)
- Admin dashboard: [http://127.0.0.1:5173/admin](http://127.0.0.1:5173/admin)

### 3. First sign-in

On first server start, `server/db.js` creates **one** admin row if the `admin_users` table is empty:

- Username: `ADMIN_USERNAME` or `admin`
- Password: `ADMIN_PASSWORD` or `changeme`

**Important:** Changing `ADMIN_PASSWORD` in `.env` later does **not** reset an existing password. The env vars apply only at initial seed. To rotate credentials, update the hash in SQLite or add a password-change flow (see [Changing the admin password](#changing-the-admin-password)).

### 4. Production

```bash
npm run build
NODE_ENV=production npm start
```

The Express server serves `dist/` and the SPA; admin routes live at `/admin/login` and `/admin` on the same origin as the API.

Docker:

```bash
docker compose up -d app
```

Set `JWT_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD` via compose env or an `.env` file next to `docker-compose.yml`. Persist data with the `inzo-data` volume (`DATABASE_PATH=/data/data.sqlite`).

---

## Architecture

```mermaid
flowchart LR
  subgraph browser [Browser]
    Login["/admin/login"]
    Dash["/admin"]
    Landing["/ Client Stories"]
  end
  subgraph api [Express API :3001]
    Auth["POST /api/auth/login"]
    Me["GET /api/auth/me"]
    StoriesPub["GET /api/stories"]
    StoriesAdmin["/api/admin/stories"]
  end
  subgraph data [SQLite]
    Users[(admin_users)]
    Stories[(client_stories)]
  end
  Login --> Auth
  Dash --> Me
  Dash --> StoriesAdmin
  Landing --> StoriesPub
  Auth --> Users
  Me --> Users
  StoriesPub --> Stories
  StoriesAdmin --> Stories
```

### Frontend routes

Defined in `src/App.jsx`:

| Path | Component | Access |
|------|-----------|--------|
| `/admin/login` | `AdminLogin.jsx` | Public |
| `/admin` | `AdminDashboard.jsx` | Client-side guard (redirects if no valid token) |

There is **no** server-side route guard for `/admin` HTML; protection is JWT on **API** routes plus the dashboard calling `GET /api/auth/me` on load.

### Key files

| Area | Files |
|------|--------|
| Login UI | `src/pages/AdminLogin.jsx` |
| Dashboard UI | `src/pages/AdminDashboard.jsx` |
| API client + token storage | `src/api.js` (`localStorage` key `inzo_admin_token`) |
| Styles | `src/index.css` (`.admin-*` classes) |
| Auth + middleware | `server/auth.js` |
| DB + seeding | `server/db.js` |
| HTTP routes | `server/index.js` |
| Dev proxy | `vite.config.js` (`/api` → port 3001) |

---

## Authentication flow

1. User submits username/password on `/admin/login`.
2. `POST /api/auth/login` checks credentials against `admin_users` (`bcrypt` hash).
3. On success, the API returns `{ token, username }` (JWT, **7-day** expiry).
4. The client stores the token with `setAdminToken()` and navigates to `/admin`.
5. The dashboard calls `GET /api/auth/me` with `Authorization: Bearer <token>`.
6. Admin mutations send the same header via `adminFetch()` in `src/api.js`.
7. Sign out clears `localStorage` and sends the user back to login.

If the token is missing, invalid, or expired, protected endpoints return `401`; the dashboard redirects to `/admin/login`.

### JWT payload

Signed with `JWT_SECRET`. Payload includes `sub` (user id) and `username`. Verified in `requireAuth` middleware before any `/api/admin/*` handler runs.

---

## API reference

### Public

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Liveness check |
| `GET` | `/api/stories` | List stories (ordered by `sort_order`, then `id`) |
| `GET` | `/api/services` | List “What we do” services (`n`, `title`, `body`, `sortOrder`) |
| `GET` | `/api/works` | List portfolio projects for Recent Works (includes optional `challenge`) |

Story shape:

```json
{
  "id": 1,
  "quote": "“…”",
  "authorLine": "— Founder, Brand",
  "sortOrder": 0
}
```

### Auth

| Method | Path | Body | Response |
|--------|------|------|----------|
| `POST` | `/api/auth/login` | `{ "username", "password" }` | `{ "token", "username" }` or `401` |
| `GET` | `/api/auth/me` | — (Bearer token) | `{ "username" }` or `401` |

### Admin (Bearer token required)

| Method | Path | Body | Notes |
|--------|------|------|--------|
| `POST` | `/api/admin/stories` | `{ "quote", "authorLine", "sortOrder"? }` | Creates story |
| `PUT` | `/api/admin/stories/:id` | Partial `{ quote?, authorLine?, sortOrder? }` | Updates story |
| `DELETE` | `/api/admin/stories/:id` | — | `204` on success |
| `POST` | `/api/admin/services` | `{ "title", "body", "sortOrder"? }` | Creates service |
| `PUT` | `/api/admin/services/:id` | Partial fields | Updates service |
| `DELETE` | `/api/admin/services/:id` | — | `204` on success |
| `POST` | `/api/admin/works` | `{ "slug", "name", "category", "summary", "tags"?, "challenge"?, "sortOrder"? }` | Creates project |
| `PUT` | `/api/admin/works/:id` | Partial fields | Updates project (numeric DB id) |
| `DELETE` | `/api/admin/works/:id` | — | `204` on success |

Example create (curl):

```bash
TOKEN="your-jwt"
curl -s -X POST http://localhost:3001/api/admin/stories \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quote":"“Great work.”","authorLine":"— Client","sortOrder":0}'
```

---

## Dashboard behavior

`AdminDashboard.jsx` provides:

1. **Session check** on mount → redirect to login if `adminFetchMe()` fails.
2. **Add story** — form with quote, author line, sort order.
3. **List stories** — same order as the public carousel.
4. **Edit / delete** — inline edit form; delete confirms in the browser.

The landing page (`Landing.jsx`) loads stories with `fetchStories()` from `GET /api/stories` and does not use the admin token.

---

## Changing the admin password

Seeding runs once. Options:

1. **New database** — delete `server/data.sqlite` (or the volume) and restart with new `ADMIN_*` env vars (loses stories and contact submissions unless you migrate).
2. **Manual SQL** — generate a bcrypt hash (e.g. Node: `bcrypt.hashSync('newpass', 10)`) and `UPDATE admin_users SET password_hash = ? WHERE username = ?`.
3. **Product feature** — add `POST /api/admin/change-password` (requireAuth + current password check) and a form on the dashboard (recommended for production).

---

## Extending the portal

Common next steps:

### View contact submissions

`contact_submissions` is already written in `saveContactSubmission()` but there is no admin UI or API yet. To add:

1. In `server/db.js`, export `listContactSubmissions()` (paginated query).
2. In `server/index.js`, add `GET /api/admin/contacts` with `requireAuth`.
3. In `src/api.js`, add `adminFetchContacts()`.
4. Add a section or tab in `AdminDashboard.jsx` (or a new `AdminContacts.jsx` route).

### Multiple admin users

1. Add `POST /api/admin/users` (super-admin only) or a CLI seed script.
2. Store roles in `admin_users` (e.g. `role` column).
3. Extend `requireAuth` to `requireRole('admin')` for sensitive routes.

### Hardening for production

- Set a strong `JWT_SECRET` and unique `ADMIN_PASSWORD` before first deploy.
- Serve the site over HTTPS so tokens are not sent in cleartext.
- Consider **httpOnly cookies** instead of `localStorage` for tokens (requires CSRF strategy and cookie-based auth endpoints).
- Rate-limit `POST /api/auth/login` (e.g. `express-rate-limit`).
- Do not link `/admin` from the public marketing nav (current design keeps it unlisted).
- Back up `data.sqlite` / the Docker volume regularly.

### New protected resource (pattern)

1. Add table + CRUD functions in `server/db.js`.
2. Mount routes under `/api/admin/...` with `requireAuth`.
3. Add fetch helpers in `src/api.js` that use `adminFetch()`.
4. Build UI in the dashboard or a new page behind the same `adminFetchMe()` guard.

---

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| Login always fails | Wrong password, or admin already seeded with different credentials than current `.env`. |
| Dashboard flashes then login | Token missing/expired; clear site data or sign in again. |
| API 404 in dev | API server not running; use `npm run dev` (both client and server) or start `npm run dev:server`. |
| Stories empty on site | No rows in `client_stories`; add via admin or rely on default seed on empty DB. |
| CORS errors | Unusual in dev (proxy). In production, frontend and API should be same origin via Express static + SPA fallback. |

---

## Related

- Environment template: `.env.example`
- Public contact pipeline: `POST /api/contact`, `server/mail.js`
- Docker env: `docker-compose.yml` `app` service