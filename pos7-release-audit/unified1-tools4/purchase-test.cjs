const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0],css=h.split('<style id="r427-tools4-purchase-compact">')[1].split('</style>')[0];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:600}});
 await page.setContent('<section id="purchase" class="active"><div class="pos7-sale-heading"><button class="back"></button><div class="pos414-reprint-entry"><button>print</button></div><button id="r369PurchaseInquiry"></button></div><aside class="sale-picker-pane"><label>باركود</label><button aria-controls="pSearch">⌨ إخفاء الكيبورد</button><div class="sale-search-wrap"><button id="pos297BackPurchaseInvoice">add</button><input id="pSearch"><button aria-label="تركيز البحث">search</button></div></aside><div class="sale-invoice-toolbar"><button onclick="clearPurchaseCart()">clear</button></div></section><section id="sales"><label>باركود</label><input id="search"><button aria-controls="search">keyboard</button></section>');
 await page.evaluate(()=>{
 window.adds=0;window.keys=0;window.prints=0;window.toast=()=>{};
 document.getElementById('pos297BackPurchaseInvoice').onclick=()=>adds++;
 document.querySelector('[aria-controls="pSearch"]').onclick=function(){keys++;document.getElementById('pSearch').inputMode=keys%2?'none':'text';this.textContent=keys%2?'⌨ إظهار الكيبورد':'⌨ إخفاء الكيبورد'};
 document.querySelector('.pos414-reprint-entry button').onclick=()=>prints++;
 });
 await page.addStyleTag({content:css});await page.addScriptTag({content:get('pos7-r419-purchase-tools')});
 assert.equal(await page.locator('#r419PurchaseTools button').count(),5);
 for(const id of ['#pos297BackPurchaseInvoice','#purchase .sale-picker-pane>label','#purchase [aria-controls="pSearch"]','#purchase [aria-label="تركيز البحث"]'])assert.equal(await page.locator(id).isVisible(),false,id);
 assert(await page.locator('#pSearch').isVisible());
 assert(await page.locator('#sales label').isVisible());
 assert(await page.locator('#sales button').isVisible());
 for(const [id,key] of [['add','adds'],['keyboard','keys'],['print','prints']]){
 const b=page.locator('#r419PurchaseTools [data-tool="'+id+'"]');await b.click();assert.equal(await page.evaluate(k=>window[k],key),0);await b.click();assert.equal(await page.evaluate(k=>window[k],key),1);
 }
 assert.equal(await page.locator('#pSearch').getAttribute('inputmode'),'none');
 await page.locator('#r419PurchaseTools [data-tool="keyboard"]').click();await page.locator('#r419PurchaseTools [data-tool="keyboard"]').click();assert.equal(await page.locator('#pSearch').getAttribute('inputmode'),'text');
 await page.locator('#pSearch').fill('0123456789');assert.equal(await page.locator('#pSearch').inputValue(),'0123456789');
 await browser.close();console.log('PASS compact purchase barcode, five circular shortcuts, original add/keyboard/print two-tap dispatch, sales unaffected');
})().catch(e=>{console.error(e);process.exit(1)});
