"""Add hand-checked healthy chilli field photos to data/splits.csv. Run after prepare_india.py.

Source: Multi-Crop Disease Dataset, Tamil Nadu, CC BY 4.0 (doi 10.17632/6243z8r6t6), healthy
chilli photos in data/raw/MultiCrop/chilli_healthy. data/chilli_field_photos.txt lists the ones
kept: near-duplicates, photos that look copied from websites and photos mostly of fruit are left
out. The set's leaf curl and leaf spot photos look web-copied too, so none are used for training.
"""
import csv
import random
from collections import Counter

from prepare import RAW, ROOT, process

FOLDER = RAW / "MultiCrop" / "chilli_healthy"
BLOCK = 20  # neighbouring photos show the same plants, so they stay in one split


def main():
    names = (ROOT / "data" / "chilli_field_photos.txt").read_text().split("\n")[:-1]
    blocks = list(range((len(names) - 1) // BLOCK + 1))
    random.Random(0).shuffle(blocks)
    n = round(len(blocks) * 0.2)
    part = {b: "test" if k < n else "val" if k < 2 * n else "train" for k, b in enumerate(blocks)}
    with open(ROOT / "data" / "splits.csv") as f:
        rows = [r for r in csv.reader(f) if r[0] != "chilli_field"]
    for i, name in enumerate(names):
        process(FOLDER / name)
        path = (FOLDER / name).relative_to(RAW).with_suffix(".jpg").as_posix()
        rows.append(["chilli_field", part[i // BLOCK], "chilli_healthy", path])
    with open(ROOT / "data" / "splits.csv", "w", newline="") as f:
        csv.writer(f).writerows(rows)
    print(Counter(r[1] for r in rows if r[0] == "chilli_field"))


if __name__ == "__main__":
    main()
