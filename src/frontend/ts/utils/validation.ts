import { MAX_TEXT_CHARS, MAX_AUDIO_BYTES, MAX_AUDIO_SECONDS, AUDIO_EXTENSIONS } from '../config.js';
export const countCharacters = (text: string) => Array.from(text).length;
export function validateText(text: string) {
  if (!text.trim()) return 'EMPTY_TEXT';
  if (countCharacters(text) > MAX_TEXT_CHARS) return 'TEXT_TOO_LONG';
  return null;
}
export function validateAudio(file: Pick<File, "name" | "size"> | null, duration?: number | null) {
  if (!file) return 'NO_FILE';
  if (!file.name.includes('.') || !AUDIO_EXTENSIONS.includes(file.name.split('.').pop()!.toLowerCase())) return 'UNSUPPORTED_MEDIA_TYPE';
  if (!file.size) return 'EMPTY_FILE';
  if (file.size > MAX_AUDIO_BYTES) return 'FILE_TOO_LARGE';
  if (typeof duration === "number" && Number.isFinite(duration) && duration > MAX_AUDIO_SECONDS) return 'AUDIO_TOO_LONG';
  return null;
}
export function readAudioDuration(file: File, signal?: AbortSignal): Promise<number | null> {
  return new Promise<number | null>(resolve => {
    if (signal?.aborted) return resolve(null);
    const audio = document.createElement('audio');
    const url = URL.createObjectURL(file);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let settled = false;
    function finish(duration: number | null) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
      audio.onloadedmetadata = audio.onerror = null;
      audio.removeAttribute('src');
      audio.load();
      URL.revokeObjectURL(url);
      resolve(duration);
    }
    const cancel = () => finish(null);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) ? audio.duration : null);
    audio.onerror = cancel;
    signal?.addEventListener('abort', cancel, { once: true });
    timer = setTimeout(cancel, 4000);
    audio.src = url;
  });
}
