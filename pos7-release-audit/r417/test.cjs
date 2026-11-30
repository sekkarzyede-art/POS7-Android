const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const h=fs.readFileSync(process.argv[2],'utf8'),extract=(tag,id)=>h.match(new RegExp('<'+tag+' id="'+id+'">([\\s\\S]*?)<\\/'+tag+'>'))[1];
 const start=h.indexOf('<section id="sales"'),end=h.indexOf('<section id="purchase"',start),sale=h.slice(start,end);
 assert(sale.includes('pos440CustomerPriceButton')&&sale.includes('pos297BackSaleInvoice')&&sale.includes('pos414OpenReprint')&&sale.includes('pos369Inquiry'));
 const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:960,height:720},hasTouch:true});
 const mock='<section id="sales" class="page active tablet-sale-page"><div class="pos7-sale-heading"><button class="back">home</button><h2 id="saleTitle">فاتورة بيع جديدة</h2><button id="r369SaleInquiry">inquiry</button><div class="pos414-reprint-entry"><button>print</button></div></div><div class="pos485-audit-shortcut-row"><button class="pos383-audit-sales-shortcut"><b id="pos383AuditBadge">5</b></button><button id="pos486LowStockToggle">تنبيه المخزون (7)</button></div><div id="pos486SaleAlerts"><div class="pos486-expiry-head"><span class="pos486-expiry-title">منتجات (3)</span><button class="pos486-expiry-toggle">expiry</button></div></div><div id="searchArea"><button id="pos297BackSaleInvoice">add</button><button aria-controls="search">⌨ إخفاء الكيبورد</button><input id="search"></div><button id="pos440CustomerPriceButton">price</button><div id="pos192Rail"><button id="pos192Toggle">toggle</button><button id="pos192NewGroup">+</button></div><button id="haseb">حاسب</button></section><section id="purchase"><button id="pos297BackPurchaseInvoice">add purchase</button><button aria-controls="pSearch">keyboard purchase</button></section>';
 await p.setContent('<!doctype html><html dir="rtl"><body style="margin:0">'+mock+'</body></html>');
 await p.addStyleTag({content:extract('style','pos7-r417-sale-circles-style')});
 await p.evaluate(()=>{
 window.calls=[];window.toast=x=>calls.push('toast:'+x);
 for(const [id,sel] of [['inquiry','#r369SaleInquiry'],['price','#pos440CustomerPriceButton'],['stock','#pos486LowStockToggle'],['print','.pos414-reprint-entry button'],['home','.pos7-sale-heading>.back'],['audit','.pos383-audit-sales-shortcut'],['expiry','.pos486-expiry-toggle'],['keyboard','button[aria-controls="search"]'],['quick','#pos192Toggle'],['add','#pos297BackSaleInvoice']]){
 const e=document.querySelector(sel);e.onclick=()=>{calls.push(id);if(id==='keyboard')e.textContent=e.textContent.includes('إخفاء')?'⌨ إظهار الكيبورد':'⌨ إخفاء الكيبورد';if(id==='quick')document.getElementById('pos192Rail').classList.toggle('pos192-collapsed');if(id==='stock'||id==='expiry'){let panel=document.createElement('div');panel.className=id==='stock'?'pos486-low-panel':'pos486-expiry-list';panel.textContent='list';document.getElementById('pos486SaleAlerts').append(panel);}};}
 });
 await p.addScriptTag({content:extract('script','pos7-r417-sale-circles')});
 const bar=p.locator('#r417Tools'),label=p.locator('#r417Name'),ids=['inquiry','price','stock','print','home','audit','expiry','keyboard','quick','add'];
 assert.equal(await bar.locator('button').count(),10);assert.deepEqual(await bar.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.tool)),ids);
 assert(!(await label.isVisible()));assert(await p.locator('#haseb').isVisible());assert(await p.locator('#pos297BackPurchaseInvoice').isVisible());assert(await p.locator('button[aria-controls="pSearch"]').isVisible());
 for(const id of ids){
  const b=bar.locator('[data-tool="'+id+'"]'),n=await p.evaluate(()=>calls.length);
  await b.tap();assert(await label.isVisible());assert.equal(await b.getAttribute('aria-pressed'),'true');assert.equal(await p.evaluate(()=>calls.length),n);
  await b.tap();assert(!(await label.isVisible()));assert.equal(await p.evaluate(()=>calls.at(-1)),id);
 }
 assert(await p.locator('#pos486SaleAlerts .pos486-low-panel').isVisible());assert(await p.locator('#pos486SaleAlerts .pos486-expiry-list').isVisible());
 assert(!(await p.locator('#pos192Rail').isVisible()));
 const quick=bar.locator('[data-tool="quick"]');await quick.tap();assert.equal(await label.innerText(),'إظهار البيع السريع');await quick.tap();assert(await p.locator('#pos192Rail').isVisible());
 const keyboard=bar.locator('[data-tool="keyboard"]');await keyboard.tap();assert.equal(await label.innerText(),'إظهار الكيبورد');await keyboard.tap();
 const stock=bar.locator('[data-tool="stock"]');await p.locator('#pos486LowStockToggle').evaluate(e=>e.style.display='none');await stock.tap();await stock.tap();assert((await p.evaluate(()=>calls.at(-1))).startsWith('toast:'));
 await bar.locator('[data-tool="price"]').tap();await bar.locator('[data-tool="add"]').tap();assert.equal(await label.innerText(),'إضافة صنف');await p.locator('#search').click();assert(!(await label.isVisible()));
 await bar.locator('[data-tool="print"]').tap();await p.locator('#sales').evaluate(e=>e.classList.remove('active'));assert(!(await label.isVisible()));
 await p.locator('#sales').evaluate(e=>e.classList.add('active'));
 for(const [w,count] of [[960,10],[600,10],[360,5]]){
  await p.setViewportSize({width:w,height:720});
  const rows=await bar.locator('button').evaluateAll(bs=>{const m=new Map;for(const b of bs){const r=b.getBoundingClientRect(),y=Math.round(r.top);if(r.width!==44||r.height!==44)throw Error('bad target size');m.set(y,(m.get(y)||0)+1);}return [...m.values()]});
  assert.deepEqual(rows,count===10?[10]:[5,5]);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 assert.equal(await bar.locator('[data-tool="audit"] .r417-count').innerText(),'5');
 assert.equal(await bar.locator('[data-tool="expiry"] .r417-count').innerText(),'3');
 await browser.close();console.log('PASS R417: 10 circular sale controls, first tap label, second tap original action, dynamic toggles, alerts, responsive layout, purchase unaffected.');
})().catch(e=>{console.error(e);process.exit(1)});
