(function(){'use strict';
const $=id=>document.getElementById(id),n=v=>{const x=Number(v??0);if(!Number.isFinite(x))throw Error('قيمة مالية غير صالحة');return x},money=v=>(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),pct=v=>v==null?'غير متاح':v.toFixed(1)+'%',active=x=>x&&!x.cancelled&&!x.canceled&&!x.voided&&!x.reversed&&!/^(cancelled|canceled|voided)$/i.test(x.status||'');
const can=()=>window.v250Can?.('reports')===true;
const rate=x=>{const r=n(x?.fxRate||x?.exchangeRate||state.fxRate||90000);if(r<=0)throw Error('سعر الصرف غير صالح');return r};
const usd=(x,v)=>String(x.currency||'USD').toUpperCase()==='LBP'&&!x.multiCurrency?n(v)/rate(x):n(v);
const discount=x=>x.discountUSD!=null?n(x.discountUSD):usd(x,x.discount);
const sumLines=x=>(x.items||[]).reduce((t,i)=>t+n(i.qty)*n(i.sell??i.price),0);
const invoiceValue=x=>x.totalUSD!=null?n(x.totalUSD):x.total!=null?usd(x,x.total):usd(x,sumLines(x))-discount(x);
const invoiceProfit=x=>x.profitUSD!=null?n(x.profitUSD):x.profit!=null?usd(x,x.profit):usd(x,(x.items||[]).reduce((t,i)=>t+n(i.qty)*(n(i.sell??i.price)-n(i.cost)),0))-discount(x);
const returnValue=x=>x.totalUSD!=null?n(x.totalUSD):x.amountUSD!=null?n(x.amountUSD):usd(x,x.total??x.amount);
const inRange=(x,r)=>{const t=Date.parse(x.date);return t>=+r.from&&t<=+r.to};
function stats(r){
 const invoices=(state.sales||[]).filter(x=>active(x)&&inRange(x,r)),returns=(state.salesReturns||[]).filter(x=>active(x)&&inRange(x,r)),expenses=(state.expenses||[]).filter(x=>active(x)&&inRange(x,r));
 const sales=invoices.reduce((t,x)=>t+invoiceValue(x),0)-returns.reduce((t,x)=>t+returnValue(x),0);
 const gross=invoices.reduce((t,x)=>t+invoiceProfit(x),0)-returns.reduce((t,x)=>t+(x.profitLossUSD!=null?n(x.profitLossUSD):n(window.pos423LegacyReturnProfitUSD(x))),0);
 const expense=expenses.reduce((t,x)=>t+n(window.pos485ExpenseUSD(x)),0);
 return {invoices,expenses,sales,gross,expense,net:gross-expense,margin:sales>0?100*gross/sales:null};
}
window.pos423SalesStats=stats;
const end=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),23,59,59,999);
function ranges(mode,now=new Date()){
 const y=now.getFullYear(),m=now.getMonth(),d=now.getDate();
 return mode==='day'?[{from:new Date(y,m,d),to:end(now)},{from:new Date(y,m,d-1),to:end(new Date(y,m,d-1))}]:[{from:new Date(y,m,1),to:end(now)},{from:new Date(y,m-1,1),to:end(new Date(y,m,0))}];
}
const products=()=> (state.products||[]).filter(p=>p&&!p.deleted&&!p.isDeleted);
function inventory(){const ps=products();return {cost:ps.reduce((t,p)=>t+n(p.stock)*n(p.cost),0),sale:ps.reduce((t,p)=>t+n(p.stock)*n(p.sell),0),negative:ps.filter(p=>n(p.stock)<0).length};}
function names(kind){const c=kind==='customer',key=c?'customer':'supplier';return [...new Set([...Object.keys((c?state.customers:state.suppliers)||{}),...(c?state.sales||[]:state.purchases||[]).map(x=>x?.[key]),...(c?state.customerPayments||[]:state.supplierPayments||[]).map(x=>x?.[key]),...(c?state.salesReturns||[]:state.purchaseReturns||[]).map(x=>x?.[key]),...(state.openingBalanceEntries||[]).filter(x=>x.partyType===kind).map(x=>x.partyName)].filter(v=>typeof v==='string'&&v.trim()&&v!=='زبون نقدي'))];}
function capital(){
 const stock=inventory().cost;let dollars=0,lira=0;
 // Each ledger movement counted once, including internal transfers that cancel.
 for(const x of state.mcLedger||[]){if(!active(x)||! /^(cashier|main|wish|whish)_(usd|lbp)$/.test(x.account||''))continue;if(x.account.endsWith('_lbp'))lira+=n(x.amount);else dollars+=n(x.amount);}
 const cash=dollars+lira/rate(),c=window.pos381WithBalanceIndex(()=>names('customer').map(name=>n(window.pos398CustomerStatementBalanceUSD(name))),null,[]),s=names('supplier').map(name=>n(window.pos265SupplierBalanceUSD(name)));
 const receivable=c.reduce((t,x)=>t+Math.max(0,x),0)+s.reduce((t,x)=>t+Math.max(0,-x),0),liabilities=s.reduce((t,x)=>t+Math.max(0,x),0)+c.reduce((t,x)=>t+Math.max(0,-x),0);
 return {stock,dollars,lira,cash,receivable,liabilities,net:stock+cash+receivable-liabilities};
}
const bar=v=>String(v??'').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/\s+/g,'');
function dormant(now=new Date()){
 const ps=products(),byId=new Map(),byBar=new Map(),count=new Map();
 for(const p of ps){const b=bar(p.barcode);if(b)count.set(b,(count.get(b)||0)+1);}
 function latest(map,k,t){if(k&&(!map.has(k)||map.get(k)<t))map.set(k,t);}
 for(const inv of state.sales||[]){if(!active(inv))continue;const t=Date.parse(inv.date);if(!Number.isFinite(t)||t>+now)continue;for(const i of inv.items||[]){if(n(i.qty)<=0)continue;latest(byId,String(i.productId??i.id??''),t);const b=bar(i.barcode);if(count.get(b)===1)latest(byBar,b,t);}}
 const cutoff=new Date(now.getFullYear(),now.getMonth(),now.getDate()-12,now.getHours(),now.getMinutes(),now.getSeconds(),now.getMilliseconds()).getTime();
 const rows=ps.filter(p=>n(p.stock)>0).map(p=>({name:p.name,barcode:p.barcode,qty:n(p.stock),cost:n(p.cost),value:n(p.stock)*n(p.cost),last:Math.max(byId.get(String(p.id??''))||0,byBar.get(bar(p.barcode))||0)})).filter(p=>!p.last||p.last<cutoff).sort((a,b)=>b.value-a.value);
 return {rows,total:rows.reduce((t,x)=>t+x.value,0)};
}
window.POS7R423={ranges,stats,inventory,capital,dormant};
function el(parent,tag,text){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;parent.append(x);return x}
function button(parent,label,run){const b=el(parent,'button',label);b.type='button';b.onclick=run;return b}
function dialog(title){$('r423Dialog')?.remove();const d=el(document.body,'dialog');d.id='r423Dialog';d.dir='rtl';d.onclose=()=>d.remove();el(d,'h3',title);const body=el(d,'div');const footer=el(d,'footer');button(footer,'عودة',()=>d.close());d.showModal();return{d,body,footer};}
function row(body,label,value){const r=el(body,'div');r.className='r423-row';el(r,'span',label);el(r,'b',value).dir='auto';return r;}
const date=d=>d.toLocaleDateString('ar-LB');
function comparison(mode){
 const [a,b]=ranges(mode),x=stats(a),y=stats(b),v=dialog(mode==='day'?'مبيعات اليوم والأمس':'مبيعات الشهر الحالي والماضي');
 row(v.body,(mode==='day'?'اليوم':'الشهر الحالي حتى اليوم')+' • '+date(a.from)+' — '+date(a.to),money(x.sales)+' | هامش '+pct(x.margin));
 row(v.body,(mode==='day'?'الأمس':'الشهر الماضي كاملًا')+' • '+date(b.from)+' — '+date(b.to),money(y.sales)+' | هامش '+pct(y.margin));
 const change=y.sales>0?(x.sales-y.sales)/y.sales*100:null;
 row(v.body,'الفرق ونسبة التغيير',money(x.sales-y.sales)+' | '+(change==null?'لا أساس موجب للمقارنة':(change>0?'+':'')+pct(change)));
 el(v.body,'p','صافي المبيعات بعد الخصومات والمرتجعات. هامش الربح = الربح الإجمالي ÷ صافي المبيعات؛ قبل المصروفات.');
}
function stockCard(){const x=inventory(),v=dialog('رأس مال المخزون');row(v.body,'قيمة المخزون بالتكلفة',money(x.cost));row(v.body,'قيمة البيع المتوقعة',money(x.sale));if(x.negative)el(v.body,'p','تنبيه: يوجد '+x.negative+' صنف بكمية سالبة؛ احتُسبت كما هي مسجلة.');}
function capitalCard(){const x=capital(),v=dialog('صافي رأس مال المتجر');row(v.body,'المخزون بالتكلفة',money(x.stock));row(v.body,'السيولة (الصناديق والمحفظة المسجلة)',money(x.cash));row(v.body,'الذمم المدينة',money(x.receivable));row(v.body,'ناقص الالتزامات للأطراف',money(x.liabilities));row(v.body,'صافي رأس مال المتجر',money(x.net));el(v.body,'p','تقدير ضمن أرصدة الصناديق والعملاء والموردين والمخزون المسجلة فقط؛ ليس ميزانية شاملة للأصول والالتزامات الخارجية. سعر الصرف الحالي: '+rate().toLocaleString('en-US')+' ل.ل/$');}
function dormantCard(){const x=dormant(),v=dialog('رأس مال البضاعة المجمدة');row(v.body,'قيمة البضاعة بالتكلفة',money(x.total));row(v.body,'عدد الأصناف',String(x.rows.length));el(v.body,'p','كمية موجبة ولم يجرِ عليها بيع منذ أكثر من 12 يومًا، أو لا يوجد بيع مسجل لها.');button(v.footer,'تفاصيل',()=>{if(!can())return;v.body.replaceChildren();row(v.body,'الإجمالي',money(x.total));const table=el(v.body,'table');const h=el(table,'thead'),tr=el(h,'tr');for(const k of ['الصنف','الكمية','القيمة','آخر بيع'])el(tr,'th',k);const body=el(table,'tbody');let offset=0;const more=button(v.footer,'عرض المزيد',draw);function draw(){for(const p of x.rows.slice(offset,offset+50)){const tr=el(body,'tr');for(const val of [p.name||p.barcode||'صنف',String(p.qty),money(p.value),p.last?date(new Date(p.last)):'لا يوجد بيع مسجل'])el(tr,'td',val);}offset+=50;more.hidden=offset>=x.rows.length;}draw();},{once:true});}
function customerCard(){
 if(!window.v250Can?.('customers'))return toast('لا توجد صلاحية للعملاء');
 const v=dialog('رصيد عميل'),q=el(v.body,'input');q.id='r423CustomerSearch';q.type='search';q.placeholder='اكتب أول حرف من اسم العميل';q.setAttribute('aria-label',q.placeholder);q.autocomplete='off';
 const results=el(v.body,'div');results.className='r423-customer-results';
 const out=el(v.body,'div');out.id='r423CustomerBalance';out.setAttribute('role','status');out.hidden=true;
 let selected=null;
 const details=button(v.footer,'كشف الحساب',()=>{if(!selected||!window.v250Can?.('customers'))return;const name=selected;v.d.close();if(!window.pos423OpenNamedStatement(name))toast('تعذر فتح كشف الحساب');});details.disabled=true;
 function reset(){selected=null;out.hidden=true;out.replaceChildren();details.disabled=true;results.replaceChildren();}
 q.oninput=()=>{reset();if(!window.v250Can?.('customers')||!q.value.trim())return;
  const names=window.POS7R369Inquiry.matches('customer',q.value).filter(name=>name!=='زبون نقدي');
  if(!names.length)el(results,'p','لا توجد نتيجة');
  for(const name of names)button(results,name,()=>{reset();if(!window.v250Can?.('customers'))return;try{const value=window.POS7R369Inquiry.balance('customer',name);selected=name;q.value=name;el(out,'h3',name);row(out,value>0?'لنا على العميل':value<0?'للعميل علينا':'لا ذمة',money(Math.abs(value)));out.hidden=false;details.disabled=false;}catch(e){toast(e.message);}});
 };
 q.focus();
}
function mount(){
 const card=$('r407Commands');if(!card||card.dataset.r423Ready)return;card.dataset.r423Ready='1';
 for(const id of ['profitDay','profitMonth','profitWholeYear'])card.querySelector('[data-command="'+id+'"]')?.remove();
 const defs=[['r423SalesDay','مبيعات اليوم','↗',()=>comparison('day')],['r423SalesMonth','مبيعات الشهر','▥',()=>comparison('month')],['r423Inventory','رأس مال المخزون','▣',stockCard],['r423Capital','صافي رأس مال المتجر','$',capitalCard],['r423Dormant','رأس مال البضاعة المجمدة','❄',dormantCard],['r423CustomerBalance','رصيد عميل','👤$',customerCard]];
 const group=el(card,'div');group.id='r423ManagerRow';group.className='r407-row';group.setAttribute('aria-label','مؤشرات الإدارة');
 for(const [id,title,icon,run] of defs){const b=el(group,'button');b.type='button';b.dataset.command=id;b.dataset.r423Manager='1';b.title=title;b.setAttribute('aria-label',title);const c=el(b,'span');c.className='r407-circle';const art=el(c,'span',icon);art.className='r423-icon';el(c,'span',title).className='r423-icon-title';el(b,'span',title);b.onclick=()=>{if(id==='r423CustomerBalance'?!window.v250Can?.('customers'):!can())return toast('لا توجد صلاحية لهذا الأمر');try{run()}catch(e){console.error('R423',e);toast('تعذر احتساب المؤشر: '+e.message)}};}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
