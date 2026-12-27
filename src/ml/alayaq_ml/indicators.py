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
            # "a code came, forward it, please" / "you need to dictate the code"
            r"\bкод\b[^.!?]{0,30}(?<!не )\b(перешли|пришли|скинь|продиктуй|скажи|отправь)(те)?(\s+(мне|его|сюда))?\s*([.,!?]|$)",
            r"(нужно|надо|необходимо)\b[^.!?]{0,40}\b(продиктовать|назвать|сообщить|подтвердить)\b[^.!?]{0,20}(код|данные|парол)",
            r"\bназовите\b[^.!?]{0,40}(счета|карты)\b|(подтвердите|сменить)\b[^.!?]{0,25}(адрес|пароль)[^.!?]{0,40}ссылк",
            # kk: noun + up to 3 words + verb (SOV order)
            r"\b(код\w*|құпия\s*сөз\w*|парол\w*|пин\w*|cvv|жеке деректер\w*|карта\w*\s+(?:нөмір|деректер)\w*)(?:\W+\w+){0,3}?\W+(?:айт|жібер|бер|көрсет|енгіз|хабарла|растаңыз)(?![пбм][аә])\w*",
            r"\b(?:деректер\w*|мәліметтер\w*)\b(?:\W+\w+){0,2}?\W+(?:растаңыз|жіберіңіз|енгізіңіз)\b",
            r"верификация\w*\W+өт\w*|карта\w*\W+тірке\w*",
            # en
            r"\b(share|send|provide|enter|confirm|verify|give|tell)\b[^.!?]{0,30}\b(otp|code|password|pin|cvv|card (?:number|details)|account details|your details|identity)",
        ],
    },
    "money_transfer_request": {
        "weight": 0.50,
        "patterns": [
            r"\b(переведите|переведи|перевести|перечислите|пополните|положите|скиньте|скинь|займи|займите|одолжи|одолжить)\b[^.!?]{0,40}(деньг|денег|сумм|tok_num|карт|счет|номер)",
            r"(безопасн|резервн|защищенн|специальн|единый)\w*\s+счет",
            r"(нужны|нужна)\b[^.!?]{0,20}\b(деньги|денежная помощь)|\bоформите кредит\b",
            r"\b(аударыңыз|аударып|аударуыңызды)\b",
            r"(қауіпсіз|резервтік)\s+шот\w*",
            r"(қаражат\w*|ақша\w*)\W+(?:\w+\W+){0,3}?аудару\W+(қажет|керек)",
            r"\b(transfer|wire|send)\b[^.!?]{0,25}(money|funds|payment|\$)",
            r"\bsafe account\b",
        ],
    },
    "easy_money_offer": {
        "weight": 0.55,
        "patterns": [
            r"(заработок|заработать|доход|прибыл)\w*[^.!?]{0,30}(без вложений|в день|в сутки|гарантирован|от tok_num)",
            r"\bбез вложений\b|\bпассивн\w+ доход|\bинвестиц\w+|\bкриптовалют\w+",
            # income + period: "доход от 100 $ в день", "зарабатывают 850 $ в неделю"
            r"(заработ|зарабат|доход|поднимать|получать)\w*[^!?]{0,60}tok_num[^!?]{0,20}((в|за) (день|сутки|неделю|месяц)|ежедневно|кажд(ый|ую) (день|неделю))",
            r"\btok_num\b[^.!?]{0,15}(в день|в неделю|в месяц|каждый день)[^!?]{0,80}(заработ|зарабат|доход|обуч|лс\b)",
            # recruiting + a typical "easy job" detail anywhere in the message
            r"^(?=.*\b(набира\w+|набор|ищу|ищем|нужен|нужны|требуется|приглаша\w+|приветству\w+|предлага\w+)\b)"
            r"(?=.*(люд[еи]|человек|партнер|сотрудни|команд|доход))"
            r"(?=.*(заработ|зарабат|доход|крипт|бесплатн\w+ обучени|обучени\w+[^.!?]{0,20}бесплатн|обучу|цифров\w+ (валют|актив)|часа? (в день|свободн)|tok_num\s*\+))",
            r"(%|процент\w*)[^.!?]{0,25}\bприбыл\w+|(удаленн|онлайн|совместн|достойн)\w*[^.!?]{0,12}заработ\w+",
            r"прибыльн\w+ предложени\w+|(стабильн|дополнительн)\w+ доход",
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
            r"\b(оплатить|внести|внесите)\b[^.!?]{0,20}(доставк|пошлин)|заплатите комисси\w+",
            r"сілтеме арқылы төле\w*",
            r"комисси\w+\s+за\s+(перевод|получен|оформлен|вывод)|страхов\w+\s+взнос|\bзалог\b",
            r"алдын ала\s+төлем\w*|комиссия\w*\s+төле\w*|салық\w*\s+төле\w*|жеткізу\s+ақы\w*|төлем\s+жаса\w*|төлем\s+жібер\w*",
            r"\badvance (fee|payment)|processing fee|pay (a |the )?(fee|tax|delivery|customs)",
        ],
    },
    "prize_or_reward": {
        "weight": 0.45,
        "patterns": [
            r"\b(вы|ты) выиграл\w*|\b(ваш|забрать|получить|получите)\b[^.!?]{0,20}\b(выигрыш|подарок)",
            r"\b(приз(а|у|ом|ы|ов)?|розыгрыш\w*|победител\w+|вы выбраны|вам начислен\w*|компенсаци\w+)\b",
            r"\b(вернем|выплатим) вам\b",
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
            r"(фото|видео|переписк)\w*[^!?]{0,60}(в интернете|контактам)|подозрительн\w+ (операци|перевод)\w*|пытаются похитить",
            r"бұғатт\w+|блокт\w+|жабыл\w+|өшіріл\w+|тоқтатыл\w+|қылмыстық жауапкершілік",
            r"\b(blocked|suspended|locked|terminated|deleted|closed|frozen)\b|will be (blocked|suspended|closed|deleted)",
        ],
    },
    "urgent_request": {
        "weight": 0.30,
        "patterns": [
            r"\b(срочно|немедленно|незамедлительно|прямо сейчас|пока не поздно|в ближайшее время|последнее предупреждение)\b",
            r"\bесли (ты|вы) не (сделае|предприме)\w+|(осталось|остались) tok_num[^.!?]{0,12}мест",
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
            r"(мына жерге|файлды)\s+(бас|аш)\w*",
            r"по ссылк\w+|перейдите|нажмите на ссылк\w+|сілтеме\w*|\bhttps?\b|click (the |this )?link",
        ],
    },
    "redirect_to_messenger": {
        "weight": 0.25,
        "patterns": [
            r"(пишите|напишите|связывайтесь)\b[^.!?]{0,15}(whatsapp|ватсап|вотсап|telegram|телеграм|вайбер|viber)",
            r"(пиши|пишите|писать|жду|отвечу|отправьте|напишите)\b[^.!?]{0,30}(\+|➕|в лс\b|в личк\w+|в личн\w+)",
            r"(whatsapp|ватсап|telegram|телеграм)\w*[-\s]*(ға|ге|қа|ке)?\s*жазы\w*",
            r"(message|contact|write)\b[^.!?]{0,15}(whatsapp|telegram|viber)",
        ],
    },
}

