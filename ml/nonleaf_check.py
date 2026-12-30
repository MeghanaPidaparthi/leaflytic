"""Does the app stay quiet on photos that are not leaves? A small smoke test, not a benchmark."""
import io
import json
import sys

import skimage.data
from PIL import Image
from sklearn.datasets import load_sample_image

from common import ROOT

sys.path.insert(0, str(ROOT / "backend"))
from app.model import Predictor

NAMES = ["astronaut", "coffee", "chelsea", "rocket", "camera", "coins", "brick", "grass",
         "gravel", "page", "clock", "colorwheel", "text", "moon"]
images = {n: getattr(skimage.data, n)() for n in NAMES}
images |= {n: load_sample_image(n) for n in ("china.jpg", "flower.jpg")}
predictor, wrong = Predictor(), {}
for name, pixels in images.items():
    buf = io.BytesIO()
    Image.fromarray(pixels).convert("RGB").save(buf, "PNG")
    r = predictor.predict(buf.getvalue())
    if not r["abstained"]:
        wrong[name] = r["predictions"][0]
report = {"photos": len(images), "abstained": len(images) - len(wrong), "answered_anyway": wrong}
json.dump(report, open(ROOT / "results" / "nonleaf_check.json", "w"), indent=2)
print(report)
