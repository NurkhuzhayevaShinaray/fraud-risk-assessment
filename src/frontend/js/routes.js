export const routes = {
  '/': { title: 'Home', description: 'Introduction and curated fraud-prevention news will appear here.', next: '/checker', action: 'Open Fraud Checker' },
  '/checker': { title: 'Fraud Checker', description: 'Text and prerecorded audio submission will be implemented here.', next: '/learn', action: 'Explore Learn' },
  '/results': { title: 'Results & Recommendations', description: 'Risk level, indicators, explanations and safety recommendations will appear here after analysis is implemented.', next: '/checker', action: 'Return to Fraud Checker' },
  '/learn': { title: 'Learn', description: 'Educational content about common fraud techniques will appear here.', next: '/assistant', action: 'Open Safety Assistant' },
  '/assistant': { title: 'Safety Assistant', description: 'Scenario-specific guidance will be implemented here.', next: '/', action: 'Return home' }
};
export function resolveRoute(hash) {
  const route = hash.slice(1) || '/';
  return Object.hasOwn(routes, route) ? route : null;
}
