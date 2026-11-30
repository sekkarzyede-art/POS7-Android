(function(){'use strict';
const kinds={profitDay:'day',profitToday:'day',profitMonth:'month',profitCurrentMonth:'month',profitYear:'yearToDate',profitWholeYear:'wholeYear'};
const names={profitDay:'ربح اليوم',profitToday:'ربح اليوم',profitMonth:'ربح الشهر الحالي',profitCurrentMonth:'ربح الشهر الحالي',profitYear:'ربح السنة',profitWholeYear:'ربح السنة'};
function range(kind){const now=new Date(),y=now.getFullYear(),m=now.getMonth(),d=now.getDate();const from=kind==='day'?new Date(y,m,d):kind==='month'?new Date(y,m,1):new Date(y,0,1);const to=kind==='wholeYear'?new Date(y,11,31,23,59,59,999):new Date(y,m,d,23,59,59,999);return{from,to};}
function mount(){
 const card=document.getElementById('r407Commands'),home=document.getElementById('home');if(!card||!home||card.dataset.r422Ready)return;
 const buttons=Object.entries(kinds).map(([id,kind])=>[card.querySelector('[data-command="'+id+'"]'),kind,id]);if(buttons.some(([b])=>!b))return;
 card.dataset.r422Ready='1';let armed=null,timer=null,deadline=0;
 function clear(){if(timer!==null){clearTimeout(timer);timer=null;}if(armed){const {b,label,name,overlay}=armed;delete b.dataset.r422Preview;label.textContent=name;overlay.textContent='';b.title=name;b.setAttribute('aria-label',name);}armed=null;deadline=0;}
 for(const [b,kind,id] of buttons){
  const original=b.onclick,icon=b.querySelector('.r407-circle'),label=b.lastElementChild,name=names[id];if(typeof original!=='function'||!icon||!label)continue;
  b.dataset.r422Profit=kind;label.textContent=name;b.title=name;b.setAttribute('aria-label',name);
  if(id==='profitCurrentMonth'){const title=document.createElement('span');title.className='r422-month-title';title.textContent=name;title.setAttribute('aria-hidden','true');icon.append(title);}
  const overlay=document.createElement('span');overlay.className='r422-profit-overlay';overlay.dir='ltr';overlay.setAttribute('aria-hidden','true');icon.append(overlay);
  b.onclick=function(e){
   if(!window.v250Can?.('reports')){clear();return toast('لا توجد صلاحية لهذا الأمر');}
   if(armed?.b===b&&performance.now()<deadline){clear();return original.call(this,e);}
   clear();let value;try{value=window.pos422NetValue(range(kind));}catch(err){console.error('R422',err);return toast('تعذر احتساب صافي الربح');}
   if(!value||!Number.isFinite(value.amount))return toast('تعذر احتساب صافي الربح');
   overlay.textContent=value.text;label.textContent='اضغط للتفاصيل';b.dataset.r422Preview=value.amount<0?'loss':'profit';b.title=name+' — '+value.text;b.setAttribute('aria-label',name+' '+value.text+' — اضغط للتفاصيل');
   armed={b,label,name,overlay};deadline=performance.now()+2000;timer=setTimeout(clear,2000);
  };
 }
 card.addEventListener('click',e=>{if(!e.target.closest('button[data-r422-profit]'))clear();},true);
 new MutationObserver(()=>{if(!home.classList.contains('active')||home.dataset.r415View!=='commands')clear();}).observe(home,{attributes:true,attributeFilter:['class','data-r415-view']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});window.addEventListener('blur',clear);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
