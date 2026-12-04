# Backend (Express API gateway)

Sits between the browser and the ML service. Talks to the ML service only over HTTP; it never imports frontend code.

## Run
```bash
cd backend
cp .env.example .env     # Windows: copy .env.example .env
npm install
npm run dev              # or: npm start
```
Default: http://localhost:5000

## Endpoints
`GET /api/health`, `GET /api/metadata`, `POST /api/predict`, `POST /api/explain`, `GET /api/history`

Config (`.env`): `PORT`, `ML_SERVICE_URL`, `FRONTEND_URL` (CORS, comma-separated).
