"""Human-readable explanations built from detected indicators (ru / kk / en).

The Kazakh strings should be reviewed by a native speaker before the final
defense.
"""
from __future__ import annotations

from typing import List

PHRASES = {
    "ru": {
        "request_for_sensitive_information": "просит сообщить конфиденциальные данные (код, пароль, данные карты)",
        "money_transfer_request": "требует перевести деньги или переложить их на «безопасный счёт»",
        "easy_money_offer": "обещает лёгкий заработок или кредит без проверок",
        "advance_payment": "требует предоплату, комиссию или оплату доставки",
        "prize_or_reward": "обещает выигрыш, приз или компенсацию",
        "family_emergency": "выдаёт себя за родственника с нового номера и просит помощи",
        "threat_or_blocking": "пугает блокировкой, удалением или ответственностью",
        "urgent_request": "торопит с действием",
        "impersonation_authority": "ссылается на банк, полицию или другую организацию",
        "suspicious_link": "содержит ссылку или предлагает перейти по ней",
        "redirect_to_messenger": "предлагает продолжить общение в мессенджере",
    },
    "kk": {
        "request_for_sensitive_information": "құпия деректерді (код, құпия сөз, карта деректері) сұрайды",
        "money_transfer_request": "ақша аударуды немесе «қауіпсіз шотқа» салуды талап етеді",
        "easy_money_offer": "оңай табыс немесе тексерусіз несие уәде етеді",
        "advance_payment": "алдын ала төлем, комиссия немесе жеткізу ақысын талап етеді",
        "prize_or_reward": "ұтыс, сыйлық немесе өтемақы уәде етеді",
        "family_emergency": "туысқан атынан жаңа нөмірден көмек сұрайды",
        "threat_or_blocking": "бұғаттаумен, жоюмен немесе жауапкершілікпен қорқытады",
        "urgent_request": "асығыс әрекет етуді талап етеді",
        "impersonation_authority": "банк, полиция немесе басқа мекеме атынан жазады",
        "suspicious_link": "сілтемені қамтиды немесе оған өтуді ұсынады",
        "redirect_to_messenger": "мессенджерде сөйлесуді жалғастыруды ұсынады",
    },
    "en": {
        "request_for_sensitive_information": "asks for confidential data (code, password, card details)",
        "money_transfer_request": "asks you to transfer money or move it to a \"safe account\"",
        "easy_money_offer": "promises easy income or a loan without checks",
        "advance_payment": "demands an advance payment, fee or delivery charge",
        "prize_or_reward": "promises a prize, winnings or compensation",
        "family_emergency": "pretends to be a relative writing from a new number",
        "threat_or_blocking": "threatens blocking, deletion or legal consequences",
        "urgent_request": "pressures you to act immediately",
        "impersonation_authority": "claims to be a bank, police or another institution",
        "suspicious_link": "contains a link or asks you to open one",
        "redirect_to_messenger": "asks you to continue in a messenger",
    },
}

TEMPLATES = {
    "ru": {
        "low": "Явных признаков мошенничества не найдено. Это не гарантия: если сообщение вызывает сомнения, проверьте отправителя в официальном канале.",
        "intro": {"medium": "Сообщение вызывает подозрение: оно", "high": "Высокий риск мошенничества: сообщение"},
        "join": "; ",
        "end": ".",
    },
    "kk": {
        "low": "Алаяқтықтың айқын белгілері табылған жоқ. Бұл кепілдік емес: күмән тудырса, жіберушіні ресми арна арқылы тексеріңіз.",
        "intro": {"medium": "Хабарлама күмән тудырады: ол", "high": "Алаяқтық қаупі жоғары: хабарлама"},
        "join": "; ",
        "end": ".",
    },
    "en": {
        "low": "No clear signs of fraud were found. This is not a guarantee: if in doubt, verify the sender through an official channel.",
        "intro": {"medium": "The message looks suspicious: it", "high": "High fraud risk: the message"},
        "join": "; ",
        "end": ".",
    },
}


def build_explanation(level: str, indicators: List[str], language: str) -> str:
    lang = language if language in TEMPLATES else "ru"
    tpl = TEMPLATES[lang]
    if level == "low" or not indicators:
        return tpl["low"]
    parts = [PHRASES[lang][i] for i in indicators[:4] if i in PHRASES[lang]]
    return f"{tpl['intro'][level]} {tpl['join'].join(parts)}{tpl['end']}"
