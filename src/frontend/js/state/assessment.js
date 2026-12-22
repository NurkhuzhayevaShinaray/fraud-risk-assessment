let result = null;
export function saveAssessment(data, locale) { result = { data, locale }; }
export function getAssessment() { return result; }
export function clearAssessment() { result = null; }
export function createDraft(locale) { return { mode: 'text', text: '', file: null, textLanguage: locale, audioLanguage: locale }; }
