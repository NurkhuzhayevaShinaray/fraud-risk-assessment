import type { Translator } from '../types.js';
import { AUDIO_EXTENSIONS, MAX_TEXT_CHARS } from '../config.js';
export function checkerMarkup(t: Translator) {
  return `<section class="section-wrap page-body checker-page" aria-labelledby="checker-title">
  <div class="page-intro"><h1 id="checker-title">${t('checker.title')}</h1><p>${t('checker.intro')}</p></div>
  <div class="assessment-panel">
    <div class="checker-modes" role="group" aria-label="${t('checker.mode')}">
      <button type="button" data-mode="text" aria-pressed="true">${t('checker.text')}</button>
      <button type="button" data-mode="audio" aria-pressed="false">${t('checker.audio')}</button>
    </div>
    <div class="checker-grid">
      <form id="assessment-form" novalidate>
        <label for="assessment-language" id="language-label"></label>
        <select id="assessment-language" name="language"></select>
        <p id="mixed-hint" class="checker-hint" hidden>${t('checker.mixedHint')}</p>
        <div id="text-input-panel">
          <div class="checker-field-heading"><label for="message-text">${t('checker.message')}</label><button type="button" class="checker-clear" id="clear-text">${t('checker.clear')}</button></div>
          <textarea id="message-text" rows="8" placeholder="${t('checker.placeholder')}" aria-describedby="text-count"></textarea>
          <p class="checker-hint" id="text-count">0 / ${MAX_TEXT_CHARS} ${t('checker.characters')}</p>
        </div>
        <div id="audio-input-panel" hidden>
          <label for="audio-file">${t('checker.file')}</label>
          <div class="upload-box"><input id="audio-file" class="visually-hidden" type="file" accept="${AUDIO_EXTENSIONS.map(ext => '.' + ext).join(',')}" aria-describedby="audio-hint file-info"><button type="button" class="button ghost" id="choose-file">${t('checker.chooseFile')}</button><button type="button" class="checker-clear" id="remove-file" hidden>${t('checker.removeFile')}</button><p id="file-info" class="checker-hint" aria-live="polite"></p><p id="audio-hint" class="checker-hint">${t('checker.audioHint')}</p></div>
        </div>
        <p id="assessment-error" class="checker-error" role="alert" hidden></p>
        <div class="checker-actions"><p class="checker-hint" id="assessment-status" role="status"></p><button type="submit" id="analyze-button" class="button primary large">${t('checker.submit')} ↗</button></div>
        <button type="button" class="button ghost" id="sample-text"></button>
      </form>
      <aside class="result-preview" id="result-preview"></aside>
    </div>
      <aside class="checker-privacy"><p class="eyebrow">${t('checker.privacy')}</p><h2>${t('checker.privateTitle')}</h2><ul><li>${t('checker.private1')}</li><li>${t('checker.private2')}</li><li>${t('checker.private3')}</li></ul><div class="assessment-notice">${t('checker.notice')}</div></aside>
  </div>
</section>`;
}
