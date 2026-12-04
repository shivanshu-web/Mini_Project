# SpecPrice AI – Laptop Price Prediction with Explainable AI

A full-stack web app that predicts a fair **laptop price in INR** from its hardware specs and **explains every prediction using SHAP**.

<p align="center">
  <a href="https://miniproject-drab-zeta.vercel.app"><b>🔗 Live Demo: miniproject-drab-zeta.vercel.app</b></a>
</p>

<p align="center">
  <img src="docs/qr.png" alt="QR code for the live demo" width="160"><br>
  <sub>Scan to open the live demo</sub>
</p>

> **Note:** the backend runs on Render's free tier, so the first request after a period of inactivity can take ~30–60 seconds to wake up. The app shows a live service-status indicator.

---

## Table of Contents

1. [Features](#features)
2. [How it works](#how-it-works)
3. [Model & results](#model--results)
4. [Tech stack](#tech-stack)
5. [Project structure](#project-structure)
6. [Run locally](#run-locally)
7. [API endpoints](#api-endpoints)
8. [Deploy on Render + Vercel](#deploy-on-render--vercel)
9. [Team](#team)
10. [License](#license)

---

## Features

- 3-page flow: **Home → Predict → Explain**
- Dropdown spec inputs with a **live PPI preview** (PPI and 4K flag are calculated automatically from resolution + screen size)
- Predicted price in **INR**
- **SHAP explanation**: how much each feature pushed the price up (green) or down (red), in ₹
- History of the **last 10 predictions**
- Live **service status** indicator

## How it works

```
Browser (React, :5173)  →  Express API gateway (:5000)  →  FastAPI + XGBoost + SHAP (:8000)
```

1. The user enters specs (brand, type, RAM, GPU, OS, CPU, SSD, resolution, screen size).
2. The React frontend sends them to the Express gateway.
3. Express forwards the request to the FastAPI ML service.
4. The XGBoost pipeline predicts the log-price; the service returns `exp(prediction)` in INR plus the SHAP feature impacts.
5. The UI shows the price and the explanation.

**Base price + sum of all feature impacts = final predicted price.**

## Model & results

- **Task:** supervised regression, target = log-transformed price
- **Data:** Kaggle "Uncleaned Laptop Price Dataset" (1,303 rows) + web-scraped Flipkart listings (992 cleaned rows) → 2,295 rows, 71 duplicates removed → **2,224 final rows**
- **Split:** 80/20 train-test (1,779 train, 445 test)
- **Features (9):** Company, TypeName, RAM, GPU, OpSys, CPU brand, SSD, PPI, 4K
- **Preprocessing:** duplicate/missing handling, RAM and weight text → numbers, memory split into SSD/HDD, CPU/GPU grouping, PPI = √(width² + height²) ÷ screen size, 4K flag, log-transformed price
- **Final model:** XGBoost Regressor inside a scikit-learn Pipeline with One-Hot Encoding (45 trees, max depth 5, learning rate 0.5)

| Metric (test set) | Value |
|---|---|
| R² | **0.882** |
| MAE (log scale) | **0.174** (≈ ±19% average price error) |

## Tech stack

| Layer | Tools |
|---|---|
| Data & ML | Python, Pandas, NumPy, Matplotlib, Seaborn, Scikit-learn, XGBoost, SHAP, Joblib |
| ML service | FastAPI, Pydantic, Uvicorn |
| Backend | Node.js, Express, Axios |
| Frontend | React, Vite, Tailwind CSS |
| Tools & deployment | Git, GitHub, Google Colab, Kaggle, Docker, Render, Vercel |

## Project structure

| Folder | What | Guide |
|---|---|---|
| `ml-service/` | FastAPI, XGBoost pipeline, SHAP explainer | [README](ml-service/README.md) |
| `backend/` | Express API gateway | [README](backend/README.md) |
| `frontend/` | React + Vite + Tailwind, 3-page flow | [README](frontend/README.md) |
| `notebooks/` | Data collection, EDA, cleaned EDA | – |
| `data/` | Raw and cleaned datasets | – |

The three services are independent: each has its own dependencies and communicates only over HTTP.

## Run locally

**Requirements:** Python 3.10+, Node.js 18+.

```bash
git clone <your-repo-url>
cd <repo-folder>
```

Start the three services in three terminals (any order):

```bash
# 1. ML service  → http://localhost:8000
cd ml-service
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --port 8000
```

```bash
# 2. Backend  → http://localhost:5000
cd backend
npm install
npm run dev
```

```bash
# 3. Frontend  → http://localhost:5173
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. `./start.sh` launches all three at once.

**Environment variables (optional locally, needed in production)**

| Where | Variable | Default | Purpose |
|---|---|---|---|
| backend | `PORT` | `5000` | Gateway port |
| backend | `ML_SERVICE_URL` | `http://127.0.0.1:8000` | Where the ML service runs |
| backend | `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| frontend | `VITE_API_BASE_URL` | – | Backend URL, e.g. `https://<your-api>.onrender.com/api` |

## API endpoints

Public gateway (Express):

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Service status |
| GET | `/api/metadata` | Dropdown options for the form |
| POST | `/api/predict` | Predicted price in INR |
| POST | `/api/explain` | Price + SHAP feature impacts |
| GET | `/api/history` | Last predictions |

## Deploy on Render + Vercel

`Dockerfile` bundles the Express backend and the FastAPI ML service into **one** Render web service. Express is the only public port; the ML service listens on `127.0.0.1:8000` inside the container, so both always deploy and restart together. The frontend is deployed separately on Vercel.

1. Push this repo to GitHub.
2. Render: **New → Blueprint**, select the repo, **Apply** (reads `render.yaml`).
3. Set `FRONTEND_URL` on `specprice-api` to your Vercel URL.
4. On Vercel (or `specprice-frontend`), set `VITE_API_BASE_URL` to `https://<your-api>.onrender.com/api`.

Test with Docker locally:

```bash
docker build -t specprice-api .
docker run -p 5000:5000 specprice-api
# then open http://localhost:5000/api/health
```

## Team

| Name |
|---|
| Krish Agarwal |
| Aman Usmani |
| Shivanshu Rajput |

Guide: _[Guide Name]_ · Department: _[Dept Name]_ · College: _[College Name]_

## License

See [LICENSE](LICENSE).
