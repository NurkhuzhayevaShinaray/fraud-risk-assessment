# 8. ML Service (text and speech)

Owner: Kissami Shakhnaz. Code: `src/ml`. Status: Phase 1 (December): working
rule-based service that follows the agreed contract v1, baseline training and
evaluation scripts, speech-to-text comparison tooling. Trained-model results
depend on the datasets (see 8.7).

## 8.1 Role in the architecture

The ML service is a separate Python (FastAPI) service called only by the
backend over HTTP (decision C1 in the technology comparison). It implements the
"ML service contract" of Section 7.6. The backend can use it in place of the
mock service from today: `ML_SERVICE_URL=http://localhost:8000`.

```
cd src/ml
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn service.main:app --port 8000
# audio: pip install -r requirements-stt.txt   (and ffmpeg)
```

## 8.2 Endpoints (contract v1)

| Method | Endpoint | Request | Response |
|---|---|---|---|
| POST | `/ml/analyze/text` | `{ "text": "...", "language": "ru" }` (`language` optional: ru, kk, en) | `{ "risk_level", "indicators", "explanation", "language", "score" }` |
| POST | `/ml/analyze/audio` | multipart: `file` (wav, mp3, m4a, ogg, flac, webm) + `language` (optional) | same fields plus `transcript` |
| GET | `/ml/health` | none | `{ "status": "ok", "contract_version": "1", "languages": [...] }` |

`score` (0 to 1) is the optional numeric field mentioned in Section 7.6. The
backend may ignore it (zod strips unknown fields) or expose it.

Example request and response:

```json
{ "text": "Ваша карта заблокирована. Срочно сообщите код из СМС для разблокировки", "language": "ru" }
```
```json
{
  "risk_level": "high",
  "indicators": ["request_for_sensitive_information", "threat_or_blocking", "urgent_request"],
  "explanation": "Высокий риск мошенничества: сообщение просит сообщить конфиденциальные данные (код, пароль, данные карты); пугает блокировкой, удалением или ответственностью; торопит с действием.",
  "language": "ru",
  "score": 0.804
}
```

Recommendations and the disclaimer are added by the backend (Section 7.6),
not by the ML service.

## 8.3 Errors

The ML service uses the same envelope as the backend:
`{ "error": { "code", "message", "details": [] } }`. Error responses never
contain the submitted text.

| HTTP | Code | When | Suggested backend mapping |
|---|---|---|---|
| 400 | VALIDATION_ERROR | empty text, text over 5000 characters, invalid body | 400 VALIDATION_ERROR |
| 400 | UNSUPPORTED_LANGUAGE | `language` is not ru, kk or en | 400 VALIDATION_ERROR (FR-07) |
| 413 | FILE_TOO_LARGE | audio over 25 MB (`MAX_AUDIO_BYTES`) | 413 FILE_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE | extension not in the audio list | 415 UNSUPPORTED_MEDIA_TYPE |
| 422 | UNPROCESSABLE_AUDIO | empty, undecodable or silent recording | 422 UNPROCESSABLE_AUDIO |
| 503 | STT_UNAVAILABLE | speech-to-text library not installed | 503 ML_UNAVAILABLE |
| 500 | INTERNAL_ERROR | unexpected error | 502 ML_BAD_RESPONSE |

Timeouts and "service not reachable" are handled by the backend (FR-15, FR-16).

## 8.4 Method

1. **Normalization.** Lower-case, `ё`→`е`; URLs, phone numbers, card numbers
   and digits are replaced by placeholders (`tok_url`, `tok_phone`,
   `tok_card`, `tok_num`). This keeps the signal ("there was a link") and
   removes values that models would memorize.
2. **Indicator detection (rules).** 11 indicators with regular expressions in
   Russian, Kazakh and English. All patterns are applied to every message
   because messages in Kazakhstan often mix Russian and Kazakh. Negated
   warnings ("never tell anyone the code", "кодты ешкімге айтпаңыз") are not
   flagged.
3. **Score.** Noisy-OR of the indicator weights: `1 - Π(1 - w_i)`.
4. **Level.** low < 0.35 ≤ medium < 0.60 ≤ high. A request for a code or
   password alone already gives high (0.60).
