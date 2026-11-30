const fs=require('fs'),assert=require('assert'),path=require('path'),{chromium}=require('playwright');
(async()=>{
const file=process.argv[2],h=fs.readFileSync(file,'utf8'),extract=(tag,id)=>h.match(new RegExp('<'+tag+' id="'+id+'">([\\s\\S]*?)<\\/'+tag+'>'))[1];
const previous=[];for(let v=407;v<=411;v++)previous.push(...[...extract('script','pos7-r'+v+'-commands').split('const actions=[')[1].split('\n];')[0].matchAll(/^\s*\['([^']+)','([^']+)'/gm)].map(m=>[m[1],m[2]]));
const added=[...extract('script','pos7-r414-commands').split('const actions=[')[1].split('\n];')[0].matchAll(/^\s*\['([^']+)','([^']+)'/gm)].map(m=>[m[1],m[2]]);
assert.equal(previous.length,58);assert.equal(added.length,20);assert.equal(new Set([...previous,...added].map(x=>x[0])).size,78);
const iconDir=path.join(path.dirname(file),'r413-icons');assert.equal(fs.readdirSync(iconDir).filter(x=>x.endsWith('.webp')).length,78);
for(const [id] of [...previous,...added])assert(fs.statSync(path.join(iconDir,id+'.webp')).size>0);
const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:960,height:800},hasTouch:true});
const fields=['saleCreditSetting','pos744AllowBelowCost','pos486EditPrice','pos486ShowDate','pos486ExpiryDays'];
const control=id=>'<select id="'+id+'"><option value="0">0</option><option value="1">1</option></select>';
const html='<!doctype html><html dir="rtl"><body style="margin:0"><section id="home" class="page active"><section id="r407Commands"><h3>كل الأوامر</h3><div class="r407-row">'+previous.map(([id,l])=>'<button type="button" data-command="'+id+'"><span class="r407-circle"></span><span>'+l+'</span></button>').join('')+'</div></section></section>'+['customerRetention','dormantInventory','backupPage','usersPermissions','customerViability'].map(id=>'<section class="page" id="'+id+'"></section>').join('')+'<section id="saleSettingsPage" class="page">'+fields.map(control).join('')+'</section><section class="page" id="pos408Settings"><input id="pos408PrintUSD" type="checkbox">'+control('pos408FontSize')+'</section><button id="pos151CalcToggle">Calc</button><div id="pos151Calc" hidden></div></body></html>';
await p.route('https://test.local/r413-icons/**',r=>r.fulfill({contentType:'image/webp',path:path.join(iconDir,path.basename(r.request().url()))}));
await p.route('https://test.local/',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('https://test.local/');
for(const id of ['pos7-r407-command-style','pos7-r412-illustrated','pos7-r413-command-performance'])await p.addStyleTag({content:extract('style',id)});
await p.evaluate(()=>{
window.calls=[];window.role='super_manager';window.perms=true;window.cfg={allowCredit:true,allowPriceEdit:false,showSaleDate:true};window.below=false;
window.v250CurrentActor=()=>role?{role}:null;window.v250Can=()=>perms;window.pos414ReadSaleSettings=()=>cfg;window.pos744BelowCostAllowed=()=>below;window.toast=t=>calls.push('denied');
window.openPage=id=>{document.querySelectorAll('.page').forEach(e=>e.classList.toggle('active',e.id===id));calls.push(id);};
window.pos411MountCommands=()=>{};window.pos7RenderSaleSettings=()=>calls.push('settings');
window.pos408OpenSettings=()=>openPage('pos408Settings');
window.v250OpenUsers=()=>{calls.push('users');return role==='super_manager'};
for(const fn of ['pos7OpenPhotoCard','pos162Share','v250AddUser','pos408ChoosePrinter','pos7OpenDueNotifications','pos293EditSaleByNumber','pos293EditPurchaseByNumber'])window[fn]=()=>calls.push(fn);
document.getElementById('pos151CalcToggle').onclick=()=>{document.getElementById('pos151Calc').hidden=false;calls.push('calc')};
});
await p.addScriptTag({content:extract('script','pos7-r414-commands')});
await p.addScriptTag({content:extract('script','pos7-r413-command-interaction')});
assert.equal(await p.locator('#r407Commands button').count(),78);assert.equal(await p.locator('#r407Commands img').count(),78);assert.equal(await p.locator('img[loading="lazy"]').count(),73);
assert((await p.locator('[data-command="editSalePrice"]').innerText()).includes('غير مفعّل'));
assert((await p.locator('[data-command="allowCredit"]').innerText()).includes('مفعّل'));
const click=async id=>{await p.evaluate(()=>{calls.length=0;document.querySelectorAll('.page').forEach(e=>e.classList.toggle('active',e.id==='home'))});await p.locator('[data-command="'+id+'"]').click();};
for(const [id,want] of [['absentCustomer','customerRetention'],['syncProductPhotos','pos7OpenPhotoCard'],['moveDormantStock','dormantInventory'],['backupCard','backupPage'],['shareBackup','pos162Share'],['usersPermissions','users'],['addUser','v250AddUser'],['choosePrinter','pos408ChoosePrinter'],['printCurrency','pos408Settings'],['receiptAppearance','pos408Settings'],['allowCredit','settings'],['belowCost','settings'],['editSalePrice','settings'],['showSaleDate','settings'],['expiryAlerts','settings'],['dueDates','pos7OpenDueNotifications'],['calculator','calc'],['editSaleInvoice','pos293EditSaleByNumber'],['editPurchaseInvoice','pos293EditPurchaseByNumber'],['customerViability','customerViability']]){
await click(id);assert.equal(await p.evaluate(()=>calls.at(-1)),want,id);}
await p.evaluate(()=>{cfg.allowCredit=false;below=true;document.getElementById('saleCreditSetting').dispatchEvent(new Event('change',{bubbles:true}))});
assert((await p.locator('[data-command="allowCredit"]').innerText()).includes('غير مفعّل'));assert(!(await p.locator('[data-command="belowCost"]').innerText()).includes('غير مفعّل'));
await p.evaluate(()=>{role='cashier';perms=false});await click('shareBackup');assert.equal(await p.evaluate(()=>calls.at(-1)),'denied');await click('addUser');assert.equal(await p.evaluate(()=>calls.at(-1)),'denied');await click('editSaleInvoice');assert.equal(await p.evaluate(()=>calls.at(-1)),'denied');
await p.evaluate(()=>{role='super_manager';perms=true;openPage('home')});
// Scroll-relative coordinates can be negative; sort numerically instead of relying on object-key enumeration.
for(const width of [960,360]){
  await p.setViewportSize({width,height:800});
  const groups=await p.locator('#r407Commands button').evaluateAll(bs=>{
    const rows=new Map();
    for(const b of bs){const r=b.getBoundingClientRect(),y=Math.round(r.top);if(!rows.has(y))rows.set(y,[]);rows.get(y).push({id:b.dataset.command,x:r.left,width:r.width});}
    return [...rows.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  });
  assert.deepEqual(groups.map(g=>g.length),[...Array(15).fill(5),3]);
  assert.deepEqual(groups.flat().map(b=>b.id),[...previous,...added].map(x=>x[0]));
  assert(groups.every(g=>g.every((b,i)=>b.width>30&&(i===0||b.x<g[i-1].x))));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
}
await browser.close();console.log('PASS R414: 78 unique commands, 78 local images, 20 routes, live sale setting labels, authorization, 5 columns.');
})().catch(e=>{console.error(e);process.exit(1)});
