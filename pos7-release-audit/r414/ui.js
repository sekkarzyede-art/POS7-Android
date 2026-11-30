(function(){
'use strict';
const byId=id=>document.getElementById(id);
const save=byId('saveSaleBtn');
if(save&&!byId('pos414SaleBack')){const back=document.createElement('button');back.id='pos414SaleBack';back.type='button';back.textContent='↩ عودة إلى الفاتورة';back.onclick=()=>window.closeSaleCalculator();save.after(back);}
// Legacy report producers keep their formatting, but share the closable in-app preview.
// This adapter is used only at report call sites, never for external links or receipt transport.
window.pos414ReportWindow=function(){let html='',presented=false;return {closed:false,focus(){},print(){},document:{open(){html='';presented=false;},write(...parts){html+=parts.join('');},close(){if(presented||!html)return;presented=true;window.pos396PreviewDocument(html);}}};};
const backToChoices=window.pos486BackToReportChoices;
window.pos486BackToReportChoices=function(){window.pos443CloseVoucherBooks?.();window.pos396ResetProductPrint?.();return backToChoices?.apply(this,arguments);};
const render=window.renderReportsHub;
window.renderReportsHub=function(){if(window.pos443ActiveVoucherBook?.()){window.pos443RefreshVoucherBook();return;}return render?.apply(this,arguments);};
const print=window.pos712Print;
window.pos712Print=function(){const kind=window.pos443ActiveVoucherBook?.();if(kind)return window.pos443PrintVoucherBook(kind);return print?.apply(this,arguments);};
function resetPurchasePan(){
 const page=byId('purchase');if(!page?.classList.contains('active'))return;
 // Only layout shells: preserve vertical basket position and deliberate table scrolling.
 [page,page.closest('main'),page.querySelector('.sale-3070-layout'),page.querySelector('.sale-invoice-pane'),page.querySelector('.sale-picker-pane')].forEach(e=>{if(e&&e.scrollLeft)e.scrollLeft=0;});
}
let pending=false;
function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;resetPurchasePan();});}
window.addEventListener('resize',schedule);window.addEventListener('orientationchange',schedule);
window.visualViewport?.addEventListener('resize',schedule);
document.addEventListener('focusout',e=>{if(e.target?.closest('#purchase'))schedule();});
const open=window.openPage;
window.openPage=function(id){const before=document.querySelector('.page.active')?.id;const r=open.apply(this,arguments);const after=document.querySelector('.page.active')?.id;if(before==='queries'&&after!=='queries')window.pos443CloseVoucherBooks?.();if(after==='purchase')schedule();return r;};
schedule();
})();
