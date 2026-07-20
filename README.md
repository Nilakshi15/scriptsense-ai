None selected 

Skip to content
Using Gmail with screen readers
in:sent 
Conversations
2% of 15 GB used
Terms · Privacy · Program Policies
Last account activity: 6 hours ago
Details
<div align="center">

# 🩺 ScriptSense
### AI Health Literacy & Medical Report Translator

**Upload a lab report → get every biomarker, condition, and medicine highlighted on the original document and explained in plain language.**

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini%20Flash--Lite-8E75FF?logo=googlegemini&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](#license)

[Demo](#-demo) · [Screenshots](#-screenshots) · [Features](#-features) · [Tech Stack](#-tech-stack) · [Quick Start](#-quick-start)

</div>

---

## What is this?

Most people can't read their own lab reports — reference ranges and clinical shorthand aren't written for patients. ScriptSense takes a PDF or photo of a report, runs OCR, sends the text to Gemini Flash-Lite for structured analysis, and renders the **original document back with clickable, color-coded highlights** on every detected term. Click a highlight, get a short plain-language explanation. Download the whole analysis as a PDF.

It never diagnoses or prescribes — it explains.

---

## 🎬 Demo

🌐 **Live Demo:** *[add deployed link]*
🎥 **Demo Video:** *[add YouTube/Loom link]*

![ScriptSense Demo](docs/screenshots/demo.gif)

---

## 📸 Screenshots

<table>
<tr>
<td width="50%" align="center"><b>Landing Page</b><br/><img src="assets/landing.png" alt="Landing Page"/></td>
<td width="50%" align="center"><b>Upload Screen</b><br/><img src="assets/upload.png" alt="Upload Screen"/></td>
</tr>
<tr>
<td width="50%" align="center"><b>Interactive Report Viewer</b><br/><img src="assets/report-viewer.png" alt="Interactive Report Viewer"/></td>
<td width="50%" align="center"><b>Explanation Drawer</b><br/><img src="assets/explanation-drawer.png" alt="Explanation Drawer"/></td>
</tr>
<tr>
<td width="50%" align="center" colspan="2"><b>Generated Summary PDF</b><br/><img src="assets/summary-pdf.png" alt="Generated Summary PDF" width="50%"/></td>
</tr>
</table>

---

## 💡 Problem

Lab reports are full of abbreviations and reference ranges most patients were never taught to read. This leads to either anxiety-driven, unreliable web searches, or patients simply not understanding their own health data — while doctors rarely have time to explain every value.

## ✅ Solution

ScriptSense OCRs the uploaded report, sends the extracted text to Gemini Flash-Lite for structured entity extraction (biomarkers, conditions, medicines), maps each entity back to its exact position on the original document, and renders it as a clickable, color-coded highlight. Selecting a highlight opens a short, plain-language explanation. The full analysis can be exported as a PDF.

## 🆚 Why ScriptSense?

A generic chatbot requires the user to copy-paste text and returns unstructured, inconsistent prose with no link back to the source document. ScriptSense differs in three concrete ways:

- **Reads the actual file** — PDF or photo, uploaded directly, not manually transcribed
- **Positions explanations on the document itself** — via OCR word coordinates, not just a text list
- **Returns structured, consistent JSON** every time — parsed and stored, not re-read by a human each time

---

## ✨ Features

| Feature | Description |
|---|---|
| On-Document Highlighting | Color-coded boxes rendered directly on the original PDF/image |
| Severity Color Coding | 🔴 Abnormal · 🟢 Normal · 🟠 Condition · 🟣 Medicine |
| Structured AI Explanations | What it is, why it matters, current status, general advice, when to consult a doctor — under 80 words each |
| Dual OCR Engine | PyMuPDF for digital PDFs, EasyOCR for photos/scanned pages |
| One-Click PDF Export | AI summary generated as a downloadable PDF via ReportLab |
| Safety-Guardrailed AI | Prompt-level constraints prevent diagnosis or prescription |
| Dark / Light Mode | Persisted theme preference, system-preference detection |

---

## 🛠 Tech Stack

**Frontend**
- React (Vite)
- Tailwind CSS
- Framer Motion
- react-pdf
- React Router, Axios

**Backend**
- FastAPI
- Python

**AI**
- Gemini Flash-Lite

**OCR**
- PyMuPDF
- EasyOCR

**Database**
- SQLite + SQLAlchemy

**PDF**
- ReportLab

---

## 🏗 Architecture

```
Upload
  ↓
OCR (PyMuPDF / EasyOCR)
  ↓
Gemini Flash-Lite (structured JSON)
  ↓
Entity Detection (biomarkers, conditions, medicines)
  ↓
Highlight Rendering (position matched to document)
  ↓
Explanation Drawer (on click)
  ↓
PDF Summary (on demand)
```

---

## 📁 Project Structure

```
scriptsense/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI entry point
│   │   ├── config.py          # Env-driven settings
│   │   ├── database.py        # SQLAlchemy engine/session
│   │   ├── models.py          # Report, MedicalEntity ORM models
│   │   ├── schemas.py         # Pydantic request/response models
│   │   ├── routers/           # upload, ocr, analyze, report, download
│   │   ├── services/          # ocr_service, gemini_service,
│   │   │                      # highlight_service, pdf_service
│   │   └── utils/             # file_utils
│   ├── uploads/                # stored original reports
│   ├── generated/              # generated summary PDFs
│   └── requirements.txt
│
├── frontend/
│   └── src/
│       ├── api/                # axiosClient.js
│       ├── context/            # ThemeContext.jsx
│       ├── components/         # ReportViewer, HighlightOverlay,
│       │                       # ExplanationDrawer, UploadBox, etc.
│       ├── pages/               # LandingPage, UploadPage, ReportViewerPage
│       └── App.jsx
│
├── docs/screenshots/
├── LICENSE
└── README.md
```

---

## 🚀 Quick Start

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # add your GEMINI_API_KEY
uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`, click **Analyze Report**, and upload a lab report.

**Core API endpoints**

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/upload` | Upload a PDF/JPG/PNG report |
| POST | `/ocr/{report_id}` | Run OCR on the uploaded report |
| POST | `/analyze/{report_id}` | Run Gemini analysis, extract entities |
| GET | `/report/{report_id}` | Fetch report + entities |
| POST | `/download/{report_id}` | Generate and download the summary PDF |

---

## 🛡 Safety & Responsible AI

ScriptSense is scoped to explanation only, enforced at the prompt level, not just in UI copy:

- Never diagnoses a disease or condition
- Never prescribes medicine, dosage, or treatment
- Never predicts outcomes
- Only describes whether a value is within, above, or below its reference range
- Every response — UI, drawer, and PDF — includes the same disclaimer:

> *"This information is for educational purposes only and does not replace professional medical advice."*

---

## 🔮 Future Scope

- Multi-language support for OCR and explanations
- Report history and trend tracking across multiple uploads
- Doctor-shareable report links
- Mobile app (React Native)
- RAG-grounded explanations using a curated medical knowledge base

---

<div align="center">

⭐ If this project is useful to you, consider starring the repo.

</div>
README.md
Displaying README.md.None selected 