_COMPILED: Dict[str, List[re.Pattern]] = {
    name: [re.compile(p, re.IGNORECASE) for p in spec["patterns"]]
    for name, spec in INDICATORS.items()
}


# Latin / Greek letters that look like Cyrillic ones ("зapaбoтoк" with Latin a, p, o)
_LOOKALIKES = str.maketrans("aceopxykutmhbnóαοτ", "асеорхукитмнвпоаот")
_MIXED_WORD = re.compile(r"\b(?=\w*[а-я])(?=\w*[a-zóαοτ])\w+\b")


def fold_lookalikes(norm_text: str) -> str:
    """Undo look-alike letters, but only inside words that mix two alphabets,
    so ordinary Latin words (whatsapp, tok_url) stay unchanged."""
    return _MIXED_WORD.sub(lambda m: m.group().translate(_LOOKALIKES), norm_text)


def detect_indicators(norm_text: str) -> List[str]:
    """Return names of indicators found in already-normalized text,
    ordered from strongest to weakest."""
    norm_text = fold_lookalikes(norm_text)
    found = [n for n, pats in _COMPILED.items() if any(p.search(norm_text) for p in pats)]
    return sorted(found, key=lambda n: -INDICATORS[n]["weight"])


def indicator_weights() -> Dict[str, float]:
    return {n: spec["weight"] for n, spec in INDICATORS.items()}
