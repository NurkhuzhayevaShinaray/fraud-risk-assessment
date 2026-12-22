export function errorMessage(t, code, status = 0) {
  const key = `error.${code}`;
  const translated = t(key);
  if (translated !== key) return translated;
  if (status === 404) return t('error.NOT_FOUND');
  if (status === 503) return t('error.ML_UNAVAILABLE');
  if (status === 504) return t('error.ML_TIMEOUT');
  return t('error.HTTP_ERROR');
}
