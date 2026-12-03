const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
const ctx={Intl,Date,console};vm.createContext(ctx);vm.runInContext(get('r427-tools2-core'),ctx);
const book={fxRate:90000,mcLedger:[{account:'cashier_usd',date:'2026-12-01T09:00:00',amount:100},{account:'cashier_usd',date:'2026-12-02T09:00:00',amount:50},{account:'cashier_usd',date:'2026-12-03T09:00:00',amount:-20},{account:'main_usd',date:'2026-12-02T10:00:00',amount:99}]};
const a=ctx.r427Cash2.snapshot(book,new Date('2026-12-04T12:00:00'),'cashier','2026-12-02'),b=ctx.r427Cash2.snapshot(book,new Date('2026-12-04T12:00:00'),'cashier','2026-12-03');
assert.equal(a.opening,10000);assert.equal(a.incoming,5000);assert.equal(a.balance,15000);assert.equal(b.opening,a.balance);assert.equal(b.balance,13000);assert.throws(()=>ctx.r427Cash2.snapshot(book,new Date('2026-12-04T12:00:00'),'cashier','2026-12-05'));
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:800,height:600}});
await page.route('http://localhost:8085/**',r=>r.fulfill({contentType:'text/html',body:'<section id="saleSettingsPage"></section><div id="productModal" class="modal show"><div class="modalbox"><input id="mName"><input id="mBarcode"><input id="mCost"><input id="mSell"><input id="mPiecesPerBox"><input id="mMargin"><div style="height:700px"></div></div><div class="pos182-left-actions"><button>save</button></div></div>'}));await page.goto('http://localhost:8085/');
await page.evaluate(()=>{window.actor={userId:'USR-SUPER-1',sessionId:'s'};window.v250CurrentActor=()=>actor;window.toast=()=>{};window.editingProductId=null;window.state={products:[]};window.normalizeBarcode=x=>String(x);});
await page.addStyleTag({content:h.split('<style id="r427-tools5-style">')[1].split('</style>')[0]});await page.addScriptTag({content:get('r427-tools5-ui')});
await page.evaluate(()=>{const P=r427Product5;if(P.price(1.01)!==1.12||P.price(10,5)!==11)throw Error('minimum');for(const [id,v] of Object.entries({mName:'test',mBarcode:'001',mCost:'10',mSell:'10.99',mPiecesPerBox:'24'}))document.getElementById(id).value=v;if(P.validate('m'))throw Error('below minimum');document.getElementById('mSell').value='11';if(!P.validate('m'))throw Error('valid rejected');document.getElementById('mPiecesPerBox').value='';if(P.validate('m'))throw Error('missing pieces');if(P.checkNewRows([{name:'new',barcode:'123',cost:10,sell:10,piecesPerBox:24}],[]))throw Error('commit bypass');});
// Exercise the visible form, then its actual close lifecycle before settings.
const shell=page.locator('#productModal .r427Product5Shell'),body=shell.locator('.modalbox'),footer=shell.locator('.pos182-left-actions button');
assert(await shell.isVisible());
for(const [width,height] of [[800,600],[600,390],[390,800]]){
 await page.setViewportSize({width,height});
 await page.waitForFunction(()=>{const r=document.querySelector('.r427Product5Shell').getBoundingClientRect();return r.top>=7&&r.left>=7&&r.bottom<=innerHeight-7&&r.right<=innerWidth-7;});
 await body.evaluate(n=>n.scrollTop=n.scrollHeight);assert(await body.evaluate(n=>n.scrollTop>0));
 assert(await footer.isVisible());const f=await footer.boundingBox();assert(f.y+f.height<=height-7);
}
await page.evaluate(()=>document.getElementById('productModal').classList.remove('show'));
assert.equal(await shell.isVisible(),false);
await page.evaluate(()=>{window.pending=r427Profit5.ask('s');});await page.locator('#r427Profit5Dialog input').fill('wrong');await page.locator('#r427Profit5Dialog button').first().click();await page.waitForFunction(()=>document.querySelector('.r427PinStatus').textContent.includes('غير صحيحة'));await page.locator('#r427Profit5Dialog input').fill('1212');await page.locator('#r427Profit5Dialog button').first().click();assert.equal(await page.evaluate(()=>pending),true);
await page.locator('#r427Profit5Settings').click();const f=page.locator('#r427Profit5Dialog input');await f.nth(0).fill('1212');await f.nth(1).fill('2580');await f.nth(2).fill('2580');await page.locator('#r427Profit5Dialog button').first().click();await page.waitForFunction(()=>!document.getElementById('r427Profit5Dialog'));assert(!await page.evaluate(()=>localStorage.getItem('POS7_PROFIT_PIN_TOOLS5').includes('2580')));
await page.evaluate(()=>{window.pending=r427Profit5.ask('s');});await page.locator('#r427Profit5Dialog input').fill('2580');await page.locator('#r427Profit5Dialog button').first().click();assert.equal(await page.evaluate(()=>pending),true);
assert(get('r427-print-script').includes("hasDraft(sale?'sales':'purchase')"));assert(get('pos173-three-baskets').includes('if(saleCart.length)'));await browser.close();console.log('PASS historical dates, continuity, future blocked, product mandatory 10% minimum, encrypted profit PIN change, separate draft anchors.');
})().catch(e=>{console.error(e);process.exit(1)});
