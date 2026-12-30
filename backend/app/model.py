"""Leaf classifier: calibrated confidence, and no diagnosis when it is unsure."""
import io
import json
import os
import urllib.request
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps

HERE = Path(__file__).parent
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
MAX_PIXELS = 50_000_000


class BadImage(ValueError):
    pass


def _resize_short_side(img, size):
    scale = size / min(img.size)
    return img.resize([max(size, round(s * scale)) for s in img.size], Image.BICUBIC)


def preprocess(data: bytes) -> np.ndarray:
    try:
        img = Image.open(io.BytesIO(data), formats=["JPEG", "PNG"])
        if img.width * img.height > MAX_PIXELS:
            raise BadImage("This photo is too large. Use one under 50 megapixels.")
        img = ImageOps.exif_transpose(img).convert("RGB")
    except BadImage:
        raise
    except Exception as e:
        raise BadImage("This file could not be read as an image. Use a JPG or PNG photo.") from e
    if min(img.size) > 288:  # same two-step resize the training data went through
        img = _resize_short_side(img, 288)
    img = _resize_short_side(img, 256)
    left, top = (img.width - 224) // 2, (img.height - 224) // 2
    x = np.asarray(img.crop((left, top, left + 224, top + 224)), dtype=np.float32) / 255
    return ((x - MEAN) / STD).transpose(2, 0, 1)[None]


def model_file() -> Path:
    """Weights are not in git. Use the local file, or download it once from MODEL_URL."""
    path = HERE / "model.onnx"
    if not path.exists():
        url = os.getenv("MODEL_URL")
        if not url:
            raise RuntimeError("model.onnx is missing. Set MODEL_URL, or run ml/evaluate.py to create it.")
        partial = path.with_suffix(".part")
        urllib.request.urlretrieve(url, partial)
        partial.rename(path)
    return path


class Predictor:
    def __init__(self):
        meta = json.loads((HERE / "model_meta.json").read_text())
        self.labels, self.temperature = meta["labels"], meta["temperature"]
        self.threshold = meta["threshold"]
        self.session = ort.InferenceSession(str(model_file()), providers=["CPUExecutionProvider"])

    def predict(self, data: bytes) -> dict:
        logits = self.session.run(None, {"image": preprocess(data)})[0][0] / self.temperature
        probs = np.exp(logits - logits.max())
        probs /= probs.sum()
        top = np.argsort(-probs)[:3]
        return {"abstained": bool(probs[top[0]] < self.threshold), "threshold": self.threshold,
                "predictions": [{"class_id": self.labels[i], "probability": round(float(probs[i]), 4)} for i in top]}
