(function(root){
'use strict';
const eq=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=v=>{const t=new Date(v);return Number.isFinite(+t)?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Beirut',year:'numeric',month:'2-digit',day:'2-digit'}).format(t):''};
const active=x=>!!x&&!x.cancelled&&!x.canceled&&!x.voided&&!x.reversed&&x.status!=='cancelled';
const actor=()=>root.v250CurrentActor?.();
const canView=sale=>!!actor()?.sessionId&&root.v250Can?.(sale?'customers':'suppliers')===true;
const canWrite=sale=>canView(sale)&&actor()?.userId==='USR-SUPER-1'&&root.rc3ReturnUI?.canWrite(sale)===true;
const normalize=t=>({sale:'invoice',purchase:'invoice',receipt:'voucher',payment:'voucher',cancelledPayment:'voucher',returnPayment:'returnVoucher',refund:'returnVoucher',receiptReversal:'voucherReversalSlip',paymentReversal:'voucherReversalSlip',returnReversal:'reversal',voucherReversal:'reversal'}[t]||t);
const ids=x=>[x?.id,x?.number,x?.invoiceNumber,x?.ref].filter(v=>v!=null&&String(v)!=='').map(String);
function create(sale,name,now=new Date()){
 const key=sale?'customer':'supplier',today=day(now),closing=[...(state.cashClosings||[]),...(state.cashClosingsV286||[])].filter(active),todayClosed=!today||closing.some(x=>!day(x.date)||day(x.date)===today);
 const map=new Map(),links=new Set(),returnLinks=new Set(),eventDone=new Set(),eventReturnIds=new Set();
 function add(type,x){if(!x||x[key]!==name||x.id==null)return;const k=type+':'+String(x.id);if(map.has(k)&&map.get(k)!==x)map.set(k,null);else map.set(k,x)}
 function link(set,v){if(v!=null&&String(v)!=='')set.add(String(v))}
 const returns=root.POS7R365?.allReturns?.(sale)||[];
 for(const x of (sale?state.sales:state.purchases)||[])add('invoice',x);
 for(const x of (sale?state.customerPayments:state.supplierPayments)||[]){add('voucher',x);if(active(x)&&x[key]===name){for(const v of [x.invoiceId,x.invoiceNumber,x.purchaseId,x.saleId])link(links,v);for(const a of x.allocations||[]){link(links,a.invoiceId);link(links,a.invoiceNumber)}}}
 for(const x of returns){add('return',x);if(active(x)&&x[key]===name){link(returnLinks,x.invoiceId);link(returnLinks,x.invoiceNumber)}}
 for(const x of state.returnVouchers||[])if(x.kind===(sale?'return_payment':'return_receipt'))add('returnVoucher',x);
 for(const x of state.returnAccountingReversals||[])if(x.sale===sale&&x[key]===name){add('reversal',x);eventDone.add(x.kind+':'+String(x.originalId));link(eventReturnIds,x.returnId)}
 const retVoucherIds=new Set();
 for(const x of map.values())if(x?.kind===(sale?'return_payment':'return_receipt')){link(retVoucherIds,x.returnId);link(retVoucherIds,x.returnNumber)}
 function lookup(type,id){return map.get((type==='voucherReversalSlip'?'voucher':type)+':'+String(id))||null}
 function policy(type,x){
  if(!x||!canView(sale))return [];
  if(type==='reversal')return [['event','عرض / طباعة القيد']];
  if(type==='voucherReversalSlip')return root.rc6CancellationUI?.record(sale?'customer':'supplier',x.id)?[['slip','عرض / طباعة الإلغاء']]:[];
  if(!['invoice','voucher','return','returnVoucher'].includes(type))return [];
  const a=[['view',type==='invoice'?'عرض الفاتورة':type==='return'?'عرض المرتجع':'عرض السند'],['print','طباعة']];
  if(type==='voucher'&&root.rc6CancellationUI?.record(sale?'customer':'supplier',x.id))a.push(['slip','وصل الإلغاء']);
  if(!canWrite(sale)||!active(x)||todayClosed||!day(x.date)||Date.parse(x.date)>+now)return a;
  const locked=!!(x.locked||x.closed||x.finalized||x.accountingClosed)||closing.some(c=>!Number.isFinite(Date.parse(c.date))||Date.parse(c.date)>=Date.parse(x.date));
  if(type==='invoice'){
   const linked=ids(x).some(v=>links.has(v)),hasReturns=ids(x).some(v=>returnLinks.has(v));
   if(!linked&&!hasReturns&&!locked)a.push(['edit','تعديل']);
   if(!linked)a.push(['return','إرجاع']);
   // Existing full-invoice cancellation changes the active flag in historical reports:
   // restrict it to the current open day; old invoices use the original return path instead.
   if(!linked&&!hasReturns&&!locked&&day(x.date)===today)a.push(['cancel','إلغاء الفاتورة']);
  }else if(type==='voucher'){a.push(['cancel','إلغاء سند '+(sale?'القبض':'الصرف')])}
  else if(type==='return'){
   if(!x.r365||eventDone.has('return:'+String(x.id)))return a;
   const total=Number(x.totalUSD),cash=Number(x.cashRefundUSD??x.cashRefund??0),debt=Number(x.debtReduction||0)+Number(x.creditAmountUSD||0);
   if(!locked&&day(x.date)===today&&!x.voucherNumber&&!ids(x).some(v=>retVoucherIds.has(v)||eventReturnIds.has(v))&&total>0&&cash===0&&Math.round(debt*100)===Math.round(total*100)&&x.debtReductionAppliedToInvoice===false)a.push(['edit','تعديل التسوية']);
   a.push(['cancel','إلغاء المرتجع']);
  }else if(type==='returnVoucher'&&!eventDone.has('voucher:'+String(x.id)))a.push(['cancel','إلغاء سند '+(sale?'الصرف':'القبض')]);
  return a;
 }
 function html(raw,id){
  const type=normalize(raw),x=lookup(type,id),a=policy(type,x);
  if(!a.length)return '—';
  return '<div class="rc8-statement-actions">'+a.map(([act,label])=>'<button type="button" class="soft" data-rc8-kind="'+esc(type)+'" data-rc8-id="'+esc(encodeURIComponent(String(x.id)))+'" data-rc8-act="'+esc(act)+'">'+label+'</button>').join('')+'</div>';
 }
 return {sale,name,html,lookup,policy};
}
const scopes=new WeakMap();
function wire(ctx,boxId,fromId,toId,pageId,refresh,isCurrent){
 const box=document.getElementById(boxId);if(!box)return;
 const scope={ctx,session:actor()?.sessionId,from:document.getElementById(fromId)?.value,to:document.getElementById(toId)?.value,refresh,isCurrent};
 scope.live=()=>!!scope.session&&actor()?.sessionId===scope.session&&canView(ctx.sale)&&document.getElementById(pageId)?.classList.contains('active')&&document.getElementById(fromId)?.value===scope.from&&document.getElementById(toId)?.value===scope.to&&isCurrent();
 if(!scopes.has(box))box.addEventListener('click',e=>{
  const b=e.target.closest?.('button[data-rc8-act]');if(!b||!box.contains(b))return;
  const s=scopes.get(box);if(!s?.live())return toast('تغير الحساب أو الفترة؛ أعد فتح الكشف');
  const fresh=create(s.ctx.sale,s.ctx.name),type=b.dataset.rc8Kind,id=decodeURIComponent(b.dataset.rc8Id),act=b.dataset.rc8Act,x=fresh.lookup(type,id);
  if(!fresh.policy(type,x).some(([a])=>a===act))return toast('الإجراء غير متاح؛ راجع الصلاحية أو الإقفال أو المستند المرتبط');
  const sale=fresh.sale,party=sale?'customer':'supplier',voucher=sale?'receipt':'payment';
  const reload=()=>{if(s.live())s.refresh()};
  try{
   if(type==='invoice'){
    if(act==='view')return sale?root.showSaleReport(x.id,false):root.showPurchaseReport(x.id);
    if(act==='print')return root.pos408PrintReceipt(sale?'sale':'purchase',x,false);
    if(act==='edit')return sale?root.pos101EditInvoiceFromReport(x.id):root.pos106EditPurchaseFromReport(x.id);
    if(act==='return')return root.pos306ReturnInvoice(sale,x.id);
    if(act==='cancel'){(sale?root.pos282CancelSale:root.pos282CancelPurchase)(x.id);return reload()}
   }
   if(type==='voucher'){
    if(act==='view'||act==='print')return root.pos732VoucherAction(voucher,encodeURIComponent(String(x.id)),act);
    if(act==='slip')return root.rc6CancellationUI.open(party,x.id,undefined,false);
    if(act==='cancel'){root.pos443CancelVoucher(voucher,x.id);return reload()}
   }
   if(type==='return'){
    if(act==='view')return root.pos368OpenReturns(sale,[x.id]);
    if(act==='print')return root.POS7R368Receipt.print(sale,x,false);
    if(act==='edit')return root.rc3ReturnUI.edit(sale,x.id,reload);
    if(act==='cancel')return root.rc3ReturnUI.reverse(sale,'return',x.id,reload);
   }
   if(type==='returnVoucher'){
    if(act==='view'||act==='print')return root.pos366VoucherAction(x.id,act);
    if(act==='cancel')return root.rc3ReturnUI.reverse(sale,'voucher',x.id,reload);
   }
   if(type==='voucherReversalSlip'&&act==='slip')return root.rc6CancellationUI.open(party,x.id,undefined,false);
   if(type==='reversal'&&act==='event')return root.rc3ReturnUI.showEvent(x);
  }catch(err){toast(err.message||'تعذر تنفيذ الإجراء')}
 });
 scopes.set(box,scope);
}
root.rc8StatementActions=Object.freeze({create,wire});
})(window);