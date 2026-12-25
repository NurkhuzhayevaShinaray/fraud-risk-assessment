export function mountNavigation({ onLocale, onSkip }) {
  const menu = document.querySelector('.menu-button');
  const mobileNav = document.querySelector('#mobile-nav');
  const language = document.querySelector('#ui-language');
  function close() { mobileNav.hidden = true; menu.setAttribute('aria-expanded', 'false'); }
  menu.addEventListener('click', () => { const open = mobileNav.hidden; mobileNav.hidden = !open; menu.setAttribute('aria-expanded', String(open)); });
  mobileNav.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mobileNav.hidden) { close(); menu.focus(); } });
  document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); onSkip(); });
  language.addEventListener('change', () => onLocale(language.value));
  return {
    render(route, locale, t) {
      document.documentElement.lang = locale;
      language.value = locale;
      document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
      document.querySelectorAll('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
      document.querySelectorAll('[data-route]').forEach(link => {
        if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      close();
    }
  };
}
