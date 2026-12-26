import { API_BASE_URL } from '../config.js';
import type { RequestOptions } from '../types.js';

export class ApiError extends Error {
  constructor(public readonly code: string, message: string, public readonly status = 0) {
    super(message);
    this.name = 'ApiError';
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

export function apiErrorInfo(error: unknown): { code: string; status: number } {
  return error instanceof ApiError ? { code: error.code, status: error.status } : { code: 'HTTP_ERROR', status: 0 };
}

function validPath(path: string): boolean {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || /[\\#]/.test(path)) return false;
  try {
    return !path.split('?')[0].split('/').some(part => {
      const value = decodeURIComponent(part);
      return value === '..' || value === '.' || /[\\/]/.test(value);
    });
  } catch { return false; }
}

export async function requestJson<T = unknown>(path: string, { method = 'GET', body, signal, timeoutMs = path === '/analyze/audio' ? 300000 : 45000 }: RequestOptions = {}): Promise<T> {
  if (!validPath(path)) throw new TypeError('Expected a safe relative API path');
  const headers: Record<string, string> = { Accept: 'application/json' };
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';
  const controller = new AbortController();
  let timedOut = false;
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  else signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  try {
    let response: Response;
    try {
      response = await fetch(API_BASE_URL + path, {
        method, headers, signal: controller.signal,
        body: body === undefined ? undefined : multipart ? body : JSON.stringify(body)
      });
    } catch (error) {
      if (timedOut) throw new ApiError('ML_TIMEOUT', 'Request timed out.', 504);
      if (isAbortError(error)) throw error;
      throw new ApiError('NETWORK_ERROR', 'Cannot reach the service. Check your connection and try again.');
    }
    let data: unknown;
    try { data = await response.json(); }
    catch (error) {
      if (timedOut) throw new ApiError('ML_TIMEOUT', 'Request timed out.', 504);
      if (isAbortError(error)) throw error;
      if (response.status === 504 || response.status === 503) {
        throw new ApiError(response.status === 504 ? 'ML_TIMEOUT' : 'ML_UNAVAILABLE', 'Service unavailable or timed out.', response.status);
      }
      throw new ApiError('INVALID_RESPONSE', 'The service returned an unexpected response. Please try again.', response.status);
    }
    if (!response.ok) {
      const err = (data as { error?: { code?: unknown; message?: unknown } } | null)?.error;
      throw new ApiError(typeof err?.code === 'string' ? err.code : 'HTTP_ERROR', typeof err?.message === 'string' && err.message.trim() ? err.message : 'The request could not be completed.', response.status);
    }
    return data as T;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
