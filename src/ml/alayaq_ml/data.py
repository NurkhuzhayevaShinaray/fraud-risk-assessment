import warnings

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import StratifiedGroupKFold

from .preprocess import normalize_text, detect_language

SEED = 42
SIMILARITY = 0.6   # char n-gram cosine above this = "same message, reworded"

# Latin/Greek look-alikes that spammers put into Russian words
_LOOKALIKES = str.maketrans("aceopxykutmhbαο", "асеорхукитмнвао")


def load_datasets(configs, base_dir="."):
    frames = []
    for cfg in configs:
        df = pd.read_csv(f"{base_dir}/{cfg['path']}")
        out = pd.DataFrame({
            "text": df[cfg["text_col"]].astype(str),
            "label": df[cfg["label_col"]].map(cfg["label_map"]),
            "source": cfg["source"],
            "synthetic": cfg.get("synthetic", False),
            # optional column: rows from one article / one series share a value
            "group": df["group"] if "group" in df.columns else None,
        })
        out["lang"] = cfg["lang"] if cfg.get("lang") else out["text"].map(detect_language)
        frames.append(out)
    df = pd.concat(frames, ignore_index=True)
    before = len(df)
    df = df.dropna(subset=["label"])
    df["label"] = df["label"].astype(int)
    print(f"Dropped {before - len(df)} rows with unmapped labels")
    return df


def clean_and_dedup(df):
    df = df.copy()
    df["text_norm"] = df["text"].map(normalize_text)
    df = df[df["text_norm"].str.len() > 0]
    n0 = len(df)
    # Dedup BEFORE splitting so identical (or number-only-different) messages
    # can never land in both train and test = no leakage.
    conflicts = df.groupby("text_norm")["label"].nunique()
    conflicting = conflicts[conflicts > 1].index
    if len(conflicting):
        print(f"WARNING: {len(conflicting)} texts appear with conflicting labels; dropping them")
        df = df[~df["text_norm"].isin(conflicting)]
    df = df.drop_duplicates(subset="text_norm", keep="first")
    print(f"Removed {n0 - len(df)} duplicate/conflicting rows -> {len(df)} left")
    return df.reset_index(drop=True)


def report_balance(df):
    print("\nClass balance:\n", df["label"].value_counts(normalize=True).round(3))
    print("\nLabel x language:\n", pd.crosstab(df["lang"], df["label"]))
    ratio = df["label"].value_counts().min() / df["label"].value_counts().max()
    if ratio < 0.3:
        print(f"\nWARNING: imbalance ratio {ratio:.2f}. Use class_weight='balanced' "
              "and judge models by PR-AUC / recall, not accuracy.")


def assign_groups(df, similarity=SIMILARITY):
    """Return one group id per row. Rows end up in the same group when they share
    a value in the ``group`` column OR when their texts are near-duplicates.
    A group is never divided between train, val and test."""
    parent = list(range(len(df)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    def union(i, j):
        parent[find(j)] = find(i)

    if "group" in df.columns:
        first = {}
        for i, value in enumerate(df["group"]):
            if pd.isna(value) or str(value).strip() == "":
                continue
            union(first.setdefault(str(value), i), i)

    texts = [t.translate(_LOOKALIKES).replace("tok_num", " ") for t in df["text_norm"]]
    if len(texts) > 1:
        x = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 4), sublinear_tf=True).fit_transform(texts)
        sim = (x @ x.T).tocoo()
        for i, j, v in zip(sim.row, sim.col, sim.data):
            if i < j and v >= similarity:
                union(int(i), int(j))
    return np.array([find(i) for i in range(len(df))])


def _pick_fold(strata, groups, share):
    """Choose a group-safe fold of about ``share`` of the rows whose label/language
    mix is closest to the whole set. Only the class counts are looked at, never
    model results."""
    n_splits = max(2, round(1 / share))
    want = strata.value_counts() * share
    best, best_cost = None, None
    for seed in range(SEED, SEED + 20):
        cv = StratifiedGroupKFold(n_splits=n_splits, shuffle=True, random_state=seed)
        with warnings.catch_warnings():   # "least populated class" (few Kazakh rows)
            warnings.simplefilter("ignore", UserWarning)
            folds = list(cv.split(np.zeros(len(strata)), strata, groups))
        for _, idx in folds:
            got = strata.iloc[idx].value_counts().reindex(want.index, fill_value=0)
            cost = float((((got - want) ** 2) / want).sum())
            if best_cost is None or cost < best_cost:
                best, best_cost = idx, cost
    return best


def make_splits(df, test_size=0.15, val_size=0.15):
    """Group-aware split: similar rows and rows of one article stay on one side.
    Real data only in val/test; synthetic goes to train only."""
    df = df.copy()
    df["split_group"] = assign_groups(df)
    real = df[~df["synthetic"]]
    synth = df[df["synthetic"]]

    strata = real["label"].astype(str) + "_" + real["lang"]
    test_idx = _pick_fold(strata, real["split_group"].to_numpy(), test_size)
    test = real.iloc[test_idx]
    rest = real.drop(test.index)
    val_idx = _pick_fold(strata.loc[rest.index], rest["split_group"].to_numpy(), val_size / (1 - test_size))
    val = rest.iloc[val_idx]
    train = rest.drop(val.index)

    # a synthetic row that resembles a val/test row would leak it into train
    held_out = set(val["split_group"]) | set(test["split_group"])
    clash = synth["split_group"].isin(held_out)
    if clash.any():
        print(f"Dropped {int(clash.sum())} synthetic rows similar to val/test rows")
    train = pd.concat([train, synth[~clash]], ignore_index=True)
    print(f"Groups: {df['split_group'].nunique()} for {len(df)} rows")
    return train, val, test


def check_leakage(train, val, test):
    parts = {"train": train, "val": val, "test": test}
    for a, b in [("train", "val"), ("train", "test"), ("val", "test")]:
        for col in ("text_norm", "split_group"):
            overlap = len(set(parts[a][col]) & set(parts[b][col]))
            print(f"Overlap {a}/{b} by {col}: {overlap}")
            assert overlap == 0, "Leakage detected!"
