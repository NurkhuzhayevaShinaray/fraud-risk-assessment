import pandas as pd
from sklearn.model_selection import train_test_split

from .preprocess import normalize_text, detect_language

SEED = 42


def load_datasets(configs, base_dir="."):
    frames = []
    for cfg in configs:
        df = pd.read_csv(f"{base_dir}/{cfg['path']}")
        out = pd.DataFrame({
            "text": df[cfg["text_col"]].astype(str),
            "label": df[cfg["label_col"]].map(cfg["label_map"]),
            "source": cfg["source"],
            "synthetic": cfg.get("synthetic", False),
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


def make_splits(df, test_size=0.15, val_size=0.15):
    # Real data only in val/test: synthetic goes to train only.
    real = df[~df["synthetic"]]
    synth = df[df["synthetic"]]

    strata = real["label"].astype(str) + "_" + real["lang"]
    if strata.value_counts().min() < 3:   # too rare for stratifying by lang
        print("Rare label/lang combos: stratifying by label only")
        strata = real["label"]

    train_val, test = train_test_split(real, test_size=test_size, stratify=strata, random_state=SEED)
    strata_tv = strata.loc[train_val.index]
    train, val = train_test_split(train_val, test_size=val_size / (1 - test_size),
                                  stratify=strata_tv, random_state=SEED)
    train = pd.concat([train, synth], ignore_index=True)
    return train, val, test


def check_leakage(train, val, test):
    sets = {"train": set(train.text_norm), "val": set(val.text_norm), "test": set(test.text_norm)}
    for a, b in [("train", "val"), ("train", "test"), ("val", "test")]:
        overlap = len(sets[a] & sets[b])
        print(f"Overlap {a}/{b}: {overlap}")
        assert overlap == 0, "Leakage detected!"