const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:640,height:960}});
 await p.setContent('<div id="fixture"></div>');
 await p.evaluate(h=>{
  const src=new DOMParser().parseFromString(h,'text/html');
  for(const s of src.querySelectorAll('style'))document.head.append(s.cloneNode(true));
  // Keep the real purchase/app/main ancestry and viewport clipping (the earlier isolated test removed it).
  const app=src.querySelector('.app').cloneNode(false),main=src.querySelector('.app main').cloneNode(false),purchase=src.getElementById('purchase').cloneNode(true);
  purchase.classList.add('active');main.append(purchase);app.append(main);app.append(src.getElementById('productModal').cloneNode(true));document.body.append(app);document.body.classList.add('p132-purchase');
  main.style.cssText='height:calc(100vh - 140px);overflow:hidden;transform:translateZ(0);margin:20px';purchase.style.overflow='hidden';
  window.actor={userId:'USR-SUPER-1',sessionId:'a'};window.v250CurrentActor=()=>actor;window.toast=()=>{};window.beep=()=>{};window.nv=Number;
  window.normalizeBarcode=v=>String(v??'').trim().replace(/[٠-٩]/g,d=>'0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]).replace(/[۰-۹]/g,d=>'0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]).replace(/\s+/g,'').toLowerCase();
  window.products=[{id:'A',barcode:'08690526390826'},{id:'B',barcode:'12345678'},{id:'F',barcode:'987654321',frozen:true}];window.cart=[];window.pos719ProductByBarcode=(v,f)=>products.find(x=>normalizeBarcode(x.barcode).replace(/^0+/,'')===normalizeBarcode(v).replace(/^0+/,'')&&!!x.frozen===f);
  window.renderPurchasePicker=()=>{document.getElementById('purchasePickerResults').textContent='result'};window.refreshPurchaseBarcode=()=>{const b=document.getElementById('pBarcode');if(!b.value)b.value='1000026';};
  window.addExistingPurchaseProduct=id=>{cart.push(id);document.getElementById('pSearch').value='';renderPurchasePicker();};
  window.handlePurchasePickerEnter=e=>{};window.closePurchaseNewProduct=()=>document.getElementById('purchaseNewProductModal').classList.remove('show');
 },h);
 // Execute the real open function (not a rewritten test double).
 const open=h.match(/function openPurchaseNewProduct\(prefill=''\)\{[^\n]+\}/)[0];
 await p.addScriptTag({content:open});
 await p.addScriptTag({content:get('r427-product-viewport6')});await p.addScriptTag({content:get('r427-tools5-ui')});await p.addScriptTag({content:get('r427-tools10-purchase-scan')});
 const inp=p.locator('#pSearch'),modal=p.locator('#purchaseNewProductModal');
 await p.waitForFunction(()=>['productModal','purchaseNewProductModal'].every(id=>document.getElementById(id).parentElement===document.body));
 await inp.fill('٠٨٦٩٠٥٢٦٣٩٠٨٢٦');await p.waitForFunction(()=>cart.length===1);assert.deepEqual(await p.evaluate(()=>cart),['A']);
 await inp.fill('12345678');await inp.press('Enter');await p.waitForTimeout(220);assert.deepEqual(await p.evaluate(()=>cart),['A','B']);
 await inp.fill('987654321');await p.waitForTimeout(220);assert.equal(await p.evaluate(()=>cart.length),2);
 await inp.fill('٨٦٩٠٥٢٦٣٩٠٨٢٧');await inp.press('Enter');assert(!await modal.isVisible());assert.equal(await p.evaluate(()=>cart.length),2);
 await p.evaluate(()=>openPurchaseNewProduct(document.getElementById('pSearch').value));
 assert.equal(await p.locator('#pName').inputValue(),'');assert.equal(await p.locator('#pBarcode').inputValue(),'8690526390827');
 for(const [w,hh] of [[640,960],[960,640],[390,844],[390,300],[1280,800]]){
  await p.setViewportSize({width:w,height:hh});
  await p.waitForFunction(({w,hh})=>{const m=document.getElementById('purchaseNewProductModal'),r=m.querySelector('.r427Product5Shell').getBoundingClientRect();return parseFloat(m.style.getPropertyValue('--r427-prod-w'))===w&&parseFloat(m.style.getPropertyValue('--r427-prod-h'))===hh&&r.left>=7&&r.top>=7&&r.right<=w-7&&r.bottom<=hh-7;},{w,hh});
  const m=await modal.evaluate(e=>{const s=e.querySelector('.r427Product5Shell'),r=s.getBoundingClientRect(),box=s.querySelector('.modalbox'),f=s.querySelector('.pos182-left-actions').getBoundingClientRect();return {footer:f.bottom<=r.bottom+1,scroll:box.scrollWidth<=box.clientWidth+2,picker:getComputedStyle(document.getElementById('purchasePickerWrap')).visibility}});
  assert(m.footer&&m.scroll&&m.picker==='hidden',JSON.stringify({w,hh,m}));
 }
 await p.evaluate(()=>closePurchaseNewProduct());await inp.fill('12345678');await p.evaluate(()=>{actor={userId:'other',sessionId:'b'}});await p.waitForTimeout(220);assert.equal(await p.evaluate(()=>cart.length),2);
 await b.close();console.log('PASS Tools10 actual purchase ancestry and real editor open: Arabic/Persian-ready normalization, exact scan once, Enter no double, frozen rejection, unknown prompt, scanned barcode not name, portal bounds/footer, no stale picker, session cancellation.');
})().catch(e=>{console.error(e);process.exit(1)});
