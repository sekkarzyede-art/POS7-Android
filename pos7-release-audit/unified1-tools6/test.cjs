const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1024,height:700}});
 const ids=['sale','purchase','homeCards','customerStatement','supplierStatement','receive','pay','stock','calculator','countCashier','countMain','allSaleInvoices','allPurchaseInvoices','printLatestSale','printLatestSupplierPurchase','quickExpense','cashMovement','quickSales','quickPurchases','reportsCard','negativeStockSale','deliveryToggle','credit30Block','profitToday'];
 const markup=ids.map(id=>'<button data-command="'+id+'" aria-label="'+id+'"><span class="r407-circle">★</span><span>'+id+'</span></button>').join('');
 await page.route('http://localhost:8086/**',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0;direction:rtl}.top{position:sticky;top:0;height:100px;background:white}#home{padding:8px}.page:not(.active){display:none}#r407Commands{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#r407Commands button{height:150px}#r420StaffActions button{height:100px}nav{display:none}</style><header class="top"></header><main><section id="home" class="home-page page active"><div id="r407Commands">'+markup+'</div><div id="r420StaffActions" hidden><button data-command="sale">sale</button><button data-command="purchase">purchase</button></div></section><section id="sales" class="page">sale page</section></main>'}));
 await page.goto('http://localhost:8086/');
 await page.evaluate(()=>{
 window.user={userId:'USR-SUPER-1',sessionId:'admin1'};window.v250CurrentActor=()=>user;window.allowed=new Set([100]);window.r420CanCommand=c=>allowed.has(c);window.calls=[];
 for(const b of document.querySelectorAll('button[data-command]'))b.onclick=()=>{calls.push(b.dataset.command);if(b.dataset.command==='negativeStockSale')b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))};
 const staff=document.getElementById('r420StaffActions');staff.children[0]._r427StaffRoute=['sales','sale','sale',[100]];staff.children[1]._r427StaffRoute=['purchase','purchase','purchase',[200]];
 // Capture-phase gate: must remain in the original action pipeline.
 document.addEventListener('click',e=>{if(e.target.closest('#r407Commands [data-command="reportsCard"]')){e.preventDefault();e.stopImmediatePropagation();window.profitGate=(window.profitGate||0)+1}},true);
 });
 await page.addStyleTag({content:get('style','r427-tools6-favorites-style')});await page.addScriptTag({content:get('script','r427-tools6-favorites')});
 const rail=page.locator('#r427Favorites6'),list=rail.locator('.r427FavList'),gear=rail.locator('.r427FavGear');
 await page.waitForFunction(()=>document.querySelectorAll('#r427Favorites6 .r427FavItem').length===20);
 assert.equal(await rail.getAttribute('data-size'),'half');
 await rail.locator('[data-fav-id="sale"]').click();assert.deepEqual(await page.evaluate(()=>calls),['sale']);
 await rail.locator('[data-fav-id="reportsCard"]').click();assert.equal(await page.evaluate(()=>profitGate),1);assert.deepEqual(await page.evaluate(()=>calls),['sale']);
 await page.evaluate(()=>{window.scrollTo(0,650);});await page.waitForTimeout(100);
 assert(await gear.isVisible());assert(await list.evaluate(n=>n.scrollHeight>n.clientHeight));
 await list.evaluate(n=>n.scrollTop=n.scrollHeight);
 const g=await gear.boundingBox();assert(g.y+g.height<=700);
 await gear.click();const settings=page.locator('#r427Fav6Settings');
 await settings.getByRole('button',{name:'¼ المساحة',exact:true}).click();
 await settings.getByRole('button',{name:'إزالة sale',exact:true}).click();
 await settings.getByRole('button',{name:'إضافة negativeStockSale',exact:true}).click();
 await settings.getByRole('button',{name:'تحريك لأعلى negativeStockSale',exact:true}).click();
 await settings.getByRole('button',{name:'حفظ',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#r427Favorites6').dataset.size==='quarter');
 assert.equal(await rail.locator('[data-fav-id="sale"]').count(),0);assert.equal(await rail.locator('[data-fav-id="negativeStockSale"]').count(),1);
 await rail.locator('[data-fav-id="negativeStockSale"]').click();await page.waitForFunction(()=>document.querySelector('[data-fav-id="negativeStockSale"]').getAttribute('aria-pressed')==='true');
 for(const [width,height] of [[1280,800],[800,600],[390,800]]){
  await page.setViewportSize({width,height});await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(80);
  const r=await rail.boundingBox(),c=await page.locator('#r407Commands').boundingBox();
  assert(r.x+r.width<=c.x+1,JSON.stringify({width,r,c}));assert(r.y+r.height<=height+1);
 }
 await page.evaluate(()=>{user={userId:'staff1',sessionId:'staff1a'};document.getElementById('r407Commands').hidden=true;document.getElementById('r420StaffActions').hidden=false;r427Favorites6.refresh()});
 await page.waitForFunction(()=>document.querySelectorAll('#r427Favorites6 .r427FavItem').length===1);
 assert.equal(await rail.locator('[data-fav-id="purchase"]').count(),0);
 await rail.locator('[data-fav-id="sale"]').click();assert.equal((await page.evaluate(()=>calls)).at(-1),'sale');
 await page.evaluate(()=>{allowed.clear();r427Favorites6.refresh()});await page.waitForFunction(()=>document.getElementById('r427Favorites6').hidden);
 await page.evaluate(()=>{user={userId:'USR-SUPER-1',sessionId:'admin2'};document.getElementById('r407Commands').hidden=false;document.getElementById('r420StaffActions').hidden=true;r427Favorites6.refresh()});
 await page.waitForFunction(()=>document.querySelector('#r427Favorites6').dataset.size==='quarter'&&!document.getElementById('r427Favorites6').hidden);
 assert.equal(await rail.locator('[data-fav-id="sale"]').count(),0);
 await page.evaluate(()=>{document.getElementById('home').classList.remove('active');document.getElementById('sales').classList.add('active');});
 await page.waitForFunction(()=>document.getElementById('r427Favorites6').hidden&&!document.documentElement.classList.contains('r427-fav-active'));
 await browser.close();console.log('PASS Favorites6: 20 defaults, original gated action, size and order, independent scrolling, reserved space, live toggle, user isolation, revoked permissions, invoice pages unchanged.');
})().catch(e=>{console.error(e);process.exit(1)});
