import { chromium, firefox, webkit } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:'+(process.env.FRONTEND_PORT||5500);
const names = ['/','/checker','/results','/learn','/assistant'];
const response = {risk_level:'high',indicators:['urgent_request'],explanation:'Test explanation',recommendations:['Test recommendation'],language:'ru',ui_language:'ru',disclaimer:'Test disclaimer'};
for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
  const browser=await engine.launch({headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];page.on('pageerror',err=>errors.push(err.message));let analyzeCount=0, audioCount=0;
    await page.route('http://localhost:3000/api/**',async route=>{
      const req=route.request(),url=new URL(req.url()),p=url.pathname,lang=url.searchParams.get('language')||'ru';const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});let body;
      if(p.endsWith('/news'))body={items:[{id:1,title:'Test news',source_name:'Test source',url:'https://example.com',published_at:'2026-12-24',language:lang}]};
      else if(p.endsWith('/learn'))body={items:[{id:1,title:'Test article',category:'messages',summary:'Test summary',language:lang}]};
      else if(p.endsWith('/learn/1'))body={id:1,title:'Test article',category:'messages',summary:'Test summary',warning_signs:['Test sign'],prevention:['Test prevention'],language:'ru'};
      else if(p.endsWith('/scenarios'))body={items:[{code:'test',title:'Test scenario',description:'Test description',language:lang}]};
      else if(p.endsWith('/safety-assistant'))body={code:'test',title:'Test plan',description:'Test description',language:'ru',steps:[{step_order:1,text:'Test step'}]};
      else if(p.endsWith('/analyze/text')){analyzeCount++;body=response;}
      else if(p.endsWith('/analyze/audio')){audioCount++;if(audioCount===1)return route.fulfill({status:504,headers,json:{error:{code:'ML_TIMEOUT'}}});body={...response,transcript:'Test transcript <img src=x onerror=alert(1)>'};}
      else return route.fulfill({status:404,headers,json:{error:{code:'NOT_FOUND'}}});
      return route.fulfill({status:200,headers,json:body});
    });
    await page.goto(base);await page.locator('#ui-language').selectOption('ru');await page.getByText('Test news',{exact:true}).waitFor();
    assert.deepEqual(await page.locator('.desktop-nav [data-route]').evaluateAll(nodes=>nodes.map(n=>n.dataset.route)),names);
    await page.locator('.desktop-nav [data-route="/checker"]').click();await page.locator('#sample-text').click();await page.locator('#analyze-button').click();await page.locator('#result-preview[data-has-result="true"]').waitFor();
    await page.locator('#result-preview a[href="#/results"]').click();await page.locator('#result-explanation').waitFor();assert.equal(await page.locator('#result-explanation').textContent(),'Test explanation');
    await page.locator('.desktop-nav [data-route="/checker"]').click();await page.locator('#result-preview[data-has-result="true"]').waitFor();assert.equal(analyzeCount,1,'one request for preview and detailed result');
    await page.locator('#message-text').fill('Edited message');await page.locator('#result-preview[data-has-result="false"]').waitFor();
    await page.locator('[data-mode="audio"]').click();
    const wav=Buffer.alloc(44+16000*2);wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);
    await page.locator('#audio-file').setInputFiles({name:'test.wav',mimeType:'audio/wav',buffer:wav});
    await page.locator('#analyze-button').click();await page.locator('#assessment-error').waitFor();assert.match(await page.locator('#assessment-error').textContent(),/слишком много времени/);
    await page.locator('#analyze-button').click();await page.locator('#result-preview[data-has-result="true"]').waitFor();assert.equal(audioCount,2);
    await page.locator('#result-preview details summary').click();assert.match(await page.locator('#result-preview details p').first().textContent(),/<img/);assert.equal(await page.locator('#result-preview img').count(),0);
    await page.locator('#result-preview a[href="#/results"]').click();await page.locator('#result-transcript').waitFor();assert.match(await page.locator('#result-transcript').textContent(),/Test transcript/);
    assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),['alayaq.uiLanguage']);
    await page.locator('.desktop-nav [data-route="/learn"]').click();await page.getByText('Test article',{exact:true}).waitFor();await page.locator('.content-card button').first().click();await page.getByText('Test prevention',{exact:true}).waitFor();
    await page.locator('.desktop-nav [data-route="/assistant"]').click();await page.getByRole('button',{name:'Test scenario'}).click();await page.getByText('Test step',{exact:false}).waitFor();await page.locator('.guidance-row input').check();
    for(const width of [360,390,768,850,960,1024,1440]){await page.setViewportSize({width,height:844});for(const route of names){await page.goto(base+'/#'+route);await page.locator(`[data-route="${route}"][aria-current=page]`).first().waitFor({state:'attached'});await page.locator('#main-content h1').first().waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'overflow '+width+' '+route);}}
    await page.setViewportSize({width:390,height:844});
    await page.locator('.menu-button').click();assert.deepEqual(await page.locator('#mobile-nav [data-route]').evaluateAll(nodes=>nodes.map(n=>n.dataset.route)),names);
    await page.locator('#ui-language').selectOption('kk');assert.equal(await page.locator('html').getAttribute('lang'),'kk');assert.deepEqual(errors,[]);
    console.log('PASS '+name+': five routes, desktop/mobile menus, RU/KK, preview, one request, audio timeout/retry, escaped transcript, Learn, Assistant, seven viewport widths (mock API)');
  }finally{await browser.close();}
}
