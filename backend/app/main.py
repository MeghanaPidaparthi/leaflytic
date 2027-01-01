import csv
import json
import os
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

from .model import BadImage, Predictor

HERE = Path(__file__).parent
REPO = HERE.parent.parent
MAX_BYTES = 5 * 1024 * 1024

app = FastAPI(title="Leaflytic API")
if origins := os.getenv("ALLOWED_ORIGINS"):  # only needed when the frontend is hosted elsewhere
    app.add_middleware(CORSMiddleware, allow_origins=origins.split(","), allow_methods=["*"])

predictor = Predictor()
advice = json.loads((HERE / "advice.json").read_text(encoding="utf-8"))
companions = json.loads((HERE / "companions.json").read_text(encoding="utf-8"))
with open(REPO / "data" / "class_map.csv") as f:
    classes = {r["unified_name"]: {
        "class_id": r["unified_name"], "crop": r["crop"], "condition": r["condition"],
        # "Tomato early blight", but not "Apple apple scab"
        "label": r["condition"] if r["crop"].lower() in r["condition"].lower() else f"{r['crop']} {r['condition'].lower()}",
        "healthy": r["healthy"] == "1",
    } for r in csv.DictReader(f)}


@app.exception_handler(HTTPException)
def http_error(_: Request, e: HTTPException):
    return JSONResponse({"error": e.detail}, e.status_code)


@app.exception_handler(RequestValidationError)
def validation_error(_: Request, e: RequestValidationError):
    return JSONResponse({"error": "Send one image in a form field called 'file'."}, 400)


@app.exception_handler(Exception)
def unexpected_error(_: Request, e: Exception):
    return JSONResponse({"error": "The model could not process this photo."}, 500)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/classes")
def list_classes():
    return list(classes.values())


@app.post("/predict")
def predict(file: UploadFile = File(...)):
    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "This photo is over 5 MB. Use a smaller one.")
    try:
        result = predictor.predict(data)
    except BadImage as e:
        raise HTTPException(400, str(e)) from e
    top = result["predictions"][0]["class_id"]
    result["predictions"] = [{**classes[p["class_id"]], "probability": p["probability"]} for p in result["predictions"]]
    # No diagnosis means no treatment advice either. Healthy leaves have none to give.
    result["advice"] = None if result["abstained"] else advice.get(top)
    result["companions"] = None if result["abstained"] else companions.get(classes[top]["crop"])
    return result


dist = REPO / "frontend" / "dist"
if dist.is_dir():
    @app.get("/{path:path}", include_in_schema=False)
    def frontend(path: str):
        """Serve the built site; unknown paths get index.html so React Router can handle them."""
        target = (dist / path).resolve()
        return FileResponse(target if target.is_relative_to(dist) and target.is_file() else dist / "index.html")
