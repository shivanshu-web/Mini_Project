#!/usr/bin/env bash
# Optional convenience launcher. Each service can also be started on its own
# (see ml-service/, backend/ and frontend/ READMEs).
set -u
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR" || exit 1

if   [[ -x "$ROOT_DIR/ml-service/.venv/bin/python" ]];         then PYTHON="$ROOT_DIR/ml-service/.venv/bin/python"
elif [[ -f "$ROOT_DIR/ml-service/.venv/Scripts/python.exe" ]]; then PYTHON="$ROOT_DIR/ml-service/.venv/Scripts/python.exe"
else
  echo "Error: no virtualenv at ml-service/.venv"
  echo "Create it: cd ml-service && python -m venv .venv && <activate> && pip install -r requirements.txt"
  exit 1
fi

for c in node npm; do command -v "$c" >/dev/null 2>&1 || { echo "Error: '$c' not on PATH"; exit 1; }; done

for d in backend frontend; do
  [[ -d "$d/node_modules" ]] || { echo "Installing $d dependencies..."; npm --prefix "$d" install || exit 1; }
done
[[ -f backend/.env  ]] || cp backend/.env.example backend/.env
[[ -f frontend/.env ]] || cp frontend/.env.example frontend/.env

pids=()
cleanup() { trap - INT TERM EXIT; for p in "${pids[@]}"; do kill "$p" 2>/dev/null || true; done; wait 2>/dev/null || true; }
trap cleanup INT TERM EXIT

echo "ML service  -> http://127.0.0.1:8000"
(cd ml-service && exec "$PYTHON" -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload) & pids+=("$!")
echo "Backend     -> http://localhost:5000"
(cd backend && exec npm run dev) & pids+=("$!")
echo "Frontend    -> http://localhost:5173"
(cd frontend && exec npm run dev) & pids+=("$!")
wait -n
