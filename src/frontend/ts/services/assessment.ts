import { ApiError, requestJson } from './api.js';
import type { AssessmentResult, AssessmentRequest } from '../types.js';
export function validateAssessment(data: unknown): AssessmentResult {
  const str = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
  const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(str);
  const d = data as Partial<AssessmentResult> | null;
  if (!d || typeof d.risk_level !== 'string' || !['low','medium','high'].includes(d.risk_level) || !strings(d.indicators) || !str(d.explanation) || !strings(d.recommendations) || !str(d.language) || !str(d.disclaimer) || (d.ui_language !== undefined && !['ru','kk'].includes(d.ui_language)) || (d.transcript != null && typeof d.transcript !== 'string') || (d.risk_level !== 'low' && (!d.indicators.length || !d.recommendations.length))) throw new ApiError('INVALID_RESPONSE', 'The assessment is incomplete. Please try again.');
  return d as AssessmentResult;
}
export function submitAssessment(input: AssessmentRequest): Promise<AssessmentResult> {
  const {mode, language, locale, signal} = input;
  if (!['ru','kk'].includes(locale) || !['ru','kk','mixed'].includes(language) || (mode === 'audio' && !['ru','kk'].includes(language))) throw new ApiError('UNSUPPORTED_LANGUAGE','Unsupported language.');
  if (input.mode === 'text') {
    const body: {text: string; ui_language: string; language?: string} = {text: input.text.trim(), ui_language: locale};
    if (language !== 'mixed') body.language = language;
    return requestJson('/analyze/text', {method:'POST',body,signal}).then(validateAssessment);
  }
  if (input.mode !== 'audio') throw new ApiError('VALIDATION_ERROR','Unsupported input mode.');
  const body = new FormData(); body.append('file',input.file); body.append('language',language); body.append('ui_language',locale);
  return requestJson('/analyze/audio',{method:'POST',body,signal}).then(data => { const result = validateAssessment(data); if (!result.transcript?.trim()) throw new ApiError('INVALID_RESPONSE', 'Missing transcript.'); return result; });
}
