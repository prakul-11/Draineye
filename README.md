# DrainEye

AI-powered urban drainage monitoring and waterlogging prediction platform.

## Project Structure

- `frontend/` — React.js + Vite + Tailwind CSS + Leaflet + Recharts (`http://localhost:5173`)
- `backend/` — Node.js + Express.js + MongoDB Atlas + JWT Auth (`http://localhost:5000`)
- `ai-service/` — Python + FastAPI + Scikit-learn (`http://localhost:8000`)

## Quick Start (Local Development)

### 1. AI Service
```powershell
cd ai-service
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

### 2. Backend API
```powershell
cd backend
npm.cmd run dev
```

### 3. Frontend Web App
```powershell
cd frontend
npm.cmd run dev
```

## Running Tests

- **Backend API tests:** `cd backend; npm.cmd test`
- **AI Service tests:** `cd ai-service; .\.venv\Scripts\python.exe -m unittest discover tests`
- **Frontend production build:** `cd frontend; npm.cmd run build`

## Environment Variables

Copy `.env.example` to `.env` inside `frontend/`, `backend/`, and `ai-service/`, and fill in your credentials (`MONGODB_URI`, `JWT_SECRET`, `OPENWEATHER_API_KEY`). Never commit `.env` files.
