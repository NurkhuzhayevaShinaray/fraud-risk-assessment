"""Alay-Aq ML service (HTTP, called only by the backend).

Implements the "ML service contract" from docs/architecture.md section 7.6:
    POST /ml/analyze/text   {"text", "language"}                  -> assessment
    POST /ml/analyze/audio  multipart: file + language            -> assessment + transcript
    GET  /ml/health

Errors use the same shape as the backend API:
    {"error": {"code": "...", "message": "...", "details": []}}

Privacy: original text and audio are never logged or stored. Uploaded audio is
kept in a temporary file only while it is processed and always deleted.

Run:  uvicorn service.main:app --port 8000      (from src/ml)
"""
from __future__ import annotations

import logging
import os
import tempfile
from typing import List, Optional

from fastapi import Depends, FastAPI, File, Form, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException as StarletteHTTPException

from alayaq_ml.predict import SUPPORTED_LANGUAGES, UnsupportedLanguage, analyze_text

from .stt import STTUnavailable, Transcriber, get_transcriber

CONTRACT_VERSION = "1"
MAX_TEXT_CHARS = int(os.getenv("MAX_TEXT_CHARS", "5000"))
MAX_AUDIO_BYTES = int(os.getenv("MAX_AUDIO_BYTES", str(25 * 1024 * 1024)))
AUDIO_EXTENSIONS = {".wav", ".mp3", ".m4a", ".ogg", ".flac", ".webm"}

logger = logging.getLogger("alayaq.ml")
app = FastAPI(title="Alay-Aq ML service", version=CONTRACT_VERSION)


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str, details: Optional[list] = None):
        self.status, self.code, self.message, self.details = status, code, message, details or []


def _error(status: int, code: str, message: str, details: Optional[list] = None) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        content={"error": {"code": code, "message": message, "details": details or []}},
    )


@app.exception_handler(ApiError)
async def _api_error(_: Request, exc: ApiError):
    return _error(exc.status, exc.code, exc.message, exc.details)


@app.exception_handler(RequestValidationError)
async def _validation_error(_: Request, exc: RequestValidationError):
    # Only field locations and messages are returned, never the submitted text.
    details = [{"field": ".".join(str(p) for p in e["loc"][1:]), "message": e["msg"]} for e in exc.errors()]
    return _error(400, "VALIDATION_ERROR", "Invalid request.", details)


@app.exception_handler(StarletteHTTPException)
async def _http_error(_: Request, exc: StarletteHTTPException):
    code = "NOT_FOUND" if exc.status_code == 404 else "HTTP_ERROR"
    return _error(exc.status_code, code, str(exc.detail))


@app.exception_handler(Exception)
async def _unexpected(_: Request, exc: Exception):
    logger.error("unexpected error: %s", type(exc).__name__)  # no content in logs
    return _error(500, "INTERNAL_ERROR", "Unexpected error in the ML service.")


class TextRequest(BaseModel):
    text: str
    language: Optional[str] = None


class Assessment(BaseModel):
    risk_level: str
    indicators: List[str]
    explanation: str
    language: str
    score: float


class AudioAssessment(Assessment):
    transcript: str


def _run_text(text: str, language: Optional[str]) -> dict:
    try:
        return analyze_text(text, language)
    except UnsupportedLanguage:
        raise ApiError(
            400,
            "UNSUPPORTED_LANGUAGE",
            "Supported languages: " + ", ".join(SUPPORTED_LANGUAGES) + ".",
        )


@app.get("/ml/health")
def health():
    return {"status": "ok", "contract_version": CONTRACT_VERSION, "languages": list(SUPPORTED_LANGUAGES)}


@app.post("/ml/analyze/text", response_model=Assessment)
def analyze_text_endpoint(req: TextRequest):
    text = req.text.strip()
    if not text:
        raise ApiError(400, "VALIDATION_ERROR", "Text must not be empty.")
    if len(text) > MAX_TEXT_CHARS:
        raise ApiError(400, "VALIDATION_ERROR", f"Text is longer than {MAX_TEXT_CHARS} characters.")
    return _run_text(text, req.language)


@app.post("/ml/analyze/audio", response_model=AudioAssessment)
async def analyze_audio_endpoint(
    file: UploadFile = File(...),
    language: Optional[str] = Form(None),
    stt: Transcriber = Depends(get_transcriber),
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in AUDIO_EXTENSIONS:
        raise ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Unsupported audio format.")
    data = await file.read(MAX_AUDIO_BYTES + 1)
    if len(data) > MAX_AUDIO_BYTES:
        raise ApiError(413, "FILE_TOO_LARGE", "Audio file is too large.")
    if not data:
        raise ApiError(422, "UNPROCESSABLE_AUDIO", "The audio file is empty.")

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            tmp.write(data)
            tmp_path = tmp.name
        try:
            transcript, detected = stt.transcribe(tmp_path, language)
        except STTUnavailable:
            raise ApiError(503, "STT_UNAVAILABLE", "Speech recognition is not installed.")
        except ApiError:
            raise
        except Exception:
            raise ApiError(422, "UNPROCESSABLE_AUDIO", "The audio could not be decoded.")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)  # FR-25: always delete the upload

    if not transcript.strip():
        raise ApiError(422, "UNPROCESSABLE_AUDIO", "No speech was detected in the recording.")

    # If the caller did not give a language, use the one Whisper detected when supported.
    lang = language or (detected if detected in SUPPORTED_LANGUAGES else None)
    result = _run_text(transcript, lang)
    result["transcript"] = transcript
    return result
