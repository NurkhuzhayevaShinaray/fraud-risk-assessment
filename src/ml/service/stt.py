"""Speech-to-text wrapper. Heavy libraries are imported lazily so the text
service runs (and is tested) without them.

Backends, tried in order:
  1. faster-whisper  (pip install faster-whisper)   <- recommended
  2. openai-whisper  (pip install openai-whisper)

Model size comes from WHISPER_MODEL (default "small"); choose it using the
results of scripts/compare_stt.py.
"""
from __future__ import annotations

import os
from typing import Optional, Protocol, Tuple


class STTUnavailable(RuntimeError):
    """No speech-to-text backend is installed."""


class Transcriber(Protocol):
    def transcribe(self, path: str, language: Optional[str]) -> Tuple[str, Optional[str]]:
        """Return (transcript, detected_language_code)."""


class WhisperTranscriber:
    def __init__(self, model_size: Optional[str] = None):
        self.model_size = model_size or os.getenv("WHISPER_MODEL", "small")
        self._impl = None
        self._model = None

    def _load(self) -> None:
        if self._model is not None:
            return
        try:
            from faster_whisper import WhisperModel

            self._model = WhisperModel(self.model_size, device="cpu", compute_type="int8")
            self._impl = "faster"
            return
        except ImportError:
            pass
        try:
            import whisper

            self._model = whisper.load_model(self.model_size)
            self._impl = "openai"
        except ImportError as exc:
            raise STTUnavailable(
                "Install faster-whisper (pip install -r requirements-stt.txt)"
            ) from exc

    def transcribe(self, path: str, language: Optional[str]) -> Tuple[str, Optional[str]]:
        self._load()
        lang = language if language in ("ru", "kk", "en") else None
        if self._impl == "faster":
            segments, info = self._model.transcribe(path, language=lang, vad_filter=True)
            text = " ".join(s.text.strip() for s in segments).strip()
            return text, info.language
        result = self._model.transcribe(path, language=lang)
        return result["text"].strip(), result.get("language")


_default: Optional[Transcriber] = None


def get_transcriber() -> Transcriber:
    global _default
    if _default is None:
        _default = WhisperTranscriber()
    return _default
