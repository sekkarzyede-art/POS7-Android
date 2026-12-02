(function(){'use strict';
const themes=[['orange','أسود وبرتقالي','#191919','#ff8500'],['navy','أبيض وكحلي','#ffffff','#142d50'],['blue','أبيض وأزرق','#ffffff','#1685e9'],['gold','ذهبي وأسود','#171717','#d4af37'],['silver','فضي وأسود','#181a1d','#c3cbd5']];
const key='POS7_TAB2_UNIFIED1_THEME_V1',root=document.documentElement;
let current=-1,pending=-1,timer=null;
try{current=themes.findIndex(t=>t[0]===localStorage.getItem(key))}catch(e){}
if(current>=0)root.dataset.r429Theme=themes[current][0];
let previewNode=null,cancelPending=()=>{};
function manager(){return window.v250CurrentActor?.()?.userId==='USR-SUPER-1';}
function mount(){
 const card=document.getElementById('r407Commands'),home=document.getElementById('home');
 const row=card&&[...card.children].filter(e=>e.classList.contains('r427-group')&&!e.hidden).at(-1);
 const existing=document.getElementById('r429ThemeButton');
 if(!manager()){existing?.remove();cancelPending();return;}
 if(!row||card.dataset.r427Grouped!=='1')return;
 if(existing){if(existing.parentNode!==row||row.lastElementChild!==existing)row.append(existing);return;}
 if(previewNode){previewNode.remove();previewNode=null;}

 const b=document.createElement('button');b.type='button';b.id='r429ThemeButton';b.title='ثيمات المشروع';b.setAttribute('aria-label','ثيمات المشروع');
 const circle=document.createElement('span');circle.className='r407-circle';circle.setAttribute('aria-hidden','true');
 circle.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 132"><defs><linearGradient id="r429wood" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe4b4"/><stop offset=".5" stop-color="#ca9053"/><stop offset="1" stop-color="#80502e"/></linearGradient><linearGradient id="r429metal"><stop stop-color="#5a6575"/><stop offset=".48" stop-color="#f8ffff"/><stop offset="1" stop-color="#697785"/></linearGradient><radialGradient id="r429paint" cx=".32" cy=".22" r=".8"><stop stop-color="#fff6d4"/><stop offset=".25" stop-color="#ffad36"/><stop offset="1" stop-color="#ca4a00"/></radialGradient></defs><ellipse cx="87" cy="111" rx="65" ry="10" fill="#000" opacity=".14"/><path d="M25 69C13 39 40 12 87 12c44 0 68 25 66 55-1 20-15 33-34 31-15-2-12-19-23-23-13-4-12 32-37 31-15 0-28-15-34-37Z" fill="#80502e" transform="translate(0 5)"/><path d="M25 69C13 39 40 12 87 12c44 0 68 25 66 55-1 20-15 33-34 31-15-2-12-19-23-23-13-4-12 32-37 31-15 0-28-15-34-37Z" fill="url(#r429wood)" stroke="#9b663c" stroke-width="2"/><ellipse cx="42" cy="46" rx="12" ry="10" fill="#16212c"/><ellipse cx="65" cy="29" rx="12" ry="9" fill="url(#r429paint)"/><ellipse cx="93" cy="29" rx="12" ry="9" fill="#177dd9"/><ellipse cx="119" cy="41" rx="12" ry="9" fill="#f4e4a9"/><ellipse cx="132" cy="64" rx="11" ry="9" fill="#bfc9d3"/><ellipse cx="43" cy="75" rx="12" ry="10" fill="#fdfbfa" stroke="#e0d4c1"/><ellipse cx="108" cy="77" rx="9" ry="7" fill="#fff" stroke="#a57542" stroke-width="2"/><g transform="rotate(35 104 70)"><rect x="101" y="5" width="10" height="75" rx="5" fill="#6f3a1e"/><rect x="101" y="65" width="10" height="18" rx="2" fill="url(#r429metal)"/><path d="M101 81Q93 99 106 111Q119 97 111 81Z" fill="#433127"/><path d="M101 99Q106 109 111 99L106 114Z" fill="#ff8500"/></g></svg>';
 const label=document.createElement('span');label.textContent='ثيمات المشروع';b.append(circle,label);row.append(b);
 const preview=document.createElement('div');preview.id='r429ThemePreview';preview.hidden=true;preview.setAttribute('role','status');
 const title=document.createElement('strong'),pair=document.createElement('div');pair.className='r429-pair';const swatches=[0,1].map(()=>{const e=document.createElement('span');e.className='r429-swatch';pair.append(e);return e;});
 const hint=document.createElement('small');hint.textContent='اضغط مجددًا للتبديل • اعتماد بعد ٣ ثوانٍ';preview.append(title,pair,hint);document.body.append(preview);previewNode=preview;
 function cancel(){if(timer!==null)clearTimeout(timer);timer=null;pending=-1;preview.hidden=true;}
 cancelPending=cancel;
 b.addEventListener('click',()=>{
  if(!manager())return;
  if(timer!==null)clearTimeout(timer);
  pending=pending>=0?(pending+1)%themes.length:(current+1)%themes.length;
  const t=themes[pending];title.textContent=t[1];swatches[0].style.background=t[2];swatches[1].style.background=t[3];preview.hidden=false;
  timer=setTimeout(()=>{if(!manager()){cancel();return;}current=pending;root.dataset.r429Theme=themes[current][0];try{localStorage.setItem(key,themes[current][0])}catch(e){console.warn('R429 theme preference not persisted',e)}cancel();},3000);
 });
}
let queued=false,observer=null;
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount();});}
function start(){mount();const home=document.getElementById('home');if(home){observer=new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||r.target.id==='r407Commands'||r.target===home||r.target.classList?.contains('r427-group')))schedule();});observer.observe(home,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-r415-view','data-r427-grouped','hidden']});}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPending();else schedule();});window.addEventListener('pageshow',schedule);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
