import type { AssessmentResult, Locale, Translator } from '../types.js';
const text = { ru: { title: 'Результат анализа', empty: 'После проверки здесь появятся уровень риска, признаки и рекомендации.', detail: 'Подробный результат', example: 'Пример', sample: 'Ваша карта заблокирована. Срочно сообщите код из SMS.' }, kk: { title: 'Талдау нәтижесі', empty: 'Тексеруден кейін қауіп деңгейі, белгілер мен ұсыныстар көрсетіледі.', detail: 'Толық нәтиже', example: 'Мысал', sample: 'Картаңыз бұғатталды. SMS кодын дереу жіберіңіз.' } };
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, value = '', cls = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.textContent = value; if (cls)
    e.className = cls; return e; };
export function previewLabels(locale: Locale) { return text[locale] ?? text.kk; }
export function renderPreview(root: HTMLElement, data: AssessmentResult | null, t: Translator, locale: Locale) {
    const l = previewLabels(locale);
    root.dataset.hasResult = String(Boolean(data));
    root.replaceChildren(el('h2', l.title));
    root.setAttribute('aria-live', 'polite');
    if (!data) {
        const empty = el('div', '', 'result-empty');
        empty.append(el('p', l.empty), el('p', t('result.risk') + ' · ' + t('result.indicators') + ' · ' + t('result.actions'), 'muted'));
        root.append(empty);
        return;
    }
    const risk = el('div', '', 'preview-risk');
    risk.dataset.risk = data.risk_level;
    risk.append(el('p', t('result.risk'), 'eyebrow'), el('h3', t('result.' + data.risk_level)), el('p', data.explanation));
    const scale = el('div', '', 'risk-scale');
    for (const level of ['low', 'medium', 'high']) {
        const item = el('span', t('result.' + level));
        item.dataset.level = level;
        if (level === data.risk_level)
            item.dataset.active = 'true';
        scale.append(item);
    }
    risk.append(scale);
    root.append(risk);
    if (data.ui_language && data.ui_language !== locale)
        root.append(el('p', t('result.languageMismatch'), 'muted'));
    const indicators = el('ul');
    for (const key of data.indicators) {
        const label = t('indicator.' + key);
        indicators.append(el('li', label === 'indicator.' + key ? key.replaceAll('_', ' ') : label));
    }
    if (!data.indicators.length)
        indicators.append(el('li', t('result.noIndicators')));
    root.append(el('h3', t('result.indicators')), indicators);
    if (data.transcript?.trim()) {
        const transcript = el('details');
        transcript.append(el('summary', t('result.transcript')), el('p', data.transcript), el('p', t('result.sttQuality'), 'muted'));
        root.append(transcript);
    }
    const guidance = el('div', '', 'preview-guidance');
    guidance.append(el('h3', t('result.actions')), el('p', data.recommendations[0] ?? t('result.noRecommendations')));
    root.append(guidance, el('p', data.disclaimer, 'assessment-notice'));
    const link = el('a', l.detail + ' ↗', 'button primary full');
    link.href = '#/results';
    root.append(link);
}
