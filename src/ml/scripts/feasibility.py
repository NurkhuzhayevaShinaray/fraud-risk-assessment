"""Language feasibility check: is there enough data to train and evaluate per
language? Profiles every dataset listed in alayaq_ml/datasets_config.py.

    python -m scripts.feasibility            # default: 100 per class per language

Output: evaluation/feasibility.md (also printed).

Rules of thumb used for the verdict (adjust with --min-per-class):
  * fewer than 30 real messages in a class  -> numbers for that language are
    anecdotal, report examples only;
  * at least --min-per-class real messages per class in the held-out test set
    -> per-language precision/recall can be reported with wide uncertainty;
  * synthetic and translated rows never count: they are train-only.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd

from alayaq_ml.data import clean_and_dedup, load_datasets
from alayaq_ml.datasets_config import DATASETS

BASE = Path(__file__).resolve().parents[1]


def profile(df: pd.DataFrame, min_per_class: int = 100) -> dict:
    real = df[~df["synthetic"]]
    rows = []
    for lang, part in df.groupby("lang"):
        r = real[real["lang"] == lang]
        fraud_real = int((r["label"] == 1).sum())
        legit_real = int((r["label"] == 0).sum())
        smallest = min(fraud_real, legit_real)
        if smallest >= min_per_class:
            verdict = "enough for train + per-language evaluation"
        elif smallest >= 30:
            verdict = "usable for training; per-language metrics are very uncertain"
        else:
            verdict = "too little real data: report examples, do not report metrics"
        rows.append({
            "lang": lang, "total": len(part), "real_fraud": fraud_real, "real_legit": legit_real,
            "synthetic": int(part["synthetic"].sum()),
            "median_chars": int(part["text"].str.len().median()), "verdict": verdict,
        })
    return {"by_language": rows, "n_total": len(df), "n_real": len(real),
            "fraud_share_real": round(float(real["label"].mean()), 3) if len(real) else None}


def render(p: dict) -> str:
    table = pd.DataFrame(p["by_language"]).to_markdown(index=False)
    return (f"# Language feasibility check\n\nRows after deduplication: {p['n_total']} "
            f"(real: {p['n_real']}, fraud share among real: {p['fraud_share_real']}).\n\n{table}\n\n"
            "Language labels come from a letter-based heuristic (ru / kk / mixed / other); "
            "check about 50 rows by hand before quoting the numbers.\n")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--min-per-class", type=int, default=100)
    args = ap.parse_args()
    df = clean_and_dedup(load_datasets(DATASETS, base_dir=BASE))
    text = render(profile(df, args.min_per_class))
    (BASE / "evaluation").mkdir(exist_ok=True)
    (BASE / "evaluation" / "feasibility.md").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
