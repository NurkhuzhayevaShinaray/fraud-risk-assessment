import re
import unicodedata

KAZAKH_SPECIFIC = set("әғқңөұүһіӘҒҚҢӨҰҮҺІ")

_URL = re.compile(r"(https?://\S+|www\.\S+|\b[\w-]+\.(?:kz|ru|com|org|net|info|xyz|top|ly|cc)\b\S*)", re.I)
_PHONE = re.compile(r"(?<!\d)(?:\+?7|8)[\s\-()]*\d{3}[\s\-()]*\d{3}[\s\-]*\d{2}[\s\-]*\d{2}(?!\d)")
_CARD = re.compile(r"(?<!\d)(?:\d[ \-]?){13,19}(?!\d)")
_EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")
_DIGITS = re.compile(r"\d+")
_SPACES = re.compile(r"\s+")


def normalize_text(text: str) -> str:
    """Lowercase, replace volatile tokens (URL/phone/card/numbers) with placeholders."""
    if not isinstance(text, str):
        return ""
    t = unicodedata.normalize("NFKC", text).lower().replace("ё", "е")
    t = _URL.sub(" tok_url ", t)
    t = _PHONE.sub(" tok_phone ", t)
    t = _CARD.sub(" tok_card ", t)
    t = _EMOJI.sub(" ", t)
    t = _DIGITS.sub(" tok_num ", t)
    return _SPACES.sub(" ", t).strip()


def detect_language(text: str, kk_threshold: float = 0.3) -> str:
    """Heuristic: ru / kk / mixed / other, based on Kazakh-specific letters."""
    if not isinstance(text, str):
        return "other"
    words = re.findall(r"[^\W\d_]+", text)
    cyr = [w for w in words if re.search(r"[а-яА-ЯёЁ" + "".join(KAZAKH_SPECIFIC) + "]", w)]
    if not cyr:
        return "other"
    kk_share = sum(any(c in KAZAKH_SPECIFIC for c in w) for w in cyr) / len(cyr)
    if kk_share == 0:
        return "ru"
    return "kk" if kk_share >= kk_threshold else "mixed"