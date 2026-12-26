import { requiredElement } from './utils/dom.js';
import type { Locale, AssessmentResult } from './types.js';
import { routes, resolveRoute } from './routes.js';
import { homeMarkup } from './pages/home.js';
import { mountNews, mountLearn, mountAssistant } from './pages/content.js';
import { mountChecker } from './pages/checker.js';
import { mountResults } from './pages/results.js';
import { mountNavigation } from './components/navigation.js';
import { getLocale, saveLocale, translator } from './i18n/index.js';
import { createDraft, saveAssessment, getAssessment, clearAssessment } from './state/assessment.js';
const main = requiredElement(document, '#main-content', HTMLElement);
let locale = getLocale(), draft = createDraft(locale), cleanup: (() => void) | null = null, notice = '';
const navigation = mountNavigation({
    onLocale(value: Locale) {
        if (value === locale)
            return;
        locale = value;
        saveLocale(locale);
        if (['/results', '/checker'].includes(resolveRoute(location.hash) ?? '') && getAssessment()) {
            clearAssessment();
            notice = 'checker.languageChanged';
            if (location.hash === '#/checker')
                render();
            else
                location.hash = '/checker';
        }
        else
            render();
    },
    onSkip() { main.focus(); main.scrollIntoView({ block: 'start' }); }
});
function render(focus = false) {
    cleanup?.();
    cleanup = null;
    const route = resolveRoute(location.hash), t = translator(locale);
    if (route !== '/checker' && route !== '/results')
        draft = createDraft(locale);
    if (route !== '/results' && route !== '/checker')
        clearAssessment();
    if (route === '/') {
        main.innerHTML = homeMarkup(t);
        cleanup = mountNews(main, { t, locale });
    }
    else if (route === '/checker') {
        cleanup = mountChecker(main, { t, locale, draft, initialResult: getAssessment()?.data ?? null, notice: notice ? t(notice) : '', onInvalidate() { clearAssessment(); }, onResult(data: AssessmentResult) { saveAssessment(data, locale); } });
        notice = '';
    }
    else if (route === '/results')
        mountResults(main, getAssessment(), t);
    else if (route === '/learn')
        cleanup = mountLearn(main, { t, locale });
    else if (route === '/assistant')
        cleanup = mountAssistant(main, { t, locale });
    else {
        const page = { title: 'route.notFound', description: 'route.notFoundDesc', next: '/', action: 'nav.home' };
        main.innerHTML = `<section class="section-wrap page-body"><div class="page-intro"><h1>${t(page.title)}</h1><p>${t(page.description)}</p><a class="button primary large" href="#${page.next}">${t(page.action)} ↗</a></div></section>`;
    }
    document.title = `${t(route ? routes[route].title : 'route.notFound')} | Alay-Aq`;
    navigation.render(route, locale, t);
    if (focus) {
        window.scrollTo(0, 0);
        main.focus({ preventScroll: true });
    }
}
window.addEventListener('hashchange', () => render(true));
render();
