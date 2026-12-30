#!/usr/bin/env bash
# Fetch both datasets and the ImageNet-pretrained backbone (about 4 GB) into data/raw/.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p data/raw
[ -d data/raw/PlantDoc ] || git clone -q --depth 1 https://github.com/pratikkayal/PlantDoc-Dataset.git data/raw/PlantDoc
if [ ! -d data/raw/PV ]; then
  git clone -q --depth 1 --filter=blob:none --sparse https://github.com/spMohanty/PlantVillage-Dataset.git data/raw/PV
  git -C data/raw/PV sparse-checkout set raw/color
fi
[ -f data/raw/mnv3.pth ] || curl -fsSL -o data/raw/mnv3.pth https://github.com/huggingface/pytorch-image-models/releases/download/v0.1-weights/mobilenetv3_large_100_ra-f55367f5.pth
