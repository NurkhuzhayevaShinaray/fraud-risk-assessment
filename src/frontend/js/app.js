import { routes, resolveRoute } from './routes.js';
import { homeMarkup } from './home.js';
const main = document.querySelector('#main-content');
const menu = document.querySelector('.menu-button');
const mobileNav = document.querySelector('#mobile-nav');
function closeMenu() { mobileNav.hidden = true; menu.setAttribute('aria-expanded','false'); }
function render(focus = false) {
  const route = resolveRoute(location.hash);
  const page = route ? routes[route] : { title:'Page not found',description:'Choose a page from the main navigation.',next:'/',action:'Return home' };
  if (route === '/') main.innerHTML = homeMarkup;
  else {
    // All strings come from the static route table, not user input.
    main.innerHTML = `<section class="section-wrap page-body"><div class="page-intro"><p class="eyebrow">Alay-Aq · Development</p><h1>${page.title}</h1><p>${page.description}</p><p class="placeholder-note">Development placeholder. No fraud analysis is performed.</p><a class="button primary large" href="#${page.next}">${page.action} ↗</a></div></section>`;
  }
  document.title = `${page.title} | Alay-Aq`;
  document.querySelectorAll('[data-route]').forEach(link => {
    if (link.dataset.route === route) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  closeMenu();
  if (focus) { window.scrollTo(0,0); main.focus({preventScroll:true}); }
}
menu.addEventListener('click',() => { const open = mobileNav.hidden; mobileNav.hidden = !open; menu.setAttribute('aria-expanded',String(open)); });
mobileNav.addEventListener('click',e => { if(e.target.closest('a')) { closeMenu(); if(e.target.closest('a').hash === location.hash) main.focus(); } });
document.addEventListener('keydown',e => { if(e.key==='Escape' && !mobileNav.hidden) { closeMenu(); menu.focus(); } });
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault(); main.focus(); main.scrollIntoView({block:'start'});});
window.addEventListener('hashchange',()=>render(true));
render();
