(function(){'use strict';
const $=id=>document.getElementById(id),can=p=>window.v250Can?.(p)===true;
const active=x=>x&&!x.cancelled&&!x.canceled&&!x.voided&&!x.reversed&&!/^(cancelled|canceled|voided|ملغاة|ملغى)$/i.test(x.status||'');
const number=(v,label='قيمة تاريخية')=>{if(v==null||v==='')throw Error(label+' غير متوفرة');const n=Number(v);if(!Number.isFinite(n))throw Error(label+' غير صالحة');return n};
const cents=v=>{const n=Math.round(number(v)*100);if(!Number.isSafeInteger(n))throw Error('مبلغ خارج الحدود');return n};
const money=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const usd=(x,v)=>{const n=number(v);if(String(x.currency||'USD').toUpperCase()!=='LBP'||x.multiCurrency)return n;const fx=number(x.fxRate??x.exchangeRate??x.rate,'سعر الصرف التاريخي');if(fx<=0)throw Error('سعر الصرف التاريخي غير صالح');return n/fx;};
const digits=v=>String(v??'').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776));
const docNo=x=>String(x.number||x.invoiceNumber||x.recordNo||x.no||x.ref||'');
function parseRef(value){const m=/^(?:(SAL|S)\s*[-–—]?\s*)?(\d+)$/i.exec(digits(value));if(!m)return null;return {prefix:(m[1]||'').toUpperCase(),n:m[2].replace(/^0+(?=\d)/,'')};}
function findInvoice(input){
 const q=parseRef(input);if(!q)throw Error('أدخل رقم فاتورة بيع صحيحًا، مثل 67 أو SAL-000067');
 const found=(state.sales||[]).filter(x=>{const k=parseRef(docNo(x));return k&&k.n===q.n&&(!q.prefix||!k.prefix||q.prefix===k.prefix)});
 if(!found.length)throw Error('لم يتم العثور على فاتورة البيع');
 if(found.length!==1)throw Error('رقم الفاتورة مكرر أو ملتبس؛ أدخل الرقم الكامل وراجع السجل');
 if(!active(found[0]))throw Error('هذه الفاتورة ملغاة');
 return found[0];
}
const same=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
const barcode=x=>digits(x?.barcode).replace(/\s/g,'').replace(/^0+(?=\d)/,'');
function lineMatches(a,b){const ai=a.productId??a.id,bi=b.productId??b.id,ab=barcode(a),bb=barcode(b);if(same(ai,bi))return !ab||!bb||ab===bb;if(ab&&bb)return ab===bb;return ai==null&&bi==null&&!ab&&!bb&&a.name&&a.name===b.name;}
function allocate(total,weights){
 if(!Number.isSafeInteger(total)||total<0||weights.some(w=>!Number.isFinite(w)||w<0))throw Error('تعذر توزيع المبلغ على السطور');
 const sum=weights.reduce((a,b)=>a+b,0);if(!sum){if(total)throw Error('إجمالي غير قابل للتوزيع على السطور');return weights.map(()=>0);}
 const parts=weights.map((w,i)=>{const raw=total*w/sum;return {i,value:Math.floor(raw),frac:raw-Math.floor(raw)}});
 const left=total-parts.reduce((s,p)=>s+p.value,0);const ranked=parts.slice().sort((a,b)=>b.frac-a.frac||a.i-b.i);
 for(let i=0;i<left;i++)ranked[i%ranked.length].value++;
 return parts.map(p=>p.value);
}
function returnValue(r){return r.totalUSD!=null?cents(r.totalUSD):r.amountUSD!=null?cents(r.amountUSD):cents(usd(r,r.total??r.amount));}
function invoiceAnalysis(inv){
 if(!active(inv))throw Error('الفاتورة غير فعالة');
 const source=inv.items||[];if(!source.length)throw Error('لا توجد تفاصيل تاريخية للأصناف');
 const notes=[];
 const rows=source.map((l,i)=>{const qty=number(l.qty,'الكمية التاريخية'),sell=usd(inv,l.sell??l.price),cost=usd(inv,l.cost);if(qty<=0||sell<0||cost<0)throw Error('كمية أو تكلفة تاريخية غير صالحة في السطر '+(i+1));return {i,name:String(l.name||l.productName||l.barcode||('صنف '+(i+1))),qty,returned:0,gross:sell*qty,cost: cents(cost*qty),unitCost:cost,net:0,returnedRevenue:0,recoveredCost:0};});
 const gross=cents(rows.reduce((s,r)=>s+r.gross,0));
 const declaredDiscount=inv.discountUSD!=null?cents(inv.discountUSD):inv.discount!=null?cents(usd(inv,inv.discount)):null;
 const original=inv.totalUSD!=null?cents(inv.totalUSD):inv.total!=null?cents(usd(inv,inv.total)):gross-(declaredDiscount??0);
 if(original<0||original>gross+1)throw Error('إجمالي الفاتورة لا يطابق قيم الأصناف التاريخية');
 if(declaredDiscount!=null&&Math.abs(gross-declaredDiscount-original)>1)throw Error('الخصم المسجل لا يطابق إجمالي الفاتورة؛ راجع الأصل');
 const originalParts=allocate(original,rows.map(r=>r.gross));
 rows.forEach((r,i)=>r.net=originalParts[i]);
 const initialCost=rows.reduce((s,r)=>s+r.cost,0),initialProfit=original-initialCost;
 if(inv.profitUSD!=null||inv.profit!=null){
  const recorded=inv.profitUSD!=null?cents(inv.profitUSD):cents(usd(inv,inv.profit));
  if(Math.abs(recorded-initialProfit)>1)notes.push('الربح المخزن قديمًا يختلف عن الربح المحسوب من الإجمالي والتكلفة التاريخية؛ عُرض الحساب من التفاصيل.');
 }
 let returned=0;const retIds=new Set();
 const linked=(state.salesReturns||[]).filter(r=>active(r)&&(same(r.invoiceId,inv.id)||same(r.invoiceNumber,docNo(inv))));
 for(const r of linked){
  if(r.id!=null&&retIds.has(String(r.id)))throw Error('مرجع مرتجع مكرر؛ راجع الفاتورة');
  if(r.id!=null)retIds.add(String(r.id));
  if(r.invoiceId!=null&&inv.id!=null&&!same(r.invoiceId,inv.id))throw Error('مرجع المرتجع لا يطابق هوية الفاتورة');
  const items=r.items||[];if(!items.length)throw Error('مرتجع دون تفاصيل أصناف تاريخية');
  const total=returnValue(r);if(total<0)throw Error('قيمة مرتجع غير صالحة');
  const weights=items.map(it=>number(it.qty)*number(it.sell??it.price??0));
  const amounts=items.every(it=>it.lineTotalUSD!=null)?items.map(it=>cents(it.lineTotalUSD)):allocate(total,weights);
  if(amounts.reduce((a,b)=>a+b,0)!==total||amounts.some(a=>a<0))throw Error('إجمالي المرتجع لا يطابق تفاصيله');
  let loss=0;
  items.forEach((it,j)=>{
   const q=number(it.qty,'كمية المرتجع');if(q<=0)throw Error('كمية مرتجع غير صالحة');
   let indexes=Number.isInteger(it.sourceLineIndex)?[it.sourceLineIndex]:source.map((l,i)=>lineMatches(l,it)?i:-1).filter(i=>i>=0);
   indexes=indexes.filter(i=>rows[i]&&lineMatches(source[i],it)&&rows[i].qty-rows[i].returned>1e-8);
   if(indexes.length!==1)throw Error('تعذر ربط سطر مرتجع واحد بصورة مؤكدة بالفاتورة الأصلية');
   const row=rows[indexes[0]];if(row.returned+q>row.qty+1e-8)throw Error('كمية المرتجع تتجاوز الكمية المباعة');
   const recoveredQty=it.damaged?0:it.stockQty!=null?number(it.stockQty):q;
   if(recoveredQty<0||recoveredQty>q+1e-8)throw Error('كمية إعادة المخزون غير صالحة');
   const recovered=cents((r.r365&&it.cost!=null?number(it.cost):row.unitCost)*recoveredQty);
   row.returned+=q;row.returnedRevenue+=amounts[j];row.recoveredCost+=recovered;loss+=amounts[j]-recovered;
  });
  if(r.profitLossUSD!=null&&Math.abs(cents(r.profitLossUSD)-loss)>1)notes.push('يوجد اختلاف في الربح المخزن لأحد المرتجعات؛ عُرضت قيمته المحسوبة من سطوره.');
  returned+=total;
 }
 for(const r of rows){r.revenue=r.net-r.returnedRevenue;r.cogs=r.cost-r.recoveredCost;r.profit=r.revenue-r.cogs;if(r.cogs<0||r.revenue<0)notes.push('تنبيه: قيمة صافية سالبة في أحد الأصناف؛ راجع سجل المرتجعات.');}
 const sum=k=>rows.reduce((a,r)=>a+r[k],0);
 return {number:docNo(inv),customer:inv.customer||'زبون نقدي',date:inv.date,gross,discount:gross-original,original,returned,revenue:sum('revenue'),cost:sum('cogs'),profit:sum('profit'),rows,notes:[...new Set(notes)]};
}
function el(parent,tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;}
function button(parent,label,fn){const b=el(parent,'button',label);b.type='button';b.onclick=fn;return b;}
function dialog(title){
 $('r424Dialog')?.remove();const d=el(document.body,'dialog');d.id='r424Dialog';d.dir='rtl';d.setAttribute('aria-label',title);d.onclose=()=>d.remove();
 const head=el(d,'header');el(head,'h2',title);button(head,'عودة',()=>d.close());
 const body=el(d,'div',undefined,'r424-body');d.showModal();return{d,body};
}
function row(parent,label,value){const e=el(parent,'div',undefined,'r424-row');el(e,'span',label);const b=el(e,'b',value);b.dir='auto';return b;}
function financial(parent,label,value){const b=row(parent,label,money(value));b.className=value<0?'r424-negative':'';return b;}
function table(parent,headers,rows){const wrap=el(parent,'div',undefined,'r424-table-wrap'),t=el(wrap,'table'),h=el(el(t,'thead'),'tr');headers.forEach(x=>el(h,'th',x));const body=el(t,'tbody');rows.forEach(r=>{const tr=el(body,'tr');r.forEach(v=>el(tr,'td',String(v)));});return body;}
function dateLabel(v){const d=new Date(v);return Number.isFinite(+d)?d.toLocaleString('ar-LB'):'تاريخ غير مسجل';}
window.pos424OpenInvoiceProfit=function(initial=''){
 if(!can('reports'))return toast('لا توجد صلاحية للتقارير');
 const v=dialog('ربح فاتورة البيع'),form=el(v.body,'form');const label=el(form,'label','أدخل رقم فاتورة البيع');label.htmlFor='r424InvoiceNumber';
 const q=el(form,'input');q.id='r424InvoiceNumber';q.type='text';q.placeholder='67 أو SAL-000067';q.value=String(initial||'');q.autocomplete='off';q.required=true;
 const submit=el(form,'button','استعلام');submit.type='submit';const result=el(v.body,'div');result.id='r424InvoiceResult';result.setAttribute('aria-live','polite');
 form.onsubmit=e=>{e.preventDefault();result.replaceChildren();if(!can('reports'))return toast('لا توجد صلاحية للتقارير');try{
  const x=invoiceAnalysis(findInvoice(q.value));row(result,'رقم الفاتورة',x.number);row(result,'اسم الزبون',x.customer);row(result,'تاريخ الفاتورة',dateLabel(x.date));financial(result,'قيمة الفاتورة بعد الخصم',x.original);financial(result,'المرتجعات المرتبطة',x.returned);financial(result,'صافي قيمة البيع',x.revenue);financial(result,'رأسمال الفاتورة الصافي',x.cost);
  const profit=el(result,'div',undefined,'r424-total');el(profit,'span','الربح النهائي للفاتورة');el(profit,'strong',money(x.profit),x.profit<0?'r424-negative':'r424-positive');
  for(const note of x.notes)el(result,'p',note,'r424-warning');
  const details=el(result,'details');el(details,'summary','تفاصيل — ربح كل صنف');
  details.addEventListener('toggle',()=>{if(!details.open||details.dataset.ready)return;details.dataset.ready='1';
    table(details,['الصنف','المباع','المرتجع','البيع الصافي','التكلفة الصافية','الربح'],x.rows.map(r=>[r.name,r.qty,r.returned,money(r.revenue),money(r.cogs),money(r.profit)]).concat([['المجموع','','',money(x.revenue),money(x.cost),money(x.profit)]]));});
 }catch(err){el(result,'p',err.message,'r424-warning');}};q.focus();
};
window.pos424InvoiceFromHub=function(){const kind=$('pos712InvoiceKind')?.value||'sales';return kind==='sales'?window.pos424OpenInvoiceProfit($('pos712InvoiceNumber')?.value||''):window.pos712Run('profit-invoice-one');};
const dayKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const inRange=(x,r)=>active(x)&&Date.parse(x.date)>=+r.from&&Date.parse(x.date)<=+r.to;
const docValue=x=>x.totalUSD!=null?cents(x.totalUSD):x.amountUSD!=null?cents(x.amountUSD):cents(usd(x,x.total??x.amount));
function pulse(now=new Date()){
 const k=window.POS7R423,range=k.ranges('day',now)[0],day=k.stats(range),week=[];
 for(let i=6;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i),r=k.ranges('day',d)[0];week.push({date:dayKey(d),sales:cents(k.stats(r).sales)});}
 const purchase=(state.purchases||[]).filter(x=>inRange(x,range)).reduce((s,x)=>s+docValue(x),0)-(state.purchaseReturns||[]).filter(x=>inRange(x,range)).reduce((s,x)=>s+docValue(x),0);
 const vouchers=kind=>(kind==='customer'?state.customerPayments||[]:state.supplierPayments||[]).filter(x=>inRange(x,range)&&!x.returnId&&!/^return_/.test(x.kind||'')).reduce((s,x)=>s+window.POS7R365.payment(x),0);
 const cfg=window.pos414ReadSaleSettings(),fallback=Number.isFinite(Number(cfg.lowStockThreshold))?Math.max(0,Number(cfg.lowStockThreshold)):5;
 const low=(state.products||[]).filter(p=>p&&!p.deleted&&!p.isDeleted&&!p.frozen&&Number.isFinite(Number(p.stock))).filter(p=>Number(p.stock)<=Math.max(0,Number.isFinite(Number(p.minStock))&&p.minStock!=null?Number(p.minStock):fallback)).sort((a,b)=>Number(a.stock)-Number(b.stock));
 const overdue=[],unknown=[];if(can('customers')){
  const today=dayKey(now),map=new Map();
  for(const inv of state.sales||[]){const due=String(inv.dueDate||'').slice(0,10);if(active(inv)&&inv.customer&&inv.customer!=='زبون نقدي'&&/^\d{4}-\d{2}-\d{2}$/.test(due)&&due<today){const list=map.get(inv.customer)||[];list.push({inv,due});map.set(inv.customer,list);}}
  window.pos381WithBalanceIndex(()=>{for(const [name,docs] of map){try{
    if(window.pos398CustomerStatementBalanceUSD(name)<=0)continue;
    const debts=window.POS7R365.debts(true,name),items=docs.filter(({inv})=>(debts.get(String(inv.id))||0)>0);
    if(items.length)overdue.push({name,due:items.map(x=>x.due).sort()[0],amount:items.reduce((s,{inv})=>s+(debts.get(String(inv.id))||0),0)});
   }catch(e){unknown.push(name);}}});
 }
 const stock=k.inventory(),dormant=k.dormant(now);
 const cash=can('cash')?Object.keys(MC_ACCOUNTS).map(account=>({account,label:MC_ACCOUNTS[account],value:number(mcBalance(account))})):null;
 return {day,week,purchase,receipts:can('customers')?vouchers('customer'):null,payments:can('suppliers')?vouchers('supplier'):null,low,overdue,unknown,stock,dormant,cash};
}
function pulseDialog(){
 if(!can('reports'))return toast('لا توجد صلاحية للتقارير');
 const v=dialog('نبض المتجر');try{
  const x=pulse(),body=v.body;el(body,'p','اليوم • '+new Date().toLocaleDateString('ar-LB')+' — بيانات مسجلة محليًا');
  const cards=el(body,'div',undefined,'r424-kpis');
  for(const [label,val] of [['صافي المبيعات',cents(x.day.sales)],['صافي الربح',cents(x.day.net)],['صافي المشتريات',x.purchase],['المصروفات',cents(x.day.expense)],['سندات قبض العملاء',x.receipts],['سندات دفع الموردين',x.payments]]){
   const c=el(cards,'div');el(c,'span',label);el(c,'b',val==null?'غير مصرح':money(val),val!=null&&val<0?'r424-negative':'');
  }
  row(body,'هامش الربح قبل المصروفات',x.day.margin==null?'غير متاح':x.day.margin.toFixed(1)+'%');
  el(body,'h3','صافي مبيعات آخر 7 أيام');
  const graph=el(body,'div',undefined,'r424-chart'),max=Math.max(1,...x.week.map(d=>Math.abs(d.sales)));
  for(const d of x.week){const r=el(graph,'div',undefined,'r424-bar-row');el(r,'span',d.date.slice(5));const track=el(r,'div',undefined,'r424-track'),bar=el(track,'div',undefined,d.sales<0?'r424-bar r424-loss':'r424-bar');bar.style.width=(100*Math.abs(d.sales)/max)+'%';el(r,'b',money(d.sales));}
  if(x.cash){el(body,'h3','السيولة الحالية');for(const c of x.cash)row(body,c.label,c.account.endsWith('_lbp')?Math.round(c.value).toLocaleString('en-US')+' ل.ل':money(cents(c.value)));}
  financial(body,'رأس مال المخزون',cents(x.stock.cost));financial(body,'قيمة بيعه المتوقعة',cents(x.stock.sale));
  const alerts=el(body,'div',undefined,'r424-alerts');
  function section(title,items,headers,make){
   const d=el(alerts,'details');el(d,'summary',title+' ('+items.length+')');let offset=0,tbody=null;
   d.addEventListener('toggle',()=>{if(!d.open||tbody)return;tbody=table(d,headers,[]);const more=button(d,'عرض المزيد',draw);function draw(){for(const it of items.slice(offset,offset+30)){const tr=el(tbody,'tr');make(it).forEach(t=>el(tr,'td',String(t)));}offset+=30;more.hidden=offset>=items.length;}draw();});
  }
  section('أصناف عند الحد الأدنى أو دونه',x.low,['الصنف','الكمية'],p=>[p.name||p.barcode||'—',p.stock]);
  if(can('customers'))section('عملاء لديهم موعد تحصيل متأخر مسجل',x.overdue,['العميل','أقدم موعد','رصيد الفواتير المتأخرة'],r=>[r.name,r.due,money(r.amount)]);
  if(x.unknown.length)el(body,'p','تعذر التحقق من مواعيد '+x.unknown.length+' عميل؛ لم تدخل في العدد.','r424-warning');
  section('بضاعة لم تُبع لأكثر من 12 يومًا أو بلا بيع مسجل — '+money(cents(x.dormant.total)),x.dormant.rows,['الصنف','الكمية','التكلفة','آخر بيع'],p=>[p.name||p.barcode,p.qty,money(cents(p.value)),p.last?dateLabel(p.last):'لا يوجد بيع مسجل']);
  el(body,'p','المبيعات والمشتريات بعد المرتجعات. القبض والدفع هنا سندات مستقلة فقط، لا تشمل مدفوعات الفواتير أو ردود المرتجعات. التنبيهات حسب الحد الأدنى والمواعيد المسجلة.','r424-note');
 }catch(e){el(v.body,'p','تعذر قراءة المؤشر: '+e.message,'r424-warning');}
}
window.POS7R424={parseRef,findInvoice,invoiceAnalysis,pulse};
const art={
 r423SalesDay:['allSaleInvoices','اليوم'],r423SalesMonth:['allSaleInvoices','الشهر'],
 r423Inventory:['inventoryReports',''],r423Capital:['cost',''],r423Dormant:['dormantProducts',''],r423CustomerBalance:['customers','$'],r424Pulse:['performanceMonitor','']
};
function paint(b,id){const a=art[id],icon=b.querySelector('.r407-circle');if(!a||!icon)return;icon.replaceChildren();const img=el(icon,'img');img.alt='';img.src='r413-icons/'+a[0]+'.webp';img.loading='lazy';img.decoding='async';img.width=176;img.height=132;img.draggable=false;if(a[1])el(icon,'span',a[1],'r424-date-badge');b.dataset.r424Art='1';}
function mount(){
 const card=$('r407Commands'),group=$('r423ManagerRow');if(!card||!group||card.dataset.r424Ready)return;
 card.dataset.r424Ready='1';
 for(const id of Object.keys(art)){if(id==='r424Pulse')continue;const b=card.querySelector('[data-command="'+id+'"]');if(b)paint(b,id);}
 const b=el(group,'button');b.type='button';b.dataset.command='r424Pulse';b.title='نبض المتجر';b.setAttribute('aria-label','نبض المتجر');const c=el(b,'span',undefined,'r407-circle');c.setAttribute('aria-hidden','true');el(b,'span','نبض المتجر');paint(b,'r424Pulse');b.onclick=pulseDialog;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
