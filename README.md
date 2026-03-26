# Lab 3 — Syntactic Analysis

## Quick start

### 1. Start PostgreSQL

```bash
cd lab_3
docker compose up -d
```

Create `lab_3/.env` for docker-compose (or use defaults):

```
POSTGRES_DB=syntactic_analysis
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_PORT=5432
```

### 2. Run migrations

```bash
cd lab_3/backend
uv run alembic upgrade head
```

### 3. Start backend

```bash
cd lab_3/backend
uv run uvicorn app.main:app --reload
```

### 4. Start frontend

```bash
cd lab_3/frontend
npm install
npm run dev
```

Open http://localhost:5173

---

**Document Library 500 error:** Ensure PostgreSQL is running (`docker-compose up -d`) and migrations are applied (`alembic upgrade head`).
