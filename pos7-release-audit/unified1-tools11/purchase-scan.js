(function(root){'use strict';
const $=id=>document.getElementById(id);
let timer=0,recent=null;
function cancel(){if(timer){clearTimeout(timer);timer=0;}}
function active(){return $('purchase')?.classList.contains('active')&&!$('purchaseNewProductModal')?.classList.contains('show')&&!!root.v250CurrentActor?.();}
function code(q){const n=normalizeBarcode(q);return /^\d+$/.test(n)?n:'';}
function exact(q){return root.pos719ProductByBarcode?.(q,false)||null;}
function frozen(q){return root.pos719ProductByBarcode?.(q,true)||null;}
function add(p,q,session){
 const input=$('pSearch');if(!p||!input||!active()||root.v250CurrentActor?.()?.sessionId!==session||code(input.value)!==q)return false;
 cancel();root.addExistingPurchaseProduct(p.id);
 // The authoritative guarded handler clears the search only after dispatching the item.
 if(!input.value){recent={session,until:performance.now()+350};if(document.activeElement!==input&&active())input.focus({preventScroll:true});return true;}
 return false;
}
function onInput(){
 cancel();recent=null;if(!active())return;
 const input=$('pSearch'),q=code(input.value);if(!q||q.length<6)return;
 const session=root.v250CurrentActor?.()?.sessionId;
 timer=setTimeout(()=>{timer=0;if(!active()||code(input.value)!==q||root.v250CurrentActor?.()?.sessionId!==session)return;const p=exact(q);if(p)add(p,q,session);},160);
}
function finish(e){
 if(e.key!=='Enter'&&e.key!=='Tab')return;
 if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
 const input=$('pSearch');if(!active()||e.target!==input)return;
 const q=code(input.value),session=root.v250CurrentActor?.()?.sessionId;
 const trailing=!input.value&&recent?.session===session&&performance.now()<=recent.until;
 // Never let a scanner Tab suffix advance into the supplier datalist.
 // Ordinary empty or textual Tab remains a normal keyboard navigation command.
 if(!q&&!trailing&&!(e.key==='Enter'&&!input.value))return;
 e.preventDefault();e.stopImmediatePropagation();cancel();
 if(!q){recent=null;return;}
 const p=exact(q);
 if(p){add(p,q,session);recent=null;return;}
 recent=null;
 if(frozen(q)){toast('هذا المنتج مجمّد عن البيع والشراء');return;}
 root.renderPurchasePicker();
 if(typeof root.pos160MissingSound==='function')root.pos160MissingSound();
}
function start(){
 const input=$('pSearch');if(!input)return;
 input.addEventListener('input',onInput);
 // Window capture precedes the inline Enter handler and browser Tab traversal.
 root.addEventListener('keydown',finish,true);
 input.addEventListener('blur',()=>{cancel();recent=null;});
 const reset=()=>{cancel();recent=null;};
 new MutationObserver(reset).observe($('purchase'),{attributes:true,attributeFilter:['class']});
 new MutationObserver(reset).observe($('purchaseNewProductModal'),{attributes:true,attributeFilter:['class']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
