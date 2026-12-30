"""Pieces shared by training and evaluation."""
import csv
from pathlib import Path

import timm
import torch
from PIL import Image
from torch.utils.data import Dataset
from torchvision import transforms as T

ROOT = Path(__file__).resolve().parent.parent
LABELS = [r["unified_name"] for r in csv.DictReader(open(ROOT / "data" / "class_map.csv"))]
MEAN, STD = (0.485, 0.456, 0.406), (0.229, 0.224, 0.225)
_norm = [T.ToTensor(), T.Normalize(MEAN, STD)]

EVAL = T.Compose([T.Resize(256, T.InterpolationMode.BICUBIC), T.CenterCrop(224), *_norm])
LIGHT = T.Compose([T.RandomResizedCrop(224, scale=(0.7, 1)), T.RandomHorizontalFlip(), *_norm])
STRONG = T.Compose([
    T.RandomResizedCrop(224, scale=(0.35, 1)), T.RandomHorizontalFlip(), T.RandomVerticalFlip(),
    T.TrivialAugmentWide(), *_norm, T.RandomErasing(p=0.25)])


class Leaves(Dataset):
    def __init__(self, source, split, transform):
        rows = csv.DictReader(open(ROOT / "data" / "splits.csv"))
        self.items = [(r["path"], LABELS.index(r["label"])) for r in rows
                      if r["source"] == source and r["split"] == split]
        self.transform = transform

    def __len__(self):
        return len(self.items)

    def __getitem__(self, i):
        path, y = self.items[i]
        return self.transform(Image.open(ROOT / "data" / "raw" / "cache" / path).convert("RGB")), y


def build_model(pretrained=True):
    model = timm.create_model("mobilenetv3_large_100", num_classes=len(LABELS), drop_rate=0.2)
    if pretrained:
        # Official timm release file; it predates the weights_only-safe format.
        state = torch.load(ROOT / "data" / "raw" / "mnv3.pth", weights_only=False, map_location="cpu")
        model.load_state_dict({k: v for k, v in state.items() if "classifier" not in k}, strict=False)
    return model
