import { requiredElement } from '../utils/dom.js';
import type { Locale, Translator } from '../types.js';
export function mountNavigation({ onLocale, onSkip }: {
    onLocale: (locale: Locale) => void;
    onSkip: () => void;
}) {
    const menu = requiredElement(document, '.menu-button', HTMLButtonElement);
    const mobileNav = requiredElement(document, '#mobile-nav', HTMLElement);
    const language = requiredElement(document, '#ui-language', HTMLSelectElement);
    function close() { mobileNav.hidden = true; menu.setAttribute('aria-expanded', 'false'); }
    menu.addEventListener('click', () => { const open = mobileNav.hidden; mobileNav.hidden = !open; menu.setAttribute('aria-expanded', String(open)); });
    window.matchMedia('(max-width: 960px)').addEventListener('change', close);
    mobileNav.addEventListener('click', e => { if (e.target instanceof Element && e.target.closest('a'))
        close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mobileNav.hidden) {
        close();
        menu.focus();
    } });
    requiredElement(document, '.skip', HTMLAnchorElement).addEventListener('click', e => { e.preventDefault(); onSkip(); });
    language.addEventListener('change', () => { if (language.value === 'ru' || language.value === 'kk')
        onLocale(language.value); });
    return {
        render(route: string | null, locale: Locale, t: Translator) {
            document.documentElement.lang = locale;
            language.value = locale;
            document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n ?? ''); });
            document.querySelectorAll<HTMLElement>('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nLabel ?? '')); });
            document.querySelectorAll<HTMLElement>('[data-route]').forEach(link => {
                if (link.dataset.route === route)
                    link.setAttribute('aria-current', 'page');
                else
                    link.removeAttribute('aria-current');
            });
            close();
        }
    };
}
