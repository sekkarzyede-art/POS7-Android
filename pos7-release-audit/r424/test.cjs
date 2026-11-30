const fs=require('fs'),path=require('path'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const raw=fs.readFileSync(process.argv[2],'utf8');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})}</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
 await p.route('**/*',r=>r.abort());await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});
 await p.evaluate(()=>{window.v250Login();window.openPage('home');const t=new Date(),y=t.getFullYear(),m=t.getMonth(),d=t.getDate(),today=new Date(y,m,d,0,0,1).toISOString(),prev=new Date(y,m,d-1,12).toISOString();
 state.products=[{id:1,barcode:'111',name:'اختبار أ',stock:5,cost:99,sell:20},{id:2,barcode:'222',name:'اختبار ب',stock:3,cost:99,sell:20},{id:3,barcode:'333',name:'بضاعة راكدة',stock:2,cost:3,sell:5}];
 state.sales=[{id:67,number:'SAL-000067',customer:'عميل الاختبار',date:today,currency:'USD',multiCurrency:true,total:190,discount:10,profit:50,debt:0,debtUSD:0,items:[{id:1,barcode:'111',name:'اختبار أ',qty:10,sell:10,cost:6},{id:2,barcode:'222',name:'اختبار ب',qty:10,sell:10,cost:8}]},{id:68,number:'SAL-000068',customer:'عميل الاختبار',date:prev,currency:'LBP',fxRate:90000,total:1800000,profit:900000,discount:0,debt:0,debtUSD:0,items:[{id:1,barcode:'111',name:'اختبار قديم',qty:2,sell:900000,cost:450000}]}];
 state.salesReturns=[{id:900,invoiceId:67,invoiceNumber:'SAL-000067',date:today,r365:true,totalUSD:19,profitLossUSD:13,currency:'USD',items:[{id:1,barcode:'111',sourceLineIndex:0,qty:1,cost:6,sell:9.5,lineTotalUSD:9.5,stockQty:1,damaged:false},{id:2,barcode:'222',sourceLineIndex:1,qty:1,cost:8,sell:9.5,lineTotalUSD:9.5,stockQty:0,damaged:true}]}];
 state.purchases=[{id:1,date:today,totalUSD:80,currency:'USD',items:[]}];state.purchaseReturns=[{id:2,date:today,totalUSD:10,currency:'USD'}];state.expenses=[{id:3,date:today,amountUSD:6,amount:6,currency:'USD'}];
 state.customerPayments=[{id:4,date:today,amountUSD:20,customer:'عميل الاختبار',currency:'USD'}];state.supplierPayments=[{id:5,date:today,amountUSD:10,supplier:'مورد الاختبار',currency:'USD'}];
 state.customers={};state.suppliers={};state.openingBalanceEntries=[];state.fxRate=90000;state.mcLedger=[{account:'cashier_usd',amount:100,currency:'USD'},{account:'main_lbp',amount:900000,currency:'LBP'}];});
 const result=await p.evaluate(()=>{const f=POS7R424;const x=f.invoiceAnalysis(f.findInvoice('٦٧'));const y=f.invoiceAnalysis(f.findInvoice('SAL-000068'));return {number:x.number,revenue:x.revenue,cost:x.cost,profit:x.profit,discount:x.discount,returned:x.returned,lines:x.rows.map(r=>r.profit),other:y.profit};});
 assert.deepStrictEqual(result,{number:'SAL-000067',revenue:17100,cost:13400,profit:3700,discount:1000,returned:1900,lines:[3150,550],other:1000});
 const checks=await p.evaluate(()=>{const f=POS7R424,inv=f.findInvoice('67'),out={};for(const q of ['SAL-000067','sal-67','٠٠٠٠٦٧','۶۷'])out[q]=f.findInvoice(q).id;const fail=fn=>{try{fn();return false}catch(e){return true}};out.unknown=fail(()=>f.findInvoice('9999'));out.missing=fail(()=>f.invoiceAnalysis({...inv,items:[{qty:1,sell:5}]}));state.sales.push({...inv,id:999});out.duplicate=fail(()=>f.findInvoice('67'));state.sales.pop();state.sales.push({...inv,id:999,number:'SAL-000099',cancelled:true});out.cancel=fail(()=>f.findInvoice('99'));state.sales.pop();return out});
 assert(Object.values(checks).slice(0,4).every(v=>v===67));assert(checks.unknown&&checks.missing&&checks.duplicate&&checks.cancel);
 const before=await p.evaluate(()=>JSON.stringify(state));
 const heartbeat=await p.evaluate(()=>{const x=POS7R424.pulse();return {sales:x.day.sales,profit:x.day.net,purchase:x.purchase,receipts:x.receipts,payments:x.payments,days:x.week.length,stock:x.stock.cost,dormant:x.dormant.total,low:x.low.length,cash:x.cash.length};});
 assert.deepStrictEqual(heartbeat,{sales:171,profit:31,purchase:7000,receipts:2000,payments:1000,days:7,stock:798,dormant:6,low:3,cash:6});
 const card=p.locator('#r407Commands');assert.equal(await card.locator('button[data-command]').count(),86);
 for(const id of ['r423SalesDay','r423SalesMonth','r423Inventory','r423Capital','r423Dormant','r423CustomerBalance','r424Pulse']){
  const icon=card.locator('[data-command="'+id+'"] .r407-circle img');assert.equal(await icon.count(),1);const src=await icon.getAttribute('src');assert(fs.existsSync(path.join(path.dirname(process.argv[2]),src)),src);
 }
 assert.equal(await card.locator('[data-command="r423SalesDay"] .r424-date-badge').innerText(),'اليوم');
 await card.locator('[data-command="monthlyInvoiceProfit"]').click();const dialog=p.locator('#r424Dialog');await dialog.waitFor({state:'visible'});
 await dialog.locator('input').fill('67');await dialog.getByRole('button',{name:'استعلام',exact:true}).click();
 assert.equal(await dialog.locator('.r424-total strong').innerText(),'$37.00');
 await dialog.locator('summary').click();await dialog.locator('tbody tr').last().waitFor({state:'visible'});assert.equal(await dialog.locator('tbody tr').count(),3);
 await dialog.getByRole('button',{name:'عودة',exact:true}).click();await dialog.waitFor({state:'hidden'});
 await card.locator('[data-command="r424Pulse"]').click();await dialog.waitFor({state:'visible'});assert.equal(await dialog.locator('.r424-kpis>div').count(),6);assert.equal(await dialog.locator('.r424-bar-row').count(),7);assert.equal(await dialog.locator('.r424-warning').count(),0);await dialog.getByRole('button',{name:'عودة',exact:true}).click();
 assert.equal(await p.evaluate(()=>JSON.stringify(state)),before);
 await b.close();console.log('PASS R424: normalized invoice references, immutable historical cost, discounts, damaged return, legacy currency, duplicate and cancelled rejection, pulse parity, seven archived illustrations, and no state changes.');
})().catch(e=>{console.error(e);process.exit(1)});
