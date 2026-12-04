# One container = Express backend (public) + FastAPI ML service (internal only).
# Used by Render, but runs anywhere Docker does.

# ---- stage 1: backend node_modules ----
FROM node:22-slim AS node-deps
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

# ---- stage 2: runtime (Python + Node) ----
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 NODE_ENV=production
WORKDIR /app

# Node runtime copied from the official image
COPY --from=node-deps /usr/local/bin/node /usr/local/bin/node

# ML service
COPY ml-service/requirements.txt ml-service/requirements.txt
RUN pip install -r ml-service/requirements.txt
COPY ml-service ml-service

# Backend
COPY --from=node-deps /app/backend/node_modules backend/node_modules
COPY backend/package.json backend/server.js backend/

COPY docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

# The ML service always listens on 8000 inside the container (not exposed).
ENV ML_SERVICE_URL=http://127.0.0.1:8000
# Render injects PORT; 5000 is the local default.
EXPOSE 5000
CMD ["/app/docker-entrypoint.sh"]
