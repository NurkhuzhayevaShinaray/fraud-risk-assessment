export const routes = {
  '/': { title: 'Home', description: 'Fraud awareness and safety guidance.', next: '/checker', action: 'Open Fraud Checker' },
  '/checker': { title: 'Fraud Checker', description: 'Text and audio assessment is not available yet.', next: '/learn', action: 'Explore Learn' },
  '/results': { title: 'Results & Recommendations', description: 'No assessment results available.', next: '/checker', action: 'Return to Fraud Checker' },
  '/learn': { title: 'Learn', description: 'Educational materials are not available yet.', next: '/assistant', action: 'Open Safety Assistant' },
  '/assistant': { title: 'Safety Assistant', description: 'Safety guidance is not available yet.', next: '/', action: 'Return home' }
};
export function resolveRoute(hash) {
  const route = hash.slice(1) || '/';
  return Object.hasOwn(routes, route) ? route : null;
}
