# Leaflytic

Upload a leaf photo and get a likely disease, a confidence score, and cited care advice. When the model is unsure, it says so instead of guessing.

**Try it: [leaflytic.onrender.com](https://leaflytic.onrender.com/)** 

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

## Tips that fit the garden

- **My garden:** say whether you grow on a balcony, terrace, home garden or farm, in pots or soil, and how much sun you get. The care steps change to match. The diagnosis does not. Answers are saved in the browser, so there is no account.

- **Weather:** after a diagnosis, you can enter a town to see which of the next three days suit the disease. It is a simple rule based on rain, humidity and temperature, not a prediction, and it never changes the diagnosis.
- **Companion plants:** only pairings that a university source supports with research or a clear reason, for 6 of the 13 crops. Most popular pairings have little evidence, so they are left out. They mostly help with insects, not leaf diseases.

## Limitations

- 236 test photos over 27 classes is 4 to 12 per class, so per-class scores are rough. The weakest are tomato mosaic virus (1 of 10 correct), healthy pepper (2 of 8) and potato late blight (2 of 8).
- It has no "healthy" class for corn, potato or squash, so it can never call those leaves healthy.
- It is weak on plain-background lab photos, because the final model never trained on them.
- It stayed silent on 15 of 16 non-leaf photos, but called a cup of coffee a healthy blueberry leaf at 75% confidence.
- Care advice comes mostly from US university sources and the Crop Protection Network, rewritten for home gardens. It is not specific to India. It is not a substitute for expert diagnosis.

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

- Forecasts come from [Open-Meteo](https://open-meteo.com/), CC BY 4.0, free for non-commercial use. The visitor's browser asks for them directly, so there is no API key.

Future work: more field photos, rejecting photos that are not leaves, and more plants.
