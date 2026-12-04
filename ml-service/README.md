# ML Service (FastAPI)

Inference microservice: loads the XGBoost pipeline and serves predictions and SHAP explanations. Runs on its own; needs no other part of the repo.

## Run
```bash
cd ml-service
python -m venv .venv
# Windows: .venv\Scripts\activate      macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --host 127.0.0.1 --port 8000 --reload
```
Docs: http://127.0.0.1:8000/docs

## Endpoints
| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | liveness |
| GET | `/metadata` | dropdown options learned by the encoder |
| POST | `/predict` | price in INR |
| POST | `/explain` | per-feature SHAP impact in INR |

Smoke test: `python test_prediction.py`

Note: the `.pkl` was saved with scikit-learn 1.9.1, so keep that version pinned.
