const fs=require('fs'),assert=require('assert'),path=require('path'),{chromium}=require('playwright');
(async()=>{
 const file=process.argv[2],h=fs.readFileSync(file,'utf8');
 const extract=(tag,id)=>h.match(new RegExp('<'+tag+' id="'+id+'">([\\s\\S]*?)<\\/'+tag+'>'))[1];
 const ids=[];for(const v of [407,408,409,410,411,414])ids.push(...[...extract('script','pos7-r'+v+'-commands').split('const actions=[')[1].split('\n];')[0].matchAll(/^\s*\['([^']+)','([^']+)'/gm)].map(m=>[m[1],m[2]]));
 assert.equal(ids.length,78);const expected=['homeCards',...ids.map(x=>x[0])];assert.equal(new Set(expected).size,79);
 const iconDir=path.join(path.dirname(file),'r413-icons');
 assert.equal(fs.readdirSync(iconDir).filter(x=>x.endsWith('.webp')).length,79);
 for(const id of expected)assert(fs.statSync(path.join(iconDir,id+'.webp')).size>0,id);
 const home=h.match(/<section id="home" class="page active home-page" data-r415-view="commands">[\s\S]*?<\/section>/)[0];
 assert(home.includes('home-grid')&&home.includes('r369-tools')&&home.includes('homeStatsHidden'));
 assert(!extract('script','pos7-r407-commands').includes("el('h3',card,'كل الأوامر')"));
 const originalOpen=h.slice(h.indexOf('function openPage(id){const target='),h.indexOf('function refreshSelects(){'));
 assert(originalOpen.startsWith('function openPage(')&&originalOpen.length<4000);
 const restore=h.match(/function restoreAuthorizedPage\(\)\{[^\n]+\}/)[0];
 assert(restore.includes('var page="home";')&&!restore.includes('localStorage.getItem'));
 const mockCard='<section id="r407Commands" dir="rtl"><div class="r407-row">'+ids.map(([id,label])=>'<button type="button" data-command="'+id+'"><span class="r407-circle"></span><span>'+label+'</span></button>').join('')+'</div></section>';
 const body=home.replace('</section>',mockCard+'</section>')+'<section id="purchase" class="page"><input id="pSearch" aria-label="بحث صنف الشراء"></section><section id="other" class="page"></section><div class="bottom"></div>';
 const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:960,height:800},hasTouch:true});
 await p.route('https://test.local/r413-icons/**',r=>r.fulfill({contentType:'image/webp',path:path.join(iconDir,path.basename(r.request().url()))}));
 await p.route('https://test.local/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html dir="rtl"><head><style>body{margin:0}.page{display:none}.page.active{display:block}.homeStatsHidden{display:none}.home-grid{display:grid;grid-template-columns:1fr 1fr}.home-tile{height:80px}</style></head><body>'+body+'</body></html>'}));
 await p.goto('https://test.local/');
 for(const id of ['pos7-r407-command-style','pos7-r412-illustrated','pos7-r413-command-performance','pos7-r415-home-style'])await p.addStyleTag({content:extract('style',id)});
 await p.evaluate(()=>{window.pos414MountCommands=()=>{};window.pos378HomeNavigationDepth=0;window.renders=0;window.renderHome=()=>renders++;window.refreshPurchaseBarcode=()=>{};window.u=()=>({});window.unlock=()=>{};window.bar=()=>{};window.home=()=>openPage('home');window.testActions=[];for(const b of document.querySelectorAll('#r407Commands button'))b.onclick=()=>testActions.push(b.dataset.command);});
 await p.addScriptTag({content:originalOpen});
 await p.addScriptTag({content:restore});
 await p.evaluate(()=>window.__v250RawOpen=openPage);
 await p.addScriptTag({content:extract('script','pos7-r415-command-home')});
 await p.addScriptTag({content:extract('script','pos7-r413-command-interaction')});
 const card=p.locator('#r407Commands'),grid=p.locator('#home .home-grid'),tools=p.locator('#home .r369-tools'),back=p.locator('#r415Back'),btn=card.locator('[data-command="homeCards"]');
 assert(await card.isVisible());assert(!(await grid.isVisible()));assert(!(await tools.isVisible()));assert(!(await back.isVisible()));
 assert.equal(await card.locator('button').count(),79);assert.equal(await card.locator('img').count(),79);assert.equal(await card.locator('img[loading="lazy"]').count(),74);
 assert.equal(await card.locator('h3').count(),0);
 assert.deepEqual(await card.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.command)),expected);
 for(const width of [960,360]){
   await p.setViewportSize({width,height:800});await p.evaluate(()=>scrollTo(0,0));
   const rows=await card.locator('button').evaluateAll(bs=>{const m=new Map;for(const b of bs){const r=b.getBoundingClientRect(),y=Math.round(r.top);if(!m.has(y))m.set(y,[]);m.get(y).push({id:b.dataset.command,x:r.left});}return [...m.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1]);});
   assert.deepEqual(rows.map(r=>r.length),[...Array(15).fill(5),4]);assert.deepEqual(rows.flat().map(b=>b.id),expected);
   assert(rows.every(r=>r.every((b,i)=>!i||b.x<r[i-1].x)));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 await p.setViewportSize({width:960,height:800});await btn.tap();
 assert(await grid.isVisible());assert(await tools.isVisible());assert(await back.isVisible());assert(!(await card.isVisible()));
 assert.equal(await p.locator('#home').getAttribute('data-r415-view'),'cards');
 await back.click();assert(await card.isVisible());assert(!(await grid.isVisible()));assert(!(await back.isVisible()));
 // Original button handlers stay attached, not replaced by the new home view.
 await card.locator('[data-command="sale"]').click();assert.deepEqual(await p.evaluate(()=>testActions),['sale']);
 // Navigate from the original cards using the actual original base openPage, then return.
 await p.evaluate(()=>document.querySelector('[data-command="homeCards"]').click());
 await grid.locator('.home-tile').first().click();
 assert(await p.locator('#purchase.active').isVisible());assert(await p.locator('#pSearch').isVisible());assert(!(await card.isVisible()));
 await p.evaluate(()=>openPage('home'));assert(await card.isVisible());assert(!(await grid.isVisible()));assert.equal(await p.locator('#home').getAttribute('data-r415-view'),'commands');
 // On a fresh authenticated launch, ignore the old saved page but retain its persisted state.
 await p.evaluate(()=>{localStorage.setItem('POS7_ACTIVE_PAGE_V482','purchase');document.querySelector('[data-command="homeCards"]').click();restoreAuthorizedPage()});
 assert(await card.isVisible());assert(!(await grid.isVisible()));assert.equal(await p.evaluate(()=>localStorage.getItem('POS7_ACTIVE_PAGE_V482')),'purchase');
 await browser.close();console.log('PASS R415: 79 icons, 5 columns and 4 last row, no home title, cards retained, real navigation, cold start and original button handler.');
})().catch(e=>{console.error(e);process.exit(1)});
