"""Mask personal data in collected messages BEFORE they are saved to a file.

The repository is public, so raw messages with real phone numbers, card
numbers or IIN must never be committed. Run every collected CSV through
``scripts/anonymize.py``, then check a sample by eye.

What is masked:   e-mail, IBAN (KZ..), card numbers, IIN (12 digits),
                  phone numbers (+7 / 8 / 7), and names from an optional list.
What is kept:     links (an important fraud signal) except the personal part
                  of an e-mail address, wording and numbers that are not IDs.

Automatic masking is not perfect (names, addresses, nicknames and unusual
number formats can remain), so a person must read the result.
"""
from __future__ import annotations

import re
from typing import Dict, Iterable, Tuple

_EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
_IBAN = re.compile(r"\bKZ\d{2}[0-9A-Z]{16}\b", re.I)
_CARD = re.compile(r"(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)")
_IIN = re.compile(r"(?<!\d)\d{12}(?!\d)")
_PHONE = re.compile(r"(?<!\d)(?:\+?7|8)[\s\-()]*\d{3}[\s\-()]*\d{3}[\s\-]*\d{2}[\s\-]*\d{2}(?!\d)")

# order matters: longer / more specific patterns first
_RULES: Tuple[Tuple[str, re.Pattern], ...] = (
    ("[EMAIL]", _EMAIL),
    ("[IBAN]", _IBAN),
    ("[CARD]", _CARD),
    ("[IIN]", _IIN),
    ("[PHONE]", _PHONE),
)


def anonymize(text: str, names: Iterable[str] = ()) -> Tuple[str, Dict[str, int]]:
    """Return (masked_text, counts_by_placeholder)."""
    counts: Dict[str, int] = {}
    out = text if isinstance(text, str) else ""
    for placeholder, pattern in _RULES:
        out, n = pattern.subn(placeholder, out)
        if n:
            counts[placeholder] = counts.get(placeholder, 0) + n
    for name in names:
        name = name.strip()
        if not name:
            continue
        out, n = re.subn(r"\b" + re.escape(name) + r"\w*", "[NAME]", out, flags=re.I)
        if n:
            counts["[NAME]"] = counts.get("[NAME]", 0) + n
    return out, counts
