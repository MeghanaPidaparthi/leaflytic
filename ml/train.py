"""Train one experiment: python ml/train.py E1

Every run uses a fixed number of epochs and keeps the last weights. Nothing is
selected on validation data, so that split stays clean for calibration.
"""
import argparse
import time

import torch
from torch.utils.data import ConcatDataset, DataLoader

from common import LIGHT, ROOT, STRONG, Leaves, build_model

# name: (start from, training sources, augmentation, epochs, backbone learning rate)
EXPERIMENTS = {
    "E1": (None, ["plantvillage"], LIGHT, 4, 3e-4),   # lab photos only
    "E2": (None, ["plantvillage"], STRONG, 4, 3e-4),  # lab photos, heavy augmentation
    "E3": (None, ["plantdoc"], STRONG, 20, 3e-4),     # field photos only
    "E4": ("E2", ["plantdoc"], STRONG, 20, 3e-4),     # lab first, then field
    "E5": (None, ["india"], STRONG, 15, 3e-4),        # Indian photos only
    "E6": (None, ["plantdoc", "india"], STRONG, 16, 3e-4),  # field photos plus Indian photos
    "E7": (None, ["plantdoc", "india", "chilli_field"], STRONG, 16, 3e-4),  # E6 plus chilli plants
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("name", choices=EXPERIMENTS)
    name = ap.parse_args().name
    init, sources, tfm, epochs, lr = EXPERIMENTS[name]
    torch.manual_seed(0)
    device = "cuda" if torch.cuda.is_available() else "cpu"

    model = build_model()
    if init:
        model.load_state_dict(torch.load(ROOT / "data" / "raw" / f"{init}.pt", weights_only=True))
    model.to(device)
    data = ConcatDataset([Leaves(s, "train", tfm) for s in sources])
    loader = DataLoader(data, 32, shuffle=True, drop_last=True, num_workers=2, persistent_workers=True)

    head = list(model.classifier.parameters())
    head_ids = {id(p) for p in head}
    body = [p for p in model.parameters() if id(p) not in head_ids]
    opt = torch.optim.AdamW([{"params": body}, {"params": head}], weight_decay=0.02)
    sched = torch.optim.lr_scheduler.OneCycleLR(
        opt, max_lr=[lr, lr * 5], total_steps=epochs * len(loader), pct_start=0.15)
    loss_fn = torch.nn.CrossEntropyLoss(label_smoothing=0.1)

    print(name, len(data), "images", device, flush=True)
    for epoch in range(epochs):
        model.train()
        t, total = time.time(), 0.0
        for x, y in loader:
            opt.zero_grad()
            loss = loss_fn(model(x.to(device)), y.to(device))
            loss.backward()
            opt.step()
            sched.step()
            total += loss.item()
        print(f"{name} epoch {epoch + 1}/{epochs} loss {total / len(loader):.3f} {time.time() - t:.0f}s", flush=True)
    torch.save(model.state_dict(), ROOT / "data" / "raw" / f"{name}.pt")


if __name__ == "__main__":
    main()
