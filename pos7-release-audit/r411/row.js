(function(){'use strict';
const $=id=>document.getElementById(id);
const can=p=>typeof window.v250Can==='function'&&window.v250Can(p);
let pending=null,seq=0,focusToken=0;
function visible(){return $('queries')?.classList.contains('active')}
function jump(target,focus=false){
 const n=++seq;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(n!==seq||!visible()||!target?.isConnected)return;
  target.scrollIntoView({block:'start',behavior:'auto'});
  if(focus)target.focus({preventScroll:true});
 }));
}
function openReports(){
 const n=++focusToken;window.pos411SkipAccountantFocus=true;
 openPage('queries');
 setTimeout(()=>{if(n===focusToken)window.pos411SkipAccountantFocus=false},250);
 return visible();
}
const day=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function period(kind){
 const now=new Date(),y=now.getFullYear(),m=now.getMonth();
 let from=now,to=now;
 if(kind==='month')from=new Date(y,m,1);
 if(kind==='previous'){from=new Date(y,m-1,1);to=new Date(y,m,0)}
 if(kind==='year'){from=new Date(y,0,1);to=new Date(y,11,31)}
 for(const [id,v] of [['reportFrom',day(from)],['reportTo',day(to)]]){
  const input=$(id);if(input)input.value=v;
  if(window.pos387PeriodValues)window.pos387PeriodValues[id]=v;
 }
}
const run=window.pos712Run;
window.pos712Run=function(type){
 pending=null;window.pos411ReportTarget='report';
 const result=run.apply(this,arguments);
 if(visible()){
  const input=document.activeElement;
  if(input?.matches('input,select,textarea')&&$('queries').contains(input))input.blur();
  jump($('reportsHub'));
 }
 return result;
};
const movementRun=window.pos742RunProductMovement;
window.pos742RunProductMovement=function(){
 const result=$('pos742ProductMovementResult'),before=result?.firstElementChild;
 const out=movementRun.apply(this,arguments);
 if(result?.firstElementChild&&result.firstElementChild!==before){
  pending=null;window.pos411ReportTarget='movement';
  if(visible()){const input=document.activeElement;if(input?.matches('input,select,textarea')&&$('queries').contains(input))input.blur();jump(result)}
 }
 return out;
};
function prepare(){pending=null;++seq;if(!openReports())return false;period('month');window.pos411RefreshReportSelectors();return true;}
function choice(id,type){
 if(!prepare())return;
 const input=$(id);if(!input)return toast('حقل البحث غير متاح');
 input.value='';
 if(id==='pos712InvoiceNumber')pos712FillInvoiceNumbers();
 pending={id,type};
 jump(input,true);
}
function validChoice(input){
 const list=input.list;if(!list||!input.value.trim())return false;
 return Array.from(list.options).some(o=>o.value===input.value.trim());
}
function commitChoice(input){
 if(!pending||input.id!==pending.id||!visible()||!can('reports')||!validChoice(input))return;
 const type=pending.type;pending=null;
 if(type==='movement')pos742RunProductMovement(false);else pos712Run(type);
}
document.addEventListener('change',e=>commitChoice(e.target));
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&pending?.id===e.target.id&&validChoice(e.target)){e.preventDefault();commitChoice(e.target)}
});
function profit(kind){pending=null;if(!openReports())return;period(kind);pos712Run(kind==='today'?'profit-period-day':kind==='year'?'profit-period-year':'profit-period-month')}
function compare(){if(!prepare())return;jump($('queries').querySelector('.pos713-comparisons'))}
function movement(){
 if(!prepare())return;
 const input=$('pos742Product');if(!input)return toast('بطاقة حركة المنتج غير متاحة');
 input.value='';const customer=$('pos742Customer');if(customer)customer.value='';
 pending={id:'pos742Product',type:'movement'};
 jump(input,true);
}
const actions=[
 ['productPhoto','إضافة صور للمنتجات','📷','stock',()=>window.pos411OpenPhotoSearch()],
 ['monthlySupplierProfit','ربح المورد','🚚','reports',()=>choice('pos712ProfitSupplier','profit-supplier-one')],
 ['monthlyCustomerProfit','ربح العميل','👤','reports',()=>choice('pos712ProfitCustomer','profit-customer-one')],
 ['monthlyProductProfit','ربح الصنف','📦','reports',()=>choice('pos712ProfitProduct','profit-product-one')],
 ['monthlyCategoryProfit','ربح التصنيف','▦','reports',()=>choice('pos712ProfitCategory','profit-category-one')],
 ['monthlyInvoiceProfit','ربح الفاتورة','🧾','reports',()=>choice('pos712InvoiceNumber','profit-invoice-one')],
 ['profitToday','ربح اليوم','◷','reports',()=>profit('today')],
 ['profitCurrentMonth','الشهر الحالي','$','reports',()=>profit('month')],
 ['profitPreviousMonth','الشهر الماضي','‹','reports',()=>profit('previous')],
 ['profitWholeYear','السنة كلها','Σ','reports',()=>profit('year')],
 ['performanceMonitor','مرصد الأداء','↗','reports',compare],
 ['productMovementMonth','حركة المنتج','⇄','reports',movement]
];
function mount(){
 pos410MountCommands();const card=$('r407Commands');if(!card||$('r411Row'))return;
 const row=document.createElement('div');row.id='r411Row';row.className='r407-row';row.setAttribute('aria-label','كل الأوامر — الصف الخامس');
 for(const [id,label,icon,permission,action] of actions){
  const b=document.createElement('button');b.type='button';b.dataset.command=id;b.title=label;b.setAttribute('aria-label',label);
  const c=document.createElement('span');c.className='r407-circle';c.setAttribute('aria-hidden','true');c.textContent=icon;
  const t=document.createElement('span');t.textContent=label;b.append(c,t);
  b.onclick=()=>{if(!can(permission))return toast('لا توجد صلاحية لهذا الأمر');action()};row.append(b);
 }
 card.append(row);
}
window.pos411MountCommands=mount;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
