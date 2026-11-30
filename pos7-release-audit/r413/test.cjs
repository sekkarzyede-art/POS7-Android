const fs=require('fs'),assert=require('assert'),path=require('path'),{chromium}=require('playwright');
(async()=>{
 const file=process.argv[2],h=fs.readFileSync(file,'utf8');
 const extract=(tag,id)=>h.match(new RegExp('<'+tag+' id="'+id+'">([\\s\\S]*?)<\\/'+tag+'>'))[1];
 const ids=[];for(let v=407;v<=411;v++)ids.push(...[...extract('script','pos7-r'+v+'-commands').split('const actions=[')[1].split('\n];')[0].matchAll(/^\s*\['([^']+)','([^']+)'/gm)].map(m=>[m[1],m[2]]));
 assert.equal(ids.length,58);assert(!extract('style','pos7-r412-illustrated').includes('data:image/jpeg;base64,'));for(const [id] of ids)assert(fs.statSync(path.join(path.dirname(file),'r413-icons',id+'.webp')).size>0);
 const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:960,height:800},hasTouch:true});
 await p.route('https://test.local/r413-icons/**',async route=>{await route.fulfill({contentType:'image/webp',path:path.join(path.dirname(file),'r413-icons',path.basename(route.request().url()))})});
 await p.route('https://test.local/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html dir="rtl"><body style="margin:0"><section id="r407Commands"><h3>كل الأوامر</h3><div class="r407-row">'+ids.map(([id,l])=>'<button type="button" data-command="'+id+'"><span class="r407-circle">old</span><span>'+l+'</span></button>').join('')+'</div></section></body></html>'}));
 await p.goto('https://test.local/');
 for(const id of ['pos7-r407-command-style','pos7-r412-illustrated','pos7-r413-command-performance'])await p.addStyleTag({content:extract('style',id)});
 await p.evaluate(()=>{window.calls=[];window.original=[...document.querySelectorAll('button[data-command]')];for(const b of original)b.onclick=()=>calls.push(b.dataset.command)});
 await p.addScriptTag({content:extract('script','pos7-r413-command-interaction')});
 assert.equal(await p.locator('#r407Commands img').count(),58);assert.equal(await p.locator('img[loading="eager"]').count(),5);assert.equal(await p.locator('img[loading="lazy"]').count(),53);
 await p.waitForFunction(()=>document.querySelector('#r407Commands img').naturalWidth===176);
 assert(await p.evaluate(()=>original.every((b,i)=>b===document.querySelectorAll('button[data-command]')[i])));
 for(const width of [960,360]){
  await p.setViewportSize({width,height:800});
  const groups=await p.locator('button[data-command]').evaluateAll(bs=>Object.values(bs.reduce((a,b)=>((a[Math.round(b.getBoundingClientRect().top)]??=[]).push(b.dataset.command),a),{})).map(g=>g.length));
  assert.deepEqual(groups,[5,5,5,5,5,5,5,5,5,5,5,3]);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 await p.setViewportSize({width:960,height:800});
 const a=p.locator('button[data-command="sale"]'),b=p.locator('button[data-command="purchase"]');
 await a.tap({position:{x:25,y:25}});assert.deepEqual(await p.evaluate(()=>calls),['sale']);
 await a.evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1})));
 assert.deepEqual(await p.evaluate(()=>calls),['sale']);
 await b.tap({position:{x:25,y:(await b.boundingBox()).height-10}});assert.deepEqual(await p.evaluate(()=>calls),['sale','purchase']);assert.equal(await p.locator('.r413-selected').getAttribute('data-command'),'purchase');
 await b.evaluate(el=>{for(const [type,y] of [['pointerdown',20],['pointermove',60],['pointerup',60]])el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:7,isPrimary:true,button:0,clientX:10,clientY:y}));el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}))});
 assert.deepEqual(await p.evaluate(()=>calls),['sale','purchase']);assert.equal(await p.locator('.r413-pressed').count(),0);
 await p.evaluate(()=>{document.querySelector('button[data-command="sale"]').click()});assert.deepEqual(await p.evaluate(()=>calls),['sale','purchase','sale']);
 assert(await p.evaluate(()=>{let during=false;const ret=pos413OpenDirectReport(()=>{during=pos413OpeningDirectReport;return 17});try{pos413OpenDirectReport(()=>{throw Error('test')})}catch(e){}return during&&ret===17&&!pos413OpeningDirectReport}));
 assert(h.includes('if(window.pos413OpeningDirectReport)return;if(custom)'));
 await browser.close();console.log('PASS R413: 58 local lazy images, five-column layout, native touch, duplicate and drag suppression, keyboard/programmatic click, scoped report gate.');
})().catch(e=>{console.error(e);process.exit(1)});
