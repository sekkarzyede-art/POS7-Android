(function(){'use strict';
const actions=[
 ['sale','فاتورة بيع','🧾','sales',()=>openPage('sales')],
 ['purchase','فاتورة شراء','🛒','purchase',()=>openPage('purchase')],
 ['saleReturn','مرتجع بيع','↩','sales',()=>pos7R364OpenReturns(true)],
 ['purchaseReturn','مرتجع شراء','↪','purchase',()=>pos7R364OpenReturns(false)],
 ['pay','دفع لمورد','−$','suppliers',()=>pos369Inquiry('supplier')],
 ['receive','قبض من عميل','+$','customers',()=>pos369Inquiry('customer')],
 ['price','سعر المنتج','$','stock',()=>search('mSell','تعديل سعر المنتج')],
 ['quantity','كمية المنتج','±','stock',()=>search('mStock','تعديل كمية المنتج')],
 ['name','اسم المنتج','✎','stock',()=>search('mName','تعديل اسم المنتج')],
 ['cost','رأس مال المنتج','＄','stock',()=>search('mCost','تعديل رأس مال المنتج')],
 ['stock','المخزون','📦','stock',()=>openPage('stock')]
];
const can=p=>typeof window.v250Can==='function'&&window.v250Can(p);
const norm=s=>String(s??'').trim().toLowerCase().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064b-\u065f\u0670]/g,'');
function el(tag,parent,text){const x=document.createElement(tag);if(text!=null)x.textContent=text;parent.append(x);return x;}
function search(field,title){
 if(!can('stock'))return toast('لا توجد صلاحية للمخزون');
 document.getElementById('r407Search')?.remove();
 const d=el('dialog',document.body);d.id='r407Search';d.dir='rtl';d.onclose=()=>d.remove();
 const head=el('div',d);head.className='r407-head';el('strong',head,title);
 const close=el('button',head,'× إغلاق');close.type='button';close.onclick=()=>d.close();
 const q=el('input',d);q.type='search';q.placeholder='باركود أو اسم المنتج';q.setAttribute('aria-label',q.placeholder);q.autocomplete='off';
 const results=el('div',d);results.className='r407-results';let timer;
 function render(){results.replaceChildren();const term=norm(q.value);if(!term){el('p',results,'اكتب الاسم أو امسح الباركود');return;}
 const rows=(state.products||[]).filter(p=>p&&!p.deleted&&!p.isDeleted&&(norm(p.barcode).includes(term)||norm(p.name).includes(term))).sort((a,b)=>Number(norm(b.barcode)===term)-Number(norm(a.barcode)===term));
 if(!rows.length){el('p',results,'لا توجد أصناف مطابقة');return;}
 for(const p of rows.slice(0,40)){const b=el('button',results);b.type='button';el('strong',b,p.name||'صنف');const code=el('span',b,p.barcode||'');code.className='r407-barcode';b.onclick=()=>{
 if(!can('stock'))return toast('لا توجد صلاحية للمخزون');d.close();openProductModal(p.id);
 const input=document.getElementById(field);if(input&&document.getElementById('productModal')?.classList.contains('show')){
 document.querySelectorAll('.r407-focus').forEach(x=>x.classList.remove('r407-focus'));input.classList.add('r407-focus');
 requestAnimationFrame(()=>{input.scrollIntoView({block:'center'});input.focus();input.select?.();});
 }
 };}
 if(rows.length>40)el('p',results,'أول ٤٠ نتيجة؛ أكمل الاسم لتحديد الصنف.');
 }
 q.oninput=()=>{clearTimeout(timer);timer=setTimeout(render,100)};d.addEventListener('close',()=>clearTimeout(timer),{once:true});q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(timer);render();}};
 render();d.showModal();q.focus();
}
function mount(){const home=document.getElementById('home');if(!home||document.getElementById('r407Commands'))return;
 const card=document.createElement('section');card.id='r407Commands';card.dir='rtl';card.className='panel';el('h3',card,'كل الأوامر');
 const row=el('div',card);row.className='r407-row';row.setAttribute('aria-label','كل الأوامر');
 for(const [id,label,icon,permission,run] of actions){const b=el('button',row);b.type='button';b.dataset.command=id;b.title=label;b.setAttribute('aria-label',label);const circle=el('span',b,icon);circle.className='r407-circle';circle.setAttribute('aria-hidden','true');el('span',b,label);b.onclick=()=>{if(!can(permission))return toast('لا توجد صلاحية لهذا الأمر');run();};}
 const tools=home.querySelector('.r369-tools');if(tools)tools.after(card);else home.prepend(card);
}
window.pos407MountCommands=mount;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
