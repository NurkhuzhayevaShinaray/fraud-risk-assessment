type Route = '/' | '/checker' | '/results' | '/learn' | '/assistant';
interface Page { title: string }
export const routes: Record<Route, Page> = {
  '/': { title: 'nav.home' },
  '/checker': { title: 'nav.checker' },
  '/results': { title: 'nav.results' },
  '/learn': { title: 'nav.learn' },
  '/assistant': { title: 'nav.assistant' }
};
export function resolveRoute(hash: string): Route | null {
  const route = hash.slice(1) || '/';
  return Object.hasOwn(routes, route) ? route as Route : null;
}
