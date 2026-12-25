import { API_BASE_URL } from '../config.js';

export class ApiError extends Error {
  constructor(code, message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export async function requestJson(path, { method = 'GET', body, signal } = {}) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
    throw new TypeError('Expected a relative API path starting with /');
  }
  const headers = { Accept: 'application/json' };
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(API_BASE_URL + path, {
      method, headers, signal, body: body === undefined ? undefined : multipart ? body : JSON.stringify(body)
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('NETWORK_ERROR', 'Cannot reach the service. Check your connection and try again.');
  }
  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('INVALID_RESPONSE', 'The service returned an unexpected response. Please try again.', response.status);
  }
  if (!response.ok) {
    const code = typeof data?.error?.code === 'string' ? data.error.code : 'HTTP_ERROR';
    const message = typeof data?.error?.message === 'string' && data.error.message.trim()
      ? data.error.message : 'The request could not be completed. Please try again.';
    throw new ApiError(code, message, response.status);
  }
  return data;
}
