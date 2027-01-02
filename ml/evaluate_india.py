"""Compare the current model with the ones trained on Indian photos.

python ml/evaluate_india.py        scores the Indian and PlantDoc validation and test photos.
"""
import json

import torch

from common import LABELS, ROOT, build_model
from evaluate import ece, fit_temperature, logits_for, score, sweep

OLD = 27  # classes the v1 model knows
MODELS = ("E3", "E5", "E6", "E7")


def load(name):
    state = torch.load(ROOT / "data" / "raw" / f"{name}.pt", weights_only=True)
    model = build_model(pretrained=False)
    n = state["classifier.weight"].shape[0]
    if n != len(LABELS):
        model.classifier = torch.nn.Linear(model.classifier.in_features, n)
    model.load_state_dict(state)
    return model


def main():
    out = {}
    for name in MODELS:
        model, r = load(name), {}
        for source in ("india", "plantdoc"):
            (vl, vy), (tl, ty) = (logits_for(model, source, s) for s in ("val", "test"))
            r[source] = {"val": score(vl, vy), "test": score(tl, ty)}
            known = ty < OLD
            if source == "india":  # the two tomato classes every model knows
                r["india_tomato_known_to_all"] = score(tl[known], ty[known])
            t = fit_temperature(vl, vy) if name != "E3" else 0.9
            probs = (tl / t).softmax(1)
            conf, pred = probs.max(1)
            m = conf >= 0.6
            r[source]["at_60_percent"] = {"temperature": t, "ece": ece(probs, ty), "answered": round(m.float().mean().item(), 3),
                                          "right_when_answering": round((pred == ty)[m].float().mean().item(), 3) if m.any() else None}
            r[source]["val_sweep"] = sweep((vl / t).softmax(1), vy)
            r[source]["recall"] = {LABELS[c]: [int((ty == c).sum()), round((pred[ty == c] == c).float().mean().item(), 2)]
                                   for c in ty.unique().tolist()}
        # Whole chilli plants: same place as the E7 training photos, different plants.
        r["chilli_field"] = score(*logits_for(model, "chilli_field", "test"))
        out[name] = r
        print(name, {k: (v["test"]["accuracy"] if "test" in v else v["accuracy"]) for k, v in r.items()}, flush=True)
    json.dump(out, open(ROOT / "results" / "metrics_india.json", "w"), indent=2)


if __name__ == "__main__":
    main()
