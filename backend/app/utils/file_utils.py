"""
file_utils.py
-------------
Small helpers for safely saving and validating uploaded files.
"""

import uuid
from pathlib import Path
from fastapi import UploadFile, HTTPException

from app.config import settings


def validate_upload(file: UploadFile) -> str:
    """Validate extension and return the lowercase extension (e.g. '.pdf')."""
    ext = Path(file.filename or "").suffix.lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: "
            f"{', '.join(sorted(settings.ALLOWED_EXTENSIONS))}",
        )
    return ext


async def save_upload(file: UploadFile) -> tuple[str, str, str]:
    """
    Persist an UploadFile to disk with a UUID-based name to avoid collisions
    and path traversal issues. Returns (stored_filename, absolute_path, file_type).
    """
    ext = validate_upload(file)
    stored_filename = f"{uuid.uuid4().hex}{ext}"
    dest_path = settings.UPLOAD_DIR / stored_filename

    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    size = 0
    with open(dest_path, "wb") as out_file:
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            if size > max_bytes:
                out_file.close()
                dest_path.unlink(missing_ok=True)
                raise HTTPException(
                    status_code=413,
                    detail=f"File exceeds max upload size of {settings.MAX_UPLOAD_MB} MB",
                )
            out_file.write(chunk)

    file_type = "pdf" if ext == ".pdf" else "image"
    return stored_filename, str(dest_path), file_type
