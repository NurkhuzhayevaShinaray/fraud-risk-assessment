"""Compare speech-to-text models on a few recordings (WER, CER, speed).

Input: a manifest CSV with columns  path,reference,language
       (language = ru or kk; paths relative to the manifest folder)
       See templates/stt_manifest_example.csv and stt_recording_guide.md.

Run from src/ml:
    pip install -r requirements-stt.txt
    python -m scripts.compare_stt --manifest data/stt/manifest.csv \
        --models tiny base small medium

Output: evaluation/stt_comparison.csv and stt_comparison.md

WER/CER are computed with jiwer after lower-casing and removing punctuation.
With only 10-20 short recordings the result is indicative, not statistically
solid; say so in the report.
"""
from __future__ import annotations

import argparse
import re
import time
from pathlib import Path
from typing import List

import jiwer
import pandas as pd

BASE = Path(__file__).resolve().parents[1]


def normalize_for_wer(s: str) -> str:
    s = s.lower().replace("ё", "е")
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def score_pairs(refs: List[str], hyps: List[str]) -> dict:
    r = [normalize_for_wer(x) for x in refs]
    h = [normalize_for_wer(x) for x in hyps]
    return {"wer": round(jiwer.wer(r, h), 3), "cer": round(jiwer.cer(r, h), 3)}


def load_model(size: str):
    from faster_whisper import WhisperModel

    return WhisperModel(size, device="cpu", compute_type="int8")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--models", nargs="+", default=["tiny", "base", "small"])
    args = ap.parse_args()

    manifest = Path(args.manifest)
    df = pd.read_csv(manifest)
    rows = []
    for size in args.models:
        print(f"== whisper {size}")
        model = load_model(size)
        hyps, secs = [], 0.0
        for p, lang in zip(df["path"], df["language"]):
            t0 = time.perf_counter()
            segs, _ = model.transcribe(str(manifest.parent / p), language=lang, vad_filter=True)
            hyps.append(" ".join(s.text.strip() for s in segs))
            secs += time.perf_counter() - t0
        df["_hyp"] = hyps
        rows.append({"model": f"whisper-{size}", "language": "all", "n": len(df),
                     **score_pairs(df["reference"].tolist(), hyps),
                     "sec_per_file": round(secs / len(df), 2)})
        for lang, part in df.groupby("language"):
            rows.append({"model": f"whisper-{size}", "language": lang, "n": len(part),
                         **score_pairs(part["reference"].tolist(), part["_hyp"].tolist()),
                         "sec_per_file": None})
    out = BASE / "evaluation"
    out.mkdir(exist_ok=True)
    res = pd.DataFrame(rows)
    res.to_csv(out / "stt_comparison.csv", index=False)
    (out / "stt_comparison.md").write_text(
        "# Speech-to-text comparison\n\n" + res.to_markdown(index=False) + "\n", encoding="utf-8")
    print(res.to_string(index=False))


if __name__ == "__main__":
    main()
