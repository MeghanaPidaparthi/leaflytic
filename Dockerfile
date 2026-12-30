FROM node:22-slim AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
COPY data/class_map.csv /data/class_map.csv
RUN npm run build

FROM python:3.13-slim
WORKDIR /srv
COPY backend/requirements.txt backend/
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY data/class_map.csv data/
COPY --from=web /web/dist frontend/dist
RUN useradd -m -u 1000 user
# The app may download model.onnx into this folder on first start.
COPY --chown=user backend/app backend/app
USER user
EXPOSE 7860
CMD ["sh", "-c", "exec uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port ${PORT:-7860}"]
