"""Mask personal data in a CSV of collected messages.

    python -m scripts.anonymize raw_collected.csv data/raw/own_ru.csv \
        --text-col text --names names.txt

Reads the input CSV, writes a copy with the text column anonymized, and prints
how many items of each kind were masked and how many rows were changed.
names.txt (optional): one first name or surname per line (for example the
names of the people who sent you the messages).
Do not commit the input file; only the anonymized output (and even that stays
in data/raw, which is git-ignored).
"""
from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd

from alayaq_ml.anonymize import anonymize


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--text-col", default="text")
    ap.add_argument("--names", help="file with one name per line")
    args = ap.parse_args()

    names = []
    if args.names:
        names = [n for n in Path(args.names).read_text(encoding="utf-8").splitlines() if n.strip()]

    df = pd.read_csv(args.input)
    totals: dict = {}
    changed = 0
    masked = []
    for t in df[args.text_col].astype(str):
        out, counts = anonymize(t, names)
        masked.append(out)
        changed += int(out != t)
        for k, v in counts.items():
            totals[k] = totals.get(k, 0) + v
    df[args.text_col] = masked
    Path(args.output).parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(args.output, index=False)
    print(f"{len(df)} rows, {changed} changed; masked: {totals or 'nothing'}")
    print("Now read at least 30 rows of the output by eye: names and addresses may remain.")


if __name__ == "__main__":
    main()
