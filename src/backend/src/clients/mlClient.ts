import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env';
import { AppError } from '../middleware/errors';
import {
  Language,
  mlAssessmentSchema,
  MlAssessment,
  mlAudioAssessmentSchema,
  MlAudioAssessment,
} from '../schemas/analysis';

const unavailable = () =>
  new AppError(503, 'ML_UNAVAILABLE', 'The analysis service is unavailable. Please try again later.');
const badResponse = () =>
  new AppError(502, 'ML_BAD_RESPONSE', 'The analysis service returned an invalid response.');

// Problems with the user's input that the ML service found (docs/ml-service.md section 8.3).
const CLIENT_ERRORS: Record<number, string> = {
  400: 'VALIDATION_ERROR',
  413: 'FILE_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  422: 'UNPROCESSABLE_AUDIO',
};

// Sends one request to the ML service and turns every failure into an AppError.
// Raw errors are not logged here because they could contain the user's text.
async function callMl(endpoint: string, init: RequestInit, timeoutMs: number): Promise<unknown> {
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(new URL(endpoint, env.ML_SERVICE_URL), {
      ...init,
      method: 'POST',
      signal: AbortSignal.timeout(timeoutMs),
    });
    body = await response.json();
  } catch (err) {
    const name = (err as Error).name;
    if (name === 'TimeoutError') {
      throw new AppError(504, 'ML_TIMEOUT', 'The analysis took too long. Please try again.');
    }
    if (name === 'SyntaxError') throw badResponse(); // the answer is not JSON
    throw unavailable();
  }

  if (response.ok) return body;
  const code = CLIENT_ERRORS[response.status];
  if (code) {
    const message = (body as { error?: { message?: string } } | null)?.error?.message;
    throw new AppError(response.status, code, message ?? 'Invalid request');
  }
  if (response.status === 503) throw unavailable();
  throw badResponse();
}

export async function analyzeTextWithMl(text: string, language?: Language): Promise<MlAssessment> {
  const init = { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, language }) };
  const body = await callMl('/ml/analyze/text', init, env.ML_TIMEOUT_MS);
  const result = mlAssessmentSchema.safeParse(body);
  if (!result.success) throw badResponse();
  return result.data;
}

export async function analyzeAudioWithMl(filePath: string, language?: Language): Promise<MlAudioAssessment> {
  const form = new FormData();
  // The ML service checks the extension, so the file name must keep it.
  form.append('file', new Blob([await readFile(filePath)]), path.basename(filePath));
  if (language) form.append('language', language);
  const body = await callMl('/ml/analyze/audio', { body: form }, env.ML_AUDIO_TIMEOUT_MS);
  const result = mlAudioAssessmentSchema.safeParse(body);
  if (!result.success) throw badResponse();
  return result.data;
}