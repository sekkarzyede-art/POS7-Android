const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:640,height:960}});
await p.setContent('<div id="test"></div>');
await p.evaluate(h=>{
 const src=new DOMParser().parseFromString(h,'text/html');
 for(const s of src.querySelectorAll('style'))document.head.append(s.cloneNode(true));
 document.body.innerHTML='<header class="top" style="position:sticky;top:0;height:70px">header</header><div id="r427SectionNav6"><button><span class="r427SectionArt">★</span><span class="r427SectionLabel">الطباعة عبر Bluetooth</span></button></div><aside id="r427Favorites6"><button id="fav">favorite</button></aside><main><section id="home" class="home-page page active" style="min-height:2800px"><button id="under">background</button></section></main>';
 for(const id of ['saleReportModal','purchaseReportModal','productModal'])document.body.append(src.getElementById(id).cloneNode(true));
 window.hits=0;document.getElementById('under').onclick=()=>hits++;document.getElementById('fav').onclick=()=>hits++;
 const wrap=document.querySelector('#saleReportModal .invoice-report-wrap'),paper=wrap.querySelector('#saleReportPaper');paper.innerHTML='<div style="height:1800px">long invoice</div>';
},h);
await p.addScriptTag({content:get('script','r427-tools9-modal-lock')});
const rail=p.locator('#r427Favorites6'),bar=p.locator('#r427SectionNav6'),sale=p.locator('#saleReportModal'),wrap=sale.locator('.invoice-report-wrap');
for(const [w,hh] of [[640,960],[1280,800],[390,844],[844,390]]){
 await p.setViewportSize({width:w,height:hh});
 await p.evaluate(()=>scrollTo(0,440));
 const before=await p.evaluate(()=>scrollY);
 const label=bar.locator('.r427SectionLabel');
 assert.equal(await bar.locator('button').evaluate(e=>getComputedStyle(e).minHeight),hh<=420?'60px':'72px');
 assert(await label.evaluate(e=>e.getBoundingClientRect().height>=parseFloat(getComputedStyle(e).lineHeight)*2-1));
 await sale.evaluate(e=>e.classList.add('show'));
 await p.waitForFunction(()=>getComputedStyle(document.getElementById('r427Favorites6')).visibility==='hidden'&&getComputedStyle(document.documentElement).overflowY==='hidden');
 assert.equal(await bar.evaluate(e=>getComputedStyle(e).visibility),'hidden');
 const rect=await wrap.boundingBox();assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=w+1&&rect.y+rect.height<=hh+1,JSON.stringify({w,hh,rect}));
 await p.evaluate(()=>{document.getElementById('under').click();document.getElementById('fav').click()});assert.equal(await p.evaluate(()=>hits),0);
 await wrap.evaluate(e=>e.scrollTop=0);await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await p.mouse.wheel(0,500);await p.waitForFunction(()=>document.querySelector('#saleReportModal .invoice-report-wrap').scrollTop>0);
 await wrap.evaluate(e=>e.scrollTop=e.scrollHeight);await p.mouse.wheel(0,3000);await p.waitForTimeout(80);assert.equal(await p.evaluate(()=>scrollY),before);
 await sale.evaluate(e=>e.classList.remove('show'));await p.waitForFunction(()=>getComputedStyle(document.getElementById('r427Favorites6')).visibility==='visible');assert.equal(await p.evaluate(()=>scrollY),before);
}
await sale.evaluate(e=>e.classList.add('show'));
await p.evaluate(()=>{const m=document.createElement('div');m.id='pos418VoucherView';m.className='pos418-shade show';m.innerHTML='<div class="pos418-dialog">voucher</div>';document.body.append(m)});
await p.waitForFunction(()=>!document.getElementById('saleReportModal').classList.contains('show')&&document.getElementById('pos418VoucherView').classList.contains('show'));
assert.equal(await rail.evaluate(e=>getComputedStyle(e).visibility),'hidden');
await p.evaluate(()=>document.getElementById('pos418VoucherView').remove());
await p.waitForFunction(()=>getComputedStyle(document.getElementById('r427Favorites6')).visibility==='visible');
await b.close();console.log('PASS Tools9: 50% nav minimum height increase; full label box; receipt viewport bounds, background blocked, inner wheel scroll, no scroll chain, previous position restored, competing receipt closed at 4 viewport sizes.');
})().catch(e=>{console.error(e);process.exit(1)});
