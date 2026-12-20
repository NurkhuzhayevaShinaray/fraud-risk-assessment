"""Fraud indicator taxonomy and regex rules (Russian, Kazakh, English).

Patterns are applied to text normalized by ``preprocess.normalize_text``
(lowercase, ё->е, URLs -> ``tok_url``, phones -> ``tok_phone``,
cards -> ``tok_card``, numbers -> ``tok_num``).

All languages are applied to every message (messages in Kazakhstan often mix
Russian and Kazakh), so a wrong language guess does not switch rules off.

``weight`` is the strength of the indicator in [0, 1]; weights are combined
with a noisy-OR in ``risk.py``. Weights are expert estimates, NOT fitted values:
they must be reviewed after evaluation on real data.
"""
from __future__ import annotations

import re
from typing import Dict, List

# name -> {"weight": float, "patterns": [regex, ...]}
INDICATORS: Dict[str, dict] = {
    "request_for_sensitive_information": {
        "weight": 0.60,
        "patterns": [
            # ru: imperative verb + (code / password / card data) within a short window
            r"(?<!не )\b(сообщите|назовите|продиктуйте|пришлите|отправьте|скажите|введите|укажите|перешлите)\b[^.!?]{0,40}\b(код|кода|коды|пароль|пин|пин-код|cvv|cvc|данные карты|номер карты|tok_card|реквизиты|паспортные данные|иин|смс)",
            r"\bподтвердите\b[^.!?]{0,30}(данные|личность|аккаунт|учетн|реквизит)",
            # kk: noun + up to 3 words + verb (SOV order)
            r"\b(код\w*|құпия сөз\w*|парол\w*|пин\w*|cvv|жеке деректер\w*|карта\w*\s+(?:нөмір|деректер)\w*)(?:\W+\w+){0,3}?\W+(?:айт|жібер|бер|көрсет|енгіз|хабарла|растаңыз)(?![пбм][аә])\w*",
            r"\b(?:деректер\w*|мәліметтер\w*)\b(?:\W+\w+){0,2}?\W+(?:растаңыз|жіберіңіз|енгізіңіз)\b",
            # en
            r"\b(share|send|provide|enter|confirm|verify|give|tell)\b[^.!?]{0,30}\b(otp|code|password|pin|cvv|card (?:number|details)|account details|your details|identity)",
        ],
    },
    "money_transfer_request": {
        "weight": 0.50,
        "patterns": [
            r"\b(переведите|переведи|перевести|перечислите|пополните|положите|скиньте|скинь|займи|займите|одолжи)\b[^.!?]{0,40}(деньг|сумм|tok_num|карт|счет|номер)",
            r"(безопасн|резервн|защищенн|специальн|единый)\w*\s+счет",
            r"\b(аударыңыз|аударып|аударуыңызды)\b",
            r"(қауіпсіз|резервтік)\s+шот\w*",
            r"\b(transfer|wire|send)\b[^.!?]{0,25}(money|funds|payment|\$)",
            r"\bsafe account\b",
        ],
    },
    "easy_money_offer": {
        "weight": 0.55,
        "patterns": [
            r"(заработок|заработать|доход|прибыл)\w*[^.!?]{0,30}(без вложений|в день|в сутки|гарантирован|от tok_num)",
            r"\bбез вложений\b|\bпассивн\w+ доход|\bинвестиц\w+|\bкриптовалют\w+",
            r"(одобрен\w*|гарантирован\w*)\s+(кредит|займ|заем)\w*|\b(кредит|займ|заем)\w*\s+без\s+(проверок|справок|залога)",
            r"\b(табыс|кіріс)\w*[^.!?]{0,30}(күніне|салымсыз|инвестиц)\w*|\bинвестиция\w*|\bсалымсыз\b",
            r"(несие\w*)\s+(мақұлданды|бекітілді)|несие\w*\s+тексерусіз",
            r"\b(earn|income|profit)\b[^.!?]{0,30}(per day|daily|guaranteed|no investment)|\bguaranteed (profit|return)s?\b|\bcrypto\w*",
        ],
    },
    "advance_payment": {
        "weight": 0.55,
        "patterns": [
            r"\bпредоплат\w+|\bоплатите\b[^.!?]{0,20}(доставк|комисси|налог|страховк|оформлен|пошлин)",
            r"комисси\w+\s+за\s+(перевод|получен|оформлен|вывод)|страхов\w+\s+взнос|\bзалог\b",
            r"алдын ала\s+төлем\w*|комиссия\w*\s+төле\w*|салық\w*\s+төле\w*|жеткізу\s+ақы\w*|төлем\s+жаса\w*|төлем\s+жібер\w*",
            r"\badvance (fee|payment)|processing fee|pay (a |the )?(fee|tax|delivery|customs)",
        ],
    },
    "prize_or_reward": {
        "weight": 0.45,
        "patterns": [
            r"\b(выиграл\w*|выигрыш\w*|приз\w*|розыгрыш\w*|подарок|подарк\w+|победител\w+|вы выбраны|вам начислен\w*|компенсаци\w+)\b",
            r"\b(ұтыс\w*|ұтты\w*|жүлде\w*|сыйлық\w*|құттықтаймыз|ұтып ал\w*)\b",
            r"\b(you (have )?won|prize|winner|congratulations|free gift)\b",
        ],
    },
    "family_emergency": {
        "weight": 0.45,
        "patterns": [
            r"\b(мам[аыу]?|пап[аыу]?|бабушк\w+|дедушк\w+|сын|доч\w+|брат|сестр\w+)\b[,!]?[^.!?]{0,40}(новый номер|сменил\w* номер|попал\w*|авария|проблем\w+|срочно)",
            r"(жаңа нөмір|нөмірім өзгерді|нөмірім жаңа)\w*",
            r"(с нового номера|новый номер|сменил\w* номер|сломал\w* телефон|потерял\w* телефон)[^.!?]{0,60}(займи|займите|одолжи|переведи|скинь|деньги)",
            r"\b(mom|dad|son|daughter)\b[,!]?[^.!?]{0,40}(new number|accident|emergency)",
        ],
    },
    "threat_or_blocking": {
        "weight": 0.30,
        "patterns": [
            r"заблокирован\w*|будет заблокирован\w*|блокировк\w+|заморожен\w*|приостановлен\w*|аннулир\w+|будет удал\w+|спишут|уголовн\w+ ответственност\w+|штраф\w*",
            r"бұғатт\w+|блокт\w+|жабыл\w+|өшіріл\w+|тоқтатыл\w+|қылмыстық жауапкершілік",
            r"\b(blocked|suspended|locked|terminated|deleted|closed|frozen)\b|will be (blocked|suspended|closed|deleted)",
        ],
    },
    "urgent_request": {
        "weight": 0.30,
        "patterns": [
            r"\b(срочно|немедленно|незамедлительно|прямо сейчас|пока не поздно|в ближайшее время|последнее предупреждение)\b",
            r"в течение tok_num\s*(минут|час)\w*",
            r"\b(шұғыл|дереу|тез арада|қазір ақ|бүгін ішінде|кідірмей)\b",
            r"\b(urgent|urgently|immediately|right now|asap|within \d+ (minutes|hours))\b|within tok_num (minutes|hours)",
        ],
    },
    "impersonation_authority": {
        "weight": 0.25,
        "patterns": [
            r"служб\w+\s+безопасност\w+|сотрудник\w*\s+(банка|полиции|кнб|мвд|прокуратуры)|следовател\w+|прокуратур\w+|\bкнб\b|\bмвд\b|полици\w+|национальн\w+ банк|налогов\w+ служб\w+",
            r"қауіпсіздік қызмет\w+|банк қызметкер\w+|полиция\w*|прокуратура\w*|ұлттық банк\w*|салық қызмет\w+",
            r"bank security|\bpolice\b|tax authority|\birs\b|customer support|security team",
        ],
    },
    "suspicious_link": {
        "weight": 0.25,
        "patterns": [
            r"\btok_url\b",
            r"по ссылк\w+|перейдите|нажмите на ссылк\w+|сілтеме\w*|\bhttps?\b|click (the |this )?link",
        ],
    },
    "redirect_to_messenger": {
        "weight": 0.25,
        "patterns": [
            r"(пишите|напишите|связывайтесь)\b[^.!?]{0,15}(whatsapp|ватсап|вотсап|telegram|телеграм|вайбер|viber)",
            r"(whatsapp|ватсап|telegram|телеграм)\w*[-\s]*(ға|ге|қа|ке)?\s*жазы\w*",
            r"(message|contact|write)\b[^.!?]{0,15}(whatsapp|telegram|viber)",
        ],
    },
}

_COMPILED: Dict[str, List[re.Pattern]] = {
    name: [re.compile(p, re.IGNORECASE) for p in spec["patterns"]]
    for name, spec in INDICATORS.items()
}


def detect_indicators(norm_text: str) -> List[str]:
    """Return names of indicators found in already-normalized text,
    ordered from strongest to weakest."""
    found = [n for n, pats in _COMPILED.items() if any(p.search(norm_text) for p in pats)]
    return sorted(found, key=lambda n: -INDICATORS[n]["weight"])


def indicator_weights() -> Dict[str, float]:
    return {n: spec["weight"] for n, spec in INDICATORS.items()}
