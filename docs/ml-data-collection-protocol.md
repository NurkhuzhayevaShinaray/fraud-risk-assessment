# 10. Data collection protocol (messages and recordings)

Purpose: build the real test and training data for Alay-Aq without exposing
anyone's personal data. The repository is public, so raw data never goes into it.

## 10.1 Rules

1. **Consent.** Collect messages only from people who agree and know the use
   (a university project, results in an academic report). Do not collect from
   other people's private chats and do not scrape accounts.
2. **No personal data in storage.** Run every file through the anonymizer
   (`python -m scripts.anonymize raw.csv data/raw/own_ru.csv --names names.txt`),
   then read at least 30 rows of the output. The tool masks phone numbers, card
   numbers, IIN, IBAN and e-mails, and the names you list. Names, addresses and
   nicknames can remain, so a person must read the result.
3. **Where files live.** Raw collected files stay on a private drive and are
   deleted after anonymizing. Only `data/raw/` (git-ignored) on one machine and
   a private shared folder hold the anonymized CSV. Do not commit data.
4. **Recordings** are read by the team or by friends from a script
   (`stt_recording_guide.md`). No real calls, no recordings of people who did
   not agree, and no one's real card or personal data in the script.
5. **Source of scam examples.** Messages that classmates and relatives received,
   public warnings of banks and of the police with example texts (cite the
   source in the `source` column), and the team's own paraphrases (mark those
   `synthetic`).

## 10.2 File format

CSV with the columns of `templates/own_dataset_template.csv`:
`text,label,source` where `label` is `fraud` or `legit` and `source` names
where it came from (for example `classmates_ru`, `kaspi_warning_site`).
One file per language (`own_ru.csv`, `own_kk.csv`); list them in
`alayaq_ml/datasets_config.py` (`synthetic: False`).

## 10.3 Labelling guide

`fraud` if the message tries to get money, codes, card or login data, or to
push the person into an urgent action by pretending to be someone else, by a
prize, a threat or an offer too good to be true.

`legit` if it is a normal message: friend or family chat, delivery or order
notice, bank notice of a payment, one-time code with the warning not to share
it, reminders, official information.

Collect **hard negatives on purpose**, they are what makes a detector useful:
real one-time-code messages, bank payment notices with a link, messages from
relatives asking to transfer money for a real reason, urgent but harmless
messages from teachers or employers, official warnings about fraud. Include at
least a quarter of such messages among the `legit` rows.

Two people label a sample of 50 messages independently; if they disagree on
more than 10 percent, rewrite the rules above.

## 10.4 Short collection form (Google Form)

Title: "Help us test a fraud-message checker (anonymous)". Text: "Paste a scam
message you or your relatives received, or a normal message that looks
suspicious. Remove names, phone numbers and card numbers if you can; we also
mask them automatically. The messages are used only in a university project."

Questions:
1. Message text (long answer).
2. Language: Russian / Kazakh / mixed.
3. Is it a scam or a normal message? (scam / normal / not sure).
4. Where did it arrive? (SMS / WhatsApp / Telegram / call transcript / other).
5. Optional: what made it look suspicious or normal?
6. Consent checkbox: "I agree that the anonymized text is used in the project."

Export the answers to CSV, rename columns to `text,label,source`, then run the
anonymizer.

## 10.5 Targets

At least 150 scam and 150 normal Russian messages, and at least 100 scam and
100 normal Kazakh messages, about a quarter of them hard negatives. Fewer than
30 per class and language means that language is reported with examples only
(`python -m scripts.feasibility` prints the verdict).
