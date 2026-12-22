export const routes = {
  '/': { title: 'nav.home' },
  '/checker': { title: 'nav.checker' },
  '/results': { title: 'nav.results' },
  '/learn': { title: 'nav.learn', description: 'route.learn', next: '/assistant', action: 'nav.footerHelp' },
  '/assistant': { title: 'nav.assistant', description: 'route.assistant', next: '/', action: 'nav.home' }
};
export function resolveRoute(hash) {
  const route = hash.slice(1) || '/';
  return Object.hasOwn(routes, route) ? route : null;
}
