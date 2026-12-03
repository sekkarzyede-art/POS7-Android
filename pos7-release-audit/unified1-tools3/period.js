(function(){'use strict';
const $=id=>document.getElementById(id),doc=document.documentElement;
function size(){
 const top=document.querySelector('.top');if(top){const n=Math.ceil(top.getBoundingClientRect().height);if(n>0)doc.style.setProperty('--r427-header-height',n+'px');}
 const bar=$('r427ReportPeriod');if(bar){const n=Math.ceil(bar.getBoundingClientRect().height);if(n>0)doc.style.setProperty('--r427-report-period-height',n+'px');}
}
function mark(id,selector){const n=$(id);if(!n)return;const el=n.closest(selector);if(el)el.classList.add('r427PeriodFixed');}
function start(){
 // These existing filter panels are siblings of their report results.
 for(const id of ['customerFrom','supplierFrom','expenseFilterFrom','pos7InvFrom','cash286From','cashStmtFrom','pos746From'])mark(id,'.panel');
 for(const id of ['pos315From','pos406From'])mark(id,'.pos315-period');
 size();
 if(window.ResizeObserver){const ro=new ResizeObserver(size);for(const n of [document.querySelector('.top'),$('r427ReportPeriod')])if(n)ro.observe(n);}
 window.addEventListener('resize',size,{passive:true});window.addEventListener('pageshow',size);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();