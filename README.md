# SpecPrice AI – Laptop Price Prediction with Explainable AI

Predicts a laptop's price in INR from its specs and explains the result with SHAP.

```
Browser (React, :5173) -> Express gateway (:5000) -> FastAPI + XGBoost (:8000)
```

| Folder | What | Run guide |
|---|---|---|
| `ml-service/` | FastAPI, XGBoost pipeline, SHAP explainer | [README](ml-service/README.md) |
| `backend/` | Express API gateway | [README](backend/README.md) |
| `frontend/` | React + Vite + Tailwind, 3-page flow | [README](frontend/README.md) |
| `notebooks/` | Data collection, EDA, cleaned EDA | |

The three services are independent: each has its own dependencies, `.env.example` and `.gitignore`, and they communicate only over HTTP. Start them in any order, in three terminals:

```bash
# 1. ML service
cd ml-service && python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt && uvicorn app:app --port 8000

# 2. Backend
cd backend && cp .env.example .env && npm install && npm run dev

# 3. Frontend
cd frontend && cp .env.example .env && npm install && npm run dev
```
Open http://localhost:5173. `./start.sh` launches all three at once if you prefer.

Model features: Company, TypeName, Cpu_brand, Gpu, Ram, SSD, OpSys, PPI, 4K.

License: see [LICENSE](LICENSE).

## Deploy on Render (backend + ML service in one go)

`Dockerfile` bundles the Express backend and the FastAPI ML service into **one** web service. Express is the only public port; the ML service listens on `127.0.0.1:8000` inside the container, so the two always deploy, start and restart together.

1. Push this repo to GitHub.
2. In Render: **New > Blueprint**, pick the repo, **Apply** (it reads `render.yaml`).
3. Set `FRONTEND_URL` on `specprice-api` to your frontend URL, and `VITE_API_BASE_URL` on `specprice-frontend` to `https://<your-api>.onrender.com/api`.

Test locally with Docker: `docker build -t specprice-api . && docker run -p 5000:5000 specprice-api`, then open http://localhost:5000/api/health.

The code folders stay independent for local development; only the deployment is combined.
