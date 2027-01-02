"""Clean both datasets, split them without leakage, and cache resized images.

Writes data/splits.csv (one row per image used) and results/data_audit.json.
"""
import csv
import hashlib
import json
import random
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW, CACHE = ROOT / "data" / "raw", ROOT / "data" / "raw" / "cache"
PV_CAP = {"train": 200, "test": 40}  # images per class: keeps CPU training feasible
VAL_FRACTION = 0.15
NEAR_DUPLICATE_BITS = 4  # of 256


def load_class_map():
    return list(csv.DictReader(open(ROOT / "data" / "class_map.csv")))


def process(path):
    """Cache a copy with the short side at 288 px. Return (file md5, 256-bit difference hash)."""
    out = CACHE / path.relative_to(RAW).with_suffix(".jpg")
    img = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    grey = np.asarray(img.convert("L").resize((17, 16), Image.BILINEAR), dtype=np.int16)
    dhash = np.packbits(grey[:, 1:] > grey[:, :-1])
    scale = 288 / min(img.size)
    if scale < 1:
        img = img.resize([round(s * scale) for s in img.size], Image.BICUBIC)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, quality=92)
    return hashlib.md5(path.read_bytes()).hexdigest(), dhash


def leaf_group(path, cls, leaf_map):
    """PlantVillage has several photos of each physical leaf; identify the leaf."""
    key = path.stem.split("___")[-1].lower()
    for entry in leaf_map.get(key, []):
        if entry.startswith(cls + ":::"):
            return entry
    return None


def plantvillage(classes, rng):
    classes = [c for c in classes if c["plantvillage_name"]]
    leaf_map = json.load(open(RAW / "PV" / "leaf-map.json"))
    rows, known, total = [], 0, 0
    for c in classes:
        groups = defaultdict(list)
        for p in sorted((RAW / "PV" / "raw" / "color" / c["plantvillage_name"]).iterdir()):
            g = leaf_group(p, c["plantvillage_name"], leaf_map)
            known, total = known + (g is not None), total + 1
            groups[g or p.name].append(p)
        keys = sorted(groups)
        rng.shuffle(keys)
        n_test = max(1, len(keys) // 5)
        for split, ks in (("test", keys[:n_test]), ("train", keys[n_test:])):
            files = [p for k in ks for p in groups[k]]
            rng.shuffle(files)
            rows += [("plantvillage", split, c["unified_name"], p) for p in files[: PV_CAP[split]]]
    return rows, known / total


def plantdoc(classes, rng):
    by_folder = {c["plantdoc_name"]: c["unified_name"] for c in classes if c["plantdoc_name"]}
    files = [(s, by_folder[d.name], p) for s in ("train", "test")
             for d in sorted((RAW / "PlantDoc" / s).iterdir()) if d.name in by_folder
             for p in sorted(d.iterdir())]
    with ProcessPoolExecutor() as ex:
        info = list(ex.map(process, [p for *_, p in files], chunksize=16))
    md5 = [m for m, _ in info]
    bits = np.unpackbits(np.stack([h for _, h in info]), axis=1).astype(np.int16)
    # Hamming distance between every pair.
    dist = bits @ (1 - bits).T + (1 - bits) @ bits.T
    near = dist <= NEAR_DUPLICATE_BITS
    np.fill_diagonal(near, False)
    is_test = np.array([s == "test" for s, *_ in files])
    exact_leaks = {md5[i] for i in np.flatnonzero(is_test)} & {md5[i] for i in np.flatnonzero(~is_test)}

    drop, conflicts, repeats = set(), 0, 0
    for i in np.flatnonzero(~is_test):
        twins = np.flatnonzero(near[i])
        if any(is_test[j] for j in twins):
            drop.add(i)  # also in the test set
        elif any(files[j][1] != files[i][1] for j in twins):
            drop.add(i)
            conflicts += 1  # same photo, two different labels
        elif any(j < i and j not in drop for j in twins):
            drop.add(i)
            repeats += 1
    audit = {
        "plantdoc_images": len(files),
        "exact_duplicates_across_train_and_test": len(exact_leaks),
        "train_images_removed_because_also_in_test": len(drop) - conflicts - repeats,
        "train_images_removed_for_conflicting_labels": conflicts,
        "train_images_removed_as_repeats": repeats,
    }
    rows = [("plantdoc", "test", lab, p) for s, lab, p in files if s == "test"]
    train = defaultdict(list)
    for i, (s, lab, p) in enumerate(files):
        if s == "train" and i not in drop:
            train[lab].append(p)
    for lab, ps in sorted(train.items()):
        rng.shuffle(ps)
        n_val = round(len(ps) * VAL_FRACTION)
        rows += [("plantdoc", "val" if k < n_val else "train", lab, p) for k, p in enumerate(ps)]
    return rows, audit


def main():
    classes, rng = load_class_map(), random.Random(0)
    pd_rows, audit = plantdoc(classes, rng)
    pv_rows, coverage = plantvillage(classes, rng)
    with ProcessPoolExecutor() as ex:
        list(ex.map(process, [r[3] for r in pv_rows], chunksize=64))
    rows = pv_rows + pd_rows
    with open(ROOT / "data" / "splits.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["source", "split", "label", "path"])
        w.writerows([s, sp, lab, p.relative_to(RAW).with_suffix(".jpg").as_posix()] for s, sp, lab, p in rows)
    audit["plantvillage_leaf_id_known"] = round(coverage, 3)
    audit["images_used"] = {f"{s}/{sp}": n for (s, sp), n in Counter(r[:2] for r in rows).items()}
    json.dump(audit, open(ROOT / "results" / "data_audit.json", "w"), indent=2)
    print(json.dumps(audit, indent=2))


if __name__ == "__main__":
    main()
