const fs=require('node:fs'),A=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const h=fs.readFileSync(process.argv[2],'utf8');
 const source=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
 const style=h.split('<style id="r428-negative-style">')[1].split('</style>')[0];
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:960,height:1280}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<style>#r427SectionNav6{position:relative;display:flex;direction:rtl;height:140px;overflow-x:auto}#r427SectionNav6>button[data-section]{width:100px;height:130px}.r427SectionArt{display:block;height:60px;width:90px}</style><div id="home" class="active"><div id="r427SectionNav6"><button data-section="stock"><span class="r427SectionArt">stock</span><span>stock</span></button></div></div><button onclick="payCustomerFull()">Full customer</button><button onclick="paySupplierFull()">Full supplier</button><button class="r428-full-payment">Full quick</button>');
 await page.addStyleTag({content:style});
 await page.evaluate(()=>{window.state={products:[{id:'1',barcode:'11',name:'One',stock:-4},{id:'2',barcode:'22',name:'Two',stock:-1.5},{id:'3',barcode:'33',stock:0},{id:'4',stock:-2,deleted:true}]};window.actor={userId:'USR-SUPER-1',sessionId:'s1'};window.v250CurrentActor=()=>window.actor;window.v250Can=()=>true;window.toast=()=>{};window.POS7IdentityGuardR352={barcodeCheck:()=>({ok:true})};window.POS7R361Txn={run(fn){fn();window.r428Negative.refresh(true);return true}};window.v255AppendAudit=()=>{};window.renderHome=()=>{};window.renderStock=()=>{};window.renderProducts=()=>{};window.payCustomerFull=()=>{};window.paySupplierFull=()=>{};document.querySelector('[data-section="stock"]').onclick=()=>{window.stockClicks=(window.stockClicks||0)+1}});
 await page.addScriptTag({content:source('pos7-r421-quick-product')});
 await page.addScriptTag({content:source('r428-negative-stock')});
 const badge=page.locator('#r428NegativeBadge'),popup=page.locator('#r428NegativeDialog');
 await badge.waitFor({state:'visible'});
 A.equal(await badge.innerText(),'2');A.equal(await popup.count(),0);
 const colors=await page.locator('button[onclick],button.r428-full-payment').evaluateAll(bs=>bs.map(b=>getComputedStyle(b).backgroundColor));A.deepEqual(colors,['rgb(220, 38, 38)','rgb(220, 38, 38)','rgb(220, 38, 38)']);
 await page.locator('[data-section="stock"]').click({position:{x:10,y:110}});A.equal(await popup.count(),0);A.equal(await page.evaluate(()=>window.stockClicks),1);
 await badge.click();await popup.waitFor({state:'visible'});A.equal(await popup.locator('.r428-row').count(),2);
 await popup.locator('.r428-fix').first().click();await page.locator('#r421QuickProduct').waitFor({state:'visible'});A.match(await page.locator('#r421QuickProduct').innerText(),/One/);
 await page.locator('#r421Value').fill('0');await page.locator('#r421QuickProduct .primary').click();await page.waitForFunction(()=>document.querySelector('#r428NegativeBadge')?.textContent==='1'&&document.querySelectorAll('#r428NegativeDialog .r428-row').length===1);
 await popup.locator('.r428-fix').first().click();A.match(await page.locator('#r421QuickProduct').innerText(),/Two/);
 await page.locator('#r421Value').fill('2');await page.locator('#r421QuickProduct .primary').click();await badge.waitFor({state:'hidden'});await popup.waitFor({state:'detached'});
 A.deepEqual(await page.evaluate(()=>state.products.slice(0,2).map(p=>p.stock)),[0,2]);A.equal(await page.evaluate(()=>state.inventoryManualEdits.length),2);
 await page.evaluate(()=>{state.products[2].stock=-3;r428Negative.refresh(true)});await badge.waitFor({state:'visible'});A.equal(await badge.innerText(),'1');A.equal(await popup.count(),0);
 await page.evaluate(()=>{window.actor={userId:'staff',sessionId:'s2'};r428Negative.refresh()});await badge.waitFor({state:'hidden'});A.deepEqual(errors,[]);
 console.log('PASS negative badge 2→1→0, no spontaneous popup, real mStock editor with simulated transaction, new negative and manager permission, red full settlement');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
