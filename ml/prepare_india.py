"""Clean the Indian chilli, papaya and tomato photos and add them to data/splits.csv.

Source: "TCP (Tomato-Chilli-Papaya Fruit & Leaf) Disease Dataset", MNIT Jaipur, CC BY 4.0,
unzipped to data/raw/TCP/photos. Run after prepare.py.

The set contains copies of PlantVillage lab photos (some bell peppers labelled as chilli),
artificially rotated copies, and several photos of the same leaf. All three would inflate
the score, so look-alikes are found by comparing features from an ImageNet backbone.
"""
import csv
import json
import random
import re
from collections import Counter

import numpy as np
import timm
import torch
from PIL import Image
from torch.utils.data import DataLoader, Dataset

from common import EVAL, ROOT
from prepare import CACHE, RAW, load_class_map, process

PHOTOS = RAW / "TCP" / "photos"
LAB_COPY = 0.90    # cosine similarity above which a photo is a PlantVillage copy
SAME_LEAF = 0.88   # ... above which two photos may show the same leaf
BLOCK = 20         # consecutive file numbers stay in one split
TRAIN_CAP = 250    # per class


class Photos(Dataset):
    def __init__(self, paths):
        self.paths = paths

    def __len__(self):
        return len(self.paths)

    def __getitem__(self, i):
        img = Image.open(self.paths[i]).convert("RGB")
        a = np.asarray(img.resize((300, 300)))
        corners = [a[:12, :12], a[:12, -12:], a[-12:, :12], a[-12:, -12:]]
        return EVAL(img), sum(c.max() < 14 for c in corners) >= 2  # black corners: rotated by software


@torch.no_grad()
def features(paths):
    net = timm.create_model("mobilenetv3_large_100", num_classes=0).eval()
    state = torch.load(RAW / "mnv3.pth", weights_only=False, map_location="cpu")
    net.load_state_dict({k: v for k, v in state.items() if "classifier" not in k}, strict=False)
    parts = [(torch.nn.functional.normalize(net(x), dim=1), r) for x, r in DataLoader(Photos(paths), 64, num_workers=2)]
    return torch.cat([p[0] for p in parts]).numpy(), torch.cat([p[1] for p in parts]).numpy()


def nearest(a, b):
    """Highest similarity of each row of a to any row of b, in slices to save memory."""
    if not len(b):
        return np.zeros(len(a))
    return np.concatenate([(a[i:i + 500] @ b.T).max(1) for i in range(0, len(a), 500)])


def main():
    classes = [c for c in load_class_map() if c["india_name"]]
    files = [(c["unified_name"], p) for c in classes for p in sorted((PHOTOS / c["india_name"]).iterdir())]
    lab = [p for d in ("Pepper,_bell___Bacterial_spot", "Pepper,_bell___healthy", "Tomato___healthy", "Tomato___Septoria_leaf_spot")
           for p in sorted((RAW / "PV" / "raw" / "color" / d).iterdir())]
    feats, rotated = features([p for _, p in files])
    lab_copy = nearest(feats, features(lab)[0]) > LAB_COPY
    usable = np.flatnonzero(~rotated & ~lab_copy)

    rng, split = random.Random(0), {}
    for label in sorted({lab for lab, _ in files}):
        mine = [i for i in usable if files[i][0] == label]
        block = {i: int(re.search(r"\((\d+)\)", files[i][1].name).group(1)) // BLOCK for i in mine}
        blocks = sorted(set(block.values()))
        rng.shuffle(blocks)
        n = max(1, round(len(blocks) * 0.15))
        for i in mine:
            k = blocks.index(block[i])
            split[i] = "test" if k < n else "val" if k < 2 * n else "train"

    kept = []  # test first, so a look-alike is always dropped from the easier side
    for part in ("test", "val", "train"):
        idx = [i for i in usable if split[i] == part]
        rng.shuffle(idx)
        per_class = Counter()
        for i in idx:
            if kept and (feats[kept] @ feats[i]).max() > SAME_LEAF:
                continue
            if part == "train" and per_class[files[i][0]] >= TRAIN_CAP:
                continue
            per_class[files[i][0]] += 1
            kept.append(i)
    for i in kept:
        process(RAW / "TCP" / "photos" / files[i][1].relative_to(PHOTOS))

    with open(ROOT / "data" / "splits.csv") as f:
        rows = [r for r in csv.reader(f) if r[0] != "india"]
    rows += [["india", split[i], files[i][0], files[i][1].relative_to(RAW).with_suffix(".jpg").as_posix()] for i in kept]
    with open(ROOT / "data" / "splits.csv", "w", newline="") as f:
        csv.writer(f).writerows(rows)
    audit = json.load(open(ROOT / "results" / "data_audit.json"))
    audit["india"] = {"leaf_photos": len(files), "lab_photo_copies_removed": int(lab_copy.sum()),
                      "rotated_copies_removed": int((rotated & ~lab_copy).sum()),
                      "same_leaf_or_over_cap_removed": len(usable) - len(kept),
                      "images_used": dict(Counter(split[i] for i in kept))}
    json.dump(audit, open(ROOT / "results" / "data_audit.json", "w"), indent=2)
    print(json.dumps(audit["india"], indent=2))
    counts = Counter((files[i][0], split[i]) for i in kept)
    for label in sorted({c[0] for c in counts}):
        print(label, [counts[label, s] for s in ("train", "val", "test")])


if __name__ == "__main__":
    main()
