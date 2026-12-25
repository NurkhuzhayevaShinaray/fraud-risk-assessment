import test from 'node:test';
import assert from 'node:assert/strict';
import { validateText, validateAudio, countCharacters } from '../dist/utils/validation.js';
import { MAX_AUDIO_BYTES, MAX_AUDIO_SECONDS } from '../dist/config.js';
import { submitAssessment, validateAssessment } from '../dist/services/assessment.js';
import { errorMessage } from '../dist/utils/errors.js';
import { translator } from '../dist/i18n/index.js';
import ru from '../dist/i18n/ru.js';
import kk from '../dist/i18n/kk.js';
import { homeMarkup } from '../dist/pages/home.js';
import { createDraft, saveAssessment, getAssessment, clearAssessment } from '../dist/state/assessment.js';
const response = { risk_level:'high', indicators:['urgent_request'], explanation:'Тест', recommendations:['Тест'], language:'ru', disclaimer:'Тест' };

test('Text boundaries and Unicode characters', () => {
  assert.equal(validateText('  '), 'EMPTY_TEXT');
  assert.equal(validateText('а'.repeat(5000)), null);
  assert.equal(validateText('а'.repeat(5001)), 'TEXT_TOO_LONG');
  assert.equal(countCharacters('а😀'), 2);
});
test('Audio extension, empty file, size and duration', () => {
  assert.equal(validateAudio(null), 'NO_FILE');
  assert.equal(validateAudio({name:'text.txt',size:1}), 'UNSUPPORTED_MEDIA_TYPE');
  assert.equal(validateAudio({name:'wav',size:1}), 'UNSUPPORTED_MEDIA_TYPE');
  assert.equal(validateAudio({name:'file.wav',size:0}), 'EMPTY_FILE');
  assert.equal(validateAudio({name:'file.wav',size:MAX_AUDIO_BYTES+1}), 'FILE_TOO_LARGE');
  assert.equal(validateAudio({name:'file.WAV',size:MAX_AUDIO_BYTES},MAX_AUDIO_SECONDS), null);
  assert.equal(validateAudio({name:'file.wav',size:1},MAX_AUDIO_SECONDS+1), 'AUDIO_TOO_LONG');
});
test('All interface dictionaries have identical keys and home is translated', () => {
  assert.deepEqual(Object.keys(ru).sort(), Object.keys(kk).sort());
  assert.ok(Object.values(ru).every(Boolean) && Object.values(kk).every(Boolean));
  for (const locale of ['ru','kk']) {
    assert.doesNotMatch(homeMarkup(translator(locale)), /home\.[a-zA-Z]+/);
    assert.notEqual(translator(locale)('nav.home'), 'nav.home');
  }
});
test('Assessment shape and medium/high indicators and recommendations', () => {
  assert.equal(validateAssessment(response), response);
  assert.throws(() => validateAssessment({...response, risk_level:'unknown'}));
  assert.throws(() => validateAssessment({...response, indicators:[]}));
  assert.throws(() => validateAssessment({...response, disclaimer:''}));
});
test('Text language and interface language are separate, mixed omits language', async t => {
  const calls = [];
  t.mock.method(globalThis,'fetch', async (url, options) => { calls.push([url,options]); return Response.json(response); });
  await submitAssessment({mode:'text',text:' Қазақша ',language:'kk',locale:'ru'});
  await submitAssessment({mode:'text',text:'Сәлем, срочно',language:'mixed',locale:'kk'});
  assert.deepEqual(JSON.parse(calls[0][1].body),{text:'Қазақша',language:'kk',ui_language:'ru'});
  assert.deepEqual(JSON.parse(calls[1][1].body),{text:'Сәлем, срочно',ui_language:'kk'});
  assert.match(calls[0][0], /\/api\/analyze\/text$/);
  assert.throws(() => submitAssessment({mode:'text',text:'test',language:'en',locale:'ru'}));
});
test('Audio request is multipart, excludes mixed and does not set a boundary manually', async t => {
  let call;
  t.mock.method(globalThis,'fetch', async (url, options) => { call = [url,options]; return Response.json({...response,transcript:'Тест'}); });
  const file = new File(['sample'],'sample.wav',{type:'audio/wav'});
  await submitAssessment({mode:'audio',file,language:'ru',locale:'kk'});
  assert.match(call[0], /\/api\/analyze\/audio$/);
  assert.equal(call[1].body.get('file').name,'sample.wav');
  assert.equal(call[1].body.get('language'),'ru');
  assert.equal(call[1].body.get('ui_language'),'kk');
  assert.equal(call[1].headers['Content-Type'],undefined);
  assert.throws(() => submitAssessment({mode:'audio',file,language:'mixed',locale:'ru'}));
});
test('API failures preserve code and use localized safe messages', async t => {
  t.mock.method(globalThis,'fetch', async () => Response.json({error:{code:'ML_UNAVAILABLE',message:'Unavailable'}},{status:503}));
  await assert.rejects(submitAssessment({mode:'text',text:'x',language:'ru',locale:'kk'}), err => err.code==='ML_UNAVAILABLE' && err.status===503);
  assert.equal(errorMessage(translator('kk'),'ML_UNAVAILABLE'),kk['error.ML_UNAVAILABLE']);
  assert.equal(errorMessage(translator('ru'),'unrecognized',404),ru['error.NOT_FOUND']);
});
test('Drafts and assessments are held in memory', () => {
  const draft = createDraft('kk');
  assert.equal(draft.textLanguage,'kk');
  saveAssessment(response,'ru'); assert.equal(getAssessment().data,response);
  clearAssessment(); assert.equal(getAssessment(),null);
});
