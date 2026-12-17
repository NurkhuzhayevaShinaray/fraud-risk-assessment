# ML module (Alay-Aq)

Fraud risk assessment for text and speech (Russian, Kazakh). Full description:
`docs/ml-service.md`.

## Quick start

```bash
cd src/ml
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pytest tests                    # 57 tests
uvicorn service.main:app --port 8000      # ML service for the backend
```

Try it:

```bash
curl -s -X POST localhost:8000/ml/analyze/text -H 'content-type: application/json' \
  -d '{"text":"Назовите код из сообщения, срочно","language":"ru"}'
```

Audio needs the optional speech-to-text library and ffmpeg:
`brew install ffmpeg && python -m pip install -r requirements-stt.txt`.

## Folder structure

```
alayaq_ml/     preprocess, indicators (rules), risk, explain, predict, data, datasets_config
service/       FastAPI app (main.py) and speech-to-text wrapper (stt.py)
scripts/       prepare_data, make_sample, train_baselines, compare_stt, anonymize, feasibility, make_synthetic
tests/         pytest suite
templates/     dataset and STT manifest templates
data/raw       original datasets (git-ignored)    data/processed   splits (git-ignored)
models/        trained models (git-ignored)       evaluation/      results, plots
```

## Workflow with real data

0. Collect messages with `docs/ml-data-collection-protocol.md`, then mask personal data:
   `python -m scripts.anonymize raw.csv data/raw/own_ru.csv --names names.txt`
1. Put CSV files (`text,label`) in `data/raw/` and list them in `alayaq_ml/datasets_config.py`
   (mark translated or generated data `synthetic: True`; it goes to train only).
   Optional train-only Kazakh/Russian templates: `python -m scripts.make_synthetic`.
2. `python -m scripts.prepare_data`   (cleaning, deduplication, leakage check, splits)
   `python -m scripts.feasibility`    (is there enough real data per language?)
3. `python -m scripts.train_baselines` (results in `evaluation/`, model in `models/`)
4. Use the learned model in the service: `ALAYAQ_USE_MODEL=1 uvicorn service.main:app --port 8000`
5. Speech: record 10-20 files (`stt_recording_guide.md`), then
   `python -m scripts.compare_stt --manifest data/stt/manifest.csv --models tiny base small`
   Add Kazakh fine-tuned models (`pip install -r requirements-stt-hf.txt`):
   `... --hf-models akuzdeuov/whisper-base.kk:kk abilmansplus/whisper-turbo-ksc2:kk`

Numbers from `data/raw/sample.csv` (24 rows, written by hand) only prove that the
pipeline runs. Do not put them in a report.

## Docker

```bash
cd src/ml && docker build -t alayaq-ml . && docker run -p 8000:8000 alayaq-ml
```
(Run `mkdir -p models` first if no trained model exists yet.)
