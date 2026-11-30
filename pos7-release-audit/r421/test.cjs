const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const raw=fs.readFileSync(process.argv[2],'utf8');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})}</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
 await p.route('**/*',r=>r.abort());await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});
 await p.evaluate(()=>{window.v250Login();window.openPage('home');state.products=[{id:123456,barcode:'9123456789',name:'اختبار R421',cost:5,sell:9,stock:24,piecesPerBox:24,category:'غير محدد',stock_revision:4,expiryDate:'2028-01-01',extra:'keep'}];persist()});
 const history=await p.evaluate(()=>JSON.stringify([state.sales,state.purchases,state.salesReturns,state.purchaseReturns,state.doubleEntryJournal]));
 for(const [cmd,field,value,expected] of [['cost','cost','6.25',6.25],['name','name','اختبار معدل','اختبار معدل'],['quantity','stock','12.5',12.5],['price','sell','10',10]]){
  const before=await p.evaluate(()=>JSON.parse(JSON.stringify(state.products[0])));
  await p.locator('#r407Commands [data-command="'+cmd+'"]').click();await p.locator('#r407Search input').fill('9123456789');await p.locator('#r407Search .r407-results button').first().click();
  const d=p.locator('#r421QuickProduct');await d.waitFor({state:'visible'});assert(!await p.locator('#productModal').isVisible());assert.equal(await d.locator('input').count(),1);
  await d.locator('input').fill(value);await d.locator('.r421-actions .primary').click();await d.waitFor({state:'hidden'});
  const after=await p.evaluate(()=>state.products[0]);assert.strictEqual(after[field],expected);
  for(const [k,v] of Object.entries(before))if(![field,'stock_revision','stock_revision_untrusted'].includes(k))assert.deepStrictEqual(after[k],v);
  assert.deepStrictEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).products[0]),after);
 }
 assert.equal(await p.evaluate(()=>JSON.stringify([state.sales,state.purchases,state.salesReturns,state.purchaseReturns,state.doubleEntryJournal])),history);
 assert(await p.evaluate(()=>state.inventoryManualEdits.some(e=>e.productId===123456&&e.newQty===12.5)));
 for(const field of ['mCost','mName']){
  await p.evaluate(f=>pos421OpenQuickProduct(123456,f),field);
  await p.locator('#r421QuickProduct').getByRole('button',{name:'تفاصيل',exact:true}).click();
  assert(await p.locator('#productModal').isVisible());await p.evaluate(()=>closeProductModal());
 }
 await p.evaluate(()=>pos421OpenQuickProduct(123456,'mStock'));await p.locator('#r421Value').fill('-1');await p.locator('#r421QuickProduct .primary').click();
 assert(await p.locator('#r421QuickProduct').isVisible());assert.equal(await p.evaluate(()=>state.products[0].stock),12.5);
 await p.locator('#r421QuickProduct').getByRole('button',{name:'عودة',exact:true}).click();
 await p.evaluate(()=>pos421OpenQuickProduct(123456,'mSell'));await p.locator('#r421Value').fill('1');await p.locator('#r421QuickProduct .primary').click();
 assert(await p.locator('#r421QuickProduct').isVisible());assert.equal(await p.evaluate(()=>state.products[0].sell),10);
 await p.locator('#r421QuickProduct').getByRole('button',{name:'عودة',exact:true}).click();
 await b.close();console.log('PASS R421: four actual quick commands, isolated field writes, persisted values, fractional quantities, details, validation, history unchanged.');
})().catch(e=>{console.error(e);process.exit(1)});
