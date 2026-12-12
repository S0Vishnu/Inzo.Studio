# Inzo.Studio

Marketing site and API for Inzo.Studio — React (Vite), Express, SQLite.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite on port 5173 + API on 3001 (proxied `/api`) |
| `npm run build` | Production frontend build → `dist/` |
| `npm start` | API; with `NODE_ENV=production`, also serves `dist/` |
| `npm test` | Lint + build |

## Configuration

Copy `.env.example` to `.env`. See [docs/admin-portal.md](./docs/admin-portal.md) for admin credentials, JWT, and deployment notes.

## Admin portal

Manage homepage **client stories** at `/admin/login` after configuring `JWT_SECRET` and initial `ADMIN_*` credentials.

**Full guide:** [docs/admin-portal.md](./docs/admin-portal.md) — setup, auth flow, API, Docker, and how to extend the portal (contacts UI, more users, security).

## Docker

```bash
docker compose run --rm test    # lint + build
docker compose up -d app        # production app on PORT (default 3001)
```
