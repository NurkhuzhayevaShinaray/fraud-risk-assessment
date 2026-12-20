"""Compare speech-to-text models on a few recordings (WER, CER, speed).

Input: a manifest CSV with columns  path,reference,language
       (language = ru or kk; paths relative to the manifest folder)
       See templates/stt_manifest_example.csv and stt_recording_guide.md.

Run from src/ml:

  # 1) multilingual Whisper sizes (faster-whisper):   pip install -r requirements-stt.txt
  python -m scripts.compare_stt --manifest data/stt/manifest.csv --models tiny base small

  # 2) add Kazakh fine-tuned Whisper models from Hugging Face
  #    (pip install -r requirements-stt-hf.txt; model:languages, default all)
  python -m scripts.compare_stt --manifest data/stt/manifest.csv --models small \
      --hf-models akuzdeuov/whisper-base.kk:kk abilmansplus/whisper-turbo-ksc2:kk

Why also the Hugging Face models: published results report that standard
Whisper makes many errors on Kazakh without Kazakh fine-tuning, so the
multilingual sizes alone are not a fair picture for the Kazakh part. The
candidates above are named in their model cards as Whisper models fine-tuned
on Kazakh Speech Corpus 2; check each card's license before using a model in
the product.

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
from typing import List, Optional, Sequence

import jiwer
import pandas as pd

BASE = Path(__file__).resolve().parents[1]
HF_LANG = {"ru": "russian", "kk": "kazakh"}


def normalize_for_wer(s: str) -> str:
    s = s.lower().replace("ё", "е")
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def score_pairs(refs: List[str], hyps: List[str]) -> dict:
    r = [normalize_for_wer(x) for x in refs]
    h = [normalize_for_wer(x) for x in hyps]
    return {"wer": round(jiwer.wer(r, h), 3), "cer": round(jiwer.cer(r, h), 3)}


class FasterWhisperBackend:
    def __init__(self, size: str):
        self.name = f"whisper-{size}"
        self.languages: Optional[Sequence[str]] = None  # all
        self.size, self._model = size, None

    def load(self) -> None:
        from faster_whisper import WhisperModel

        self._model = WhisperModel(self.size, device="cpu", compute_type="int8")

    def transcribe(self, path: str, lang: str) -> str:
        segs, _ = self._model.transcribe(path, language=lang, vad_filter=True)
        return " ".join(s.text.strip() for s in segs)


class HFWhisperBackend:
    """Whisper checkpoint from Hugging Face (transformers pipeline)."""

    def __init__(self, model_id: str, languages: Optional[Sequence[str]] = None):
        self.name, self.languages, self._pipe = model_id, languages, None

    def load(self) -> None:
        from transformers import pipeline

        self._pipe = pipeline("automatic-speech-recognition", model=self.name, chunk_length_s=30)

    def transcribe(self, path: str, lang: str) -> str:
        out = self._pipe(path, generate_kwargs={"language": HF_LANG[lang], "task": "transcribe"})
        return out["text"]


def run_comparison(df: pd.DataFrame, manifest_dir: Path, backends) -> pd.DataFrame:
    rows = []
    for b in backends:
        print(f"== {b.name}")
        b.load()  # model loading is not part of the timing
        part = df if b.languages is None else df[df["language"].isin(b.languages)]
        if part.empty:
            print("   no recordings in the supported languages, skipped")
            continue
        hyps, secs = [], 0.0
        for p, lang in zip(part["path"], part["language"]):
            t0 = time.perf_counter()
            hyps.append(b.transcribe(str(manifest_dir / p), lang))
            secs += time.perf_counter() - t0
        part = part.assign(_hyp=hyps)
        rows.append({"model": b.name, "language": "all", "n": len(part),
                     **score_pairs(part["reference"].tolist(), hyps),
                     "sec_per_file": round(secs / len(part), 2)})
        for lang, sub in part.groupby("language"):
            rows.append({"model": b.name, "language": lang, "n": len(sub),
                         **score_pairs(sub["reference"].tolist(), sub["_hyp"].tolist()),
                         "sec_per_file": None})
    return pd.DataFrame(rows)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--models", nargs="*", default=["tiny", "base", "small"],
                    help="faster-whisper sizes (pass nothing to skip)")
    ap.add_argument("--hf-models", nargs="*", default=[],
                    help="Hugging Face Whisper ids, optionally 'id:kk' or 'id:ru,kk'")
    args = ap.parse_args()

    backends = [FasterWhisperBackend(s) for s in args.models]
    for spec in args.hf_models:
        model_id, _, langs = spec.partition(":")
        backends.append(HFWhisperBackend(model_id, langs.split(",") if langs else None))

    manifest = Path(args.manifest)
    res = run_comparison(pd.read_csv(manifest), manifest.parent, backends)
    out = BASE / "evaluation"
    out.mkdir(exist_ok=True)
    res.to_csv(out / "stt_comparison.csv", index=False)
    (out / "stt_comparison.md").write_text(
        "# Speech-to-text comparison\n\n" + res.to_markdown(index=False) + "\n", encoding="utf-8")
    print(res.to_string(index=False))


if __name__ == "__main__":
    main()
