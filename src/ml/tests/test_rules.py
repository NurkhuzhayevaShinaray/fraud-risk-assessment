"""Rule engine tests. Messages are synthetic (no real users' data)."""
import pytest

from alayaq_ml.indicators import INDICATORS
from alayaq_ml.predict import UnsupportedLanguage, analyze_text, resolve_language
from alayaq_ml.preprocess import detect_language, normalize_text
from alayaq_ml.risk import score_to_level, rule_score

FRAUD = [  # (text, expected indicator that must be present)
    ("Ваша карта заблокирована. Срочно сообщите код из СМС для разблокировки", "request_for_sensitive_information"),
    ("Вы выиграли автомобиль! Перейдите по ссылке и оплатите доставку приза", "prize_or_reward"),
    ("Служба безопасности банка: переведите деньги на безопасный счёт", "money_transfer_request"),
    ("Мама, у меня новый номер, срочно переведи 20000 на карту", "family_emergency"),
    ("Вам одобрен кредит без проверок, отправьте предоплату", "advance_payment"),
    ("Ваш аккаунт Kaspi будет удалён, подтвердите данные по ссылке", "threat_or_blocking"),
    ("Сіздің картаңыз бұғатталды, растау кодын шұғыл жіберіңіз", "request_for_sensitive_information"),
    ("Құттықтаймыз, сіз ұтыс ұттыңыз! Сілтемеге өтіп, төлем жасаңыз", "prize_or_reward"),
    ("Банктің қауіпсіздік қызметі: ақшаңызды қауіпсіз шотқа аударыңыз", "money_transfer_request"),
    ("Your account will be blocked. Verify your details immediately.", "threat_or_blocking"),
    ("Привет, у меня сломался телефон, написал с нового номера, займи 30000 до завтра", "family_emergency"),
]

LEGIT = [
    "Ваш код подтверждения для входа: 4821. Никому его не сообщайте",
    "Никому не сообщайте код из СМС, сотрудники банка никогда его не просят",
    "Списание 3500 тг в магазине Magnum. Баланс 120400 тг",
    "Карта успешно разблокирована. Спасибо, что остаетесь с нами",
    "Заказ №4421 передан курьеру, оплата при получении",
    "Перевёл тебе 5000 за обед, проверь",
    "Қауіпсіздік үшін кодты ешкімге айтпаңыз",
    "Тапсырысыңыз жолда, курьер бүгін кешке келеді",
    "Your verification code is 482913. Do not share it with anyone.",
]


@pytest.mark.parametrize("text,expected", FRAUD)
def test_fraud_detected_with_expected_indicator(text, expected):
    r = analyze_text(text)
    assert expected in r["indicators"], r
    assert r["risk_level"] in ("medium", "high")


@pytest.mark.parametrize("text", LEGIT)
def test_legit_is_low_risk(text):
    r = analyze_text(text)
    assert r["risk_level"] == "low", r


def test_response_matches_contract():
    r = analyze_text("Назовите код из сообщения, срочно")
    assert set(r) == {"risk_level", "indicators", "explanation", "language", "score"}
    assert r["risk_level"] in ("low", "medium", "high")
    assert all(i in INDICATORS for i in r["indicators"])
    assert r["explanation"].strip()
    assert 0.0 <= r["score"] <= 1.0


def test_medium_and_high_always_have_indicator_and_explanation():  # NFR-09
    for text, _ in FRAUD:
        r = analyze_text(text)
        assert r["indicators"] and r["explanation"]


def test_language_resolution():
    assert resolve_language("Сіздің картаңыз бұғатталды", None) == "kk"
    assert resolve_language("Ваша карта заблокирована", None) == "ru"
    assert resolve_language("Your card is blocked", None) == "en"
    assert resolve_language("anything", "kk") == "kk"
    with pytest.raises(UnsupportedLanguage):
        resolve_language("bonjour", "fr")


def test_explanation_follows_language():
    assert "мошенничества" in analyze_text("Срочно назовите код из смс", "ru")["explanation"]
    assert "алаяқтық" in analyze_text("Шұғыл кодты айтыңыз", "kk")["explanation"].lower()


def test_noisy_or_is_bounded_and_monotonic():
    names = list(INDICATORS)
    assert rule_score([]) == 0.0
    assert rule_score(names[:2]) >= rule_score(names[:1])
    assert rule_score(names) <= 1.0


def test_thresholds():
    assert score_to_level(0.0) == "low"
    assert score_to_level(0.34) == "low"
    assert score_to_level(0.35) == "medium"
    assert score_to_level(0.60) == "high"


def test_normalize_replaces_volatile_tokens():
    n = normalize_text("Звоните +7 701 123 45 67 или https://evil.example.kz, 4400 1234 5678 9012, сумма 5000")
    assert "tok_phone" in n and "tok_url" in n and "tok_card" in n and "tok_num" in n
    assert "5000" not in n


def test_detect_language_heuristic():
    assert detect_language("Сәлем, ертең кездесеміз") == "kk"
    assert detect_language("Привет, завтра встретимся") == "ru"



@pytest.mark.parametrize("text,expected", [
    ("Ищу людей в команду, доход от 100$ в день, пишите + в лс", "easy_money_offer"),
    ("Ищy людeй в кoмaнду, дoxoд oт 100$ в дeнь", "easy_money_offer"),  # Latin look-alikes
    ("Мне пришел код, перешлите, пожалуйста", "request_for_sensitive_information"),
])
def test_new_scam_patterns(text, expected):
    r = analyze_text(text)
    assert expected in r["indicators"] and r["risk_level"] != "low", r


@pytest.mark.parametrize("text", [
    "Это явный признак проблемы с наушниками",
    "Ищу партнёра по теннису, играю два раза в неделю",
    "Ищем сотрудника в отдел продаж, обучение за счёт компании",
    "Мне пришёл код от домофона, скинь мне потом адрес",
])
def test_ordinary_messages_stay_low(text):
    assert analyze_text(text)["risk_level"] == "low"


@pytest.mark.parametrize("word", ["құпия сөзді", "құпиясөзді"])
def test_kazakh_password_request_with_and_without_space(word):
    r = analyze_text(f"Сіз лотерея ұтып алдыңыз! Ақшаны алу үшін {word} айтыңыз!")
    assert "request_for_sensitive_information" in r["indicators"]
    assert r["risk_level"] == "high"


def test_kazakh_password_warning_stays_low():
    assert analyze_text("Құпиясөзді ешкімге айтпаңыз")["risk_level"] == "low"
