"""
main.py
-------
FastAPI application entry point: creates tables, configures CORS, registers
routers, and exposes a health check.

Run with:
    uvicorn app.main:app --reload
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import Base, engine
from app.routers import upload, ocr, analyze, report, download

# Create DB tables on startup (SQLite file-based, no migration tool needed for this scope)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "ScriptSense API — OCR + AI-powered medical report translation. "
        "Strictly educational: never diagnoses or prescribes."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """Catch-all so the frontend always receives a clean JSON error shape."""
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {exc}"},
    )


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "service": settings.APP_NAME, "env": settings.APP_ENV}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}


# --- Routers ---
app.include_router(upload.router)
app.include_router(ocr.router)
app.include_router(analyze.router)
app.include_router(report.router)
app.include_router(download.router)
