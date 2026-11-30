(function(){'use strict';
const page=document.getElementById('purchase');if(!page)return;
function mount(){
 if(document.getElementById('r419PurchaseTools'))return;
 const head=page.querySelector('.pos7-sale-heading'),toolbar=page.querySelector('.sale-invoice-toolbar'),clearButton=toolbar?.querySelector('button[onclick="clearPurchaseCart()"]');
 if(!head||!clearButton)return;
 const defs=[['print','إعادة الطباعة','.pos414-reprint-entry button','<path d="M6 8V3h12v5M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect class="accent" x="6" y="15" width="12" height="7" rx="1"/><path d="M9 18h6M18 12h.01"/>'],['home','الرئيسية','.pos7-sale-heading>.back','<path class="accent" d="m10 4-8 8 8 8v-5c6 0 9 1 12 5-1-8-5-11-12-11z"/>'],['inquiry','استعلام رصيد','#r369PurchaseInquiry','<path d="M4 8V5l13-3 1 4"/><rect x="2" y="6" width="18" height="14" rx="2.5"/><circle class="accent" cx="16.5" cy="16" r="5" fill="white"/><path class="accent" d="m20 19.5 3 3"/>']];
 const bar=document.createElement('div');bar.id='r419PurchaseTools';bar.setAttribute('role','group');bar.setAttribute('aria-label','اختصارات فاتورة الشراء');
 const label=document.createElement('span');label.id='r419PurchaseName';label.setAttribute('role','status');label.setAttribute('aria-live','polite');label.hidden=true;
 let armed=null;const buttons=new Map();function reset(){if(armed)buttons.get(armed)?.setAttribute('aria-pressed','false');armed=null;label.hidden=true;label.textContent='';}
 for(const [id,name,selector,svg] of defs){const b=document.createElement('button');b.type='button';b.className='r419-tool';b.dataset.tool=id;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed','false');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>';buttons.set(id,b);bar.append(b);
 b.addEventListener('click',e=>{e.stopPropagation();if(armed!==id){reset();armed=id;b.setAttribute('aria-pressed','true');label.textContent=name;label.hidden=false;return;}reset();const original=page.querySelector(selector);if(original&&!original.disabled)original.click();else toast('الأمر غير متاح حالياً');});}
 bar.append(label);head.append(bar);clearButton.id='r419PurchaseClear';head.append(clearButton);page.classList.add('r419-ready');
 document.addEventListener('click',e=>{if(!bar.contains(e.target))reset();},true);document.addEventListener('keydown',e=>{if(e.key==='Escape')reset();});document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});new MutationObserver(()=>{if(!page.classList.contains('active'))reset();}).observe(page,{attributes:true,attributeFilter:['class']});
}
mount();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});window.addEventListener('load',mount,{once:true});
})();
