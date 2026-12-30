"""Score every experiment, then calibrate, export and re-test the final model.

The PlantDoc test split is only ever scored. Choosing the final model, fitting
the temperature and picking the abstain threshold all use the PlantDoc val split.
"""
import json
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import torch
from sklearn.metrics import confusion_matrix, f1_score
from torch.utils.data import DataLoader

from common import EVAL, LABELS, ROOT, Leaves, build_model
from train import EXPERIMENTS

sys.path.insert(0, str(ROOT / "backend"))
OUT = ROOT / "results"
TARGET_ACCURACY = 0.80  # of the answers the app chooses to give
MIN_COVERAGE = 0.2  # ignore thresholds that answer too few photos to judge


@torch.no_grad()
def logits_for(model, source, split):
    model.eval()
    parts = [(model(x), y) for x, y in DataLoader(Leaves(source, split, EVAL), 64, num_workers=2)]
    return torch.cat([p[0] for p in parts]), torch.cat([p[1] for p in parts])


def score(logits, y):
    pred, y = logits.argmax(1).numpy(), y.numpy()
    hit = pred == y
    boot = np.random.default_rng(0).choice(hit, (2000, len(hit))).mean(1)
    present = sorted(set(y))
    return {"accuracy": round(float(hit.mean()), 4),
            "accuracy_95ci": [round(float(v), 4) for v in np.percentile(boot, [2.5, 97.5])],
            "macro_f1": round(float(f1_score(y, pred, labels=present, average="macro")), 4), "n": len(y)}


def ece(probs, y, bins=10):
    """Expected calibration error: average gap between stated confidence and real accuracy."""
    conf, pred = probs.max(1)
    hit, total = (pred == y).float(), 0.0
    for lo in torch.linspace(0, 1, bins + 1)[:-1]:
        m = (conf > lo) & (conf <= lo + 1 / bins)
        if m.any():
            total += m.float().mean().item() * abs(hit[m].mean() - conf[m].mean()).item()
    return round(total, 4)


def fit_temperature(logits, y):
    grid = torch.linspace(0.3, 4, 371)
    losses = [torch.nn.functional.cross_entropy(logits / t, y).item() for t in grid]
    return round(float(grid[int(np.argmin(losses))]), 2)


def sweep(probs, y):
    conf, pred = probs.max(1)
    rows = []
    for t in np.arange(0, 0.96, 0.05):
        m = conf >= t
        if m.any():
            rows.append({"threshold": round(float(t), 2), "coverage": round(m.float().mean().item(), 4),
                         "accuracy": round((pred == y)[m].float().mean().item(), 4)})
    return rows


def main():
    results, models = {}, {}
    for name in EXPERIMENTS:
        model = build_model(pretrained=False)
        model.load_state_dict(torch.load(ROOT / "data" / "raw" / f"{name}.pt", weights_only=True))
        models[name] = model
        results[name] = {"lab_test": score(*logits_for(model, "plantvillage", "test")),
                         "field_val": score(*logits_for(model, "plantdoc", "val")),
                         "field_test": score(*logits_for(model, "plantdoc", "test"))}
        print(name, {k: v["accuracy"] for k, v in results[name].items()}, flush=True)
    final = max(results, key=lambda n: results[n]["field_val"]["accuracy"])
    model = models[final]

    vl, vy = logits_for(model, "plantdoc", "val")
    tl, ty = logits_for(model, "plantdoc", "test")
    temp = fit_temperature(vl, vy)
    val_sweep = sweep((vl / temp).softmax(1), vy)
    usable = [r for r in val_sweep if r["coverage"] >= MIN_COVERAGE]
    ok = [r for r in usable if r["accuracy"] >= TARGET_ACCURACY]
    threshold = (ok[0] if ok else max(usable, key=lambda r: r["accuracy"]))["threshold"]
    test_probs = (tl / temp).softmax(1)
    test_sweep = sweep(test_probs, ty)
    answered = test_probs.max(1).values >= threshold
    if not answered.any():
        raise SystemExit(f"The model answers no test photo at threshold {threshold}.")
    right = (test_probs.argmax(1) == ty)[answered]
    results["final"] = {
        "model": final, "temperature": temp, "threshold": threshold,
        "field_test_ece_before": ece(tl.softmax(1), ty), "field_test_ece_after": ece(test_probs, ty),
        "field_test_top3_accuracy": round((test_probs.topk(3).indices == ty[:, None]).any(1).float().mean().item(), 4),
        "field_test_coverage": round(answered.float().mean().item(), 4),
        "field_test_accuracy_when_answering": round(right.float().mean().item(), 4),
        "val_sweep": val_sweep, "test_sweep": test_sweep,
    }
    pred = test_probs.argmax(1)
    results["per_class_field_test"] = {
        LABELS[c]: {"n": int((ty == c).sum()), "recall": round((pred[ty == c] == c).float().mean().item(), 3)}
        for c in ty.unique().tolist()}

    app = ROOT / "backend" / "app"
    torch.onnx.export(model.eval(), (torch.zeros(1, 3, 224, 224),), str(app / "model.onnx"),
                      input_names=["image"], output_names=["logits"], dynamo=False, opset_version=17)
    json.dump({"labels": LABELS, "temperature": temp, "threshold": threshold},
              open(app / "model_meta.json", "w"), indent=2)

    # Re-score through the code the API runs, starting from the original, uncached photos.
    from app.model import Predictor
    served, raw = Predictor(), ROOT / "data" / "raw"
    hits = []
    for path, y in Leaves("plantdoc", "test", None).items:
        original = next(p for p in (raw / path).parent.iterdir() if p.stem == (raw / path).stem)
        hits.append(served.predict(original.read_bytes())["predictions"][0]["class_id"] == LABELS[y])
    results["final"]["field_test_accuracy_through_api_code"] = round(float(np.mean(hits)), 4)
    for folder in (OUT, ROOT / "frontend" / "src"):  # the Method page reads its own copy
        json.dump(results, open(folder / "metrics.json", "w"), indent=2)

    cm = confusion_matrix(ty, pred, labels=range(len(LABELS)))
    fig, ax = plt.subplots(figsize=(11, 10))
    ax.imshow(cm, cmap="Greens")
    ax.set_xticks(range(len(LABELS)), LABELS, rotation=90, fontsize=8)
    ax.set_yticks(range(len(LABELS)), LABELS, fontsize=8)
    for i, j in zip(*np.nonzero(cm)):
        ax.text(j, i, cm[i, j], ha="center", va="center", fontsize=7,
                color="white" if cm[i, j] > cm.max() / 2 else "black")
    ax.set(xlabel="Predicted", ylabel="Actual", title=f"{final} on PlantDoc test ({len(ty)} field photos)")
    fig.tight_layout()
    fig.savefig(OUT / "confusion_matrix.png", dpi=130)
    print(json.dumps({k: v for k, v in results["final"].items() if "sweep" not in k}, indent=2))


if __name__ == "__main__":
    main()
