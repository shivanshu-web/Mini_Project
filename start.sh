#!/usr/bin/env bash

set -u

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR" || exit 1

PYTHON="$ROOT_DIR/ml-service/.venv/Scripts/python.exe"
if [[ ! -f "$PYTHON" ]]; then
  echo "Error: ML virtual environment not found at $ROOT_DIR/ml-service/.venv"
  echo "Create it with: cd ml-service && python -m venv .venv"
  exit 1
fi

for command_name in node npm; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    echo "Error: '$command_name' is not available on PATH."
    exit 1
  fi
done

for directory in backend frontend; do
  if [[ ! -d "$directory/node_modules" ]]; then
    echo "Installing $directory dependencies..."
    npm --prefix "$directory" install || exit 1
  fi
done

pids=()
cleanup() {
  trap - INT TERM EXIT
  for pid in "${pids[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
}
trap cleanup INT TERM EXIT

echo "Starting ML Service (Port 8000)..."
(cd "$ROOT_DIR/ml-service" && exec "$PYTHON" -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload) &
pids+=("$!")

echo "Starting Express Backend (Port 5000)..."
(cd "$ROOT_DIR/backend" && exec npm run dev) &
pids+=("$!")

echo "Starting React Frontend (Port 5173)..."
(cd "$ROOT_DIR/frontend" && exec npm run dev) &
pids+=("$!")

wait -n
