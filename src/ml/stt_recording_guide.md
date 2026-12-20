# How to collect 10-20 recordings for the speech-to-text comparison

Goal: a small test set with exact reference transcripts, so WER/CER can be
computed (`python -m scripts.compare_stt`). Use only **scripted, synthetic
phone-scam sentences read by team members or friends who agreed** - never real
calls or real people's data.

## Recording
1. Record with a phone voice recorder. Save as `.wav`, `.m4a` or `.mp3`.
2. 5-15 seconds per file, one sentence per file.
3. Make 5-10 files in Russian (`ru`) and 5-10 in Kazakh (`kk`).
4. Vary conditions: at least 2 speakers, some files in a quiet room, some with
   background noise (street, cafe), some over a phone speaker. Note the
   condition in the file name, for example `kk_03_noise.m4a`.
5. Put the files in `data/stt/` (this folder is git-ignored) and write
   `data/stt/manifest.csv` like `templates/stt_manifest_example.csv`.
   `reference` must be exactly what was said.

## Sentences to read

Russian
1. Назовите код из сообщения для отмены подозрительной операции.
2. Ваша карта заблокирована, срочно переведите деньги на безопасный счёт.
3. Вы выиграли автомобиль, оплатите доставку приза по ссылке.
4. Мама, у меня новый номер, срочно переведи двадцать тысяч на карту.
5. Вам одобрен кредит без проверок, отправьте предоплату за оформление.
6. Это служба безопасности банка, продиктуйте код из смс.
7. Заработок от трёхсот тысяч в день без вложений, пишите в телеграм.
8. Ваша посылка задержана на таможне, оплатите пошлину.

Kazakh (have a native speaker check the wording and spelling before use)
1. Сіздің картаңыз бұғатталды, растау кодын шұғыл жіберіңіз.
2. Банктің қауіпсіздік қызметі, ақшаңызды қауіпсіз шотқа аударыңыз.
3. Құттықтаймыз, сіз ұтыс ұттыңыз, сілтемеге өтіп төлем жасаңыз.
4. Сіздің несиеңіз мақұлданды, алдын ала төлем жіберіңіз.
5. Сәлем, менің нөмірім жаңа, шұғыл ақша аударып жібересің бе.
6. Кодты ешкімге айтпаңыз, банк қызметкерлері оны сұрамайды.
7. Табыс күніне үш жүз мың, салымсыз, мессенджерге жазыңыз.
8. Сіздің сәлемдемеңіз кедендік бақылауда, баж төлеңіз.

## Reporting
State the number of files, speakers, conditions and languages. With 10-20 short
files the result is indicative only; say so. Do not claim the model "supports"
Kazakh unless WER on your own recordings is acceptable for the use case.
