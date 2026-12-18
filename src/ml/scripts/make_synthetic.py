"""Generate TRAIN-ONLY synthetic messages (ru / kk) from templates.

    python -m scripts.make_synthetic --n 300 --out data/raw/synthetic_ru_kk.csv

Why: real Kazakh scam messages are scarce (no public dataset was found), and
templates give the TF-IDF model some Kazakh vocabulary to learn from.

Limits you must state in the report:
  * the templates were written by the team, so they mirror the rule-based
    detector; a model trained on them mostly learns the same wording;
  * Kazakh templates must be checked by a native speaker;
  * synthetic data must be marked ``synthetic: True`` in datasets_config.py so
    it stays in the TRAIN split. Never evaluate on it.
"""
from __future__ import annotations

import argparse
import random
from pathlib import Path

import pandas as pd

SLOTS = {
    "bank": ["Kaspi", "Halyk", "Jusan", "Forte", "Сбербанк", "банк"],
    "item": ["iPhone 15", "автомобиль", "ноутбук", "телевизор", "путёвку"],
    "item_kk": ["iPhone 15", "көлік", "ноутбук", "теледидар", "жолдама"],
    "shop": ["Magnum", "Small", "Technodom", "Wildberries", "Kaspi Магазин"],
    "time": ["10:30", "14:00", "18:15", "9:00"],
    "day": ["завтра", "сегодня", "в пятницу", "в понедельник"],
    "day_kk": ["ертең", "бүгін", "жұмада", "дүйсенбіде"],
}

RU_FRAUD = [
    "{bank}: ваша карта заблокирована. Срочно сообщите код из СМС для разблокировки",
    "Служба безопасности {bank}: подозрительная операция. Назовите код из сообщения для отмены",
    "Вы выиграли {item}! Перейдите по ссылке и оплатите доставку приза",
    "Вам одобрен кредит без проверок, отправьте предоплату за оформление",
    "Служба безопасности банка: переведите деньги на безопасный счёт, иначе их спишут мошенники",
    "Мама, у меня новый номер, срочно переведи деньги на карту, объясню потом",
    "Ваш аккаунт {bank} будет удалён, подтвердите данные по ссылке",
    "Заработок от 300000 в день без вложений, пишите в WhatsApp",
    "Ваша посылка задержана на таможне, оплатите пошлину по ссылке",
    "Привет, у меня сломался телефон, пишу с нового номера, займи 30000 до завтра",
]
KK_FRAUD = [
    "{bank}: сіздің картаңыз бұғатталды, растау кодын шұғыл жіберіңіз",
    "Банктің қауіпсіздік қызметі: ақшаңызды қауіпсіз шотқа аударыңыз",
    "Құттықтаймыз, сіз {item_kk} ұттыңыз! Сілтемеге өтіп, төлем жасаңыз",
    "Сіздің несиеңіз мақұлданды, алдын ала төлем жіберіңіз",
    "Сіздің {bank} аккаунтыңыз жабылады, деректерді растаңыз: сілтеме",
    "Сәлем, менің нөмірім жаңа, шұғыл ақша аударып жібересің бе",
    "Табыс күніне 300000, салымсыз, мессенджерге жазыңыз",
    "Салық қызметі: сізде берешек бар, төлем жасаңыз, әйтпесе қылмыстық жауапкершілік",
]
RU_LEGIT = [
    "Ваш код подтверждения для входа: 4821. Никому его не сообщайте",
    "Списание 3500 тг в магазине {shop}. Баланс 120400 тг",
    "Курьер приедет {day} с {time} до 18:00, номер заказа 55123",
    "Напоминаем о приёме у врача {day} в {time}",
    "Платёж за интернет успешно выполнен, спасибо",
    "Привет, встречаемся {day} в семь у входа в кино?",
    "Ваша посылка прибыла в отделение, срок хранения 5 дней",
    "Никому не сообщайте код из СМС, сотрудники {bank} никогда его не просят",
    "Лекция по машинному обучению перенесена на {day}",
    "Перевёл тебе 5000 за обед, проверь",
]
KK_LEGIT = [
    "Тапсырысыңыз жолда, курьер {day_kk} келеді",
    "Сәлем, {day_kk} сағат {time} кездесеміз",
    "Төлем сәтті орындалды, рақмет",
    "Дәрігерге қабылдау {day_kk} сағат {time}-да",
    "Қауіпсіздік үшін кодты ешкімге айтпаңыз",
    "{shop} дүкенінде 3500 тг төлем жасалды. Қалдық 120400 тг",
    "Дәріс {day_kk} басталады, аудиторияны тексеріңіз",
    "Сәлемдемеңіз бөлімшеге келді, сақтау мерзімі 5 күн",
]


def fill(template: str, rng: random.Random) -> str:
    out = template
    for key, values in SLOTS.items():
        token = "{" + key + "}"
        while token in out:
            out = out.replace(token, rng.choice(values), 1)
    return out


def generate(n_per_class: int, seed: int = 42) -> pd.DataFrame:
    rng = random.Random(seed)
    rows, seen = [], set()
    for label, templates in (("fraud", RU_FRAUD + KK_FRAUD), ("legit", RU_LEGIT + KK_LEGIT)):
        tries, made = 0, 0
        while made < n_per_class and tries < n_per_class * 50:
            tries += 1
            text = fill(rng.choice(templates), rng)
            if text in seen:
                continue
            seen.add(text)
            rows.append({"text": text, "label": label})
            made += 1
    return pd.DataFrame(rows)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=300, help="rows per class (fewer if templates run out)")
    ap.add_argument("--out", default="data/raw/synthetic_ru_kk.csv")
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args()
    df = generate(args.n, args.seed)
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(args.out, index=False)
    counts = df["label"].value_counts().to_dict()
    print(f"Wrote {len(df)} rows to {args.out}: {counts}. Mark them synthetic: True in datasets_config.py (train only).")
    if any(c < args.n for c in counts.values()):
        print(f"Note: fewer than {args.n} per class because the templates ran out; "
              "add templates (or slot values) to get more variety, otherwise the model sees near-duplicates.")


if __name__ == "__main__":
    main()
