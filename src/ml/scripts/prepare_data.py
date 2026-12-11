from pathlib import Path
from alayaq_ml.datasets_config import DATASETS
from alayaq_ml.data import (load_datasets, clean_and_dedup, report_balance,
                            make_splits, check_leakage)

BASE = Path(__file__).resolve().parents[1]

df = load_datasets(DATASETS, base_dir=BASE)
df = clean_and_dedup(df)
report_balance(df)
train, val, test = make_splits(df)
check_leakage(train, val, test)

out = BASE / "data" / "processed"
out.mkdir(parents=True, exist_ok=True)
for name, part in [("train", train), ("val", val), ("test", test)]:
    part.to_csv(out / f"{name}.csv", index=False)
    print(name, len(part), part["label"].mean().round(3))