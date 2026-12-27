# One entry per raw dataset. label_map maps original labels to 1 (fraud) / 0 (legit).
# "synthetic": True keeps the rows in the TRAIN split only (never val/test);
# use it for translated or generated data (scripts/make_synthetic.py).
# "lang": "ru" / "kk" to force a language, None = detect it from the text.
# Expected CSV columns: see templates/own_dataset_template.csv
LABELS = {"fraud": 1, "legit": 0}

DATASETS = [
    {
        "path": "data/raw/own_ru.csv",
        "text_col": "text",
        "label_col": "label",
        "label_map": LABELS,
        "source": "own_ru",
        "lang": "ru",
        "synthetic": False,
    },
    {
        "path": "data/raw/own_kk.csv",
        "text_col": "text",
        "label_col": "label",
        "label_map": LABELS,
        "source": "own_kk",
        "lang": "kk",
        "synthetic": False,
    },
]