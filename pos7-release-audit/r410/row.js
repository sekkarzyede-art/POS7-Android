(function(){'use strict';
const $=id=>document.getElementById(id);
const can=p=>typeof window.v250Can==='function'&&window.v250Can(p);
function page(id){openPage(id);return $(id)?.classList.contains('active')===true}
function period(kind){const now=new Date(),day=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'),from=kind==='year'?new Date(now.getFullYear(),0,1):kind==='month'?new Date(now.getFullYear(),now.getMonth(),1):now;for(const [id,v] of [['reportFrom',day(from)],['reportTo',day(now)]]){const e=$(id);if(e)e.value=v;if(window.pos387PeriodValues)window.pos387PeriodValues[id]=v;}}
function report(kind,type){if(!page('queries'))return;period(kind);pos712Run(type);}
function quickExpense(){if(!page('expenses'))return;const card=$('expenses')?.querySelector('.pos751-quick-expenses');if(card)requestAnimationFrame(()=>{card.scrollIntoView({block:'start'});card.querySelector('button')?.focus({preventScroll:true});});}
const actions=[
 ['expensesCard','بطاقة المصروفات','💸','expenses',()=>page('expenses')],
 ['quickExpense','تسجيل مصروف سريع','＋','expenses',quickExpense],
 ['reportsCard','بطاقة التقارير','▤','reports',()=>page('queries')],
 ['allExpenses','جميع المصاريف','≡','reports',()=>report('month','expenses')],
 ['profitMonth','ربح الشهر','$','reports',()=>report('month','profit-period-month')],
 ['profitYear','ربح السنة','Σ','reports',()=>report('year','profit-period-year')],
 ['profitDay','ربح اليوم','◷','reports',()=>report('today','profit-period-day')],
 ['allPurchaseInvoices','فواتير الشراء','🛒','reports',()=>report('today','purchase-all')],
 ['allSaleInvoices','فواتير البيع','🧾','reports',()=>report('today','sale-all')],
 ['mostProfit','الأكثر ربحية','↗','reports',()=>report('month','cmp-product-profit')],
 ['leastProfit','الأقل ربحية','↘','reports',()=>report('month','cmp-product-low-profit')],
 ['bestSelling','الأكثر بيعاً','↑','reports',()=>report('month','cmp-product-best-sold')],
 ['dormantProducts','الأصناف الجامدة','📦','reports',()=>report('month','cmp-product-dormant')]
];
function mount(){
 pos409MountCommands();const card=$('r407Commands');if(!card||$('r410Row'))return;
 const row=document.createElement('div');row.id='r410Row';row.className='r407-row';row.setAttribute('aria-label','كل الأوامر — الصف الرابع');
 for(const [id,label,icon,permission,run] of actions){const b=document.createElement('button');b.type='button';b.dataset.command=id;b.title=label;b.setAttribute('aria-label',label);const c=document.createElement('span');c.className='r407-circle';c.setAttribute('aria-hidden','true');c.textContent=icon;const t=document.createElement('span');t.textContent=label;b.append(c,t);b.onclick=()=>{if(!can(permission))return toast('لا توجد صلاحية لهذا الأمر');run();};row.append(b);}
 card.append(row);
}
window.pos410MountCommands=mount;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
