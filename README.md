# TutorNear

Hyper-local, trust-first tutor discovery platform for Classes 1–12.

This monorepo contains two apps:
- `frontend/` — React + TypeScript + Vite + Tailwind CSS + Framer Motion
- `backend/` — Python + Django + Django REST Framework

## Prerequisites

- **Node.js** 20+ and **npm**
- **Python** 3.12+ (a local virtualenv already exists at `backend/venv`)
- **PostgreSQL** (optional for local development — falls back to SQLite when `DATABASE_URL` is empty)

## Backend Setup (`backend/`)

1. Activate the virtual environment:
   ```bash
   cd backend
   source venv/bin/activate
   ```
   *(If setting up from scratch, create one with `python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt`.)*

2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   - Leave `DATABASE_URL=` blank to use local SQLite (`backend/db.sqlite3`).
   - Or set `DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DBNAME` to use PostgreSQL via `psycopg2-binary`.
   - Confirm `CORS_ALLOWED_ORIGINS` includes your frontend URL (defaults to `http://localhost:5173,http://127.0.0.1:5173`).

3. Run migrations, seed demo data, and start the server:
   ```bash
   python manage.py migrate
   python manage.py seed_tutornear
   python manage.py runserver 127.0.0.1:8000
   ```
   - Health check: `http://127.0.0.1:8000/api/health/`
   - Django Admin: `http://127.0.0.1:8000/admin/`

### Demo Accounts (seeded by `seed_tutornear`)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@demo.tutornear.in` | `AdminPass123!` |
| Parent / Student | `priya.sharma@demo.tutornear.in` | `DemoPass123!` |
| Tutor (Verified) | `ananya.mehta@demo.tutornear.in` | `DemoPass123!` |
| Tutor (Pending Verification) | `sneha.reddy@demo.tutornear.in` | `DemoPass123!` |

## Frontend Setup (`frontend/`)

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   `VITE_API_BASE_URL` defaults to `http://127.0.0.1:8000/api`.

3. Start the dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

## Stub Routes

| Route | View |
| --- | --- |
| `/` | Landing Page |
| `/tutors` | Discovery & Results |
| `/tutors/:id` | Public Tutor Profile |
| `/dashboard` | Parent / Student Dashboard |
| `/tutor/dashboard` | Tutor / Coaching Centre Dashboard |
| `/admin-panel` | Admin Control Panel (includes live `/api/health/` check) |

## Deployment Notes

- `frontend/vercel.json` includes a standard SPA rewrite rule so direct route refreshes work on Vercel.
