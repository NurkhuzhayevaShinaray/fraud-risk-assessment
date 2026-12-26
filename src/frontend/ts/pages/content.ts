import type { PageContext, Locale, Translator, NewsItem, LearnItem, LearnDetail, Scenario, Guidance } from '../types.js';
import { requestJson, ApiError, apiErrorInfo, isAbortError } from '../services/api.js';
import { errorMessage } from '../utils/errors.js';
const labels = {
    ru: { news: 'Новости и предупреждения', newsIntro: 'Материалы из базы Alay-Aq. Проверяйте дату и источник.', learn: 'Распознавайте мошенничество', learnIntro: 'Типичные схемы, признаки и способы защиты.', assistant: 'Что произошло?', assistantIntro: 'Выберите ситуацию и получите пошаговый план действий.', loading: 'Загрузка…', empty: 'Пока нет материалов на выбранном языке.', retry: 'Повторить', details: 'Подробнее', signs: 'Признаки', prevention: 'Как защититься', choose: 'Выберите ситуацию слева.', actions: 'Ваш план действий', channel: 'Официальный канал', done: 'Выполнено', all: 'Все категории', messages: 'Сообщения', calls: 'Звонки', online: 'Интернет', relationships: 'Отношения', source: 'Источник', open: 'Открыть источник' },
    kk: { news: 'Жаңалықтар мен ескертулер', newsIntro: 'Alay-Aq базасындағы материалдар. Күні мен дереккөзін тексеріңіз.', learn: 'Алаяқтықты таныңыз', learnIntro: 'Кең таралған схемалар, белгілер және қорғану тәсілдері.', assistant: 'Не болды?', assistantIntro: 'Жағдайды таңдап, қадамдық нұсқаулық алыңыз.', loading: 'Жүктелуде…', empty: 'Таңдалған тілде әзірге материал жоқ.', retry: 'Қайталау', details: 'Толығырақ', signs: 'Белгілер', prevention: 'Қорғану жолдары', choose: 'Сол жақтан жағдайды таңдаңыз.', actions: 'Әрекет жоспарыңыз', channel: 'Ресми арна', done: 'Орындалды', all: 'Барлық санаттар', messages: 'Хабарламалар', calls: 'Қоңыраулар', online: 'Интернет', relationships: 'Қарым-қатынас', source: 'Дереккөз', open: 'Дереккөзді ашу' }
};
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text: unknown = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); n.textContent = String(text ?? ''); if (cls)
    n.className = cls; return n; };
const button = (text: string, action: () => void) => { const b = el('button', text, 'button ghost'); b.type = 'button'; b.addEventListener('click', action); return b; };
const strings = (v: unknown): string[] => Array.isArray(v) ? v.filter(x => typeof x === 'string') : typeof v === 'string' ? [v] : [];
function list(items: unknown) { const ul = el('ul'); for (const item of strings(items))
    ul.append(el('li', item)); return ul; }
const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string';
const id = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v);
const localized = (v: Record<string, unknown>, locale: Locale) => v.language === locale;
const newsItem = (v: unknown, locale: Locale): v is NewsItem => record(v) && id(v.id) && text(v.title) && text(v.source_name) && text(v.url) && text(v.published_at) && localized(v, locale);
const learnItem = (v: unknown, locale: Locale): v is LearnItem => record(v) && id(v.id) && text(v.category) && ['messages', 'calls', 'online', 'relationships'].includes(v.category) && text(v.title) && text(v.summary) && localized(v, locale);
const scenario = (v: unknown, locale: Locale): v is Scenario => record(v) && text(v.code) && text(v.title) && text(v.description) && localized(v, locale);
const textList = (v: unknown) => text(v) || Array.isArray(v) && v.every(text);
const article = (v: unknown, locale: Locale): v is LearnDetail => learnItem(v, locale) && record(v) && textList(v.warning_signs) && textList(v.prevention);
const guidance = (v: unknown, locale: Locale): v is Guidance => scenario(v, locale) && record(v) && Array.isArray(v.steps) && v.steps.every(step => record(step) && id(step.step_order) && text(step.text) && (step.official_channel == null || text(step.official_channel)));
function items<T>(data: unknown, valid: (item: unknown) => item is T): T[] {
    if (!record(data) || !Array.isArray(data.items) || !data.items.every(valid))
        throw new ApiError('INVALID_RESPONSE', 'Invalid items');
    return data.items;
}
function safeUrl(value: string) { try {
    const u = new URL(value);
    return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : null;
}
catch {
    return null;
} }
function intro(root: HTMLElement, title: string, description: string) { root.replaceChildren(); const section = el('section', '', 'section-wrap page-body'); const head = el('div', '', 'page-intro'); head.append(el('h1', title), el('p', description)); section.append(head); root.append(section); return section; }
function requestScope(t: Translator, locale: Locale) { const controller = new AbortController(); let disposed = false; const l = labels[locale] ?? labels.kk; return { l, get signal() { return controller.signal; }, get disposed() { return disposed; }, dispose() { disposed = true; controller.abort(); }, error(target: HTMLElement, err: unknown, retry: () => void) { if (disposed || isAbortError(err))
        return; const { code, status } = apiErrorInfo(err); const p = el('p', errorMessage(t, code, status), 'checker-error'); p.setAttribute('role', 'alert'); target.replaceChildren(p, button(l.retry, retry)); } }; }
