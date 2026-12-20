# One entry per raw dataset. label_map maps original labels to 1 (fraud) / 0 (legit).
# "synthetic": True keeps the rows in the TRAIN split only (never val/test).
# Expected CSV columns: see templates/own_dataset_template.csv
DATASETS = [
    {
        "path": "data/raw/sample.csv",      # 24-row smoke test: replace with real data
        "text_col": "text",
        "label_col": "label",
        "label_map": {"fraud": 1, "legit": 0},
        "source": "smoke_test",
        "lang": None,                        # None = detect; or "ru" / "kk" to force
        "synthetic": False,
    },
    # {
    #     "path": "data/raw/own_ru.csv",     # real messages collected by the team
    #     "text_col": "text", "label_col": "label",
    #     "label_map": {"fraud": 1, "legit": 0},
    #     "source": "own_ru", "lang": "ru", "synthetic": False,
    # },
    # {
    #     "path": "data/raw/own_kk.csv",     # Kazakh: real if possible
    #     "text_col": "text", "label_col": "label",
    #     "label_map": {"fraud": 1, "legit": 0},
    #     "source": "own_kk", "lang": "kk", "synthetic": False,
    # },
    # {
    #     "path": "data/raw/translated_kk.csv",  # translated/generated -> train only
    #     "text_col": "text", "label_col": "label",
    #     "label_map": {"fraud": 1, "legit": 0},
    #     "source": "translated_kk", "lang": "kk", "synthetic": True,
    # },
]
