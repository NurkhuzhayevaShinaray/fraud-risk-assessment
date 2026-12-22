import { ApiError, requestJson } from './api.js';

export function validateAssessment(data) {
  const string = value => typeof value === 'string' && value.trim().length > 0;
  const strings = value => Array.isArray(value) && value.every(string);
  if (!data || !['low', 'medium', 'high'].includes(data.risk_level) ||
      !strings(data.indicators) || !string(data.explanation) ||
      !strings(data.recommendations) || !string(data.language) || !string(data.disclaimer) ||
      (data.transcript != null && typeof data.transcript !== 'string') ||
      (data.risk_level !== 'low' && (!data.indicators.length || !data.recommendations.length))) {
    throw new ApiError('INVALID_RESPONSE', 'The assessment is incomplete. Please try again.');
  }
  return data;
}

export function submitAssessment({ mode, text, file, language, locale, signal }) {
  if (!['ru', 'kk'].includes(locale) || !['ru', 'kk', 'mixed'].includes(language) || (mode === 'audio' && language === 'mixed')) {
    throw new ApiError('UNSUPPORTED_LANGUAGE', 'Unsupported language.');
  }
  if (mode === 'text') {
    const body = { text: text.trim(), ui_language: locale };
    if (language !== 'mixed') body.language = language;
    return requestJson('/analyze/text', { method: 'POST', body, signal }).then(validateAssessment);
  }
  const body = new FormData();
  body.append('file', file);
  body.append('language', language);
  body.append('ui_language', locale);
  return requestJson('/analyze/audio', { method: 'POST', body, signal }).then(validateAssessment);
}