export function mountNews(root: HTMLElement, { t, locale }: PageContext) {
    const scope = requestScope(t, locale), { l } = scope;
    const section = el('section', '', 'section-wrap news-live');
    section.append(el('h2', l.news), el('p', l.newsIntro, 'muted'));
    const target = el('div', '', 'content-stack');
    section.append(target);
    (root.querySelector('#home-news-slot') ?? root).append(section);
    async function load() { target.replaceChildren(el('p', l.loading, 'muted')); try {
        const data = items(await requestJson('/news?language=' + locale, { signal: scope.signal }), (v): v is NewsItem => newsItem(v, locale));
        if (scope.disposed)
            return;
        target.replaceChildren();
        if (!data.length)
            target.append(el('p', l.empty));
        for (const item of data) {
            const card = el('article', '', 'news-item');
            card.append(el('h3', item.title));
            const date = new Date(item.published_at);
            const valid = !Number.isNaN(date.valueOf());
            card.append(el('p', [item.source_name, valid ? date.toLocaleDateString(locale === 'kk' ? 'kk-KZ' : 'ru-RU') : null].filter(Boolean).join(' · '), 'muted'));
            const href = safeUrl(item.url);
            if (href) {
                const a = el('a', l.open + ' ↗');
                a.href = href;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                card.append(a);
            }
            target.append(card);
        }
    }
    catch (err) {
        scope.error(target, err, load);
    } }
    load();
    return () => scope.dispose();
}
export function mountLearn(root: HTMLElement, { t, locale }: PageContext) {
    const scope = requestScope(t, locale), { l } = scope;
    const section = intro(root, l.learn, l.learnIntro);
    const select = el('select');
    select.setAttribute('aria-label', l.all);
    for (const [v, label] of [['', l.all], ['messages', l.messages], ['calls', l.calls], ['online', l.online], ['relationships', l.relationships]])
        select.append(new Option(label, v));
    section.append(select);
    const grid = el('div', '', 'content-grid');
    section.append(grid);
    let generation = 0;
    async function load() { const gen = ++generation; grid.replaceChildren(el('p', l.loading, 'muted')); try {
        const data = items(await requestJson('/learn?language=' + locale + (select.value ? '&category=' + encodeURIComponent(select.value) : ''), { signal: scope.signal }), (v): v is LearnItem => learnItem(v, locale));
        if (scope.disposed || gen !== generation)
            return;
        grid.replaceChildren();
        if (!data.length)
            grid.append(el('p', l.empty));
        for (const item of data) {
            const card = el('article', '', 'content-card');
            card.append(el('p', l[item.category] ?? item.category, 'eyebrow'), el('h2', item.title), el('p', item.summary));
            const details = el('div');
            details.hidden = true;
            let loaded = false;
            let busy = false;
            const toggle = button(l.details, async () => { if (busy)
                return; if (loaded) {
                details.hidden = !details.hidden;
                toggle.setAttribute('aria-expanded', String(!details.hidden));
                return;
            } busy = true; toggle.disabled = true; details.hidden = false; toggle.setAttribute('aria-expanded', 'true'); details.replaceChildren(el('p', l.loading)); try {
                const d = await requestJson('/learn/' + encodeURIComponent(item.id), { signal: scope.signal });
                if (scope.disposed || gen !== generation)
                    return;
                if (!article(d, locale) || d.id !== item.id)
                    throw new ApiError('INVALID_RESPONSE', 'Invalid article');
                details.replaceChildren(el('h3', l.signs), list(d.warning_signs), el('h3', l.prevention), list(d.prevention));
                loaded = true;
            }
            catch (err) {
                if (!scope.disposed && gen === generation && !isAbortError(err))
                    details.replaceChildren(el('p', errorMessage(t, apiErrorInfo(err).code, apiErrorInfo(err).status), 'checker-error'));
            }
            finally {
                busy = false;
                toggle.disabled = false;
            } });
            toggle.setAttribute('aria-expanded', 'false');
            card.append(toggle, details);
            grid.append(card);
        }
    }
    catch (err) {
        if (gen === generation)
            scope.error(grid, err, load);
    } }
    select.addEventListener('change', load);
    load();
    return () => scope.dispose();
}
export function mountAssistant(root: HTMLElement, { t, locale }: PageContext) {
    const scope = requestScope(t, locale), { l } = scope;
    const section = intro(root, l.assistant, l.assistantIntro);
    const split = el('div', '', 'content-split');
    const choices = el('div', '', 'content-stack'), plan = el('div', '', 'content-card');
    plan.setAttribute('aria-live', 'polite');
    plan.append(el('h2', l.actions), el('p', l.choose, 'muted'));
    split.append(choices, plan);
    section.append(split);
    let generation = 0;
    async function guide(item: Scenario, b: HTMLButtonElement) { const gen = ++generation; for (const n of choices.querySelectorAll('button'))
        n.setAttribute('aria-pressed', String(n === b)); plan.replaceChildren(el('h2', l.actions), el('p', l.loading)); try {
        const data = await requestJson('/safety-assistant', { method: 'POST', body: { scenario: item.code, language: locale }, signal: scope.signal });
        if (scope.disposed || gen !== generation)
            return;
        if (!guidance(data, locale) || data.code !== item.code)
            throw new ApiError('INVALID_RESPONSE', 'Invalid guidance');
        plan.replaceChildren(el('h2', data.title), el('p', data.description));
        const progress = el('p', `${l.done}: 0 / ${data.steps.length}`, 'muted');
        plan.append(progress);
        const ordered = [...data.steps].sort((a, b) => a.step_order - b.step_order);
        const rows = el('div', '', 'guidance-steps');
        for (const [i, step] of ordered.entries()) {
            const row = el('div', '', 'guidance-row');
            const label = el('label');
            const check = el('input');
            check.type = 'checkbox';
            label.append(check, el('span', `${i + 1}. ${step.text}`));
            check.addEventListener('change', () => { progress.textContent = `${l.done}: ${rows.querySelectorAll('input:checked').length} / ${ordered.length}`; });
            row.append(label);
            if (step.official_channel) {
                const href = safeUrl(step.official_channel);
                if (href) {
                    const a = el('a', l.channel + ' ↗');
                    a.href = href;
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    row.append(a);
                }
                else
                    row.append(el('p', String(step.official_channel), 'muted'));
            }
            rows.append(row);
        }
        plan.append(rows);
    }
    catch (err) {
        if (gen === generation)
            scope.error(plan, err, () => guide(item, b));
    } }
    async function load() { choices.replaceChildren(el('p', l.loading)); try {
        const data = items(await requestJson('/safety-assistant/scenarios?language=' + locale, { signal: scope.signal }), (v): v is Scenario => scenario(v, locale));
        if (scope.disposed)
            return;
        choices.replaceChildren();
        if (!data.length)
            choices.append(el('p', l.empty));
        for (const item of data) {
            const b = button(item.title, () => guide(item, b));
            b.classList.add('scenario-choice');
            b.setAttribute('aria-pressed', 'false');
            choices.append(b);
        }
    }
    catch (err) {
        scope.error(choices, err, load);
    } }
    load();
    return () => scope.dispose();
}
