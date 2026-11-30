(function(){'use strict';
window.pos413OpenDirectReport=function(open){const previous=window.pos413OpeningDirectReport;window.pos413OpeningDirectReport=true;try{return open()}finally{window.pos413OpeningDirectReport=previous;}};
function mount(){
 const card=document.getElementById('r407Commands');if(!card||card.dataset.r413Ready)return;
 const buttons=[...card.querySelectorAll('button[data-command]')];if(buttons.length!==58)return;
 card.dataset.r413Ready='1';
 for(const [i,b] of buttons.entries()){
   const icon=b.querySelector('.r407-circle');if(!icon)continue;
   const img=document.createElement('img');
   img.alt='';img.width=176;img.height=132;img.decoding='async';img.loading=i<5?'eager':'lazy';img.draggable=false;
   img.src='r413-icons/'+b.dataset.command+'.webp';icon.replaceChildren(img);
 }
 let gesture=null,pressed=null,selected=null,lastButton=null,lastAt=-Infinity;
 const target=e=>e.target?.closest?.('button[data-command]');
 const clear=()=>{if(pressed){pressed.classList.remove('r413-pressed');pressed=null;}};
 card.addEventListener('pointerdown',e=>{
   const b=target(e);if(!b||e.isPrimary===false||e.button!==0)return;
   clear();gesture={button:b,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
   pressed=b;b.classList.add('r413-pressed');
 },{passive:true});
 card.addEventListener('pointermove',e=>{
   if(!gesture||gesture.id!==e.pointerId||gesture.moved)return;
   if(Math.abs(e.clientX-gesture.x)>12||Math.abs(e.clientY-gesture.y)>12){gesture.moved=true;clear();}
 },{passive:true});
 card.addEventListener('pointerup',e=>{if(gesture?.id===e.pointerId)clear()},{passive:true});
 card.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId){gesture.moved=true;clear();}},{passive:true});
 card.addEventListener('pointerleave',clear,{passive:true});
 window.addEventListener('blur',()=>{clear();gesture=null});
 // A native click remains the only way to execute an action. No synthetic click on touchstart.
 card.addEventListener('click',e=>{
   const b=target(e);if(!b)return;
   const now=performance.now(),drag=e.detail>0&&gesture?.button===b&&gesture.moved;
   gesture=null;clear();
   if(drag||(e.detail>0&&lastButton===b&&now-lastAt<450)){
     e.preventDefault();e.stopImmediatePropagation();return;
   }
   lastButton=b;lastAt=now;
   if(selected&&selected!==b)selected.classList.remove('r413-selected');
   selected=b;b.classList.add('r413-selected');
 },true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
