FROM node:22-bookworm-slim AS ui
WORKDIR /ui
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM python:3.12-slim
WORKDIR /service
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 DATABASE_PATH=/data/cases.db STATIC_DIR=/service/static
COPY backend/requirements.txt backend/constraints.txt ./
RUN pip install --no-cache-dir -c constraints.txt -r requirements.txt && useradd -u 10001 -M service && mkdir /data && chown service /data
COPY backend/app ./app
COPY --from=ui /ui/dist ./static
USER service
EXPOSE 8000
HEALTHCHECK --interval=20s --timeout=5s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health')"
CMD ["uvicorn","app.main:create_app","--factory","--host","0.0.0.0","--port","8000"]
