const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const raw=fs.readFileSync(process.argv[2],'utf8');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})}</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
 await p.route('**/*',r=>r.abort());await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});
 await p.evaluate(()=>{window.v250Login();window.openPage('home');const t=new Date(),y=t.getFullYear(),m=t.getMonth(),d=t.getDate(),today=new Date(y,m,d,0,0,1).toISOString(),prev=new Date(y,m-1,15).toISOString(),old=new Date(y,m,d-13).toISOString();
 state.products=[{id:1,barcode:'111',name:'نشط',stock:5,cost:10,sell:20},{id:2,barcode:'222',name:'راكد',stock:2.5,cost:4,sell:8},{id:3,barcode:'333',name:'لم يبع',stock:1,cost:3,sell:6}];
 state.sales=[{id:1,date:today,currency:'USD',multiCurrency:true,total:90,discount:10,profit:40,items:[{id:1,qty:5,sell:20,cost:10}]},{id:2,date:prev,currency:'LBP',fxRate:90000,total:9000000,profit:2700000,items:[{id:1,qty:1,sell:9000000,cost:6300000}]},{id:3,date:old,currency:'USD',total:8,profit:4,items:[{id:2,qty:1,sell:8,cost:4}]},{id:4,date:today,cancelled:true,total:999,profit:999,items:[]}];
 state.salesReturns=[{id:10,date:today,r365:true,totalUSD:10,profitLossUSD:4,currency:'USD'}];state.expenses=[{id:11,date:today,amountUSD:6,currency:'USD',amount:6}];state.fxRate=90000;state.mcLedger=[{account:'cashier_usd',amount:100,currency:'USD'},{account:'main_lbp',amount:900000,currency:'LBP'}];
 state.customers={};state.suppliers={};state.customerPayments=[];state.supplierPayments=[];state.purchases=[];state.openingBalanceEntries=[];});
 const check=await p.evaluate(()=>{const k=POS7R423,x=k.stats(k.ranges('day')[0]),i=k.inventory(),d=k.dormant(),c=k.capital();return {sales:x.sales,gross:x.gross,net:x.net,margin:x.margin,cost:i.cost,expected:i.sale,dead:d.total,rows:d.rows.length,cash:c.cash,netCapital:c.net};});
 assert.deepStrictEqual(check,{sales:80,gross:36,net:30,margin:45,cost:63,expected:126,dead:13,rows:2,cash:110,netCapital:173});
 const card=p.locator('#r407Commands');assert.equal(await card.locator('button[data-command]').count(),85);
 for(const id of ['profitDay','profitMonth','profitWholeYear'])assert.equal(await card.locator('[data-command="'+id+'"]').count(),0);
 const prev=card.locator('[data-command="profitPreviousMonth"]');assert.equal(await prev.getAttribute('data-r422-profit'),'previous');await prev.click();const amount=await prev.locator('.r422-profit-overlay').innerText();await prev.click();await p.locator('#queries.active').waitFor({state:'visible'});assert.equal(await p.locator('#pos485NetProfitSummary .line').last().locator('strong').last().innerText(),amount);await p.evaluate(()=>openPage('home'));
 for(const id of ['r423SalesDay','r423SalesMonth','r423Inventory','r423Capital','r423Dormant']){await card.locator('[data-command="'+id+'"]').click();const d=p.locator('#r423Dialog');await d.waitFor({state:'visible'});if(id==='r423Dormant'){await d.getByRole('button',{name:'تفاصيل',exact:true}).click();assert.equal(await d.locator('tbody tr').count(),2);}await d.getByRole('button',{name:'عودة',exact:true}).click();await d.waitFor({state:'hidden'});}
 // Verify a real balance from opening entries and payments, without changing any ledger.
 await p.evaluate(()=>{const d=new Date().toISOString();state.customers={'اختبار موجب':{},'اختبار سالب':{},'اختبار صفر':{}};state.openingBalanceEntries=[{id:'opening-pos',partyType:'customer',partyName:'اختبار موجب',amountUSD:450,date:d},{id:'opening-zero',partyType:'customer',partyName:'اختبار صفر',amountUSD:50,date:d}];state.customerPayments=[{id:'negative',customer:'اختبار سالب',amountUSD:25,amount:25,currency:'USD',date:d},{id:'zero',customer:'اختبار صفر',amountUSD:50,amount:50,currency:'USD',date:d}];});
 const snapshot=await p.evaluate(()=>JSON.stringify(state));
 await card.locator('[data-command="r423CustomerBalance"]').click();
 const cd=p.locator('#r423Dialog');await cd.waitFor({state:'visible'});
 assert.equal(await cd.getByRole('button',{name:'كشف الحساب',exact:true}).isDisabled(),true);
 for(const [name,balance,label] of [['اختبار موجب',450,'لنا على العميل'],['اختبار سالب',-25,'للعميل علينا'],['اختبار صفر',0,'لا ذمة']]){
  assert.equal(await p.evaluate(n=>POS7R369Inquiry.balance('customer',n),name),balance);
  await cd.locator('#r423CustomerSearch').fill(name);
  await cd.getByRole('button',{name,exact:true}).click();
  assert((await cd.locator('#r423CustomerBalance').innerText()).includes(label));
  assert((await cd.locator('#r423CustomerBalance').innerText()).includes('$'+Math.abs(balance).toFixed(2)));
 }
 await cd.locator('#r423CustomerSearch').fill('اختبار موجب');await cd.getByRole('button',{name:'اختبار موجب',exact:true}).click();await cd.getByRole('button',{name:'كشف الحساب',exact:true}).click();
 await p.locator('#pos315CustomerQueries.active').waitFor({state:'visible'});assert((await p.locator('#pos315Result').innerText()).includes('اختبار موجب'));
 assert.equal(await p.evaluate(()=>JSON.stringify(state)),snapshot);
 await b.close();console.log('PASS R423: duplicate removal, previous month preview parity, sales/returns/discount/expense, margin, inventory, cash, dormant details and all five manager dialogs.');
})().catch(e=>{console.error(e);process.exit(1)});
