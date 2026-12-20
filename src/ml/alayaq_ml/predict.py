"""Single entry point used by the ML service: text -> contract-shaped dict.

Response shape (docs/architecture.md section 7.6, ML service contract):
    {"risk_level": "low|medium|high", "indicators": [...],
     "explanation": "...", "language": "ru|kk|en", "score": 0.0-1.0}

``score`` is an optional extra the architecture document allows.

Optional learned model: if ``models/tfidf_lr.joblib`` exists and the env var
ALAYAQ_USE_MODEL=1, the final score is the average of the rule score and the
model probability. Indicators and explanations always come from the rules, so
every result stays explainable.
"""
from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Optional

from .explain import build_explanation
from .indicators import detect_indicators
from .preprocess import detect_language, normalize_text
from .risk import rule_score, score_to_level

SUPPORTED_LANGUAGES = ("ru", "kk", "en")
MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "tfidf_lr.joblib"

_model = None
_model_checked = False


class UnsupportedLanguage(ValueError):
    pass


def resolve_language(text: str, language: Optional[str]) -> str:
    """Use the requested language if supported, otherwise detect it."""
    if language and language.lower() not in ("auto", ""):
        lang = language.lower()
        if lang not in SUPPORTED_LANGUAGES:
            raise UnsupportedLanguage(lang)
        return lang
    detected = detect_language(text)
    if detected == "kk":
        return "kk"
    if detected in ("ru", "mixed"):
        return "ru"
    letters = re.findall(r"[^\W\d_]", text)
    latin = [c for c in letters if "a" <= c.lower() <= "z"]
    return "en" if letters and len(latin) / len(letters) > 0.6 else "ru"


def _load_model():
    global _model, _model_checked
    if _model_checked:
        return _model
    _model_checked = True
    if os.getenv("ALAYAQ_USE_MODEL") == "1" and MODEL_PATH.exists():
        import joblib

        _model = joblib.load(MODEL_PATH)
    return _model


def analyze_text(text: str, language: Optional[str] = None) -> dict:
    lang = resolve_language(text, language)
    norm = normalize_text(text)
    indicators = detect_indicators(norm)
    score = rule_score(indicators)

    model = _load_model()
    if model is not None:
        p = float(model.predict_proba([norm])[0][1])
        score = round((score + p) / 2.0, 4)

    level = score_to_level(score)
    return {
        "risk_level": level,
        "indicators": indicators,
        "explanation": build_explanation(level, indicators, lang),
        "language": lang,
        "score": score,
    }
