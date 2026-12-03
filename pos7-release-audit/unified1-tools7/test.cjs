const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright'),vm=require('node:vm');
const h=fs.readFileSync(process.argv[2],'utf8'),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
// Exercise the actual modified canonical renderHome wrapper without touching financial formulas.
const anchor="const oldHome=window.renderHome;if(typeof oldHome==='function')window.renderHome=function(){let r;const skip=true;";
const i=h.indexOf(anchor);assert(i>=0);const code=h.slice(i,h.indexOf('return r};',i)+10);
let legacy=0,canonical=0;const labels=new Map();
const ctx={pos378HomeFinalDebtDepth:0,customerDebtRows:()=>{canonical++;return [['c',12.34]]},supplierDebtRows:()=>{canonical++;return [['s',56.78]]},document:{getElementById:id=>{if(!labels.has(id))labels.set(id,{textContent:''});return labels.get(id)}},window:{}};
ctx.window.renderHome=()=>{if(!ctx.pos378HomeFinalDebtDepth)legacy+=4;return 7};
vm.runInNewContext(code,ctx);for(let i=0;i<100;i++)assert.equal(ctx.window.renderHome(),7);
assert.equal(legacy,0);assert.equal(canonical,200);assert.equal(ctx.pos378HomeFinalDebtDepth,0);assert.equal(labels.get('customerDebt').textContent,'$12.34');assert.equal(labels.get('supplierDebt').textContent,'$56.78');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const p=await browser.newPage({viewport:{width:1024,height:700}});
const groups=['quick','sales','purchase','suppliers','customers','stock','cash','reports','printing','settings'];
const group=(g,i,staff=false)=>'<section class="r427-group" '+(staff?'data-staff-group="'+g+'"':'id="r427Group-'+g+'"')+'><h3 class="r427-group-title">'+g+'</h3><button data-command="'+(i===0?'sale':i===1?'purchase':'cmd'+i)+'"><span class="r407-circle">★</span><span>'+g+'</span></button></section>';
await p.route('http://localhost:8097/**',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0;direction:rtl}.top{position:sticky;top:0;height:90px;background:white;z-index:1000}#home{padding:8px;overflow:hidden}.page:not(.active){display:none}.r427-group{height:440px}.r427-group-title{margin:0}main{padding:0 8px 600px}nav{display:none}</style><div><header class="top"></header><main><section id="home" class="page home-page active"><div id="r407Commands">'+groups.map((g,i)=>group(g,i)).join('')+'</div><div id="r420StaffActions" hidden>'+group('sales',0,true)+group('purchase',1,true)+'</div></section><section class="page" id="sales"><button id="unrelated">invoice control</button></section></main></div>'}));
await p.goto('http://localhost:8097/');await p.evaluate(()=>{window.user={userId:'USR-SUPER-1',sessionId:'admin'};window.v250CurrentActor=()=>user;window.r420CanCommand=c=>c===100;window.actions=0;for(const b of document.querySelectorAll('button[data-command]'))b.onclick=()=>actions++;const b=document.querySelectorAll('#r420StaffActions button');b[0]._r427StaffRoute=['sales','sale','sale',[100]];b[1]._r427StaffRoute=['purchase','purchase','purchase',[200]];});
for(const id of ['r427-tools6-favorites-style','r427-section-nav6-style'])await p.addStyleTag({content:get('style',id)});
for(const id of ['r427-tools6-favorites','r427-section-nav6'])await p.addScriptTag({content:get('script',id)});
const bar=p.locator('#r427SectionNav6'),rail=p.locator('#r427Favorites6');
await p.waitForFunction(()=>document.querySelectorAll('#r427SectionNav6 button').length===10&&document.querySelectorAll('#r427Favorites6 .r427FavItem').length===10);
const read=()=>p.evaluate(()=>({f:r427Favorites6.stats(),n:r427SectionNav6.stats()}));
await p.waitForTimeout(120);const before=await read();
await p.evaluate(()=>{for(let i=0;i<500;i++){document.body.dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('#r427Favorites6 .r427FavList').dispatchEvent(new Event('scroll',{bubbles:true}));}});
await p.waitForTimeout(100);const after=await read();assert.equal(after.f.scans,before.f.scans);assert.equal(after.n.scans,before.n.scans);assert.equal(after.n.scrollChecks,before.n.scrollChecks);
assert.equal(after.f.rebuilds,before.f.rebuilds);assert.equal(after.n.rebuilds,before.n.rebuilds);
const height=await bar.locator('button').first().evaluate(e=>parseFloat(getComputedStyle(e).minHeight));assert(Math.abs(height-55.2)<0.1);
for(const [width,height] of [[1024,700],[390,844],[844,390]]){
 await p.setViewportSize({width,height});await p.waitForFunction(()=>document.querySelector('#r427Favorites6').getBoundingClientRect().top>=document.querySelector('#r427SectionNav6').getBoundingClientRect().bottom);
 await bar.locator('[data-section="stock"]').click();await p.waitForFunction(()=>Math.abs(document.querySelector('#r427Group-stock h3').getBoundingClientRect().top-document.querySelector('#r427SectionNav6').getBoundingClientRect().bottom-8)<3);
}
await p.evaluate(()=>{document.getElementById('home').classList.remove('active');document.getElementById('sales').classList.add('active')});await p.waitForFunction(()=>document.querySelector('#r427Favorites6').hidden&&document.querySelector('#r427SectionNav6').hidden);
await p.waitForTimeout(100);const off=await read();await p.evaluate(()=>{for(let i=0;i<500;i++)document.querySelector('#unrelated').click()});await p.waitForTimeout(100);const offAfter=await read();assert.equal(off.f.scans,offAfter.f.scans);assert.equal(off.n.scans,offAfter.n.scans);
await p.evaluate(()=>{user={userId:'employee',sessionId:'staff'};document.getElementById('r407Commands').hidden=true;document.getElementById('r420StaffActions').hidden=false;document.getElementById('sales').classList.remove('active');document.getElementById('home').classList.add('active');r427SectionNav6.refresh();r427Favorites6.refresh()});
await p.waitForFunction(()=>document.querySelectorAll('#r427SectionNav6 button').length===1&&document.querySelectorAll('#r427Favorites6 .r427FavItem').length===1);
assert.equal(await bar.locator('[data-section="purchase"]').count(),0);
await rail.locator('[data-fav-id="sale"]').click();assert.equal(await p.evaluate(()=>actions),1);
await p.evaluate(()=>{window.r420CanCommand=()=>false;r427SectionNav6.refresh();r427Favorites6.refresh()});
await p.waitForFunction(()=>document.querySelector('#r427Favorites6').hidden&&document.querySelector('#r427SectionNav6').hidden);
await browser.close();console.log('PASS Tools7: 500 unrelated home clicks and internal scrolls, 500 invoice clicks, no redundant scans, +15% nav geometry, navigation and live permission gate; canonical labels preserved, 400 redundant legacy calculations skipped in 100 calls.');
})().catch(e=>{console.error(e);process.exit(1)});
