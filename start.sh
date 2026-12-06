#!/usr/bin/env sh
set -e

/app/ai-service/.venv/bin/uvicorn app.main:app --app-dir /app/ai-service --host 127.0.0.1 --port 8000 &
exec node /app/backend/src/server.js
