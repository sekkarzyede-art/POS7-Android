(function(){'use strict';
function mount(){
 const sales=document.getElementById('sales'),head=sales?.querySelector('.pos7-sale-heading');if(!head||document.getElementById('r417Tools'))return;
 const specs=[
 ['inquiry','استعلام الرصيد','#r369SaleInquiry','<path d="M4 8V5l13-3 1 4"/><rect x="2" y="6" width="18" height="14" rx="2.5"/><circle class="accent" cx="16.5" cy="16" r="5" fill="white"/><path class="accent" d="m20 19.5 3 3"/>'],
 ['price','سعر الزبون','#pos440CustomerPriceButton','<path class="accent" d="M3 11 12 2h8a2 2 0 0 1 2 2v8l-9 9a2 2 0 0 1-3 0l-7-7a2 2 0 0 1 0-3Z"/><circle cx="17.5" cy="6.5" r="1.5"/><path d="m9 17 7-7"/>'],
 ['stock','تنبيه المخزون','#pos486LowStockToggle','<path d="m2 7 9-5 9 5-9 5-9-5zm0 0v10l9 5m0-10v10M6.5 4.5l9 5"/><path class="accent" d="m16 12 7 10H9zM16 16v2m0 2h.01"/>'],
 ['print','إعادة الطباعة','.pos414-reprint-entry button','<path d="M6 8V3h12v5M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect class="accent" x="6" y="15" width="12" height="7" rx="1"/><path d="M9 18h6M18 12h.01"/>'],
 ['home','العودة للرئيسية','.pos7-sale-heading>.back','<path class="accent" d="m10 4-8 8 8 8v-5c6 0 9 1 12 5-1-8-5-11-12-11z"/>'],
 ['audit','جرد اليوم','.pos383-audit-sales-shortcut','<rect x="4" y="4" width="16" height="18" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1.5" fill="white"/><path class="accent" d="m7 10 1.5 1.5 2.5-3m-4 7 1.5 1.5 2.5-3m2-3h4m-4 5h4"/>'],
 ['expiry','منتجات شارفت على الانتهاء','#pos486SaleAlerts .pos486-expiry-toggle','<path d="M5 2h14M5 22h14M7 2v4c0 3 5 4.5 5 6s-5 3-5 6v4m10-20v4c0 3-5 4.5-5 6s5 3 5 6v4"/><path class="accent" d="M9 7h6l-3 3zm0 13 3-4 3 4z"/>'],
 ['keyboard','إخفاء / إظهار الكيبورد','button[aria-controls="search"]','<rect x="2" y="5" width="20" height="14" rx="2"/><path class="accent" d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M7 16h10"/>'],
 ['quick','إظهار / إخفاء البيع السريع','#pos192Toggle','<rect x="3" y="3" width="7" height="7" rx="1"/><rect class="accent" x="14" y="3" width="7" height="7" rx="1"/><rect class="accent" x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'],
 ['add','إضافة صنف','#pos297BackSaleInvoice','<path d="m3 7 9-5 9 5-9 5-9-5zm0 0v10l9 5 9-5v-4M12 12v10"/><circle cx="19" cy="16" r="5" fill="white"/><path class="accent" d="M19 13v6m-3-3h6"/>']
 ];
 // Only mount once the stable source controls actually exist.
 if(specs.filter(s=>!['expiry','stock'].includes(s[0])).some(s=>!sales.querySelector(s[2])))return;
 const bar=document.createElement('div');bar.id='r417Tools';bar.setAttribute('role','group');bar.setAttribute('aria-label','اختصارات فاتورة البيع');
 const label=document.createElement('div');label.id='r417Name';label.setAttribute('role','status');label.setAttribute('aria-live','polite');label.hidden=true;
 let armed=null;const buttons=new Map();
 function clear(){if(armed)buttons.get(armed)?.setAttribute('aria-pressed','false');armed=null;label.hidden=true;label.textContent='';}
 function source(s){return sales.querySelector(s[2]);}
 function name(s){
   if(s[0]==='keyboard')return (source(s)?.textContent||s[1]).replace(/^⌨\s*/,'').trim();
   if(s[0]==='quick')return sales.querySelector('#pos192Rail')?.classList.contains('pos192-collapsed')?'إظهار البيع السريع':'إخفاء البيع السريع';
   if(s[0]==='audit'){const n=sales.querySelector('#pos383AuditBadge')?.textContent?.trim();return 'جرد اليوم — '+(n||'5')+' أصناف';}
   return s[1];
 }
 for(const s of specs){
   const b=document.createElement('button');b.type='button';b.className='r417-tool';b.dataset.tool=s[0];b.setAttribute('aria-label',s[1]);b.setAttribute('aria-pressed','false');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+s[3]+'</svg><span class="r417-count" hidden></span>';buttons.set(s[0],b);bar.append(b);
   b.addEventListener('click',e=>{
     e.stopPropagation();
     if(armed!==s[0]){clear();armed=s[0];b.setAttribute('aria-pressed','true');label.textContent=name(s);label.hidden=false;return;}
     clear();const original=source(s);
     if((s[0]==='expiry'&&!original)||(s[0]==='stock'&&(!original||original.style.display==='none'))){toast(s[0]==='expiry'?'لا توجد منتجات قاربت صلاحيتها على الانتهاء':'لا توجد تنبيهات مخزون حالياً');return;}
     if(original&&!original.disabled)original.click();else toast('الأمر غير متاح حالياً');
   });
 }
 bar.append(label);head.append(bar);sales.classList.add('r417-ready');
 const countText=t=>Number(String(t||'').match(/\((\d+)\)/)?.[1]||0);
 function count(id,n,show){const x=buttons.get(id).querySelector('.r417-count'),v=n>99?'99+':String(n);if(x.textContent!==v)x.textContent=v;x.hidden=!show;}
 function sync(){
   const a=sales.querySelector('#pos383AuditBadge'),low=sales.querySelector('#pos486LowStockToggle'),exp=sales.querySelector('#pos486SaleAlerts .pos486-expiry-title');
   count('audit',Number(a?.textContent)||5,true);
   const l=low&&low.style.display!=='none'?countText(low.textContent):0;count('stock',l,l>0);
   const n=countText(exp?.textContent);count('expiry',n,n>0);
 }
 const obs=new MutationObserver(sync);
 for(const e of [sales.querySelector('#pos383AuditBadge'),sales.querySelector('#pos486LowStockToggle'),sales.querySelector('#pos486SaleAlerts')])if(e)obs.observe(e,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style']});
 new MutationObserver(()=>{if(!sales.classList.contains('active'))clear();else sync();}).observe(sales,{attributes:true,attributeFilter:['class']});
 document.addEventListener('click',e=>{if(!bar.contains(e.target))clear();},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')clear();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.addEventListener('load',mount,{once:true});
})();