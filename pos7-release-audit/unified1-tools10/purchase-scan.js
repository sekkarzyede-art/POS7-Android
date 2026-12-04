(function(root){'use strict';
const $=id=>document.getElementById(id);
let timer=0;
function cancel(){if(timer){clearTimeout(timer);timer=0;}}
function active(){return $('purchase')?.classList.contains('active')&&!$('purchaseNewProductModal')?.classList.contains('show')&&!!root.v250CurrentActor?.();}
function code(q){const n=normalizeBarcode(q);return /^\d+$/.test(n)?n:'';}
function exact(q){return root.pos719ProductByBarcode?.(q,false)||null;}
function frozen(q){return root.pos719ProductByBarcode?.(q,true)||null;}
function add(p,q,session){
 const input=$('pSearch');if(!p||!input||!active()||root.v250CurrentActor?.()?.sessionId!==session||code(input.value)!==q)return false;
 cancel();root.addExistingPurchaseProduct(p.id);return true;
}
function onInput(){
 cancel();if(!active())return;
 const input=$('pSearch'),q=code(input.value);if(!q||q.length<6)return;
 // Same indexed exact lookup and existing guarded basket dispatch used by the sale scanner.
 const session=root.v250CurrentActor?.()?.sessionId;
 timer=setTimeout(()=>{timer=0;if(!active()||code(input.value)!==q||root.v250CurrentActor?.()?.sessionId!==session)return;const p=exact(q);if(p)add(p,q,session);},160);
}
function enter(e){
 if(e.key!=='Enter')return;
 cancel();const input=$('pSearch'),raw=input.value.trim(),q=code(raw);
 if(!q)return; // ordinary text continues through the original Enter handler.
 e.preventDefault();e.stopImmediatePropagation();
 if(!active())return;
 const p=exact(q);
 if(p){add(p,q,root.v250CurrentActor?.()?.sessionId);return;}
 if(frozen(q)){toast('هذا المنتج مجمّد عن البيع والشراء');return;}
 // Keep the existing small "add new product" result; do not add a prefix match.
 root.renderPurchasePicker();
 if(typeof root.pos160MissingSound==='function')root.pos160MissingSound();
}
function start(){
 const input=$('pSearch');if(!input)return;
 input.addEventListener('input',onInput);
 input.addEventListener('keydown',enter,true);
 input.addEventListener('blur',cancel);
 new MutationObserver(cancel).observe($('purchase'),{attributes:true,attributeFilter:['class']});
 new MutationObserver(cancel).observe($('purchaseNewProductModal'),{attributes:true,attributeFilter:['class']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
