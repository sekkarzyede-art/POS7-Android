(function(root){'use strict';
const $=id=>document.getElementById(id),actor=()=>root.v250CurrentActor?.(),admin=a=>a?.userId==='USR-SUPER-1';
const preferred={quick:'homeCards',sales:'sale',purchase:'purchase',suppliers:'supplierStatement',customers:'customerStatement',stock:'stock',cash:'cashbox',reports:'reportsCard',printing:'printerCard',settings:'usersPermissions'};
const fallback={quick:'⚡',sales:'🛒',purchase:'📦',suppliers:'🚚',customers:'👥',stock:'📦',cash:'💵',reports:'📊',printing:'🖨',settings:'⚙',other:'⋯'};
let bar=null,source=null,watcher=null,queued=false,scrollQueued=false,signature=null,entries=[],session=null,selected=null,geometry='';
const stats={renders:0,scans:0,rebuilds:0,scrollChecks:0};
function same(a,b){return !!a&&!!b&&a.length===b.length&&a.every((row,i)=>row.length===b[i].length&&row.every((v,j)=>v===b[i][j]));}
function visible(n){return !!(n?.isConnected&&!n.closest('[hidden],[aria-hidden="true"]')&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');}
function current(a){return admin(a)?$('r407Commands'):$('r420StaffActions')}
function active(a){return !!(a?.userId&&a?.sessionId&&$('home')?.classList.contains('active')&&visible(current(a)))}
function allowed(b,a,s){if(!visible(b)||b.disabled||!s.contains(b))return false;if(admin(a))return s===$('r407Commands');const codes=b._r427StaffRoute?.[3];return s===$('r420StaffActions')&&Array.isArray(codes)&&codes.every(c=>root.r420CanCommand?.(c)===true);}
function collect(a){
 stats.scans++;const s=current(a);if(!active(a))return [];
 const out=[];
 for(const group of s.querySelectorAll(':scope > .r427-group')){
  if(!visible(group))continue;
  const id=admin(a)?group.id.replace(/^r427Group-/,''):group.dataset.staffGroup;
  const heading=group.querySelector(':scope > .r427-group-title');
  if(!id||!visible(heading)||!heading.textContent.trim())continue;
  const buttons=[...group.querySelectorAll('button[data-command]')].filter(b=>allowed(b,a,s));
  if(!buttons.length)continue;
  const preferredButton=buttons.find(b=>b.dataset.command===preferred[id]),imageButton=preferredButton?.querySelector('img')?preferredButton:buttons.find(b=>b.querySelector('.r407-circle img'));
  const img=imageButton?.querySelector('.r407-circle img')?.getAttribute('src')||'';
  out.push({id,group,heading,title:heading.textContent.trim(),img});
 }
 return out;
}
function make(){
 if(bar)return;
 const head=document.querySelector('header.top,.top');if(!head)return;
 bar=document.createElement('div');bar.id='r427SectionNav6';bar.hidden=true;bar.dir='rtl';bar.setAttribute('role','navigation');bar.setAttribute('aria-label','أقسام الرئيسية');head.after(bar);
 if(root.ResizeObserver){const ro=new ResizeObserver(layout);ro.observe(head);ro.observe(bar)}
}
function layout(){
 if(!bar)return;
 const head=document.querySelector('header.top,.top'),height=visible(head)?Math.ceil(head.getBoundingClientRect().height):0;
 if(bar.style.getPropertyValue('--r427-section-top')!==height+'px')bar.style.setProperty('--r427-section-top',height+'px');
 const now=[height,bar.hidden,bar.offsetHeight].join(':');
 if(now!==geometry){geometry=now;root.r427Favorites6?.refresh();}
}
function highlight(id,reveal=false){
 if(!bar||selected===id)return;selected=id;
 for(const b of bar.querySelectorAll('button[data-section]')){
  const on=b.dataset.section===id;b.setAttribute('aria-current',on?'location':'false');
  if(on&&reveal){
   const r=b.getBoundingClientRect(),v=bar.getBoundingClientRect();
   if(r.left<v.left||r.right>v.right)bar.scrollBy({left:(r.left+r.right-v.left-v.right)/2,behavior:'instant'});
  }
 }
}
function syncPosition(){
 scrollQueued=false;if(!bar||bar.hidden||!entries.length||document.hidden)return;stats.scrollChecks++;
 const a=actor();if(!active(a)||a.sessionId!==session){schedule();return}
 const top=bar.getBoundingClientRect().bottom+14;
 let id=entries[0].id;
 for(const e of entries){if(!e.heading.isConnected){schedule();return;}if(e.heading.getBoundingClientRect().top<=top)id=e.id;else break;}
 highlight(id,true);
}
function onScroll(e){if(scrollQueued||!bar||bar.hidden||document.hidden)return;if(e?.target?.closest?.('#r427Favorites6,#r427SectionNav6,dialog,.modal'))return;scrollQueued=true;requestAnimationFrame(syncPosition)}
function go(id,expected){
 const a=actor();if(!active(a)||a.sessionId!==expected)return false;
 const item=collect(a).find(e=>e.id===id);if(!item)return false;
 layout();const goal=bar.getBoundingClientRect().bottom+8,delta=item.heading.getBoundingClientRect().top-goal;
 // Scroll the actual document or a genuinely scrollable application ancestor. Never scroll the clipped home container.
 let scroller=item.heading.parentElement;
 while(scroller&&scroller!==document.body&&scroller!==document.documentElement){
  if(/^(auto|scroll|overlay)$/.test(getComputedStyle(scroller).overflowY)&&scroller.scrollHeight>scroller.clientHeight+1)break;
  scroller=scroller.parentElement;
 }
 if(!scroller||scroller===document.body||scroller===document.documentElement)root.scrollBy({top:delta,behavior:'instant'});
 else scroller.scrollBy({top:delta,behavior:'instant'});
 highlight(id,true);return true;
}
function watch(s){if(s===source)return;watcher?.disconnect();source=s;if(!s)return;watcher=new MutationObserver(schedule);watcher.observe(s,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden','disabled','class','src']});}
function render(){
 queued=false;if(document.hidden)return;stats.renders++;make();if(!bar)return;const a=actor();watch(active(a)?current(a):null);const next=collect(a);
 if(!next.length){if(!bar.hidden||bar.childElementCount){bar.hidden=true;bar.replaceChildren();layout();}entries=[];signature=null;session=null;selected=null;return;}
 entries=next;const nextSig=[[a.userId,a.sessionId],...next.map(e=>[e.id,e.title,e.img])];
 bar.hidden=false;
 if(!same(signature,nextSig)){
  stats.rebuilds++;signature=nextSig;session=a.sessionId;selected=null;const fragment=document.createDocumentFragment(),expected=session;
  for(const e of next){
   const b=document.createElement('button');b.type='button';b.dataset.section=e.id;b.title=e.title;b.setAttribute('aria-label',e.title);b.setAttribute('aria-current','false');
   const icon=document.createElement('span');icon.className='r427SectionArt';
   if(e.img){const img=document.createElement('img');img.src=e.img;img.alt='';img.draggable=false;img.decoding='async';icon.append(img)}else{icon.textContent=fallback[e.id]||'⋯'}
   const label=document.createElement('span');label.className='r427SectionLabel';label.textContent=e.title;
   b.append(icon,label);b.onclick=()=>go(e.id,expected);fragment.append(b);
  }
  bar.replaceChildren(fragment);
 }
 layout();syncPosition();
}
function schedule(){if(queued||document.hidden)return;if(!$('home')?.classList.contains('active')&&(!bar||bar.hidden))return;queued=true;requestAnimationFrame(render)}
function start(){
 make();const home=$('home');if(home)new MutationObserver(schedule).observe(home,{childList:true,attributes:true,attributeFilter:['class','data-r415-view']});
 new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 root.addEventListener('scroll',onScroll,{passive:true,capture:true});root.addEventListener('resize',()=>{layout();schedule()},{passive:true});
 root.addEventListener('pageshow',schedule);root.addEventListener('focus',schedule);document.addEventListener('visibilitychange',schedule);document.addEventListener('click',e=>{if(!$('home')?.classList.contains('active'))return;const a=actor();if(a?.sessionId!==session||e.target?.closest?.('#r407Commands,#r420StaffActions'))schedule();},true);render();
}
root.r427SectionNav6=Object.freeze({refresh:schedule,stats:()=>({...stats})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
