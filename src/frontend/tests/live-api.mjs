import fs from 'node:fs';
import path from 'node:path';
const audio=process.argv[2],lang=process.argv[3]||'ru';
if(audio){if(!['ru','kk'].includes(lang))throw Error('Audio language must be ru or kk');if(!fs.existsSync(audio)||!fs.statSync(audio).isFile())throw Error('Audio file does not exist: '+audio);if(!/\.(wav|mp3|m4a|ogg|flac|webm)$/i.test(audio))throw Error('Unsupported audio extension');const size=fs.statSync(audio).size;if(!size||size>25*1024*1024)throw Error('Invalid audio size');}
const base=process.env.ALAYAQ_API_URL || 'http://localhost:3000/api';
async function api(route,opts){const response=await fetch(base+route,{...opts,signal:AbortSignal.timeout(route.includes('/audio')?300000:45000)});if(!response.ok)throw Error(route+' HTTP '+response.status);return response.json();}
function ensure(condition,label){if(!condition)throw Error(label);console.log('PASS '+label);}
const health=await api('/health');ensure(health.status==='ok'&&health.database==='ok'&&health.ml_service==='ok','Backend, PostgreSQL, ML health');
for(const lang of ['ru','kk']){
 const news=await api('/news?language='+lang);ensure(Array.isArray(news.items)&&news.items.length>0,'Home news '+lang);
 const learn=await api('/learn?language='+lang);ensure(Array.isArray(learn.items)&&learn.items.length>0,'Learn '+lang);
 const detail=await api('/learn/'+learn.items[0].id);ensure(detail.language===lang&&!!detail.title,'Learn detail '+lang);
 const scenarios=await api('/safety-assistant/scenarios?language='+lang);ensure(Array.isArray(scenarios.items)&&scenarios.items.length>0,'Safety Assistant scenarios '+lang);
 const guide=await api('/safety-assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario:scenarios.items[0].code,language:lang})});ensure(guide.language===lang&&Array.isArray(guide.steps)&&guide.steps.length>0,'Safety Assistant guidance '+lang);
 const result=await api('/analyze/text',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:lang==='ru'?'Срочно сообщите код из SMS.':'SMS кодын дереу жіберіңіз.',language:lang,ui_language:lang})});
 ensure(['low','medium','high'].includes(result.risk_level)&&Array.isArray(result.indicators)&&!!result.explanation&&Array.isArray(result.recommendations)&&!!result.disclaimer,'Text + Results contract '+lang);ensure(result.ui_language===lang,'Result interface language '+lang);
}
if(audio){const bytes=fs.readFileSync(audio);const form=new FormData();form.append('file',new Blob([bytes]),path.basename(audio));form.append('language',lang);form.append('ui_language',lang);const result=await api('/analyze/audio',{method:'POST',body:form});ensure(['low','medium','high'].includes(result.risk_level)&&typeof result.transcript==='string'&&!!result.transcript.trim()&&!!result.disclaimer&&Array.isArray(result.indicators)&&Array.isArray(result.recommendations)&&!!result.explanation&&result.ui_language===lang,'Audio + transcript '+lang);}else console.log('SKIPPED audio: supply an anonymized audio path and ru/kk.');
console.log('Live API smoke tests complete. Browser and model-quality tests are separate.');
