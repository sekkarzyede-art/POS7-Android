(function(){'use strict';
const can=p=>window.v250Can?.(p),perm=k=>k==='customer'?'customers':'suppliers';
function dates(prefix){const now=new Date(),y=now.getFullYear(),today=y+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');for(const [suffix,value] of [['From',y+'-01-01'],['To',today]]){const id=prefix+suffix,input=document.getElementById(id);if(input)input.value=value;if(window.pos387PeriodValues)window.pos387PeriodValues[id]=value;}}
function statement(k){if(!can(perm(k)))return toast('لا توجد صلاحية');if(k==='customer'){pos315OpenCustomerQueries();dates('pos315');return pos315Report('statement')}pos406OpenSupplierQueries();dates('pos406');return pos406SupplierReport('statement');}
function pick(k,inquiry=false){if(!can(perm(k)))return toast('لا توجد صلاحية');document.getElementById('r408Party')?.remove();const d=document.createElement('dialog');d.id='r408Party';d.dir='rtl';d.className='r408-party';const title=document.createElement('strong');title.textContent=inquiry?'استعلام رصيد مورد':k==='supplier'?'تعديل بطاقة مورد':'تعديل بطاقة عميل';d.append(title);const close=document.createElement('button');close.type='button';close.textContent='× إغلاق';close.onclick=()=>d.close();d.append(close);const q=document.createElement('input');q.type='search';q.placeholder='ابحث بالاسم';q.setAttribute('aria-label',q.placeholder);d.append(q);const list=document.createElement('div');d.append(list);const out=document.createElement('p');d.append(out);function render(){list.replaceChildren();out.textContent='';if(!q.value.trim())return;const names=window.POS7R369Inquiry.matches(k,q.value);for(const name of names){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{if(!can(perm(k)))return toast('لا توجد صلاحية');if(inquiry){try{out.textContent=name+' — '+POS7R369Inquiry.balanceLabel(k,POS7R369Inquiry.balance(k,name));}catch(e){toast(e.message)}}else{d.close();pos189OpenEdit(k,name);}};list.append(b);}if(!names.length)list.textContent='لا توجد نتيجة';}q.oninput=render;d.onclose=()=>d.remove();document.body.append(d);d.showModal();q.focus();}
const actions=[
 ['newProduct','إضافة صنف جديد','＋','stock',()=>openProductModal()],
 ['newCategory','إضافة تصنيف','▦','stock',()=>addNewCategory(false)],
 ['suppliers','بطاقة الموردين','🚚','suppliers',()=>openPage('suppliers')],
 ['newSupplier','إضافة مورد','＋','suppliers',()=>{openPage('suppliers');addSupplierFromMenu()}],
 ['editSupplier','تعديل بطاقة مورد','✎','suppliers',()=>pick('supplier')],
 ['supplierBalance','رصيد مورد','$','suppliers',()=>pick('supplier',true)],
 ['supplierStatement','كشف حساب مورد','≡','suppliers',()=>statement('supplier')],
 ['customers','بطاقة العملاء','👤','customers',()=>openPage('customers')],
 ['newCustomer','إضافة عميل','＋','customers',()=>{openPage('customers');addCustomerFromMenu()}],
 ['editCustomer','تعديل بطاقة عميل','✎','customers',()=>pick('customer')],
 ['customerStatement','كشف حساب عميل','≡','customers',()=>statement('customer')]
];
function mount(){pos407MountCommands();const card=document.getElementById('r407Commands');if(!card||document.getElementById('r408Row'))return;const row=document.createElement('div');row.id='r408Row';row.className='r407-row';row.setAttribute('aria-label','كل الأوامر — الصف الثاني');for(const [id,label,icon,permission,run] of actions){const b=document.createElement('button');b.type='button';b.dataset.command=id;b.title=label;b.setAttribute('aria-label',label);const c=document.createElement('span');c.className='r407-circle';c.setAttribute('aria-hidden','true');c.textContent=icon;const text=document.createElement('span');text.textContent=label;b.append(c,text);b.onclick=()=>{if(!can(permission))return toast('لا توجد صلاحية لهذا الأمر');run();};row.append(b);}card.append(row);}
window.pos408MountCommands=mount;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
