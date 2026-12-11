const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await browser.newPage();
 await p.setContent('<main id="fixture"></main>');
 await p.evaluate(h=>{
  const src=new DOMParser().parseFromString(h,'text/html'),purchase=src.getElementById('purchase').cloneNode(true);
  purchase.classList.add('active');document.getElementById('fixture').append(purchase);
  if(!document.getElementById('purchaseNewProductModal'))document.body.append(src.getElementById('purchaseNewProductModal').cloneNode(true));
  // Use actual search input and supplier control, place adjacent to model the observed Tab destination.
  const input=document.getElementById('pSearch'),supplier=document.getElementById('pos189SupplierQuickName');input.after(supplier);
  window.actor={userId:'USR-SUPER-1',sessionId:'A'};window.v250CurrentActor=()=>actor;
  window.state={products:[{id:'A',name:'A',barcode:'08690526390826',cost:1,sell:2},{id:'B',name:'B',barcode:'12345678',cost:1,sell:2},{id:'F',name:'F',barcode:'987654321',frozen:true}]};window.purchaseCart=[];
  window.normalizeBarcode=v=>String(v??'').trim().replace(/[٠-٩]/g,d=>'0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]).replace(/[۰-۹]/g,d=>'0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]).replace(/\s+/g,'').toLowerCase();
  window.pos7R353BarcodeKey=v=>normalizeBarcode(v).replace(/^0+(?=\d)/,'');
  window.beep=()=>{};window.nv=Number;window.toast=()=>{};window.renderPurchaseCart=()=>{};
  window.renderPurchasePicker=()=>{};window.handlePurchasePickerEnter=()=>{window.legacy=(window.legacy||0)+1};
  window.pos189SetSupplier=()=>{};window.openPurchaseNewProduct=()=>{throw Error('unexpected editor')};
  window.supplierFocus=0;supplier.addEventListener('focus',()=>supplierFocus++);
 },h);
 // Actual indexed lookup and original basket handler from delivered HTML.
 await p.addScriptTag({content:get('pos719-performance-indexes')});
 const source=get('pos7-v148-purchase-three-prices-script');
 const start=source.indexOf('  function N(v)'),end=source.indexOf('  window.selectPurchaseSuggestion=',start);
 assert(start>=0&&end>start);
 await p.addScriptTag({content:'(function(){'+source.slice(start,end)+'})();'});
 const input=p.locator('#pSearch'),supplier=p.locator('#pos189SupplierQuickName');
 const qty=()=>p.evaluate(()=>purchaseCart.reduce((s,r)=>s+r.qty,0));
 // Reproduce the focus loss with the exact Tools10 handler before applying the fix.
 // Use separate page context for old handler? Instead assert the actual Tab default destination before installing new code.
 await input.fill('12345678');await input.press('Tab');assert(await supplier.evaluate(e=>e===document.activeElement));assert.equal(await qty(),0);
 await input.focus();await input.fill('');await p.evaluate(()=>supplierFocus=0);
 await p.addScriptTag({content:get('r427-tools10-purchase-scan')});
 await input.fill('٠٨٦٩٠٥٢٦٣٩٠٨٢٦');await input.press('Tab');assert.equal(await qty(),1);assert.equal(await input.inputValue(),'');assert(await input.evaluate(e=>e===document.activeElement));
 await input.fill('12345678');await input.press('Enter');await p.waitForTimeout(220);assert.equal(await qty(),2);
 await input.fill('12345678');await p.waitForFunction(()=>purchaseCart.reduce((s,r)=>s+r.qty,0)===3);await input.press('Tab');assert.equal(await qty(),3);assert(await input.evaluate(e=>e===document.activeElement));
 await input.fill('987654321');await input.press('Tab');assert.equal(await qty(),3);
 await input.fill('123456789999');await input.press('Tab');assert.equal(await qty(),3);assert(await input.evaluate(e=>e===document.activeElement));
 assert.equal(await p.evaluate(()=>supplierFocus),0);assert.equal(await supplier.inputValue(),'');
 // Intentional supplier selection and ordinary keyboard traversal must still work.
 await input.fill('');await input.focus();assert.equal(await input.inputValue(),'');assert(await input.evaluate(e=>e===document.activeElement));
 // Send one real Tab from the confirmed search focus, then observe the browser's focus transition.
 await p.keyboard.press('Tab');
 try {await p.waitForFunction(()=>document.activeElement===document.getElementById('pos189SupplierQuickName'),null,{timeout:1500});}
 catch(e){throw new Error('Ordinary Tab did not reach supplier: '+JSON.stringify(await p.evaluate(()=>({activeId:document.activeElement?.id,activeTag:document.activeElement?.tagName,supplierFocus,search:document.getElementById('pSearch').value}))),{cause:e});}
 assert(await supplier.evaluate(e=>e===document.activeElement));assert.equal(await p.evaluate(()=>supplierFocus),1);assert.equal(await qty(),3);
 await supplier.fill('مورد تجريبي');assert.equal(await supplier.inputValue(),'مورد تجريبي');assert.equal(await qty(),3);
 await input.fill('12345678');await p.evaluate(()=>actor={userId:'other',sessionId:'B'});await p.waitForTimeout(220);assert.equal(await qty(),3);
 await browser.close();console.log('PASS real indexed lookup and basket handler; Tab and Enter scanner suffixes, delayed suffix, no double-add, no supplier focus, unknown/frozen, intentional supplier and session guard.');
})().catch(e=>{console.error(e);process.exit(1)});
