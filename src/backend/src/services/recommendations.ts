import { Language, MlAssessment } from '../schemas/analysis';

type Texts = Record<Language, string>;

const VERIFY: Texts = {
  en: 'Verify the sender through an official channel, using a number or website you find yourself.',
  ru: 'Проверьте отправителя через официальный канал: найдите номер или сайт самостоятельно.',
  kk: 'Жіберушіні ресми арна арқылы тексеріңіз: нөмірді немесе сайтты өзіңіз табыңыз.',
};
const LOW_RISK: Texts = {
  en: 'If you still have doubts, verify the sender through an official channel.',
  ru: 'Если сомнения остались, проверьте отправителя через официальный канал.',
  kk: 'Күмәніңіз болса, жіберушіні ресми арна арқылы тексеріңіз.',
};
const NO_CODES: Texts = {
  en: 'Do not share passwords, SMS codes or card details.',
  ru: 'Не сообщайте пароли, коды из SMS и данные карты.',
  kk: 'Құпиясөздерді, SMS кодтарын және карта деректерін айтпаңыз.',
};
const NO_MONEY: Texts = {
  en: 'Do not send money or pay any fee.',
  ru: 'Не переводите деньги и не платите никаких комиссий.',
  kk: 'Ақша аудармаңыз және ешқандай комиссия төлемеңіз.',
};
const NO_LINKS: Texts = {
  en: 'Do not open links from this message.',
  ru: 'Не открывайте ссылки из этого сообщения.',
  kk: 'Осы хабарламадағы сілтемелерді ашпаңыз.',
};
const CALL_RELATIVE: Texts = {
  en: 'Call your relative on the number you already know.',
  ru: 'Позвоните родственнику по номеру, который вы уже знаете.',
  kk: 'Туысқаныңызға өзіңіз білетін нөмір арқылы қоңырау шалыңыз.',
};
const NO_RUSH: Texts = {
  en: 'Do not rush: pressure is a common trick.',
  ru: 'Не торопитесь: давление — частый приём мошенников.',
  kk: 'Асықпаңыз: қысым жасау — алаяқтардың жиі қолданатын тәсілі.',
};
const STAY_IN_CHANNEL: Texts = {
  en: 'Do not continue the conversation in another messenger.',
  ru: 'Не продолжайте разговор в другом мессенджере.',
  kk: 'Әңгімені басқа мессенджерде жалғастырмаңыз.',
};

// Keys are the indicator names from docs/ml-service.md section 8.4.
const BY_INDICATOR = new Map<string, Texts>([
  ['request_for_sensitive_information', NO_CODES],
  ['money_transfer_request', NO_MONEY],
  ['advance_payment', NO_MONEY],
  ['easy_money_offer', NO_MONEY],
  ['prize_or_reward', NO_MONEY],
  ['suspicious_link', NO_LINKS],
  ['family_emergency', CALL_RELATIVE],
  ['redirect_to_messenger', STAY_IN_CHANNEL],
  ['urgent_request', NO_RUSH],
  ['threat_or_blocking', NO_RUSH],
  // impersonation_authority needs only VERIFY, which is always added.
]);

export function buildRecommendations({ risk_level, indicators, language }: MlAssessment): string[] {
  if (risk_level === 'low') return [LOW_RISK[language]];
  const advice = new Set<Texts>(); // a Set, because two indicators can give the same advice
  for (const indicator of indicators) {
    const texts = BY_INDICATOR.get(indicator);
    if (texts) advice.add(texts);
  }
  advice.add(VERIFY);
  return [...advice].map((texts) => texts[language]);
}

export const DISCLAIMER: Texts = {
  en: 'This is an indicative assessment, not a guarantee.',
  ru: 'Это ориентировочная оценка, а не гарантия.',
  kk: 'Бұл — болжамды бағалау, кепілдік емес.',
};