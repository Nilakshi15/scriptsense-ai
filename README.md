# ScriptSense — AI Health Literacy & Medical Report Translator

ScriptSense helps people understand their medical reports. Upload a lab
report (PDF or photo), and the app extracts the text, identifies medical
entities (biomarkers, diseases, medicines), highlights them directly on
your original document, and explains each one in plain language.

**ScriptSense is strictly educational.** It never diagnoses conditions or
prescribes treatment — every explanation is guardrailed and ends with a
reminder to consult a real physician.

---

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React (Vite), Tailwind CSS, React Router, Axios, Framer Motion, react-pdf |
| Backend    | FastAPI (Python) |
| OCR        | PyMuPDF (PDF text/scanned-page fallback), EasyOCR (images) |
| AI | Google Gemini API (google-genai SDK)
| Database   | SQLite + SQLAlchemy |
| PDF Export | ReportLab |

## Project Structure

```
scriptsense/
├── backend/           FastAPI app, OCR, Gemini integration, PDF export
│   └── app/
│       ├── routers/   upload, ocr, analyze, report, download
│       ├── services/  ocr_service, gemini_service, highlight_service, pdf_service
│       └── ...
└── frontend/          React + Vite + Tailwind SPA
    └── src/
        ├── pages/      LandingPage, UploadPage, ReportViewerPage
        └── components/ Navbar, Hero, UploadBox, ReportViewer, ExplanationDrawer, ...
```

---

## Getting Started

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# then edit .env and add your GEMINI_API_KEY
# (get one free at https://aistudio.google.com/app/apikey)

uvicorn app.main:app --reload
```

The API will run at `http://localhost:8000`. Interactive docs (Swagger)
are available at `http://localhost:8000/docs`.

> **Note on EasyOCR:** the first time it runs, EasyOCR downloads its
> detection/recognition models (~100MB) — this happens automatically but
> requires an internet connection on first use.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # defaults to http://localhost:8000, adjust if needed
npm run dev
```

The app will run at `http://localhost:5173`.

### 3. Use it

1. Open `http://localhost:5173`
2. Click **Analyze Report**, upload a PDF or image of a lab report
3. Wait while it's OCR'd and analyzed
4. Click any colored highlight on the report to see a plain-language explanation
5. Download the AI summary as a PDF

---

## API Reference

| Method | Endpoint              | Description |
|--------|------------------------|--------------|
| POST   | `/upload`               | Upload a PDF/JPG/PNG report |
| POST   | `/ocr/{report_id}`      | Run OCR on the uploaded report |
| POST   | `/analyze/{report_id}`  | Run Gemini analysis, store structured entities |
| GET    | `/report/{report_id}`   | Fetch report + entities |
| GET    | `/report/{report_id}/file`  | Stream the original file |
| GET    | `/report/{report_id}/pages` | Page dimensions + OCR word boxes |
| POST   | `/download/{report_id}` | Generate & download the AI summary PDF |

## Color Coding

| Color | Meaning |
|-------|---------|
| 🔴 Red    | Abnormal biomarker |
| 🟢 Green  | Normal biomarker |
| 🟠 Orange | Disease / condition |
| 🟣 Purple | Medicine |

## Safety Design

The Gemini prompt (see `backend/app/services/gemini_service.py`) explicitly
instructs the model to act only as an educator: it must never diagnose,
never prescribe, and must keep every explanation under 80 words with a
standing educational disclaimer. This same disclaimer is surfaced in the
UI drawer, the summary card, and the downloadable PDF.

## Environment Variables

**backend/.env**
```
APP_ENV=development
DEBUG=true
FRONTEND_ORIGIN=http://localhost:5173
DATABASE_URL=sqlite:///./scriptsense.db
MAX_UPLOAD_MB=15
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

**frontend/.env**
```
VITE_API_BASE_URL=http://localhost:8000
```

## License

Built for educational / competition purposes.
