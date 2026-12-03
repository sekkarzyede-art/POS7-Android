const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const p=await browser.newPage({viewport:{width:1024,height:700}});
const groups=[['quick','الأوامر السريعة','homeCards'],['sales','المبيعات','sale'],['purchase','المشتريات','purchase'],['suppliers','الموردون','supplierStatement'],['customers','العملاء','customerStatement'],['stock','المخزون','stock'],['cash','الصندوق والمصاريف','cashbox'],['reports','الأرباح والتقارير','reportsCard'],['printing','الطباعة عبر Bluetooth','printerCard'],['settings','الإعدادات والصلاحيات','usersPermissions']];
const group=(g,staff=false)=>'<section class="r427-group" '+(staff?'data-staff-group="'+g[0]+'"':'id="r427Group-'+g[0]+'"')+'><h3 class="r427-group-title">'+g[1]+'</h3><button data-command="'+g[2]+'"><span class="r407-circle">★</span><span>'+g[1]+'</span></button></section>';
await p.route('http://localhost:8088/**',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0;direction:rtl}.top{position:sticky;top:0;height:90px;background:white;z-index:1000}#home{padding:8px;overflow:hidden}.page:not(.active){display:none}.r427-group{height:440px}.r427-group-title{margin:0}main{padding:0 8px 600px}nav{display:none}</style><div class="app"><header class="top"></header><main><section id="home" class="page home-page active"><div id="r407Commands">'+groups.map(g=>group(g)).join('')+'</div><div id="r420StaffActions" hidden>'+group(groups[1],true)+group(groups[2],true)+'</div></section><section class="page" id="sales">sales</section></main></div>'}));
await p.goto('http://localhost:8088/');await p.evaluate(()=>{window.user={userId:'USR-SUPER-1',sessionId:'admin'};window.v250CurrentActor=()=>user;window.r420CanCommand=c=>c===100;window.actions=0;for(const b of document.querySelectorAll('button[data-command]'))b.onclick=()=>actions++;const b=document.querySelectorAll('#r420StaffActions button');b[0]._r427StaffRoute=['sales','sale','sale',[100]];b[1]._r427StaffRoute=['purchase','purchase','purchase',[200]];});
for(const id of ['r427-tools6-favorites-style','r427-section-nav6-style'])await p.addStyleTag({content:get('style',id)});
for(const id of ['r427-tools6-favorites','r427-section-nav6'])await p.addScriptTag({content:get('script',id)});
const bar=p.locator('#r427SectionNav6'),rail=p.locator('#r427Favorites6');
await p.waitForFunction(()=>document.querySelectorAll('#r427SectionNav6 button').length===10);
for(const [w,hh] of [[1024,700],[800,600],[390,844],[844,390]]){
 await p.setViewportSize({width:w,height:hh});await p.waitForFunction(()=>{const n=document.querySelector('#r427SectionNav6'),r=document.querySelector('#r427Favorites6');return r.getBoundingClientRect().top>=n.getBoundingClientRect().bottom;});
 await bar.locator('[data-section="stock"]').click();await p.waitForFunction(()=>{const h=document.querySelector('#r427Group-stock h3').getBoundingClientRect(),b=document.querySelector('#r427SectionNav6').getBoundingClientRect();return Math.abs(h.top-b.bottom-8)<3;});
 assert.equal(await bar.locator('[data-section="stock"]').getAttribute('aria-current'),'location');
 const b=await bar.boundingBox(),r=await rail.boundingBox();assert(r.y>=b.y+b.height-1);assert(b.x>=0&&b.x+b.width<=w+1);
 await bar.locator('[data-section="quick"]').click();await p.waitForFunction(()=>document.querySelector('#r427Group-quick h3').getBoundingClientRect().top>=document.querySelector('#r427SectionNav6').getBoundingClientRect().bottom-1);
}
assert.equal(await p.evaluate(()=>actions),0);
await p.evaluate(()=>{document.getElementById('r427Group-reports').hidden=true;r427SectionNav6.refresh()});await p.waitForFunction(()=>!document.querySelector('#r427SectionNav6 [data-section="reports"]'));
await p.evaluate(()=>{user={userId:'employee',sessionId:'staff'};document.getElementById('r407Commands').hidden=true;document.getElementById('r420StaffActions').hidden=false;r427SectionNav6.refresh();r427Favorites6.refresh()});
await p.waitForFunction(()=>document.querySelectorAll('#r427SectionNav6 button').length===1);assert.equal(await bar.locator('[data-section="sales"]').count(),1);
await p.evaluate(()=>{document.getElementById('home').classList.remove('active');document.getElementById('sales').classList.add('active')});
await p.waitForFunction(()=>document.getElementById('r427SectionNav6').hidden&&document.getElementById('r427Favorites6').hidden);
await browser.close();console.log('PASS section navigation: ten actual group labels, instant title jump, independent favorites geometry at four screen sizes, hidden groups, staff permission filtering and invoice pages unchanged.');
})().catch(e=>{console.error(e);process.exit(1)});