5. **Explanation.** Built from the detected indicators in the message language
   (ru, kk or en). Every medium or high result lists at least one indicator and
   an explanation (NFR-09).
6. **Optional learned model.** If `models/tfidf_lr.joblib` exists and
   `ALAYAQ_USE_MODEL=1`, the final score is the mean of the rule score and the
   TF-IDF + Logistic Regression probability. Indicators and explanations still
   come from the rules, so results stay explainable.

| Indicator | Weight | Meaning |
|---|---|---|
| `request_for_sensitive_information` | 0.60 | asks for confidential data (code, password, card details) |
| `easy_money_offer` | 0.55 | promises easy income or a loan without checks |
| `advance_payment` | 0.55 | demands an advance payment, fee or delivery charge |
| `money_transfer_request` | 0.50 | asks you to transfer money or move it to a "safe account" |
| `prize_or_reward` | 0.45 | promises a prize, winnings or compensation |
| `family_emergency` | 0.45 | pretends to be a relative writing from a new number |
| `threat_or_blocking` | 0.30 | threatens blocking, deletion or legal consequences |
| `urgent_request` | 0.30 | pressures you to act immediately |
| `impersonation_authority` | 0.25 | claims to be a bank, police or another institution |
| `suspicious_link` | 0.25 | contains a link or asks you to open one |
| `redirect_to_messenger` | 0.25 | asks you to continue in a messenger |

Weights and thresholds are expert estimates. They have not been fitted or
validated on real data and must be tuned on a validation set (8.7).

## 8.5 Privacy

- The service never logs or stores message text or transcripts.
- An uploaded recording lives in a temporary file only while it is processed
  and is deleted in a `finally` block, also after errors (FR-25, TC-12, TC-13).
- Validation errors list field names only, not the submitted values.
- Test and sample data are synthetic.

## 8.6 Verification

`cd src/ml && python -m pytest tests` runs 59 tests: rule detection for 11
fraud messages in ru/kk/en, 9 legitimate messages that must stay low
(including OTP messages and warnings), contract fields, error format, audio
validation and temporary-file cleanup (with a fake transcriber), and the
WER/metrics code.

These checks use messages written by the team, some of them while writing the
rules, so they show that the code works, not how accurate it is on real
traffic. Accuracy is measured with `scripts/train_baselines.py` on a held-out
test set of real messages.

## 8.7 Evaluation plan and what is still open

| Item | Tool | Status |
|---|---|---|
| Data cleaning, deduplication, leakage check, stratified split | `scripts/prepare_data.py` | done, run on 328 own messages (300 ru, 28 kk) |
| Rule-based vs TF-IDF + Logistic Regression: precision, recall, F1, ROC-AUC, PR-AUC, confusion matrix, per-language results, top features | `scripts/train_baselines.py` | done; waits for real datasets |
| Speech-to-text comparison: WER, CER, seconds per file | `scripts/compare_stt.py` | done; waits for 10-20 recordings (`src/ml/stt_recording_guide.md`) |
| Language feasibility check for Kazakh and Russian | `docs/ml-datasets-feasibility.md`, `scripts/feasibility.py` | desk research done; measured verdict waits for own data |
| Candidate datasets | `docs/ml-datasets-feasibility.md` (section 9.1) | catalogue done; no suitable public Kazakh data found; own collection required |
| Data collection, anonymization, train-only synthetic data | `docs/ml-data-collection-protocol.md`, `scripts/anonymize.py`, `scripts/make_synthetic.py` | tools ready; collection is the team's task |

Which metric matters most: a missed scam (false negative) costs more than a
false alarm, so recall and PR-AUC are reported together with precision; accuracy
alone is not used. The script prints a warning and writes it into `results.md`
when the test set has fewer than 100 messages.

## 8.8 Known limitations

- Rules depend on wording. Scams phrased in new ways or in a different style
  (for example Latin-script Kazakh) are missed; new patterns must be added.
- Weights and thresholds are not calibrated on real data.
- Language detection is a heuristic based on Kazakh-specific letters. Short or
  fully Russian-letter Kazakh text is detected as Russian; the rules still apply.
- Kazakh explanation texts need a review by a native speaker.
- Speech-to-text quality for Kazakh has not been measured yet; do not present
  Kazakh audio as supported until WER is measured on own recordings.
- English support is minimal and exists only for the example in the contract.
