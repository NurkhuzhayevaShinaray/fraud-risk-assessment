import pandas as pd

from alayaq_ml.anonymize import anonymize
from alayaq_ml.data import clean_and_dedup
from alayaq_ml.predict import analyze_text
from scripts.compare_stt import run_comparison
from scripts.feasibility import profile, render
from scripts.make_synthetic import generate


# ---- anonymize -------------------------------------------------------------
def test_anonymize_masks_personal_data():
    text = ("Звоните +7 701 123 45 67 или 8 (777) 123-45-67, карта 4400 1234 5678 9012, "
            "ИИН 990101123456, почта ivan.petrov@mail.ru, счёт KZ86125KZT5004100100")
    out, counts = anonymize(text)
    for secret in ("701 123", "777", "4400", "990101123456", "ivan.petrov", "KZ86125"):
        assert secret not in out
    assert counts == {"[EMAIL]": 1, "[IBAN]": 1, "[CARD]": 1, "[IIN]": 1, "[PHONE]": 2}


def test_anonymize_keeps_ordinary_text_and_amounts():
    text = "Списание 3500 тг в магазине Magnum. Баланс 120400 тг"
    assert anonymize(text) == (text, {})


def test_anonymize_names_and_inflections():
    out, counts = anonymize("Айдос просит перевести деньги, Айдосу не верьте", names=["Айдос"])
    assert "Айдос" not in out and counts["[NAME]"] == 2


def test_anonymized_text_still_detected_as_fraud():
    out, _ = anonymize("Служба безопасности: переведите деньги на карту 4400 1234 5678 9012, звоните 87011234567")
    assert analyze_text(out)["risk_level"] in ("medium", "high")


# ---- feasibility -----------------------------------------------------------
def _frame(n_fraud_kk, n_legit_kk, n_fraud_ru, n_legit_ru, synth_kk=0):
    rows = []
    for i in range(n_fraud_kk):
        rows.append(dict(text=f"шұғыл код жіберіңіз {i}", label=1, lang="kk", synthetic=False))
    for i in range(n_legit_kk):
        rows.append(dict(text=f"сәлем кездесеміз {i}", label=0, lang="kk", synthetic=False))
    for i in range(n_fraud_ru):
        rows.append(dict(text=f"срочно назовите код {i}", label=1, lang="ru", synthetic=False))
    for i in range(n_legit_ru):
        rows.append(dict(text=f"привет до завтра {i}", label=0, lang="ru", synthetic=False))
    for i in range(synth_kk):
        rows.append(dict(text=f"синтетика {i}", label=1, lang="kk", synthetic=True))
    return pd.DataFrame(rows)


def test_feasibility_verdicts_and_synthetic_not_counted():
    p = profile(_frame(10, 10, 120, 150, synth_kk=500), min_per_class=100)
    by = {r["lang"]: r for r in p["by_language"]}
    assert "too little" in by["kk"]["verdict"]           # 500 synthetic rows do not help
    assert by["kk"]["real_fraud"] == 10 and by["kk"]["synthetic"] == 500
    assert "enough" in by["ru"]["verdict"]
    assert "Language feasibility" in render(p)


# ---- synthetic -------------------------------------------------------------
def test_synthetic_is_deterministic_unique_and_labelled():
    a, b = generate(40, seed=1), generate(40, seed=1)
    assert a.equals(b)
    assert a["text"].is_unique and set(a["label"]) == {"fraud", "legit"}


def test_synthetic_templates_agree_with_rules():
    df = generate(60, seed=3)
    pred = df["text"].map(lambda t: analyze_text(t)["risk_level"] != "low")
    # the generator mirrors the rules, so agreement should be (almost) complete;
    # this is a consistency check, not an accuracy estimate
    assert (pred == (df["label"] == "fraud")).mean() > 0.95


def test_synthetic_dedup_keeps_data(tmp_path):
    df = generate(30, seed=2).assign(lang="ru", source="s", synthetic=True)
    df["label"] = df["label"].map({"fraud": 1, "legit": 0})
    assert len(clean_and_dedup(df)) > 20


# ---- stt comparison plumbing (fake backends, no models needed) -------------
class FakeBackend:
    def __init__(self, name, languages, answers):
        self.name, self.languages, self.answers, self.loaded = name, languages, answers, False

    def load(self):
        self.loaded = True

    def transcribe(self, path, lang):
        return self.answers[path.rsplit("/", 1)[-1]]  # script passes the full path


def test_run_comparison_with_fake_backends(tmp_path):
    df = pd.DataFrame({
        "path": ["a.wav", "b.wav", "c.wav"],
        "reference": ["один два три", "бір екі үш", "привет мир"],
        "language": ["ru", "kk", "ru"],
    })
    perfect = FakeBackend("perfect", None, {"a.wav": "один два три", "b.wav": "бір екі үш", "c.wav": "привет мир"})
    kk_only = FakeBackend("kk-only", ["kk"], {"b.wav": "бір екі"})
    res = run_comparison(df, tmp_path, [perfect, kk_only])
    assert perfect.loaded and kk_only.loaded
    allrow = res[(res.model == "perfect") & (res.language == "all")].iloc[0]
    assert allrow["wer"] == 0.0 and allrow["n"] == 3
    kk = res[(res.model == "kk-only") & (res.language == "all")].iloc[0]
    assert kk["n"] == 1 and abs(kk["wer"] - 1 / 3) < 0.01
    assert "ru" not in set(res[res.model == "kk-only"]["language"])
