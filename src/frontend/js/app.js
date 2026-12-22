import { routes, resolveRoute } from './routes.js';
import { homeMarkup } from './pages/home.js';
import { mountChecker } from './pages/checker.js';
import { mountResults } from './pages/results.js';
import { mountNavigation } from './components/navigation.js';
import { getLocale, saveLocale, translator } from './i18n/index.js';
import { createDraft, saveAssessment, getAssessment, clearAssessment } from './state/assessment.js';

const main = document.querySelector('#main-content');
let locale = getLocale(), draft = createDraft(locale), cleanup = null, previousRoute = null, notice = '';
const navigation = mountNavigation({
  onLocale(value) {
    if (value === locale) return;
    locale = value; saveLocale(locale);
    if (resolveRoute(location.hash) === '/results' && getAssessment()) {
      clearAssessment(); notice = 'checker.languageChanged'; location.hash = '/checker';
    } else render();
  },
  onSkip() { main.focus(); main.scrollIntoView({ block: 'start' }); }
});
function render(focus = false) {
  cleanup?.(); cleanup = null;
  const route = resolveRoute(location.hash), t = translator(locale);
  if (previousRoute === '/checker' && route !== '/checker') draft = createDraft(locale);
  if (route !== '/results') clearAssessment();
  if (route === '/') main.innerHTML = homeMarkup(t);
  else if (route === '/checker') {
    cleanup = mountChecker(main, { t, locale, draft, notice: notice ? t(notice) : '', onResult(data) { saveAssessment(data, locale); location.hash = '/results'; } });
    notice = '';
  } else if (route === '/results') mountResults(main, getAssessment(), t);
  else {
    const page = routes[route] || { title: 'route.notFound', description: 'route.notFoundDesc', next: '/', action: 'nav.home' };
    main.innerHTML = `<section class="section-wrap page-body"><div class="page-intro"><h1>${t(page.title)}</h1><p>${t(page.description)}</p><a class="button primary large" href="#${page.next}">${t(page.action)} ↗</a></div></section>`;
  }
  document.title = `${t(routes[route]?.title || 'route.notFound')} | Alay-Aq`;
  navigation.render(route, locale, t);
  previousRoute = route;
  if (focus) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
}
window.addEventListener('hashchange', () => render(true));
render();
