(function(){'use strict';
const $=id=>document.getElementById(id),ids={receipt:'pos443ReceiptBook',payment:'pos443PaymentBook'};
const original={run:window.pos712Run,mode:window.setReportMode,hub:window.renderReportsHub,book:window.pos443OpenVoucherBook,closeBook:window.pos443CloseVoucherBooks,product:window.pos742RunProductMovement,print:window.pos712Print,back:window.pos486BackToReportChoices,page:window.openPage};
let selected=null,busy=false;
function empty(id){const e=$(id);if(e)e.replaceChildren();}
function reset(){selected=null;original.closeBook();window.pos712ResetSelection();window.pos396ResetProductPrint?.();for(const id of ['reportsHub',ids.receipt,ids.payment,'pos742ProductMovementResult'])empty(id);const hub=$('reportsHub');if(hub)hub.style.display='none';}
function showHub(){const hub=$('reportsHub');if(hub)hub.style.display='';}
function message(text){original.closeBook();for(const id of ['reportsHub',ids.receipt,ids.payment,'pos742ProductMovementResult'])empty(id);window.pos396ResetProductPrint?.();showHub();const hub=$('reportsHub');if(hub){const p=document.createElement('p');p.className='panel';p.textContent=text;hub.append(p);}}
function datesOK(){window.pos100InitReportDates?.();const f=$('reportFrom')?.value,t=$('reportTo')?.value;return !f||!t||f<=t;}
function allowed(sel){if(!sel)return false;if(sel.kind==='custom')return pos391AllowsReport(sel.value);if(sel.kind==='legacy')return !pos391Private||sel.value==='expenses';return true;}
function render(action){if(busy||!selected)return false;busy=true;try{if(!allowed(selected)){reset();return false;}if(!datesOK()){message('تاريخ بداية الفترة بعد نهايتها');return false;}action();return true;}catch(e){console.error('R415 report render failed',e);message('تعذر عرض التقرير. اختر التقرير مجددًا.');return false;}finally{busy=false;}}
function select(kind,value,action){reset();selected={kind,value};return render(action);}
window.pos712Run=function(type){if(!pos391AllowsReport(type))return pos391Blocked();return select('custom',type,()=>{showHub();original.run.call(window,type);});};
window.setReportMode=function(mode){if(pos391Private&&mode!=='expenses')return pos391Blocked();if(mode==='expenses')return window.pos712Run('expenses');return select('legacy',mode,()=>{showHub();original.mode.call(window,mode);original.hub.call(window);});};
window.pos443OpenVoucherBook=function(kind){if(!Object.hasOwn(ids,kind))return;return select('book',kind,()=>original.book.call(window,kind));};
window.pos742RunProductMovement=function(forCustomer){return select('product',!!forCustomer,()=>original.product.call(window,!!forCustomer));};
function refresh(){if(!selected||busy)return;return render(()=>{const s=selected;if(s.kind==='book'){window.pos443RefreshSelectedBook(s.value);}else if(s.kind==='product'){empty('reportsHub');$('reportsHub').style.display='none';empty('pos742ProductMovementResult');window.pos396ResetProductPrint?.();original.product.call(window,s.value);}else{showHub();if(s.kind==='custom')original.run.call(window,s.value);else original.hub.call(window);}});}
window.renderReportsHub=refresh;
window.pos486BackToReportChoices=function(){reset();return original.back?.apply(this,arguments);};
window.pos443CloseVoucherBooks=function(){if(selected?.kind==='book')return window.pos486BackToReportChoices();return original.closeBook.apply(this,arguments);};
window.pos712Print=function(){if(!selected){toast('اعرض التقرير أولاً');return;}if(!refresh())return;const s=selected;if(s.kind==='book'){const box=$(ids[s.value]);if(box?.innerHTML.trim())return window.pos396PreviewReport(box,s.value==='receipt'?'دفتر سندات القبض':'دفتر سندات الصرف');}else if(s.kind==='product'){if($('pos742ProductMovementResult')?.innerHTML.trim())return original.print.call(window);}else if($('reportsHub')?.innerHTML.trim())return original.print.call(window);toast('اعرض التقرير أولاً');};
window.pos443PrintVoucherBook=function(kind){if(selected?.kind!=='book'||selected.value!==kind){toast('اعرض التقرير أولاً');return;}return window.pos712Print();};
window.openPage=function(id){const before=document.querySelector('.page.active')?.id;if(id==='queries'&&before!=='queries')reset();const result=original.page.apply(this,arguments);const after=document.querySelector('.page.active')?.id;if(before==='queries'&&after!=='queries')reset();return result;};
window.pos415ResetReports=reset;
})();
