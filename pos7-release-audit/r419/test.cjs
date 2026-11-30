const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const raw=fs.readFileSync(process.argv[2],'utf8');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})}</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800},hasTouch:true});
 await p.route('**/*',r=>r.abort());
 await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});
 await p.evaluate(()=>{window.v250Login();window.openPage('purchase')});
 const bar=p.locator('#r419PurchaseTools'),summary=p.locator('#pos7PurchaseStickySummary');
 await bar.waitFor({state:'visible'});await summary.waitFor({state:'visible'});
 assert.equal(await bar.locator('button').count(),3);
 assert.deepEqual(await bar.locator('button').evaluateAll(es=>es.map(e=>e.dataset.tool)),['print','home','inquiry']);
 await p.waitForFunction(()=>document.querySelector('#purchaseCart').getBoundingClientRect().height>330);
 assert(!(await p.locator('#purchase .sale-invoice-toolbar').isVisible()));
 assert(await p.locator('#r419PurchaseClear').isVisible());
 const positions=await summary.evaluate(e=>[...e.children].map(c=>c.getBoundingClientRect().x));
 assert(positions[2]>positions[3]&&positions[3]>positions[0]&&positions[0]>positions[1]&&positions[1]>positions[4]);
 assert.equal(await p.locator('#r419PurchaseCalc').evaluate(e=>getComputedStyle(e).pointerEvents),'auto');
 // Capture the original buttons' invocation without sending a print or navigating away.
 await p.evaluate(()=>{window.r419Calls=[];for(const [id,s] of [['print','.pos414-reprint-entry button'],['home','.pos7-sale-heading>.back'],['inquiry','#r369PurchaseInquiry']]){const e=document.querySelector('#purchase').querySelector(s);e.addEventListener('click',ev=>{ev.preventDefault();ev.stopImmediatePropagation();window.r419Calls.push(id)},{capture:true});}});
 for(const id of ['print','home','inquiry']){
  const btn=bar.locator('[data-tool="'+id+'"]'),n=await p.evaluate(()=>r419Calls.length);
  await btn.click();assert(await p.locator('#r419PurchaseName').isVisible());assert.equal(await p.evaluate(()=>r419Calls.length),n);
  await btn.click();assert(!(await p.locator('#r419PurchaseName').isVisible()));assert.equal(await p.evaluate(()=>r419Calls.at(-1)),id);
 }
 await p.evaluate(()=>{purchaseCart=[{tmp:123,name:'اختبار',barcode:'123',qty:2,cost:5,sell:6,sell2:0,sell3:0,margin:20}];renderPurchaseCart()});
 assert.equal(await p.locator('#pos7PurchaseUnitCount').innerText(),'2');
 assert.equal(await p.locator('#pos7PurchaseInvoiceTotal').innerText(),'$10.00');
 await p.locator('#r419PurchaseCalc').click();await p.locator('#purchaseCalculatorModal').waitFor({state:'visible'});await summary.waitFor({state:'hidden'});
 await p.evaluate(()=>closePurchaseCalculator());await summary.waitFor({state:'visible'});
 await p.evaluate(()=>window.openPage('sales'));
 await p.locator('#pos187LeaveConfirm').waitFor({state:'visible'});
 assert(await p.locator('#purchase.active').isVisible());
 await p.locator('#pos187Discard').click();
 await p.locator('#sales.active').waitFor({state:'visible'});
 assert.equal(await p.locator('#r417Tools button').count(),10);
 await summary.waitFor({state:'hidden'});
 await b.close();console.log('PASS R419: actual authenticated purchase page, 3 circular double-tap tools, expanded cart, live totals, actionable bottom calculator and preserved sale tools.');
})().catch(e=>{console.error(e);process.exit(1)});
