(function(root){'use strict';
function bind(modal,shell,head){
 let position=null,drag=null,raf=0;
 const st=modal.style,ss=shell.style;
 const clamp=(n,min,max)=>Math.max(min,Math.min(Math.max(min,max),n));
 function fit(){
  if(!modal.classList.contains('show')||!modal.isConnected)return;
  const v=root.visualViewport,w=Math.max(1,Math.floor(v?.width||innerWidth)),h=Math.max(1,Math.floor(v?.height||innerHeight));
  st.setProperty('--r427-prod-x',(v?.offsetLeft||0)+'px');st.setProperty('--r427-prod-y',(v?.offsetTop||0)+'px');
  st.setProperty('--r427-prod-w',w+'px');st.setProperty('--r427-prod-h',h+'px');
  modal.classList.toggle('r427-prod-narrow',w<560);modal.classList.toggle('r427-prod-short',h<420);
  ss.setProperty('--r427-prod-shell-w',Math.max(0,Math.min(820,w-16))+'px');
  const r=shell.getBoundingClientRect(),x=clamp(position?.x??(w-r.width)/2,8,w-r.width-8),y=clamp(position?.y??(h-r.height)/2,8,h-r.height-8);
  ss.setProperty('--r427-prod-left',x+'px');ss.setProperty('--r427-prod-top',y+'px');
 }
 function schedule(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;fit();});}
 function visible(){if(modal.classList.contains('show')){fit();schedule();}else{position=null;drag=null;}}
 head.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button,input,select'))return;const r=shell.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};head.setPointerCapture(e.pointerId);e.preventDefault();});
 head.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const r=modal.getBoundingClientRect();position={x:e.clientX-r.left-drag.x,y:e.clientY-r.top-drag.y};fit();});
 for(const t of ['pointerup','pointercancel','lostpointercapture'])head.addEventListener(t,()=>{drag=null;});
 new MutationObserver(records=>{if(records.some(r=>r.oldValue?.split(/\s+/).includes('show')!==modal.classList.contains('show')))visible();}).observe(modal,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
 const resize=()=>{fit();schedule();};root.addEventListener('resize',resize,{passive:true});root.visualViewport?.addEventListener('resize',resize,{passive:true});root.visualViewport?.addEventListener('scroll',resize,{passive:true});
 if(root.ResizeObserver)new ResizeObserver(schedule).observe(shell);
 modal.addEventListener('focusin',e=>{if(!e.target.matches('input,select,textarea'))return;schedule();requestAnimationFrame(()=>{const box=shell.querySelector('.modalbox');if(!box?.contains(e.target))return;const r=e.target.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.bottom>b.bottom||r.top<b.top)e.target.scrollIntoView({block:'nearest',inline:'nearest'});});});
 visible();
}
root.r427ProductViewport6={bind};
})(window);
