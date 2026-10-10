# SENTRA — Customer Sentiment Intelligence

A cinematic dark-mode analytics website for the **AI-Based Customer Sentiment Trend Analyzer** project. The frontend includes the reference-inspired landing page, responsive dashboard, interactive charts and filters, topic exploration, alert investigation, CSV upload, and review export. A Python API provides real three-class sentiment analysis and time-based analysis.

## What's included

- **Landing page:** midnight-blue atmosphere, warm amber lighting, editorial serif headline, subtle motion, and responsive navigation.
- **Dashboard:** sentiment metrics, custom interactive trend chart, sentiment distribution, emerging topics, alerts, product/category filters, search and CSV export.
- **Demo mode:** starts with clearly labelled illustrative data so the visual experience works before the AI model is downloaded.
- **Real analysis API:** CSV validation, pretrained Hugging Face sentiment classification, date aggregation, TF-IDF/NMF topic extraction, change alerts and supporting review evidence.
- **Sample data:** `public/sample_feedback.csv` (144 timestamped reviews) for testing uploads.

## Requirements

- Node.js 20 or newer and npm
- Python 3.11 recommended for the backend
- An internet connection for the first installation and the model's first download

## 1. Start the frontend

From this project folder:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://127.0.0.1:5173`.

The landing page and demo dashboard work independently of the backend. Uploading a file for real AI analysis requires the API below.

## 2. Start the backend

Open a second terminal:

### Windows PowerShell

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

If PowerShell blocks virtual-environment activation, use Command Prompt instead:

```bat
cd backend
py -3.11 -m venv .venv
.venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### macOS / Linux

```bash
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend health endpoint is `http://127.0.0.1:8000/api/health`; the interactive API documentation is at `http://127.0.0.1:8000/docs`.

The first real analysis downloads `cardiffnlp/twitter-roberta-base-sentiment-latest`. That model was trained on English-language tweets, so evaluate its predictions against your own customer feedback before using results for decisions. It runs on CPU by default and may take time on the first request.

## CSV format

Required columns: `date` (or `timestamp`) and `review` (or `text` / `feedback`). Optional: `product`, `category`.

```csv
date,review,product,category
2026-03-05,"The package arrived five days late.",Wireless Earbuds,Electronics
2026-03-06,"Excellent quality and quick delivery.",Smart Bottle,Home & Living
```

The API accepts CSV files up to 10 MB and processes up to 5,000 usable reviews per upload. Malformed dates and blank reviews are removed; duplicate records are deduplicated. Uploaded data is processed in memory and is not intentionally saved to disk by the API.

## API

- `GET /api/health` — health check, without loading the model
- `GET /api/demo` — information about demo mode
- `POST /api/analyze` — multipart CSV upload, with `group_by=day|week|month`

The response includes overall sentiment percentages, net sentiment (`positive % - negative %`), a time series, topic candidates, alerts, review-level labels/confidence scores, and supporting review evidence. Topic extraction can return no topics if a dataset is too small or too sparse. Alerts identify notable changes and possible associations; they do not prove causation.

## Notes

- The current project is a local-development MVP. It does not include user authentication or persistent database storage.
- Demo values are illustrative, not research results.
- If real analysis fails, the UI shows the error instead of silently presenting demo results as AI output.
- To change the frontend API URL, create a root `.env` file based on `.env.example` and set `VITE_API_BASE_URL`.

## Quick visual preview

Open `preview.html` in a browser to inspect the design without installing Node packages. It is a static visual preview with a few demonstration interactions; for CSV-to-AI analysis and the complete React interactions, run the app using the instructions above.

## Backend smoke tests

After installing the backend requirements, run from `backend/`:

```bash
python -m pytest
```
