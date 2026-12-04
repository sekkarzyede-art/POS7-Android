(function(root){'use strict';
const $=id=>document.getElementById(id);
const panel=$('r427CardTransfer12'),page=$('cashbox');
if(!panel||!page)return;
const allowed=()=>{const a=root.v250CurrentActor?.();return !!a&&(a.userId==='USR-SUPER-1'||(root.r420CanCommand?.(300)===true&&root.r420CanCommand?.(308)===true));};
function selection(){
 const c=$('r427CardCurrency12').value,b=$('r427CardBox12').value;
 if(!['usd','lbp'].includes(c)||!['main','cashier'].includes(b))return null;
 return {card:'wish_'+c,box:b+'_'+c,cur:c.toUpperCase()};
}
function refresh(){
 panel.hidden=!allowed();
 if(panel.hidden||!page.classList.contains('active'))return;
 const s=selection();if(!s)return;
 $('r427CardBalance12').textContent='رصيد الكرت: '+mcFmt(mcBalance(s.card),s.cur)+' • رصيد '+MC_ACCOUNTS[s.box]+': '+mcFmt(mcBalance(s.box),s.cur);
}
function prepare(cardOut){
 if(!page.classList.contains('active')||!allowed())return false;
 const s=selection();if(!s)return false;
 const from=$('mcFrom'),to=$('mcTo'),f=cardOut?s.card:s.box,t=cardOut?s.box:s.card;
 // Use the real canonical account keys only. No new wallet or duplicate ledger.
 if(!Array.from(from.options).some(o=>o.value===f)||!Array.from(to.options).some(o=>o.value===t))return toast('الصندوق غير متاح');
 from.value=f;to.value=t;
 // A new direction starts a new draft. Never post money from a shortcut.
 $('mcFromAmount').value='';$('mcToAmount').value='';$('mcTransferNote').value=cardOut?'تحويل من الكرت إلى الصندوق':'تحويل من الصندوق إلى الكرت';
 refresh();$('mcFromAmount').focus({preventScroll:true});
 $('mcFromAmount').scrollIntoView({block:'nearest',inline:'nearest'});
 return true;
}
$('r427CardOut12').addEventListener('click',()=>prepare(true));
$('r427CardIn12').addEventListener('click',()=>prepare(false));
$('r427CardCurrency12').addEventListener('change',refresh);
$('r427CardBox12').addEventListener('change',refresh);
// Refresh balances on actual cash-page render; no polling or change to transactions.
const old=root.renderCashboxPage;
if(typeof old==='function')root.renderCashboxPage=function(){const result=old.apply(this,arguments);refresh();return result};
new MutationObserver(refresh).observe(page,{attributes:true,attributeFilter:['class']});
refresh();
})(window);
