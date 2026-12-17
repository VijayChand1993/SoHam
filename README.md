# SoHam

Monorepo layout:

```text
backend/   FastAPI API and KP calculation code
frontend/  Vite + React + TypeScript UI
```

## Backend

Run the API server:

```bash
cd backend
uv run python -m uvicorn app.main:app --reload
```

Run backend tests:

```bash
cd backend
.venv/bin/python -m pytest
```

Database setup:

```bash
cd backend
createdb soham
cp .env.example .env
# Update DATABASE_URL in .env if your local PostgreSQL user/password differs.
uv run alembic upgrade head
```

Create a new database migration after model changes:

```bash
cd backend
uv run alembic revision --autogenerate -m "describe change"
uv run alembic upgrade head
```

Show paid-reference match percentages:

```bash
cd backend
.venv/bin/python -m pytest tests/test_kp_chart_golden.py -q
```

Show paid-reference mismatches:

```bash
cd backend
.venv/bin/python -m pytest tests/test_kp_chart_golden.py -q --show-kp-mismatches
```

Run only cuspal or planetary golden tests:

```bash
cd backend
.venv/bin/python -m pytest tests/test_kp_chart_golden.py -m cuspal -q
.venv/bin/python -m pytest tests/test_kp_chart_golden.py -m planetary -q
```

Health check:

```bash
curl http://127.0.0.1:8000/api/health
```

Search places:

```bash
curl "http://127.0.0.1:8000/api/places?q=chennai&limit=5"
```

Calculate a KP chart:

```bash
curl -X POST http://127.0.0.1:8000/api/kp-details \
  -H "Content-Type: application/json" \
  -d '{
    "name": "VJ",
    "birth_datetime": {
      "year": 1993,
      "month": 4,
      "day": 2,
      "hour": 1,
      "minute": 15,
      "second": 0
    },
    "location": {
      "name": "Pithoragarh",
      "latitude": 29.418,
      "longitude": 80.207,
      "timezone": 5.5
    },
    "settings": {
      "ayanamsa_mode": "KP",
      "house_cusp_method": 3,
      "use_true_nodes": false,
      "include_western_planets": false
    }
  }'
```

## Frontend

Install dependencies:

```bash
cd frontend
npm install
```

Run the React app:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Transit Script

```bash
backend/.venv/bin/python backend/app/util/scripts/generate_transit_events.py \
  --start-date 2026-01-01 \
  --end-date 2027-12-31 \
  --planets Jupiter \
  --ayanamsa LAHIRI \
  --output data/jupiter_lahiri.csv

  backend/.venv/bin/python backend/app/util/scripts/generate_transit_events.py \
  --start-date 1950-01-01 \
  --end-date 2200-12-31 \
  --planets all \
  --ayanamsa LAHIRI \
  --output data/all_lahiri.csv
```
