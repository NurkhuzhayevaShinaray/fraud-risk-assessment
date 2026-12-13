import { API_BASE_URL } from './config.js';
export async function requestJson(path, { method = 'GET', body, signal } = {}) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
    throw new TypeError('Expected a relative API path starting with /');
  }
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(API_BASE_URL + path, {
    method, headers, signal, body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`API request failed (${response.status})`);
  return response.json();
}
// No requests are sent by the placeholder pages. Audio upload requires a separate multipart method.
