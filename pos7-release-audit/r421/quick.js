(function(){'use strict';
const fields={mCost:['cost','رأس مال المنتج','الرأسمال الجديد','حفظ',true],mName:['name','اسم المنتج','اسم جديد','حفظ التعديل',true],mStock:['stock','كمية المنتج','الكمية الجديدة','عدّل الكمية',false],mSell:['sell','سعر المنتج','السعر الجديد','حفظ السعر الجديد',false]};
const permitted=()=>window.v250Can?.('stock')===true;
const find=id=>{const a=(state.products||[]).filter(p=>p&&String(p.id)===String(id));return a.length===1&&!a[0].deleted&&!a[0].isDeleted?a[0]:null};
function el(tag,parent,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e;}
function button(parent,text,fn,cls='soft'){const e=el('button',parent,text);e.type='button';e.className=cls;e.onclick=fn;return e;}
window.pos421OpenQuickProduct=function(id,field){
 if(!permitted())return toast('لا توجد صلاحية للمخزون');
 const f=fields[field],p=find(id);if(!f||!p)return toast('تعذر تحديد الصنف بصورة آمنة');
 const [key,title,label,saveLabel,details]=f,initial=p[key],barcode=String(p.barcode??'');
 document.getElementById('r421QuickProduct')?.remove();
 const d=el('dialog',document.body);d.id='r421QuickProduct';d.dir='rtl';d.onclose=()=>d.remove();
 el('h3',d,title);if(key!=='name')el('strong',d,p.name||'صنف');
 const current=el('div',d);current.className='r421-current';el('span',current,'القيمة الحالية');const value=el('b',current,key==='name'?String(initial??''):((key==='stock'?'':'$ ')+String(initial??0)));if(key!=='name')value.dir='ltr';
 const l=el('label',d,label);l.htmlFor='r421Value';const row=el('div',d);row.className='r421-input-row';
 const input=el('input',row);input.id='r421Value';input.type='text';input.autocomplete='off';input.placeholder=label;input.setAttribute('aria-label',label);if(key!=='name'){input.inputMode='decimal';input.dir='ltr'}
 if(details)button(row,'تفاصيل',()=>{if(!permitted()||!find(id))return toast('الصنف غير متاح');d.close();window.openProductModal(find(id).id)});
 const status=el('p',d,'');status.setAttribute('role','status');status.className='r421-status';
 const actions=el('div',d);actions.className='r421-actions';let busy=false;
 const save=button(actions,saveLabel,commit,'primary');button(actions,'عودة',()=>{if(!busy)d.close()});
 function fail(msg){status.textContent=msg;return false;}
 function commit(){
  if(busy)return;if(!permitted())return fail('لا توجد صلاحية للمخزون');
  const live=find(id);if(!live||String(live.barcode??'')!==barcode||!Object.is(live[key],initial))return fail('تغيّرت بيانات الصنف؛ أعد فتح النافذة قبل الحفظ');
  const check=POS7IdentityGuardR352.barcodeCheck(state.products,barcode,live.id);if(!check.ok)return fail('هوية الصنف أو الباركود ملتبس؛ راجع بطاقة المنتج');
  if(window.POS7_R166_RELOAD_REQUIRED||window.POS7_R167_RECONCILIATION_PENDING||window.POS7_R212_BATCH_ACTIVE||window.pos310PurchaseActive?.())return fail('توجد عملية جارية؛ أعد المحاولة بعد اكتمالها');
  let next=input.value.trim();if(!next)return fail('أدخل القيمة الجديدة');
  if(key!=='name'){
   next=next.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/٫/g,'.');
   if(!/^\d+(?:\.\d+)?$/.test(next))return fail('أدخل رقماً صالحاً');next=Number(next);
   if(!Number.isFinite(next)||next<0||(key!=='stock'&&next<=0))return fail('أدخل قيمة صالحة');
   if((key==='cost'&&next>Number(live.sell)+1e-6)||(key==='sell'&&next+1e-6<Number(live.cost)))return fail('سعر البيع الأول لا يمكن أن يقل عن التكلفة؛ استخدم بطاقة تحريك البضاعة');
  }
  if(Object.is(next,initial)){d.close();return;}
  busy=true;save.disabled=true;status.textContent='جارٍ الحفظ…';
  // Use existing atomic rollback and durable stock revision path. No invoice mutation.
  let ok=false;
  try{ok=window.POS7R361Txn.run(()=>{
   live[key]=next;
   if(key==='stock'){if(!Array.isArray(state.inventoryManualEdits))state.inventoryManualEdits=[];state.inventoryManualEdits.push({productId:live.id,productName:live.name,oldQty:Number(initial),newQty:next,date:new Date().toISOString()});}
  });}catch(e){console.error('R421',e)}
  if(!ok){busy=false;save.disabled=false;return fail('لم يتم حفظ التعديل؛ أعد المحاولة');}
  try{window.v255AppendAudit?.({action:'EDIT',recordType:'منتج',recordId:String(id),changes:[{field:title,oldValue:String(initial??''),newValue:String(next)}],reason:'تعديل سريع'});}catch(e){console.warn('R421 audit',e)}
  d.close();try{window.renderHome();window.renderStock();window.renderProducts();window.pos464InvalidateStockSearch?.()}catch(e){console.warn('R421 refresh',e)}
  toast('تم حفظ التعديل');
 }
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit()}};d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.showModal();input.focus();
};
})();
