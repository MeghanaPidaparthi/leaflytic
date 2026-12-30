# Leaflytic

Upload a leaf photo and get a likely disease, a confidence score, and cited care advice. When the model is unsure, it says so instead of guessing.

## The finding

Leaf disease models look near perfect on lab photos and then fail outdoors. I trained the same network four ways and scored each on 236 field photos it never saw.

| | Trained on | Lab accuracy (n=1080) | Field accuracy (n=236) | 95% range | Field macro F1 |
|---|---|---|---|---|---|
| E1 | Lab photos | 94.7% | **19.5%** | 14.8 to 24.6% | 18.3% |
| E2 | Lab photos, heavy augmentation | 97.2% | 33.9% | 28.0 to 39.8% | 30.4% |
| **E3** | Field photos (used in the app) | 35.1% | **63.6%** | 57.6 to 69.5% | 62.9% |
| E4 | Lab photos, then field photos | 62.0% | 69.1% | 63.1 to 75.0% | 67.8% |

The app answers only at 60% confidence or more. On the field test photos it answered 60% of the time and was right on **79%** of those answers. The correct class was in its top three 88% of the time.

![Confusion matrix](results/confusion_matrix.png)

## What I'd point out in review

- **Leaked test data.** PlantDoc ships 11 identical photos in both its training and test folders, several with different labels. I removed 74 training photos: 15 that matched a test photo, 39 with conflicting labels, 20 repeats.
- **Leaf-level splits.** PlantVillage has several photos of each leaf. I split by leaf ID so one leaf is never on both sides. IDs exist for 72% of the photos, so lab accuracy may still be slightly high.
- **The final model was chosen on validation data only.** E3 beat E4 there by one photo (70.1% vs 69.8%), which is a tie. E4 scored higher on the test set, but switching because of that would be choosing with the test set. More validation data would settle it.
- **Augmentation gains are uncertain.** E2 beat E1 by 14 points on the test photos but only 1 point on the validation photos.
- **Temperature scaling did not help.** Fitted on validation data, it moved calibration error on the test photos from 4.6% to 7.5%. The abstain threshold is what makes the answers more reliable.

## Limitations

- 236 test photos over 27 classes is 4 to 12 per class, so per-class scores are rough. The weakest are tomato mosaic virus (1 of 10 correct), healthy pepper (2 of 8) and potato late blight (2 of 8).
- It has no "healthy" class for corn, potato or squash, so it can never call those leaves healthy.
- It is weak on plain-background lab photos, because the final model never trained on them.
- It stayed silent on 15 of 16 non-leaf photos, but called a cup of coffee a healthy blueberry leaf at 75% confidence.
- Care advice comes from US university sources and the Crop Protection Network. It is not a substitute for expert diagnosis.

## How it works

```
ml/        clean data, train, evaluate, export to ONNX
data/      class map (27 classes in both datasets) and the exact splits
backend/   FastAPI: POST /predict, GET /classes, GET /health
frontend/  React, TypeScript, Vite, Tailwind
results/   metrics, data audit, confusion matrix
```

The model is MobileNetV3-Large pretrained on ImageNet. The exported file is 17 MB and takes about 20 ms per photo on a CPU.

## Run it

Weights are not in git. Put `model.onnx` in `backend/app/`, or set `MODEL_URL` to a link the API can download it from.

```bash
cd frontend && npm install && npm run build && cd ..
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend
```

Then open http://127.0.0.1:8000. The `Dockerfile` does the same in one image. For frontend work, run `npm run dev` in `frontend/` next to the API.

Tests: `pip install pytest httpx && cd backend && python -m pytest`

## Reproduce the results

About 70 minutes on a 4-core CPU, or much less on a GPU.

```bash
pip install -r ml/requirements.txt
bash ml/download.sh
python ml/prepare.py
for e in E1 E2 E3 E4; do python ml/train.py $e; done
python ml/evaluate.py
python ml/nonleaf_check.py
```

## Data

- [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset), CC BY-SA 3.0. The site's sample photos come from here.
- [PlantDoc](https://github.com/pratikkayal/PlantDoc-Dataset), CC BY 4.0. Its photos were collected from the web and some carry copyright marks, so none are republished here.

Future work: weather-aware care, companion planting, and more plants.
