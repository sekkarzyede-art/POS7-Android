(function(){'use strict';
function mount(){
 const card=document.getElementById('r407Commands');if(!card||card.querySelector('[data-command="dailyCashPrint"]'))return;
 const row=document.createElement('div');row.className='r407-row';row.id='r416Row';row.setAttribute('aria-label','تقارير الطباعة السريعة');
 const actions=[['dailyCashPrint','جرد الصندوق اليومي','cash',()=>pos397PrintDailyCash()],['supplierBalancesPrint','طباعة أرصدة الموردين النهائية Bluetooth','suppliers',()=>pos404DebtNames('supplier')],['customerBalancesPrint','طباعة أرصدة العملاء النهائية Bluetooth','customers',()=>pos404DebtNames('customer')]];
 for(const [id,label,perm,action] of actions){
  const b=document.createElement('button');b.type='button';b.dataset.command=id;b.title=label;b.setAttribute('aria-label',label);
  const icon=document.createElement('span');icon.className='r407-circle';icon.setAttribute('aria-hidden','true');const text=document.createElement('span');text.textContent=label;b.append(icon,text);
  b.onclick=()=>{if(!window.v250Can?.(perm))return toast('لا توجد صلاحية لهذا التقرير');return action()};row.append(b);
 }
 card.append(row);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();