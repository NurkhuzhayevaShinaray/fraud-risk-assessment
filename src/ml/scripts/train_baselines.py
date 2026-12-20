"""Train and compare the two baselines on the SAME train/val/test split.

    Baseline 1: rule-based indicators (alayaq_ml.predict) - no training
    Baseline 2: TF-IDF (word + char n-grams) + Logistic Regression

Input : data/processed/{train,val,test}.csv   (made by scripts/prepare_data.py)
Output: evaluation/results.csv, results.md, per_language.csv, top_features.json,
        confusion_matrices.png, pr_curves.png
        models/tfidf_lr.joblib

Run from src/ml:   python -m scripts.train_baselines

Decision rule for the binary comparison: "fraud" = risk_level medium or high
(rule score >= MEDIUM_THRESHOLD). For fraud screening a missed scam (false
negative) is worse than a false alarm, so recall and PR-AUC are reported next
to precision/F1; accuracy alone is not used.
"""
from __future__ import annotations

import json
from pathlib import Path

import joblib
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (average_precision_score, confusion_matrix, f1_score,
                             precision_score, recall_score, roc_auc_score,
                             precision_recall_curve)
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.pipeline import FeatureUnion, Pipeline

from alayaq_ml.indicators import detect_indicators
from alayaq_ml.preprocess import normalize_text
from alayaq_ml.risk import MEDIUM_THRESHOLD, rule_score

BASE = Path(__file__).resolve().parents[1]
SEED = 42
MIN_RELIABLE_TEST = 100


def rule_scores(texts) -> np.ndarray:
    return np.array([rule_score(detect_indicators(normalize_text(t))) for t in texts])


def metrics(y, score, threshold) -> dict:
    y = np.asarray(y)
    pred = (np.asarray(score) >= threshold).astype(int)
    out = {
        "n": int(len(y)),
        "fraud_share": round(float(y.mean()), 3),
        "precision": round(precision_score(y, pred, zero_division=0), 3),
        "recall": round(recall_score(y, pred, zero_division=0), 3),
        "f1": round(f1_score(y, pred, zero_division=0), 3),
        "false_positives": int(((pred == 1) & (y == 0)).sum()),
        "false_negatives": int(((pred == 0) & (y == 1)).sum()),
    }
    if len(set(y)) == 2:
        out["roc_auc"] = round(roc_auc_score(y, score), 3)
        out["pr_auc"] = round(average_precision_score(y, score), 3)
    else:
        out["roc_auc"] = out["pr_auc"] = None  # only one class present
    return out


def build_pipeline() -> Pipeline:
    feats = FeatureUnion([
        ("word", TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True)),
        ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=1, sublinear_tf=True)),
    ])
    clf = LogisticRegression(class_weight="balanced", max_iter=2000, random_state=SEED)
    return Pipeline([("feats", feats), ("clf", clf)])


def fit_tfidf_lr(train: pd.DataFrame) -> Pipeline:
    pipe = build_pipeline()
    min_class = int(train["label"].value_counts().min())
    if min_class >= 3:
        cv = StratifiedKFold(n_splits=min(5, min_class), shuffle=True, random_state=SEED)
        grid = GridSearchCV(pipe, {"clf__C": [0.3, 1, 3, 10, 30]}, scoring="average_precision", cv=cv)
        grid.fit(train["text_norm"], train["label"])
        print(f"Best C = {grid.best_params_['clf__C']}  (CV PR-AUC {grid.best_score_:.3f})")
        return grid.best_estimator_
    print("Too few examples per class for cross-validation: using default C=1")
    return pipe.fit(train["text_norm"], train["label"])


def top_features(pipe: Pipeline, k: int = 15) -> dict:
    names = np.array(pipe.named_steps["feats"].get_feature_names_out())
    coef = pipe.named_steps["clf"].coef_[0]
    order = np.argsort(coef)
    clean = lambda a: [n.split("__", 1)[-1] for n in a]
    return {"fraud": clean(names[order[-k:][::-1]]), "legit": clean(names[order[:k]])}


def main() -> None:
    proc = BASE / "data" / "processed"
    train, val, test = (pd.read_csv(proc / f"{n}.csv") for n in ("train", "val", "test"))
    for df in (train, val, test):
        df["text_norm"] = df["text_norm"].fillna("")
    print(f"train={len(train)} val={len(val)} test={len(test)}")

    model = fit_tfidf_lr(train)
    scores = {
        "rule_based": (rule_scores(test["text"]), MEDIUM_THRESHOLD),
        "tfidf_logreg": (model.predict_proba(test["text_norm"])[:, 1], 0.5),
    }

    rows, per_lang = [], []
    for name, (s, thr) in scores.items():
        rows.append({"model": name, **metrics(test["label"], s, thr)})
        for lang, part in test.assign(_s=s).groupby("lang"):
            per_lang.append({"model": name, "lang": lang, **metrics(part["label"], part["_s"], thr)})

    out = BASE / "evaluation"
    out.mkdir(exist_ok=True)
    res, pl = pd.DataFrame(rows), pd.DataFrame(per_lang)
    res.to_csv(out / "results.csv", index=False)
    pl.to_csv(out / "per_language.csv", index=False)
    (out / "top_features.json").write_text(
        json.dumps(top_features(model), ensure_ascii=False, indent=2), encoding="utf-8")

    note = ""
    if len(test) < MIN_RELIABLE_TEST:
        note = (f"> WARNING: the test set has only {len(test)} messages (< {MIN_RELIABLE_TEST}). "
                "These numbers are NOT reliable and must not be used in the report.\n\n")
    (out / "results.md").write_text(
        "# Baseline results (test set)\n\n" + note + res.to_markdown(index=False)
        + "\n\n## Per language\n\n" + pl.to_markdown(index=False) + "\n", encoding="utf-8")

    # plots
    fig, axes = plt.subplots(1, 2, figsize=(8, 3.5))
    for ax, (name, (s, thr)) in zip(axes, scores.items()):
        cm = confusion_matrix(test["label"], (s >= thr).astype(int), labels=[0, 1])
        ax.imshow(cm, cmap="Blues")
        ax.set_title(name)
        ax.set_xticks([0, 1], ["legit", "fraud"])
        ax.set_yticks([0, 1], ["legit", "fraud"])
        ax.set_xlabel("predicted")
        ax.set_ylabel("true")
        for (i, j), v in np.ndenumerate(cm):
            ax.text(j, i, v, ha="center", va="center")
    fig.tight_layout()
    fig.savefig(out / "confusion_matrices.png", dpi=150)

    if test["label"].nunique() == 2:
        fig, ax = plt.subplots(figsize=(4.5, 3.5))
        for name, (s, _) in scores.items():
            p, r, _ = precision_recall_curve(test["label"], s)
            ax.plot(r, p, label=name)
        ax.set_xlabel("recall")
        ax.set_ylabel("precision")
        ax.legend()
        fig.tight_layout()
        fig.savefig(out / "pr_curves.png", dpi=150)

    (BASE / "models").mkdir(exist_ok=True)
    joblib.dump(model, BASE / "models" / "tfidf_lr.joblib")
    print(res.to_string(index=False))
    print(f"\nSaved to {out}")
    if note:
        print("\n" + note.strip())


if __name__ == "__main__":
    main()
