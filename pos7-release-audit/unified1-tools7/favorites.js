(function(root){'use strict';
const $=id=>document.getElementById(id),actor=()=>root.v250CurrentActor?.(),manager=a=>a?.userId==='USR-SUPER-1';
const key='POS7_TOOLS6_FAVORITES_',sizes=['quarter','medium','half'],defaults=['sale','purchase','homeCards','customerStatement','supplierStatement','receive','pay','stock','calculator','countCashier','countMain','allSaleInvoices','allPurchaseInvoices','printLatestSale','printLatestSupplierPurchase','quickExpense','cashMovement','quickSales','quickPurchases','reportsCard'];
let rail=null,list=null,gear=null,dialog=null,profile=null,session=null,uid=null,source=null,observer=null,homeObserver=null,queued=false,signature=null,lastId='',lastAt=-Infinity,layoutQueued=false;
const stats={renders:0,scans:0,rebuilds:0,layouts:0};
function same(a,b){return !!a&&!!b&&a.length===b.length&&a.every((row,i)=>row.length===b[i].length&&row.every((v,j)=>v===b[i][j]));}
function config(a){
 try{const raw=localStorage.getItem(key+encodeURIComponent(a.userId));if(raw!==null){const v=JSON.parse(raw);if(v?.v===1&&Array.isArray(v.ids)&&sizes.includes(v.size))return {size:v.size,ids:[...new Set(v.ids.filter(x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x)))].slice(0,250)};}}catch(e){}
 return {size:'half',ids:null};
}
function currentSource(a){return manager(a)?$('r407Commands'):$('r420StaffActions');}
function eligible(b,a,s){
 if(!a||!s||!b||!b.isConnected||!s.contains(b)||b.disabled||b.hidden||b.closest('[hidden],[aria-hidden="true"]'))return false;
 if(manager(a))return s===$('r407Commands');
 if(s!==$('r420StaffActions')||!b._r427StaffRoute)return false;
 const codes=b._r427StaffRoute[3];return Array.isArray(codes)&&codes.every(c=>root.r420CanCommand?.(c)===true);
}
function candidates(a){
 stats.scans++;const s=currentSource(a),map=new Map(),duplicate=new Set();
 if(!s)return map;
 for(const b of s.querySelectorAll('button[data-command]')){
  const id=b.dataset.command;if(!id||!eligible(b,a,s))continue;
  if(map.has(id)){duplicate.add(id);continue;}map.set(id,b);
 }
 for(const id of duplicate)map.delete(id);return map;
}
function label(b){return b?.getAttribute('aria-label')||b?.title||b?.lastElementChild?.textContent?.trim()||b?.textContent?.trim()||'';}
function art(b){return b?.querySelector('.r407-circle img')?.getAttribute('src')||'';}
function initial(map){const ids=defaults.filter(id=>map.has(id));for(const id of map.keys()){if(ids.length>=20)break;if(!ids.includes(id))ids.push(id);}return ids;}
function active(a=actor()){return !!(a?.userId&&a?.sessionId&&$('home')?.classList.contains('active')&&currentSource(a)?.isConnected);}
function el(p,t,text){const n=document.createElement(t);if(text!=null)n.textContent=text;p?.append(n);return n;}
function button(p,text,fn){const b=el(p,'button',text);b.type='button';b.onclick=fn;return b;}
function hide(){
 if(rail)rail.hidden=true;document.documentElement.classList.remove('r427-fav-active');dialog?.close();signature=null;lastId='';lastAt=-Infinity;
}
function layout(){
 if(!rail||rail.hidden||document.hidden)return;
 stats.layouts++;const top=document.querySelector('header.top,.top'),r=top?.getBoundingClientRect();
 const bar=$('r427SectionNav6'),barBottom=bar&&!bar.hidden?bar.getBoundingClientRect().bottom:0;
 const y=Math.max(4,Math.min(innerHeight-60,Math.ceil(Math.max(r?.bottom||0,barBottom))+4)),nav=document.querySelector('nav.bottom'),nr=nav?.getBoundingClientRect(),bottom=nr&&nr.height&&getComputedStyle(nav).display!=='none'?Math.max(4,innerHeight-nr.top+4):4;
 if(rail.style.getPropertyValue('--fav-top')!==y+'px')rail.style.setProperty('--fav-top',y+'px');if(rail.style.getPropertyValue('--fav-bottom')!==bottom+'px')rail.style.setProperty('--fav-bottom',bottom+'px');
}
function queueLayout(){if(layoutQueued||!rail||rail.hidden||document.hidden)return;layoutQueued=true;requestAnimationFrame(()=>{layoutQueued=false;layout()});}
function invoke(id,expectedSession){
 const a=actor();if(!active(a)||a.sessionId!==expectedSession)return false;
 const b=candidates(a).get(id);if(!b)return false;
 const now=performance.now();if(lastId===id&&now-lastAt<(b.dataset.r422Profit?100:450))return false;
 lastId=id;lastAt=now;b.click();schedule();return true;
}
function makeRail(){
 if(rail)return;
 rail=el(document.body,'aside');rail.id='r427Favorites6';rail.dir='rtl';rail.hidden=true;rail.setAttribute('aria-label','المفضلة');
 el(rail,'h3','المفضلة');
 list=el(rail,'div');list.className='r427FavList';list.setAttribute('aria-label','الأوامر المفضلة');
 gear=button(rail,'⚙',openSettings);gear.className='r427FavGear';gear.title='إعدادات المفضلة';gear.setAttribute('aria-label',gear.title);
}
function render(){
 queued=false;if(document.hidden)return;stats.renders++;makeRail();const a=actor();
 if(!active(a)){hide();uid=null;session=null;profile=null;watch(null);return;}
 const s=currentSource(a);watch(s);
 if(uid!==a.userId||session!==a.sessionId){dialog?.close();uid=a.userId;session=a.sessionId;profile=config(a);signature=null;lastId='';lastAt=-Infinity;}
 const map=candidates(a);if(!map.size){hide();return;}
 const ids=(profile.ids===null?initial(map):profile.ids).filter(id=>map.has(id));
 const next=[[session,profile.size],...ids.map(id=>{const b=map.get(id);return [id,label(b),art(b),b.getAttribute('aria-pressed'),b.dataset.r422Preview||'',b.querySelector('.r422-profit-overlay')?.textContent||''];})];
 if(rail.dataset.size!==profile.size)rail.dataset.size=profile.size;if(document.documentElement.dataset.r427FavSize!==profile.size)document.documentElement.dataset.r427FavSize=profile.size;
 if(rail.hidden){rail.hidden=false;document.documentElement.classList.add('r427-fav-active');queueLayout();}
 if(same(signature,next)){queueLayout();return;}signature=next;stats.rebuilds++;const scroll=list.scrollTop;queueLayout();
 list.replaceChildren();const liveSession=session;
 for(const id of ids){
  const original=map.get(id),b=button(list,'',()=>invoke(id,liveSession));b.className='r427FavItem';b.dataset.favId=id;b.title=label(original);b.setAttribute('aria-label',b.title);
  const image=el(b,'span');image.className='r427FavArt';const src=art(original);
  if(src){const img=el(image,'img');img.src=src;img.alt='';img.draggable=false;img.decoding='async';img.loading='lazy';}else image.textContent=original.querySelector('.r407-circle')?.textContent?.trim().slice(0,4)||'★';
  const pressed=original.getAttribute('aria-pressed');if(pressed==='true'||pressed==='false'){b.setAttribute('aria-pressed',pressed);const mark=el(image,'span',pressed==='true'?'✓':'×');mark.className='r427FavMark';}
  if(original.dataset.r422Preview){const value=original.querySelector('.r422-profit-overlay')?.textContent;if(value){const preview=el(image,'span',value);preview.className='r427FavValue';}}
  el(b,'span',label(original)).className='r427FavLabel';
 }
 if(!ids.length)el(list,'p','أضف أوامرك من الترس').className='r427FavEmpty';
 list.scrollTop=scroll;
}
function schedule(){if(queued||document.hidden)return;if(!$('home')?.classList.contains('active')&&(!rail||rail.hidden))return;queued=true;requestAnimationFrame(render);}
function watch(s){if(s===source)return;observer?.disconnect();source=s;if(!s)return;observer=new MutationObserver(schedule);observer.observe(s,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','aria-pressed','aria-hidden','title','disabled','hidden','data-r422-preview','src']});}
function openSettings(){
 const a=actor();if(!active(a)||a.sessionId!==session||dialog)return;
 const sessionAtOpen=a.sessionId,userAtOpen=a.userId,map=candidates(a);let ids=[...(profile.ids===null?initial(map):profile.ids)],size=profile.size,filter='';
 // Keep unavailable IDs stored, but never display their labels or expose their routes.
 const d=el(document.body,'dialog');d.id='r427Fav6Settings';d.dir='rtl';dialog=d;
 const header=el(d,'header');el(header,'h3','إعدادات المفضلة');button(header,'×',()=>d.close()).setAttribute('aria-label','إغلاق');
 const sizeRow=el(d,'div');sizeRow.className='r427FavSizes';const sizeButtons=[];
 for(const [v,name] of [['quarter','¼ المساحة'],['medium','متوسط'],['half','½ المساحة']]){const b=button(sizeRow,name,()=>{size=v;for(const [n,k] of sizeButtons)n.setAttribute('aria-pressed',String(size===k));});sizeButtons.push([b,v]);b.setAttribute('aria-pressed',String(size===v));}
 const tools=el(d,'div');tools.className='r427FavSizes';button(tools,'استعادة 20 أمرًا',()=>{ids=initial(candidates(actor()));draw();});button(tools,'إزالة الكل',()=>{ids=ids.filter(id=>!candidates(actor()).has(id));draw();});
 const search=el(d,'input');search.type='search';search.placeholder='ابحث عن أمر';search.setAttribute('aria-label','بحث في الأوامر');search.oninput=()=>{filter=search.value.trim();draw();};
 const scroll=el(d,'div');scroll.className='r427FavSettingsScroll';const footer=el(d,'footer');
 const status=el(footer,'span');const save=button(footer,'حفظ',()=>{
  const now=actor();if(!active(now)||now.sessionId!==sessionAtOpen||now.userId!==userAtOpen){d.close();return;}
  const allowed=candidates(now),previous=new Set(profile.ids||[]),safe=[...new Set(ids)].filter(id=>allowed.has(id)||previous.has(id));
  try{localStorage.setItem(key+encodeURIComponent(userAtOpen),JSON.stringify({v:1,size,ids:safe}));profile={size,ids:safe};signature=null;d.close();render();}catch(e){status.textContent='تعذر حفظ المفضلة';}
 });save.className='primary';button(footer,'إلغاء',()=>d.close());
 function draw(){
  const now=actor();if(!active(now)||now.sessionId!==sessionAtOpen||now.userId!==userAtOpen){d.close();return;}
  const choices=candidates(now),selected=ids.filter(id=>choices.has(id));scroll.replaceChildren();status.textContent=selected.length+' أمرًا';
  const heading=el(scroll,'h4','ترتيب الأوامر المختارة');
  for(const id of selected){
   const b=choices.get(id);if(filter&&!label(b).includes(filter))continue;const row=el(scroll,'div');row.className='r427FavSettingRow';el(row,'span',label(b));
   const up=button(row,'↑',()=>move(id,-1)),down=button(row,'↓',()=>move(id,1));up.setAttribute('aria-label','تحريك لأعلى '+label(b));down.setAttribute('aria-label','تحريك لأسفل '+label(b));up.disabled=selected[0]===id;down.disabled=selected.at(-1)===id;
   button(row,'×',()=>{ids=ids.filter(x=>x!==id);draw();}).setAttribute('aria-label','إزالة '+label(b));
  }
  el(scroll,'h4','إضافة أوامر');
  for(const [id,b] of choices){if(ids.includes(id)||(filter&&!label(b).includes(filter)))continue;const row=el(scroll,'div');row.className='r427FavSettingRow';el(row,'span',label(b));button(row,'+',()=>{if(!ids.includes(id)){ids.push(id);draw();}}).setAttribute('aria-label','إضافة '+label(b));}
 }
 function move(id,step){const choices=candidates(actor()),selected=ids.filter(x=>choices.has(x)),j=selected.indexOf(id),other=selected[j+step];if(other){const a=ids.indexOf(id),b=ids.indexOf(other);[ids[a],ids[b]]=[ids[b],ids[a]];draw();}}
 d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove()},{once:true});draw();d.showModal();
}
function start(){
 makeRail();const h=$('home');if(h){homeObserver=new MutationObserver(schedule);homeObserver.observe(h,{childList:true,attributes:true,attributeFilter:['class','data-r415-view']});}
 // Only watch login/permission class changes and the active command source, never the whole document subtree.
 new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 root.addEventListener('pageshow',schedule);root.addEventListener('focus',schedule);document.addEventListener('visibilitychange',schedule);document.addEventListener('click',e=>{if(!$('home')?.classList.contains('active'))return;const a=actor();if(a?.sessionId!==session||e.target?.closest?.('#r407Commands,#r420StaffActions'))schedule();},true);
 root.addEventListener('resize',queueLayout,{passive:true});root.addEventListener('scroll',queueLayout,{passive:true});root.visualViewport?.addEventListener('resize',queueLayout,{passive:true});
 if(root.ResizeObserver){const ro=new ResizeObserver(queueLayout);const t=document.querySelector('header.top,.top');if(t)ro.observe(t);}
 render();
}
root.r427Favorites6=Object.freeze({refresh:schedule,stats:()=>({...stats})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
