
from fastapi import FastAPI, Request
import os, time, logging

logging.basicConfig(level=logging.INFO)
app = FastAPI(title="Model API (stub)")

MODEL_VERSION = os.getenv("MODEL_VERSION", "v1")

@app.get("/health")
async def health():
    return {"ok": True, "model_version": MODEL_VERSION}

@app.post("/predict")
async def predict(request: Request):
    data = await request.json()
    # simple stub: echo + fake 'prediction' based on model version
    start = time.time()
    text = data.get("text", "") if isinstance(data, dict) else ""
    # fake deterministic 'prediction'
    prediction = {
        "v1": "class_A" if len(text) % 2 == 0 else "class_B",
        "v2": "class_B" if len(text) % 3 == 0 else "class_A"
    }.get(MODEL_VERSION, "class_A")
    latency_ms = (time.time() - start) * 1000
    return {"version": MODEL_VERSION, "prediction": prediction, "latency_ms": latency_ms}
