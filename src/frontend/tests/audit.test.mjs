import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveApiBase} from '../dist/config.js';
import {requestJson, apiErrorInfo} from '../dist/services/api.js';
import {submitAssessment,validateAssessment} from '../dist/services/assessment.js';
import {translator} from '../dist/i18n/index.js';
import {checkerMarkup} from '../dist/components/checker-view.js';
const response={risk_level:'low',indicators:[],explanation:'Example',recommendations:[],language:'ru',disclaimer:'Example'};
test('API origin supports local development and deployed HTTPS',()=>{
 assert.equal(resolveApiBase('http://127.0.0.1:5500/'),'http://localhost:3000/api');
 assert.equal(resolveApiBase('https://example.com/'),'https://example.com/api');
 assert.equal(resolveApiBase('https://example.com/','https://api.example.com/api/'),'https://api.example.com/api');
 assert.throws(()=>resolveApiBase('https://example.com/','http://api.example.com/api'));
 assert.throws(()=>resolveApiBase('https://example.com/','javascript:alert(1)'));
});
test('Unknown dictionary keys do not resolve inherited object properties',()=>{
 assert.equal(translator('ru')('constructor'),'constructor');
 assert.equal(translator('kk')('__proto__'),'__proto__');
});
test('Audio requires a nonempty transcript and valid UI language',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json(response));
 await assert.rejects(submitAssessment({mode:'audio',file:new File(['sample'],'a.wav'),language:'ru',locale:'ru'}),e=>e.code==='INVALID_RESPONSE');
 assert.throws(()=>validateAssessment({...response,ui_language:42}));
});
test('Non-JSON gateway errors retain useful localized status',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response('Gateway Timeout',{status:504}));
 await assert.rejects(requestJson('/analyze/audio'),e=>apiErrorInfo(e).code==='ML_TIMEOUT'&&e.status===504);
});
test('Unsafe API paths are rejected before network access',async()=>{
 for(const p of ['//example.org','/../secret','/x\\bad','/x#fragment'])await assert.rejects(requestJson(p),TypeError);
});
test('Removed STT form note does not remove privacy notice',()=>{
 for(const lang of ['ru','kk']){const t=translator(lang),html=checkerMarkup(t);assert.ok(html.includes(t('checker.notice')));assert.ok(!html.includes('checker.sttHint'));}
});

test('Client timeout and user cancellation are distinct', async t => {
  t.mock.method(globalThis, 'fetch', async (_url, options) => new Promise((_, reject) => {
    if (options.signal.aborted) return reject(new DOMException('Cancelled', 'AbortError'));
    options.signal.addEventListener('abort', () => reject(new DOMException('Cancelled', 'AbortError')), {once:true});
  }));
  await assert.rejects(requestJson('/analyze/audio',{timeoutMs:5}), e=>e.code==='ML_TIMEOUT');
  const controller = new AbortController(); controller.abort();
  await assert.rejects(requestJson('/analyze/audio',{signal:controller.signal}), e=>e.name==='AbortError');
});
