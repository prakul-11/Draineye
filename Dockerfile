FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-venv python3-pip \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Python AI Service
COPY ai-service/requirements.txt ./ai-service/requirements.txt
RUN python3 -m venv /app/ai-service/.venv \
    && /app/ai-service/.venv/bin/pip install --no-cache-dir -r /app/ai-service/requirements.txt
COPY ai-service ./ai-service

# 2. Frontend Build
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend ci --include=dev
COPY frontend ./frontend
RUN npm --prefix frontend run build

# 3. Backend Dependencies
COPY backend/package*.json ./backend/
RUN npm --prefix backend ci --omit=dev
COPY backend ./backend

COPY start.sh ./start.sh
RUN chmod +x ./start.sh

ENV NODE_ENV=production
ENV AI_SERVICE_URL=http://127.0.0.1:8000
EXPOSE 5000

CMD ["./start.sh"]
