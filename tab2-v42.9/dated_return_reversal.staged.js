/* RC3 staged dated compensation core. Not enabled in production until all report readers are verified. */
(function(root){
'use strict';
const active=x=>!!x&&!x.cancelled&&!x.canceled&&!x.voided&&!x.reversed&&x.status!=='cancelled';
const eq=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
const cents=x=>{const v=Number(x),n=Math.round(v*100);if(x==null||x===''||!Number.isFinite(v)||!Number.isSafeInteger(n))throw Error('مبلغ غير صالح');return n};
const numeric=x=>{if(x==null||x===''||!Number.isFinite(Number(x)))throw Error('كمية غير صالحة');return Number(x)};
const accounts={cashier_usd:'1111',cashier_lbp:'1112',main_usd:'1113',main_lbp:'1114',wish_usd:'1115',wish_lbp:'1116'};
function create(deps){
 const data=deps.data, list=()=>data().returnAccountingReversals||[], partyKey=sale=>sale?'customer':'supplier';
 const getRet=(sale,id)=>{const s=data();return [...new Map((sale?(s.salesReturns||[]):[...(s.purchaseReturns||[]),...(s.purchasesReturns||[]),...(s.supplierReturns||[])]).map(x=>[String(x.id),x])).values()].find(x=>active(x)&&eq(x.id,id))};
 function already(type,id){return list().find(x=>x.type===type&&eq(x.originalId,id))}
 function can(sale){if(!deps.admin()||!deps.allowed(sale))throw Error('لا توجد صلاحية');if(deps.busy())throw Error('عملية مالية قيد الحفظ')}
 function journal(kind,id){
  const es=(data().doubleEntryJournal||[]).filter(x=>active(x)&&x.sourceType===kind&&eq(x.sourceId,id));
  if(es.length!==1||!Array.isArray(es[0].lines)||es[0].lines.length<2)throw Error('القيد الأصلي غير متاح أو مكرر');
  const lines=es[0].lines.map(x=>({...x,debitUSD:cents(x.creditUSD||0)/100,creditUSD:cents(x.debitUSD||0)/100}));
  if(lines.reduce((n,x)=>n+cents(x.debitUSD)-cents(x.creditUSD),0)!==0||lines.some(x=>x.debitUSD<0||x.creditUSD<0||x.debitUSD&&x.creditUSD))throw Error('القيد الأصلي غير متوازن');
  return {entry:es[0],lines};
 }
 function chain(r,sale){
  const key=partyKey(sale),all=(data().returnVouchers||[]).filter(v=>active(v)&&eq(v.returnId,r.id));
  const root=all.filter(v=>eq(v.number,r.voucherNumber)&&v.replacesVoucherId==null);
  if(root.length!==1)throw Error('السند الأصلي غير مؤكد');
  const ordered=[],visited=new Set();let v=root[0];
  while(v){
   if(visited.has(String(v.id))||!v.r365||v.kind!==(sale?'return_payment':'return_receipt')||v[key]!==r[key]||!eq(v.invoiceId,r.invoiceId)||!eq(v.returnNumber,r.number)||cents(v.amountUSD)!==cents(r.cashRefundUSD??r.cashRefund))throw Error('سلسلة السندات المرتبطة غير صالحة');
   ordered.push(v);visited.add(String(v.id));
   const children=all.filter(x=>eq(x.replacesVoucherId,v.id));
   if(children.length>1||children.length&&!already('voucher',v.id))throw Error('سند بديل دون عكس سابق أو مكرر');
   v=children[0];
  }
  if(ordered.length!==all.length)throw Error('توجد سندات مرتبطة خارج سلسلة التصحيح');
  return ordered;
 }
 function voucherPlan(id){
  const s=data(),v=(s.returnVouchers||[]).find(x=>active(x)&&eq(x.id,id));
  if(!v?.r365||!['return_payment','return_receipt'].includes(v.kind))throw Error('السند المرتبط غير متاح');
  const sale=v.kind==='return_payment',key=partyKey(sale);can(sale);
  if(already('voucher',v.id))throw Error('تم عكس هذا السند مسبقاً');
  const r=getRet(sale,v.returnId);
  if(!r||!eq(r.number,v.returnNumber)||r[key]!==v[key]||!eq(r.invoiceId,v.invoiceId))throw Error('ارتباط السند بالمرتجع غير مؤكد');
  if(!eq(chain(r,sale).at(-1).id,v.id))throw Error('يجب معالجة آخر سند في سلسلة التصحيح');
  if(already('return',r.id))throw Error('المرتجع معكوس مسبقاً');
  const amount=cents(v.amountUSD),rate=numeric(v.fxRate),part=v.payments?.[0],original=numeric(v.amount),account=v.account,currency=v.currency;
  if(amount<=0||rate<=0||original<=0||!accounts[account]||currency!==(account.endsWith('_lbp')?'LBP':'USD')||cents(currency==='LBP'?original/rate:original)!==amount||cents(r.cashRefundUSD??r.cashRefund)!==amount)throw Error('قيمة أو عملة السند غير مطابقة للمرتجع');
  if(v.payments?.length!==1||part.account!==account||part.currency!==currency||Math.abs(numeric(part.amount)-original)>1e-8||cents(part.amountUSD)!==amount)throw Error('تفاصيل الدفع التاريخية غير مطابقة');
  const sign=sale?1:-1;
  const moves=(s.mcLedger||[]).filter(x=>eq(x.voucherId,v.id)&&eq(x.returnId,r.id)&&eq(x.ref,v.number));
  if(moves.length!==1||moves[0].account!==account||moves[0].currency!==currency||Math.abs(numeric(moves[0].amount)+sign*original)>1e-8||cents(moves[0].amountUSD)!==-sign*amount)throw Error('حركة الصندوق الأصلية غير مطابقة');
  if(sign<0&&numeric(deps.balance(account))+1e-8<original)throw Error('رصيد الصندوق غير كافٍ لعكس سند القبض');
  const {entry,lines}=journal(v.kind,v.id);
  const expected=new Map([[accounts[account],sign*amount],[sale?'1130':'2110',-sign*amount]]);
  if(lines.length!==2||lines.some(x=>expected.get(x.account)!==cents(x.debitUSD)-cents(x.creditUSD)))throw Error('قيد السند لا يطابق حركة الصندوق');
  return {v,r,sale,key,amount,original,account,currency,rate,sign,entry,lines};
 }
 function returnPlan(sale,id){
  can(sale);const s=data(),r=getRet(sale,id);
  if(!r?.r365||already('return',id))throw Error('المرتجع غير متاح أو تم عكسه');
  const key=partyKey(sale),amount=cents(r.totalUSD),cash=cents(r.cashRefundUSD??r.cashRefund??0);
  const inv=(sale?s.sales:s.purchases||[]).find(x=>active(x)&&eq(x.id,r.invoiceId)&&x[key]===r[key]);
  if(!inv||amount<=0||cash<0||cash>amount||r.debtReductionAppliedToInvoice!==false||cents(r.debtReduction||0)+cents(r.creditAmountUSD||0)+cash!==amount)throw Error('بيانات المرتجع الأصلية غير قابلة للتحقق');
  const vouchers=(s.returnVouchers||[]).filter(v=>active(v)&&eq(v.returnId,r.id));
  if(cash>0&&chain(r,sale).some(v=>!already('voucher',v.id)))throw Error('اعكس سند القبض أو الصرف المرتبط أولاً');
  if(cash===0&&vouchers.length)throw Error('توجد سندات مرتبطة غير مطابقة');
  const linked=(sale?s.customerPayments:s.supplierPayments)||[];
  if(linked.some(x=>active(x)&&x[key]===r[key]&&(eq(x.returnId,r.id)||eq(x.returnNumber,r.number)||eq(x.invoiceId,r.invoiceId)||eq(x.invoiceNumber,r.invoiceNumber)||(x.allocations||[]).some(a=>eq(a.invoiceId,r.invoiceId)||eq(a.invoiceNumber,r.invoiceNumber)))))throw Error('ألغِ السند المستقل المرتبط أولاً');
  const {entry,lines}=journal(sale?'salesReturn':'purchaseReturn',r.id);
  const control=sale?'1130':'2110',controlLine=lines.filter(x=>x.account===control);
  if(controlLine.length!==1||cents(controlLine[0].debitUSD)-cents(controlLine[0].creditUSD)!==(sale?amount:-amount))throw Error('قيد المرتجع لا يطابق حساب الطرف');
  if(!Array.isArray(r.items)||!r.items.length)throw Error('تفاصيل الأصناف غير موجودة');
  const changes=new Map();
  for(const item of r.items){
   const p=deps.product(item),q=numeric(item.stockQty),qty=numeric(item.qty);
   if(!p||q<0||q>qty||qty<=0||(!sale&&q!==qty))throw Error('مرجع صنف أو كمية أصلية غير مؤكدة');
   changes.set(p,(changes.get(p)||0)+(sale?-q:q));
  }
  for(const [p,q] of changes)if(numeric(p.stock)+q<0)throw Error('المخزون غير كافٍ لعكس المرتجع: '+p.name);
  const stock=[...changes].map(([p,qty])=>({productId:p.id,barcode:p.barcode,qty}));
  return {r,sale,key,amount,cash,inv,entry,lines,changes,stock};
 }
 function append(type,p,reason,when){
  const original=type==='voucher'?p.v:p.r,id=deps.id(type==='voucher'?'RVR':'RTR'),ref=id,date=when;
  if(list().some(x=>eq(x.id,id))||(data().doubleEntryJournal||[]).some(x=>eq(x.sourceId,id)))throw Error('معرف عكس مكرر');
  const record={id,number:ref,ref,type,originalId:original.id,originalNumber:original.number,originalDate:original.date,returnId:p.r.id,returnNumber:p.r.number,invoiceId:p.r.invoiceId,invoiceNumber:p.r.invoiceNumber,sale:p.sale,partyType:p.key,partyName:p.r[p.key],[p.key]:p.r[p.key],date,amountUSD:p.amount/100,partyDeltaUSD:(type==='voucher'?-1:1)*p.amount/100,reason,actor:deps.actor(),originalJournalId:p.entry.id,status:'posted'};
  if(type==='voucher'){
   Object.assign(record,{account:p.account,currency:p.currency,amount:p.original,fxRate:p.rate,cashDelta:p.sign*p.original,cashDeltaUSD:p.sign*p.amount/100});
   data().mcLedger.push({id:deps.id('CM'),account:p.account,currency:p.currency,amount:record.cashDelta,amountUSD:record.cashDeltaUSD,fxRate:p.rate,exchangeRate:p.rate,ref,date,title:'عكس سند '+p.v.number,party:record.partyName,returnId:p.r.id,reversalId:id,originalVoucherId:p.v.id});
  }else{
   record.stock=p.stock;record.profitDeltaUSD=p.sale?numeric(p.r.profitLossUSD):0;
   for(const [prod,qty] of p.changes)prod.stock+=qty;
  }
  const e=deps.post({sourceType:type==='voucher'?'returnVoucherReversal':'returnDocumentReversal',sourceId:id,reference:ref,date,description:'عكس '+original.number+' — '+reason,lines:p.lines});
  if(!e?.id)throw Error('تعذر تثبيت قيد العكس');
  record.journalId=e.id;(data().returnAccountingReversals??=[]).push(record);return record;
 }
 function execute(type,sale,id,reason){
  if(typeof reason!=='string'||!reason.trim())throw Error('سبب التصحيح إلزامي');
  const plan=()=>type==='voucher'?voucherPlan(id):returnPlan(sale,id);
  plan();let record=null;
  const ok=deps.txn(()=>{const p=plan(),date=deps.now();if(!Number.isFinite(Date.parse(date))||Date.parse(date)<Date.parse(type==='voucher'?p.v.date:p.r.date))throw Error('تاريخ العكس غير صالح');record=append(type,p,reason.trim(),date)});
  return ok?record:null;
 }
 function replaceVoucher(id,account,rate,reason){
  if(typeof reason!=='string'||!reason.trim())throw Error('سبب التصحيح إلزامي');
  if(!accounts[account]||!Number.isFinite(rate)||rate<=0)throw Error('صندوق أو سعر صرف غير صالح');
  const first=voucherPlan(id),currency=account.endsWith('_lbp')?'LBP':'USD';
  const original=currency==='LBP'?Math.round(first.amount/100*rate):first.amount/100;
  if(original<=0||cents(currency==='LBP'?original/rate:original)!==first.amount)throw Error('فرق تقريب؛ اختر سعر صرف أو عملة مناسبة');
  let result=null;
  const ok=deps.txn(()=>{
   const p=voucherPlan(id),date=deps.now();
   if(!Number.isFinite(Date.parse(date))||Date.parse(date)<Date.parse(p.v.date))throw Error('تاريخ التصحيح غير صالح');
   const reversal=append('voucher',p,reason.trim(),date),sign=p.sale?-1:1;
   if(sign<0&&numeric(deps.balance(account))+1e-8<original)throw Error('رصيد الصندوق الجديد غير كافٍ');
   const vid=deps.id('RV'),number=deps.voucherNumber(p.sale);
   if(!number||(data().returnVouchers||[]).some(v=>eq(v.id,vid)||eq(v.number,number))||(data().mcLedger||[]).some(x=>eq(x.ref,number)))throw Error('رقم السند البديل مكرر أو غير صالح');
   const note='تصحيح سند '+p.v.number+' — '+p.r.number+' — '+reason.trim();
   const v={id:vid,number,ref:number,voucherNo:number,returnId:p.r.id,returnNumber:p.r.number,invoiceId:p.r.invoiceId,invoiceNumber:p.r.invoiceNumber,[p.key]:p.r[p.key],partyType:p.key,date,amountUSD:p.amount/100,amount:original,paidAmount:original,account,currency,fxRate:rate,kind:p.v.kind,r365:true,r366:true,cancelled:false,voucherType:p.sale?'سند صرف':'سند قبض',reason:note,note,payments:[{account,currency,amount:original,amountUSD:p.amount/100}],replacesVoucherId:p.v.id,replacementFor:reversal.id};
   const line=(account,value,extra={})=>({account,debitUSD:Math.max(0,value)/100,creditUSD:Math.max(0,-value)/100,...extra});
   const entry=deps.post({sourceType:v.kind,sourceId:vid,reference:number,date,description:note,lines:[line(accounts[account],sign*p.amount,{currency,amountOriginal:original,exchangeRate:rate}),line(p.sale?'1130':'2110',-sign*p.amount)]});
   if(!entry?.id)throw Error('تعذر تثبيت قيد السند البديل');
   data().mcLedger.push({id:deps.id('CM'),account,currency,amount:sign*original,amountUSD:sign*p.amount/100,fxRate:rate,exchangeRate:rate,ref:number,title:v.voucherType+' — '+note,party:p.r[p.key],date,returnId:p.r.id,voucherId:vid});
   data().returnVouchers.push(v);result={reversal,voucher:v};
  });
  return ok?result:null;
 }
 function rows(sale,name){return list().filter(x=>x.sale===sale&&x.partyName===name&&x.status==='posted').map(x=>({...x}))}
 return Object.freeze({voucherPlan,returnPlan,replaceVoucher,reverseVoucher:(id,reason)=>execute('voucher',null,id,reason),reverseReturn:(sale,id,reason)=>execute('return',sale,id,reason),already,rows});
}
root.POS7RC3DatedReversalFactory=create;
})(typeof window!=='undefined'?window:globalThis);
