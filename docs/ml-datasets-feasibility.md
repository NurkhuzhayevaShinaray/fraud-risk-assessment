# 9. Datasets and language feasibility (Kazakh, Russian)

Owner: Kissami Shakhnaz. Status: desk research done on 17 December 2026.
"Verified" below means a description page was read on that date.

**Update, 27 December 2026.** After this research a first dataset was built from
public sources (2,899 messages after cleaning: 2,152 Russian, 747 Kazakh) and
both text baselines were measured. Sources: saq-bol 1,566, Common Voice 652,
tg-spam 444, KazScam draft 76, Telegram Corpus KAZ_RU 70, FraudLens RU 62,
ALT Gnome Telegram spam 29. The data files stay out of the repository because
licences differ and saq-bol has none. Results: `src/ml/evaluation/results.md`.
The sections below describe the state on 17 December.

## 9.1 Candidate text datasets

| # | Dataset | Language | Size | What it contains | Access / licence | Verdict |
|---|---|---|---|---|---|---|
| 1 | UCI SMS Spam Collection (also on Hugging Face as `sms_spam`) | English | 5,574 messages | real SMS, ham or spam | public; check the licence on the UCI page | Not for the product. Use only as a sanity check of the pipeline. |
| 2 | SpamShield Datasets (`M-Arjun/SpamShield-Datasets` on Hugging Face), self-published by one author | 23 languages including Russian; Kazakh is not listed | about 1,235 Russian messages (635 ham, 600 spam) according to a model page; 149,359 messages in total | spam and some phishing/scam categories; built from open-source sets plus synthetic augmentation | CC-BY-4.0 according to the author's post. I could not open the dataset page. | Possible extra Russian training data **after** reading 100 rows by hand. Treat as train-only. It is spam in general, not fraud against Kazakhstani users. |
| 3 | SMS Spam Multilingual Collection (`ashu0311/...` on Hugging Face) | Russian and other languages; Kazakh not seen in the listing | small (1K to 10K rows) | the English UCI messages machine-translated with M2M100 | on Hugging Face | Not real Russian SMS. At most train-only. Not recommended. |
| 4 | `RUSpam/spam_dataset_v4` | Russian | unknown | referenced by the model card of `RUSpam/spam_deberta_v4` | the organization page says no public datasets yet | Unverified, may be private. Ask the authors or skip. |
| 5 | SMS Phishing Dataset (Mendeley Data) | English | 5,971 messages (4,844 ham, 489 spam, 638 smishing) | real phishing SMS | public | English only. Useful for ideas about smishing wording, not for training the Russian/Kazakh model. |
| 6 | Kazakh spam datasets of the SDU thesis (Ydyrys) and the SDU Bulletin paper (2023); a 2025 paper on Naive Bayes for Kazakh spam | Kazakh | small, manually collected | spam and non-spam messages | no download link found | The only Kazakh work found. The authors say annotated Kazakh datasets are lacking. Email the authors and ask for the data for study purposes. |
| 7 | Own collection by the team | Russian, Kazakh | target in 9.4 | scam and normal messages from classmates, relatives, official bank warnings | private (the repository is public) | **Required**, see `docs/ml-data-collection-protocol.md`. |

No public, labelled Kazakh fraud-message dataset and no public, verified
Russian fraud-SMS dataset from Kazakhstan were found. This is a result of the
research and should be stated in the report.

## 9.2 Candidate speech resources

| Resource | Language | Notes |
|---|---|---|
| Kazakh Speech Corpus 2 (KSC2, ISSAI) | Kazakh | over 1,000 hours of transcribed speech, contains Kazakh-Russian code-switching. Access through a request form; the page names no licence. |
| Common Voice and FLEURS | Kazakh, Russian | read speech, used in the model cards and papers below. Check each licence. |
| Golos | Russian | Russian speech corpus used in a Nazarbayev University thesis on code-switching ASR. |

Whisper models relevant for Kazakh (results are those reported by the authors
on KSC2 or similar test sets, not measured by us):

| Model | Reported result |
|---|---|
| Whisper large-v3-turbo, no Kazakh fine-tuning | 81.2% WER on the KSC2 test set (LREC 2026 paper) |
| `abilmansplus/whisper-turbo-ksc2` | 9.16% WER on the KSC2 test partition (model card) |
| `akuzdeuov/whisper-base.kk` (Kazakh only) | 15.36% WER on the KSC2 test set (model card) |
| `InflexionLab/sybyrla` (large-v3 fine-tuned) | about 17.7% WER on KSC2 (model card) |

These numbers come from clean test sets, not from phone calls or noisy
recordings, so they are an upper bound on what we can expect.

## 9.3 Feasibility conclusions

| Task | Feasible? | Why and condition |
|---|---|---|
| Russian text | Yes, with own data | Rules work without training data. Learning needs the team's own messages; public sets are spam-oriented, partly synthetic or translated. |
| Kazakh text | Only with own data, and results stay indicative | No public labelled data. With fewer than 30 real messages per class the numbers are anecdotal, with at least 100 per class in the test set they are usable with wide uncertainty (`python -m scripts.feasibility`). |
| Russian speech | Yes | Standard multilingual Whisper is expected to be adequate; confirm on own recordings. |
| Kazakh speech | Only with a Kazakh fine-tuned model | Standard Whisper without Kazakh fine-tuning makes many errors on Kazakh, so the comparison must include fine-tuned models (`compare_stt.py --hf-models`). Check each model's licence before using it in the product. |

## 9.4 Plan and data targets

1. Collect real messages (protocol in `docs/ml-data-collection-protocol.md`):
   target at least 150 scam and 150 normal messages in Russian, and at least
   100 scam and 100 normal in Kazakh. If less is possible, report examples
   instead of metrics for that language.
2. Keep a test set of real messages that nobody trains on (about 15 percent).
3. Translated or generated data (`scripts/make_synthetic.py`, dataset 2 or 3
   after inspection) goes to the training set only and is reported separately.
4. Record 10 to 20 audio files and run `compare_stt.py` with the multilingual
   sizes and at least one Kazakh fine-tuned model.
5. Rerun `python -m scripts.feasibility` after each data addition and keep
   `evaluation/feasibility.md` as evidence for the report.

## 9.5 Open decisions for the team

- Is it acceptable to use dataset 2 (self-published, partly synthetic) as extra
  Russian training data?
- Who contacts the SDU authors for the Kazakh spam data?
- Who reviews the Kazakh texts (explanations, synthetic templates, recording
  sentences)?
