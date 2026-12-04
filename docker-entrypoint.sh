#!/usr/bin/env bash
# Starts the ML service and the Express backend together.
# If either process exits, the container exits so Render restarts both.
set -u
cd /app

echo "[start] ML service on 127.0.0.1:8000"
(cd ml-service && exec python -m uvicorn app:app --host 127.0.0.1 --port 8000) &
ML_PID=$!

# Wait up to ~120s for the model to load
python - <<'PY'
import sys, time, urllib.request
for _ in range(120):
    try:
        urllib.request.urlopen("http://127.0.0.1:8000/health", timeout=2)
        print("[start] ML service is ready"); sys.exit(0)
    except Exception:
        time.sleep(1)
print("[start] ML service did not become ready"); sys.exit(1)
PY
if [[ $? -ne 0 ]]; then kill "$ML_PID" 2>/dev/null; exit 1; fi

echo "[start] Backend on port ${PORT:-5000}"
(cd backend && exec node server.js) &
API_PID=$!

trap 'kill "$ML_PID" "$API_PID" 2>/dev/null' TERM INT
wait -n "$ML_PID" "$API_PID"
code=$?
kill "$ML_PID" "$API_PID" 2>/dev/null
exit "$code"
