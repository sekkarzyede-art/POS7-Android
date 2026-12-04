(function(){'use strict';
const active=":is(.invoice-report-modal.show,.modal.show,.pos418-shade.show,dialog[open],#pos153Modal.open,#pos318Modal[style*=\"display: flex\"],#pos361PurchaseItemModal[style*=\"display: flex\"],#pos384OppModal[style*=\"display: flex\"],#pos386OpeningModal[style*=\"display: flex\"])",background='#home,header.top,nav.bottom,#r427Favorites6,#r427SectionNav6';
function openModal(){return document.querySelector(active)}
// Capture only background interaction; avoid intercepting scrolling within receipt, editor or native dialog.
function block(e){
 const t=e.target;if(!(t instanceof Element)||!t.closest(background)||t.closest(active)||!openModal())return;
 if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();
}
for(const type of ['click','wheel','touchmove'])document.addEventListener(type,block,{capture:true,passive:false});
// A new receipt preview may legitimately follow a selector dialog. Close only competing receipt previews;
// preserve product editors, print settings and other deliberate nested dialogs.
const receipt='.invoice-report-modal.show,.pos418-shade.show';
function reconcile(newest){
 if(!newest?.matches(receipt))return;
 for(const old of document.querySelectorAll(receipt)){if(old!==newest)old.classList.remove('show');}
}
const watched=new WeakSet();
function watch(n){
 if(!n?.matches?.('.invoice-report-modal,.pos418-shade')||watched.has(n))return;
 watched.add(n);new MutationObserver(records=>{if(records.some(r=>!String(r.oldValue||'').split(/\s+/).includes('show'))&&n.matches(receipt))reconcile(n)}).observe(n,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
 if(n.matches(receipt))reconcile(n);
}
function start(){
 for(const n of document.querySelectorAll('.invoice-report-modal,.pos418-shade'))watch(n);
 new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes){if(n.nodeType!==1)continue;watch(n);for(const child of n.querySelectorAll?.('.invoice-report-modal,.pos418-shade')||[])watch(child)}}).observe(document.body,{childList:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();