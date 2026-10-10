from __future__ import annotations

from io import BytesIO
from typing import Literal

import pandas as pd
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .services.analysis import analyze_dataframe
from .services.sentiment import classify_reviews, is_model_loaded

APP_VERSION = "1.0.0"
MAX_UPLOAD_BYTES = 10 * 1024 * 1024

app = FastAPI(
    title="SENTRA Customer Sentiment API",
    description="Sentiment classification, trend analysis, topic extraction and evidence-backed alerts.",
    version=APP_VERSION,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:4173",
        "http://localhost:4173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, str | bool]:
    """Health check; does not force an expensive model download."""
    return {"status": "ok", "service": "sentra-api", "model_loaded": is_model_loaded()}


@app.get("/api/demo")
def demo_info() -> dict[str, str]:
    """Describe the local demo mode; the browser contains clearly labelled demo metrics."""
    return {
        "mode": "demo",
        "notice": "The browser demo uses illustrative sample data. Upload a CSV to run the real model.",
        "upload_endpoint": "/api/analyze",
    }


@app.post("/api/analyze")
async def analyze_csv(
    file: UploadFile = File(...),
    group_by: Literal["day", "week", "month"] = Form("month"),
):
    """Classify feedback from a CSV and return sentiment trends, topics, alerts and evidence."""
    filename = (file.filename or "").lower()
    if not filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Upload a CSV file (.csv).")
    raw = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="The file is larger than 10 MB. Split it into smaller CSV files.")
    if not raw.strip():
        raise HTTPException(status_code=400, detail="The CSV file is empty.")

    try:
        try:
            frame = pd.read_csv(BytesIO(raw), encoding="utf-8-sig")
        except UnicodeDecodeError:
            frame = pd.read_csv(BytesIO(raw), encoding="latin-1")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not read this CSV: {exc}") from exc

    # Accept common alternative names but normalize to the documented schema.
    normalized = {str(column).strip().lower(): column for column in frame.columns}
    date_column = next((normalized[k] for k in ("date", "timestamp", "created_at", "datetime") if k in normalized), None)
    review_column = next((normalized[k] for k in ("review", "text", "feedback", "comment", "content") if k in normalized), None)
    if date_column is None or review_column is None:
        raise HTTPException(
            status_code=400,
            detail="CSV needs a date/timestamp column and a review/text/feedback column. Optional columns: product, category.",
        )

    rename = {date_column: "date", review_column: "review"}
    for name in ("product", "category"):
        if name in normalized:
            rename[normalized[name]] = name
    frame = frame.rename(columns=rename)
    if "product" not in frame:
        frame["product"] = "Unspecified"
    if "category" not in frame:
        frame["category"] = "Unspecified"

    frame["date"] = pd.to_datetime(frame["date"], errors="coerce", utc=True).dt.tz_convert(None)
    frame["review"] = frame["review"].fillna("").astype(str).str.strip()
    frame = frame.dropna(subset=["date"])
    frame = frame[frame["review"].str.len() > 0]
    frame = frame.drop_duplicates(subset=["date", "review", "product", "category"]).reset_index(drop=True)
    if frame.empty:
        raise HTTPException(status_code=400, detail="No usable reviews remain. Check that date and review values are present.")
    if len(frame) > 5000:
        raise HTTPException(status_code=413, detail="This first version supports up to 5,000 reviews per analysis. Split the dataset and retry.")

    try:
        prediction_rows = classify_reviews(frame["review"].tolist())
        result = analyze_dataframe(frame, prediction_rows, group_by)
        return JSONResponse(content=result)
    except RuntimeError as exc:
        # Clear dependency/model error instead of pretending the request succeeded.
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analysis failed unexpectedly: {exc}") from exc
