from pathlib import Path
import re,sys
s=Path(sys.argv[1]).read_text()
def script(id):return re.search(r'<script id="'+re.escape(id)+r'">(.*?)</script>',s,re.S)[1]
def style(id):return re.search(r'<style id="'+re.escape(id)+r'">(.*?)</style>',s,re.S)[1]
printer=script('pos408-printer-settings-and-receipt');sizefn=re.search(r'function receiptSize\(v,kind\)\{[^\n]+',printer)[0]
assert 'receiptSize(s.fontSize,\'raster\')' in printer and 'receiptSize(s.fontSize,\'html\')' in printer
fixture='''<!doctype html><meta charset="utf-8"><html dir="rtl"><style>body{font:16px Arial;padding:10px}#purchaseCart{width:67%;min-width:0}#purchaseCart .purchase-row .del{display:grid!important;min-width:35px}.purchase-row{display:grid;grid-template-columns:2fr 1fr 1fr 1fr 35px;gap:3px;padding:8px;border:1px solid #ccc}.purchase-row input{min-width:0;width:100%}button{padding:7px}.pos4218-phone-dialog{width:min(90vw,600px)}.pos4218-phone-results{display:grid}.pos4218-phone-actions{display:flex}</style><style>'''+style('pos4225-style')+'''</style><body data-test-result="pending">
<section id="sales" class="active"><div id="cart"></div></section>
<section id="purchase" class="active"><select id="purchaseCurrency"><option>USD</option></select><input id="purchaseDiscountInput" value="0"><select id="purchaseDiscountMode"><option value="amount">مبلغ</option><option value="percent">نسبة</option></select><div id="purchaseCart"></div></section>
<div id="productModal"><div><input id="mPiecesPerBox"></div></div>
<script>
let state={products:[{id:'a',barcode:'101',name:'أونيكا',cost:3,sell:5,stock:10,purchasePackSize:14},{id:'b',barcode:'102',name:'بيبسي',cost:2,sell:4,stock:10},{id:'c',barcode:'103',name:'بطاطا',cost:1,sell:2,stock:10,purchasePackSize:0},{id:'d',barcode:'104',name:'مجمّد',cost:1,sell:2,stock:5,frozen:true}],suppliers:{'مورد اختبار':0,'أحمد الحلواني':0},supplierProfiles:{'أحمد الحلواني':{phone:'+96170123456'}},customers:{},purchases:[],doubleEntryJournal:[],mcLedger:[]};
let purchaseCart=[],saleCart=[],purchasePayment='credit',purchaseSource='main',editingPurchaseId=null,actor={userId:'USR-SUPER-1',sessionId:'s'},writes=0,notifications=[];
const KEY='fixture';window.v250CurrentActor=()=>actor;window.v250Can=()=>true;window.toast=m=>notifications.push(m);window.confirm=()=>true;
window.r420Stage6B={partyExists:(k,n)=>Object.hasOwn(state[k==='supplier'?'suppliers':'customers'],n),partyAllowed:()=>true};
window.POS7R369Inquiry={matches:(k,q)=>Object.keys(state[k==='supplier'?'suppliers':'customers']).filter(n=>n.includes(q))};
window.persist=()=>{if(window.pos310DeferSave?.())return;localStorage.setItem(KEY,JSON.stringify(state));writes++};
window.pos7R102SaveStateDirect=()=>{localStorage.setItem(KEY,JSON.stringify(state));writes++};window.POS7R361Txn={run:f=>{f();writes++;return true}};
window.RC10Accounting={validatePurchaseJournal:(old,i,j)=>{if(Math.abs(j.find(e=>e.sourceKey==='purchase:'+i.id).totalDebitUSD-i.total)>1e-8)throw Error('journal total mismatch')},cashDelta:()=>{},syncParty:()=>{}};
window.renderHome=()=>{};
window.renderPurchaseCart=function(){document.getElementById('purchaseCart').innerHTML=purchaseCart.map(x=>'<div class="purchase-row" data-purchase-tmp="'+x.tmp+'"><div class="p-name">'+x.name+'</div><input aria-label="الكمية" value="'+x.qty+'"><input aria-label="سعر التكلفة" value="'+x.cost+'"><div class="p-total">$'+(x.qty*x.cost).toFixed(2)+'</div><button class="rc5-purchase-gift">🎁 هدية</button><button class="del" style="display:grid!important">×</button></div>').join('')};
window.renderCart=()=>{document.getElementById('cart').textContent=saleCart.map(x=>x.name+' '+x.sell).join(',')};
window.pos4854SetPurchaseQty=(tmp,v)=>{purchaseCart.find(x=>x.tmp===tmp).qty=Number(v);renderPurchaseCart()};
window.pos4854ChangePurchaseQty=(tmp,d)=>{const x=purchaseCart.find(x=>x.tmp===tmp);x.qty+=d;renderPurchaseCart()};
window.pos4854RemovePurchaseItem=tmp=>{purchaseCart=purchaseCart.filter(x=>x.tmp!==tmp);renderPurchaseCart()};
window.updatePurchaseItem=()=>{};window.pos361OpenPurchaseItemEditor=()=>{};window.openProductModal=()=>{};window.saveProduct=()=>true;
window.addSaleItem=id=>{const p=state.products.find(p=>p.id===id);if(p&&!p.frozen)saleCart.push({...p,qty:1});renderCart()};
window.r429Gift={isFree:x=>x.r429Free===true,toggle:x=>{x.sell=0;x.r429Free=true;return true}};
window.savePurchase=function(){const items=JSON.parse(JSON.stringify(purchaseCart)),disc=window.pos4227.vatDiscountValue()??0,total=items.reduce((a,x)=>a+x.qty*x.cost,0)-disc;for(const x of items){const p=state.products.find(p=>p.barcode===x.barcode);p.stock+=x.qty;p.cost=x.cost}const id='purchase'+(state.purchases.length+1),inv={id,number:'PUR'+(state.purchases.length+1),supplier:'مورد اختبار',items,total,discountUSD:disc};state.purchases.push(inv);state.doubleEntryJournal.push({sourceKey:'purchase:'+id,balanced:true,posted:true,totalDebitUSD:total,totalCreditUSD:total});purchaseCart=[];persist();return true;};
</script><script>'''+script('pos7-r310-purchase-single-commit')+'''</script><script>'''+script('pos4218-parties')+'''</script><script>'''+script('pos4225-helpers')+'''</script><script>'''+script('pos7-r365-returns-engine')+'''</script><script>'''+sizefn+'''

const assert=(x,msg)=>{if(!x)throw Error(msg)},near=(a,b)=>Math.abs(a-b)<1e-8;
const B=t=>[...document.querySelectorAll('dialog[open] button')].find(b=>b.textContent===t);
function change(e,v){e.value=v;e.dispatchEvent(new Event('change'))}
(async()=>{try{
 assert(receiptSize('small','level')===1&&receiptSize('medium','level')===2&&receiptSize('large','level')===3&&receiptSize('4','raster')>receiptSize('3','raster')&&receiptSize('5','html')>receiptSize('4','html'),'five font levels and prior settings migration');
 const product=code=>state.products.find(p=>p.barcode===code);
 const add=(code,tmp)=>{const p=product(code),x={tmp,barcode:p.barcode,name:p.name,qty:1,cost:p.cost,sell:p.sell,sell2:0,sell3:0};purchaseCart.push(x);renderPurchaseCart();return x};
 const row=tmp=>document.querySelector('[data-purchase-tmp="'+tmp+'"]');
 const select=tmp=>row(tmp).querySelector('[aria-label="تعبئة السطر"]');
 const choose=(tmp,v)=>{assert([...select(tmp).options].some(o=>o.value===v),'missing option '+v);change(select(tmp),v)};
 const summary=tmp=>row(tmp).querySelector('.pos4228-fold-summary');
 const saved=code=>JSON.parse(localStorage.getItem(KEY)).products.find(p=>p.barcode===code).purchasePackSize;
 const x=add('101',1);
 assert(select(1).value==='unit','default mode is always unit');
 const opts=[...select(1).options];assert(opts.map(o=>o.value).join(',')==='unit,box:4,box:6,box:12,custom','all predefined options and saved size exactly once');
 choose(1,'box:4');assert(x.qty===4&&near(x.cost,3)&&product('101').purchasePackSize===14&&writes===0,'no early preference change');
 window.pos4854ChangePurchaseQty(1,1);change(row(1).querySelector('[aria-label="حسم %"]'),'10');change(row(1).querySelector('[aria-label="الصافي $"]'),'50');row(1).querySelector('[aria-label="TVA السطر"]').click();
 assert(x.qty===8&&near(x.cost,55.5/8)&&x.pos4225Line.count===2,'pack*count, discount, manual net and TVA');
 row(1).querySelector('.pos4228-fold-toggle').click();assert(summary(1).textContent.includes('2 ص × 4')&&summary(1).textContent.includes('$55.50'),'fold summary');
 const y=add('103',2);choose(2,'custom');assert(document.getElementById('pos4229CustomPack').open,'custom modal');
 const field=()=>document.querySelector('#pos4229CustomPack input');
 field().value='1';B('اعتماد').click();assert(document.getElementById('pos4229CustomPack').open&&y.qty===1,'invalid custom stays open');
 field().value='9';B('إلغاء').click();assert(y.qty===1&&product('103').purchasePackSize===0,'cancel leaves line and product unchanged');
 choose(2,'custom');field().value='9';B('اعتماد').click();
 assert(y.qty===9&&near(y.cost,1)&&select(2).value==='box:9'&&product('103').purchasePackSize===0,'custom box for previously no-box product');
 assert(window.savePurchase()===true&&window.pos310Last.status==='committed'&&writes===1,'atomic save');
 assert(saved('101')===4&&saved('103')===9&&product('101').stock===18&&product('103').stock===19,'product defaults and stock persisted');
 assert(near(state.purchases[0].total,64.5)&&!JSON.stringify(state.purchases[0]).includes('packPreferenceOrder'),'total and no persisted transient marker');
 const a=add('101',3);assert(select(3).value==='unit'&&[...select(3).options].find(o=>o.value==='box').textContent==='4','next invoice defaults to unit and remembers saved size');
 choose(3,'box:12');purchaseCart=[];renderPurchaseCart();assert(product('101').purchasePackSize===4&&writes===1,'discard no persistent change');
 const b=add('101',4);choose(4,'box:12');choose(4,'unit');assert(b.qty===1&&!Object.hasOwn(b.pos4225Line,'packPreferenceOrder'),'unit clears pending box selection');
 assert(window.savePurchase()===true&&saved('101')===4&&writes===2,'unit purchase never erases box size');
 const c=add('101',5);choose(5,'box:6');
 assert(window.pos4225.giftLine(product('101'),false,c),'independent paid row');
 const d=purchaseCart[1];choose(d.tmp,'box:12');choose(5,'box');
 assert(c.qty===4&&d.qty===12,'same SKU independent row sizes');
 assert(window.savePurchase()===true&&saved('101')===4&&writes===3,'last explicit selection wins, not last row');
 const e=add('102',6);choose(6,'box:12');
 const old=window.RC10Accounting.validatePurchaseJournal;window.RC10Accounting.validatePurchaseJournal=()=>{throw Error('forced validation failure')};
 const snapshot=JSON.stringify(state);
 assert(window.savePurchase()===false&&window.pos310Last.status==='failed','validation rejects invoice');
 assert(JSON.stringify(state)===snapshot&&writes===3&&saved('102')===undefined&&purchaseCart[0].pos4225Line.packPreferenceOrder>0,'rollback preserves default, no write, cart retryable');
 window.RC10Accounting.validatePurchaseJournal=old;
 assert(window.savePurchase()===true&&saved('102')===12&&writes===4,'retry succeeds');
 // Existing historical invoice line with no transient marker is never a new preference choice.
 const historical=JSON.parse(JSON.stringify(state.purchases[0].items[0]));historical.tmp=10;purchaseCart=[historical];renderPurchaseCart();
 assert(select(10).value==='box'&&product('101').purchasePackSize===4,'historical choice visible without replacing current preference');
 assert(window.savePurchase()===true&&saved('101')===4&&writes===5,'historical pack metadata not re-applied');
 // Exact reported failure: all 20 free -> 10 paid and 10 free.
 const giftProduct=product('102'),oldStock=giftProduct.stock,oldCost=giftProduct.cost;
 assert(window.pos4225.giftLine(giftProduct,true),'create free row');
 const g=purchaseCart[0];window.pos4854SetPurchaseQty(g.tmp,20);
 row(g.tmp).querySelector('.rc5-purchase-gift').click();
 const dlg=document.getElementById('pos4225LineGift');
 assert(dlg.open,'split dialog opens for gift');
 const fields=[...dlg.querySelectorAll('input')];
 fields[0].value='10';fields[1].value='10';fields[2].value='2';B('اعتماد').click();
 assert(purchaseCart.length===2&&purchaseCart[0].qty===10&&purchaseCart[1].qty===10&&purchaseCart[0].cost===0&&purchaseCart[1].cost===2&&purchaseCart[0].tmp!==purchaseCart[1].tmp,'10 paid and 10 free distinct');
 assert(window.pos4225.safeDup(purchaseCart,'102'),'valid independent rows');
 assert(window.savePurchase()===true&&giftProduct.stock===oldStock+20&&near(giftProduct.cost,2),'stock includes all 20, cost not diluted by gifts');
 assert(near(state.purchases.at(-1).total,20),'only paid lines charged');
 const cx=add('101',12);row(12).querySelector('.rc5-purchase-gift').click();B('إلغاء').click();assert(purchaseCart.length===1&&cx.qty===1,'cancel leaves cart unchanged');
 purchaseCart=[];renderPurchaseCart();
 // Real return calculation/settlement planner, synthetic balances and products.
 window.pos7R387ProductForLine=l=>state.products.find(p=>p.barcode===l.barcode);
 window.pos265InvoiceDebtUSD=i=>i.total;window.pos265SupplierBalanceUSD=()=>1000;window.pos398CustomerStatementBalanceUSD=()=>1000;
 state.sales=[];state.purchaseReturns=[];state.salesReturns=[];
 const inv={id:'VATTEST',number:'PTEST',supplier:'مورد اختبار',currency:'USD',date:new Date().toISOString(),total:99.9,discountUSD:10,pos4227Vat:{baseCents:10000,discountCents:1000,taxCents:990,totalCents:9990},items:[{id:'a',barcode:'101',name:'أونيكا',qty:10,cost:10.99,pos4225Line:{netCents:10000,invoiceDiscountCents:1000,vatCents:990,gift:false}}]};
 state.purchases.push(inv);const E=window.POS7R365;
 const plan=(i,qty,sale=false)=>E.plan(sale,[{invoice:i,index:0,qty}],new Map(),'main_usd',90000).groups[0];
 assert(near(E.price(false,inv,inv.items[0]),9.99)&&plan(inv,3).total===2997&&plan(inv,10).total===9990,'original VAT and discount partial/full');
 state.purchaseReturns.push({id:'prior',invoiceId:inv.id,supplier:inv.supplier,items:[{id:'a',barcode:'101',sourceLineIndex:0,qty:3,lineTotalUSD:29.97}],r365:true,debtReduction:29.97});
 assert(plan(inv,7).total===6993,'remaining realizes exact cents');
 state.purchaseReturns[0].items[0].lineTotalUSD=32.97;
 let failed=false;try{plan(inv,7)}catch(e){failed=true}assert(failed,'past over-credit blocks without editing history');state.purchaseReturns=[];
 const discount={id:'DISCTEST',supplier:'مورد اختبار',currency:'USD',date:new Date().toISOString(),total:90,discountUSD:10,items:[{id:'a',barcode:'101',qty:10,cost:10}]};state.purchases.push(discount);
 assert(plan(discount,3).total===2700&&plan(discount,10).total===9000,'purchase general discount respected');
 const sale={id:'SALETEST',customer:'test',currency:'USD',date:new Date().toISOString(),total:9.99,discount:.01,items:[{id:'a',barcode:'101',qty:3,sell:10/3,cost:1}]};state.sales.push(sale);
 assert(plan(sale,3,true).total===999,'sale with discount exact full value');
 add('101',11);actor={userId:'staff',sessionId:'q'};renderPurchaseCart();
 assert(!select(11),'no new permissions for staff');
 document.body.dataset.testResult='pass';
}catch(e){document.body.dataset.testResult='fail';document.body.dataset.error=e.stack;}})();
</script>'''
Path(sys.argv[2]).write_text(fixture)
