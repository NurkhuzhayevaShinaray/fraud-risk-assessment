export function resolveApiBase(pageUrl?: string, configured?: string): string {
  if (!pageUrl) return 'http://localhost:3000/api';
  const page = new URL(pageUrl);
  const fallback = ['localhost', '127.0.0.1', '[::1]'].includes(page.hostname)
    ? 'http://localhost:3000/api' : new URL('/api', page).href;
  if (!configured?.trim()) return fallback;
  const url = new URL(configured, page);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || (page.protocol === 'https:' && url.protocol !== 'https:')) {
    throw new Error('Invalid API base URL');
  }
  return url.href.replace(/\/+$/, '');
}
export const API_BASE_URL = typeof document === 'undefined' ? resolveApiBase() : resolveApiBase(location.href, document.querySelector<HTMLMetaElement>('meta[name="alayaq-api-base"]')?.content);
export const MAX_TEXT_CHARS = 5000;
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
export const MAX_AUDIO_SECONDS = 300;
export const AUDIO_EXTENSIONS = ['wav', 'mp3', 'm4a', 'ogg', 'flac', 'webm'];
