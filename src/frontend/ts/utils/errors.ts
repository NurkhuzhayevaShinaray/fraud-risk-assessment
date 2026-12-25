import type { Translator } from '../types.js';
export function errorMessage(t: Translator, code: string | undefined, status = 0) {
  if (status === 504 && (!code || code === 'HTTP_ERROR')) return t('error.ML_TIMEOUT');
  if (status === 503 && (!code || code === 'HTTP_ERROR')) return t('error.ML_UNAVAILABLE');
  const key = `error.${code}`;
  const translated = t(key);
  if (translated !== key) return translated;
  if (status === 404) return t('error.NOT_FOUND');
  if (status === 503) return t('error.ML_UNAVAILABLE');
  if (status === 504) return t('error.ML_TIMEOUT');
  return t('error.HTTP_ERROR');
}
