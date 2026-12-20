"""Combine indicator weights into a score in [0, 1] and a risk level."""
from __future__ import annotations

from typing import Iterable

from .indicators import INDICATORS

# Thresholds are expert estimates; tune on a validation set once real data exist.
MEDIUM_THRESHOLD = 0.35
HIGH_THRESHOLD = 0.60


def rule_score(indicators: Iterable[str]) -> float:
    """Noisy-OR: independent indicators add up but can never exceed 1."""
    p_safe = 1.0
    for name in indicators:
        p_safe *= 1.0 - INDICATORS[name]["weight"]
    return round(1.0 - p_safe, 4)


def score_to_level(score: float) -> str:
    if round(score, 3) >= HIGH_THRESHOLD:
        return "high"
    if round(score, 3) >= MEDIUM_THRESHOLD:
        return "medium"
    return "low"
