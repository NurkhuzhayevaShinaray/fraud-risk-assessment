import { checkerMarkup } from '../components/checker-view.js';
import { submitAssessment } from '../services/assessment.js';
import { countCharacters, validateText, validateAudio, readAudioDuration } from '../utils/validation.js';
import { errorMessage } from '../utils/errors.js';
import { MAX_TEXT_CHARS } from '../config.js';

export function mountChecker(root, { t, locale, draft, onResult, notice = '' }) {
  root.innerHTML = checkerMarkup(t);
  const $ = id => root.querySelector('#' + id);
  const form = $('assessment-form'), text = $('message-text'), file = $('audio-file');
  const language = $('assessment-language'), submit = $('analyze-button');
  const choose = $('choose-file'), remove = $('remove-file'), status = $('assessment-status'), error = $('assessment-error');
  const modes = [...root.querySelectorAll('[data-mode]')];
  let controller = null, disposed = false;
  text.value = draft.text;
  status.textContent = notice;
  function clearError() {
    error.hidden = true;
    error.textContent = '';
    [text, choose, language].forEach(el => el.removeAttribute('aria-invalid'));
  }
  function showError(code, field, httpStatus) {
    error.textContent = errorMessage(t, code, httpStatus);
    error.hidden = false;
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }
  function updateCount() { $('text-count').textContent = `${countCharacters(draft.text)} / ${MAX_TEXT_CHARS} ${t('checker.characters')}`; }
  function updateFile() {
    $('file-info').textContent = draft.file ? `${draft.file.name} · ${(draft.file.size / 1048576).toFixed(2)} МиБ` : t('checker.noFile');
    remove.hidden = !draft.file;
  }
  function updateMode() {
    const isText = draft.mode === 'text';
    modes.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.mode === draft.mode)));
    $('text-input-panel').hidden = !isText;
    $('audio-input-panel').hidden = isText;
    $('language-label').textContent = t(isText ? 'checker.textLanguage' : 'checker.audioLanguage');
    language.replaceChildren(...(isText ? ['kk','ru','mixed'] : ['kk','ru']).map(value => new Option(t('checker.' + value), value)));
    language.value = isText ? draft.textLanguage : draft.audioLanguage;
    $('mixed-hint').hidden = !isText || language.value !== 'mixed';
  }
  function setBusy(busy) {
    [text, file, choose, remove, language, $('clear-text'), submit, ...modes].forEach(el => { el.disabled = busy; });
    submit.textContent = busy ? t('checker.busy') : t('checker.submit') + ' ↗';
    form.setAttribute('aria-busy', String(busy));
    status.textContent = busy ? t('checker.busy') : '';
  }
  modes.forEach(button => button.addEventListener('click', () => { draft.mode = button.dataset.mode; updateMode(); clearError(); }));
  language.addEventListener('change', () => { draft[draft.mode === 'text' ? 'textLanguage' : 'audioLanguage'] = language.value; $('mixed-hint').hidden = language.value !== 'mixed'; clearError(); });
  text.addEventListener('input', () => { draft.text = text.value; clearError(); updateCount(); });
  $('clear-text').addEventListener('click', () => { draft.text = text.value = ''; clearError(); updateCount(); text.focus(); });
  choose.addEventListener('click', () => file.click());
  remove.addEventListener('click', () => { draft.file = null; file.value = ''; updateFile(); clearError(); choose.focus(); });
  file.addEventListener('change', () => {
    if (!file.files[0]) return;
    draft.file = file.files[0]; updateFile(); clearError();
    const code = validateAudio(draft.file); if (code) showError(code, choose);
  });
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (controller) return; clearError();
    const isText = draft.mode === 'text';
    const field = isText ? text : choose;
    const code = isText ? validateText(draft.text) : validateAudio(draft.file);
    if (code) return showError(code, field);
    controller = new AbortController(); setBusy(true);
    try {
      if (!isText) {
        const duration = await readAudioDuration(draft.file, controller.signal);
        if (disposed) return;
        const durationError = validateAudio(draft.file, duration);
        if (durationError) { setBusy(false); return showError(durationError, choose); }
        if (duration === null) status.textContent = t('checker.durationUnknown');
      }
      const data = await submitAssessment({ mode: draft.mode, text: draft.text, file: draft.file, language: language.value, locale, signal: controller.signal });
      if (!disposed) onResult(data);
    } catch (err) {
      if (!disposed && err.name !== 'AbortError') showError(err.code, null, err.status);
    } finally { controller = null; if (!disposed) setBusy(false); }
  });
  updateMode(); updateCount(); updateFile();
  return () => { disposed = true; controller?.abort(); };
}
