const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const raw=fs.readFileSync(process.argv[2],'utf8');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})}</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
 await p.route('**/*',r=>r.abort());await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});
 await p.evaluate(()=>{window.v250Login();window.openPage('home');state.sales=[{id:901,date:new Date().toISOString(),items:[{id:1,qty:2,sell:10,cost:5}],currency:'USD',multiCurrency:true,discount:0}];state.expenses=[{id:902,date:new Date().toISOString(),amount:3,amountUSD:3,currency:'USD'}];state.salesReturns=[];persist()});
 for(const id of ['profitDay','profitToday','profitMonth','profitCurrentMonth','profitYear','profitWholeYear']){
  const btn=p.locator('#r407Commands [data-command="'+id+'"]');await btn.waitFor({state:'visible'});const name=await btn.locator(':scope > span:last-child').innerText();
  await btn.click();assert.equal(await btn.getAttribute('data-r422-preview'),'profit');const amount=await btn.locator('.r422-profit-overlay').innerText();assert.equal(amount,'$7.00');assert(await p.locator('#home.active').isVisible());
  await btn.click();await p.locator('#queries.active').waitFor({state:'visible'});assert.equal(await p.locator('#pos485NetProfitSummary .line').last().locator('strong').last().innerText(),amount);await p.evaluate(()=>openPage('home'));assert.equal(await btn.locator(':scope > span:last-child').innerText(),name);
 }
 const day=p.locator('[data-command="profitDay"]');await day.click();await p.waitForTimeout(2100);assert.equal(await day.getAttribute('data-r422-preview'),null);assert.equal(await day.locator(':scope > span:last-child').innerText(),'ربح اليوم');assert(await p.locator('#home.active').isVisible());
 assert.equal(await p.locator('[data-command="profitCurrentMonth"] .r422-month-title').innerText(),'ربح الشهر الحالي');
 for(const id of ['showSaleDate','editSalePrice','belowCost','allowCredit','printCurrency']){
  assert.deepEqual(await p.locator('[data-command="'+id+'"] .r407-circle').evaluate(e=>[getComputedStyle(e,':after').top,getComputedStyle(e,':after').right]),['1px','1px']);
 }
 await b.close();console.log('PASS R422: six profit previews, real report parity, immediate second tap, two-second expiry, month caption and top-right badges.');
})().catch(e=>{console.error(e);process.exit(1)});
