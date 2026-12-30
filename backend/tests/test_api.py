import io

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app import main
from app.model import preprocess

client = TestClient(main.app)


def jpeg(size=(400, 300), mode="RGB", fmt="JPEG"):
    buf = io.BytesIO()
    Image.new(mode, size, 120).save(buf, fmt)
    return buf.getvalue()


def post(data):
    return client.post("/predict", files={"file": ("leaf.jpg", data, "image/jpeg")})


def test_prediction_shape():
    body = post(jpeg()).json()
    conf = [p["probability"] for p in body["predictions"]]
    assert len(conf) == 3 and conf == sorted(conf, reverse=True) and 0 <= sum(conf) <= 1.001


@pytest.mark.parametrize("threshold,abstained", [(1.1, True), (0.0, False)])
def test_abstains_below_threshold_and_then_gives_no_advice(monkeypatch, threshold, abstained):
    monkeypatch.setattr(main.predictor, "threshold", threshold)
    label = next(iter(main.advice))
    fixed = {"abstained": abstained, "threshold": threshold, "predictions": [{"class_id": label, "probability": 0.5}]}
    assert main.predictor.predict(jpeg())["abstained"] is abstained
    monkeypatch.setattr(main.predictor, "predict", lambda data: dict(fixed))
    assert (post(jpeg()).json()["advice"] is None) is abstained


@pytest.mark.parametrize("data,status", [
    (b"not an image", 400), (jpeg(fmt="WEBP"), 400), (b"0" * (main.MAX_BYTES + 1), 413)])
def test_rejects_bad_files_with_a_message(data, status):
    r = post(data)
    assert r.status_code == status and isinstance(r.json()["error"], str)


def test_missing_file_uses_the_same_error_format():
    r = client.post("/predict")
    assert r.status_code == 400 and list(r.json()) == ["error"]


def test_health_and_classes():
    assert client.get("/health").json() == {"status": "ok"}
    labels = {c["class_id"]: c["label"] for c in client.get("/classes").json()}
    assert len(labels) == 27
    assert labels["apple_scab"] == "Apple scab" and labels["tomato_early_blight"] == "Tomato early blight"


@pytest.mark.parametrize("args", [((50, 40),), ((4000, 300),), ((300, 300), "RGBA", "PNG"), ((300, 300), "CMYK")])
def test_preprocess_accepts_odd_images(args):
    x = preprocess(jpeg(*args))
    assert x.shape == (1, 3, 224, 224) and x.dtype == np.float32


def test_every_disease_has_cited_advice():
    diseases = {k for k, c in main.classes.items() if not c["healthy"]}
    assert diseases == set(main.advice)
    assert all(a["steps"] and all(s["url"].startswith("https://") for s in a["sources"]) for a in main.advice.values())


def test_model_labels_match_class_map():
    assert main.predictor.labels == list(main.classes)
