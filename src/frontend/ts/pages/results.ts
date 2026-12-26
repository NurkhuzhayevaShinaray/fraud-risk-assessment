import { requiredElement } from '../utils/dom.js';
import type { AssessmentState, Translator } from '../types.js';
export function mountResults(root: HTMLElement, result: AssessmentState | null, t: Translator) {
    if (!result) {
        root.innerHTML = `<section class="section-wrap page-body"><div class="page-intro"><h1>${t('nav.results')}</h1><p>${t('result.empty')}</p><a href="#/checker" class="button primary large">${t('nav.footerCheck')} ↗</a></div></section>`;
        return;
    }
    root.innerHTML = `<section class="section-wrap page-body" aria-labelledby="results-title"><div class="page-intro"><h1 id="results-title">${t('result.title')}</h1><p>${t('result.intro')}</p></div><div class="result-summary"><p class="eyebrow">${t('result.risk')}</p><h2 id="risk-level"></h2><p id="result-explanation"></p><p id="result-language" hidden role="status"></p></div><div class="result-grid"><section class="result-card"><h2>${t('result.indicators')}</h2><ul id="result-indicators"></ul><section id="transcript-panel" hidden><h3>${t('result.transcript')}</h3><p id="result-transcript"></p></section></section><section class="result-card result-guidance"><h2>${t('result.actions')}</h2><ul id="result-recommendations"></ul><a class="button dark full" href="#/assistant">${t('result.help')} ↗</a><a class="button ghost full" href="#/checker">${t('result.again')}</a></section></div><p class="assessment-notice" id="result-disclaimer"></p></section>`;
    const $ = (id: string) => requiredElement(root, '#' + id, HTMLElement);
    const data = result.data;
    $('risk-level').textContent = t('result.' + data.risk_level);
    $('risk-level').dataset.risk = data.risk_level;
    $('result-explanation').textContent = data.explanation;
    if (data.ui_language && data.ui_language !== result.locale) {
        $('result-language').textContent = t('result.languageMismatch');
        $('result-language').hidden = false;
    }
    function fillList(id: string, items: string[], fallback: string) {
        for (const item of items.length ? items : [fallback]) {
            const li = document.createElement('li');
            li.textContent = item;
            $(id).append(li);
        }
    }
    fillList('result-indicators', data.indicators.map(key => { const label = t('indicator.' + key); return label === 'indicator.' + key ? key.replaceAll('_', ' ') : label; }), t('result.noIndicators'));
    fillList('result-recommendations', data.recommendations, t('result.noRecommendations'));
    if (data.transcript?.trim()) {
        $('transcript-panel').hidden = false;
        $('result-transcript').textContent = data.transcript;
        $('transcript-panel').append(Object.assign(document.createElement('p'), { className: 'muted', textContent: t('result.sttQuality') }));
    }
    $('result-disclaimer').textContent = data.disclaimer;
}
