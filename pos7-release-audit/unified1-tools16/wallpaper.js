(function(root){'use strict';
const $=id=>document.getElementById(id),key='pos7.r427.wallpaper.v1',ids=['dark','light'],names={dark:'كحلي — أزرق وأخضر',light:'أبيض — فضي ورمادي'};
const actor=()=>root.v250CurrentActor?.(),manager=()=>actor()?.userId==='USR-SUPER-1';
let choice='',session=null,urls={},ready=false,busy=false,dbPromise=null;
try{const x=localStorage.getItem(key);if(ids.includes(x))choice=x;}catch(e){}
function db(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('POS7_LOCAL_WALLPAPERS_V1',1);r.onupgradeneeded=()=>r.result.createObjectStore('images');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('storage blocked'));}).catch(e=>{dbPromise=null;throw e});
 return dbPromise;
}
async function load(){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('images','readonly'),r=t.objectStore('images').get('pair');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function store(pair){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('images','readwrite');t.objectStore('images').put(pair,'pair');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('storage aborted'));});}
function refresh(){
 const layer=$('r427WallpaperLayer16'),active=ids.includes(choice)&&urls[choice];
 if(layer){layer.style.backgroundImage=active?'url("'+urls[choice]+'")':'';}
 if(active)document.documentElement.dataset.r427Wallpaper=choice;else delete document.documentElement.dataset.r427Wallpaper;
 const d=$('r427WallpaperPicker16');if(!d)return;
 for(const b of d.querySelectorAll('[data-wallpaper]')){const u=urls[b.dataset.wallpaper],img=b.querySelector('img');b.disabled=!u||busy;b.setAttribute('aria-pressed',String(!!u&&choice===b.dataset.wallpaper));if(u){if(img.src!==u)img.src=u;img.hidden=false;}else{img.removeAttribute('src');img.hidden=true;}}
 $('r427WallpaperStatus16').textContent=busy?'جارٍ حفظ الصورتين…':!ready?'جارٍ قراءة الخلفيات…':urls.dark&&urls.light?'اختر إحدى الخلفيتين':'استورد ملف خلفيات المتجر مرة واحدة لإظهار الصورتين.';
 $('r427WallpaperImport16').disabled=busy;
}
function setPair(pair){
 if(!pair||!ids.every(k=>pair[k] instanceof Blob&&pair[k].type==='image/webp'))return false;
 const old=urls;urls={dark:URL.createObjectURL(pair.dark),light:URL.createObjectURL(pair.light)};refresh();for(const u of Object.values(old))URL.revokeObjectURL(u);return true;
}
function close(){const d=$('r427WallpaperPicker16');if(d?.open)d.close();session=null;}
function authorized(s){return manager()&&actor()?.sessionId===s&&s!=null;}
function choose(v){if(!authorized(session)){close();return;}if(v&&!urls[v])return;choice=ids.includes(v)?v:'';try{if(choice)localStorage.setItem(key,choice);else localStorage.removeItem(key)}catch(e){root.toast?.('تعذر حفظ اختيار الخلفية');}refresh();close();}
async function decode(v){
 if(typeof v!=='string'||v.length>1400000||!v.length)throw Error('حجم الصورة غير صالح');
 const s=atob(v),b=Uint8Array.from(s,c=>c.charCodeAt(0));
 if(b.length<20||b.length>1048576||String.fromCharCode(...b.slice(0,4))!=='RIFF'||String.fromCharCode(...b.slice(8,12))!=='WEBP')throw Error('صيغة الصورة غير صالحة');
 const blob=new Blob([b],{type:'image/webp'}),u=URL.createObjectURL(blob),im=new Image();
 try{im.src=u;await im.decode();if(im.naturalWidth!==941||im.naturalHeight!==1672)throw Error('أبعاد الصورة غير مطابقة');}finally{URL.revokeObjectURL(u);}
 return blob;
}
async function importFile(file,s){
 if(!file||busy||!authorized(s))return;
 busy=true;refresh();
 try{
  if(file.size>3000000)throw Error('الملف كبير جدًا');
  const o=JSON.parse(await file.text());if(o.format!=='POS7-wallpaper-v1')throw Error('اختر ملف خلفيات المتجر المخصص');
  const pair={dark:await decode(o.dark),light:await decode(o.light)};
  if(!authorized(s))return;
  await store(pair);setPair(pair);root.toast?.('تم حفظ الخلفيتين على الجهاز');
 }catch(e){if(authorized(s))root.toast?.('تعذر استيراد الخلفيات: '+(e.message||'خطأ في الملف'));}
 finally{busy=false;ready=true;refresh();}
}
function open(){if(!manager())return;session=actor()?.sessionId;
 let d=$('r427WallpaperPicker16');if(!d){
  d=document.createElement('dialog');d.id='r427WallpaperPicker16';d.dir='rtl';d.setAttribute('aria-label','تغيير الخلفية');
  const title=document.createElement('h3');title.textContent='تغيير الخلفية';d.append(title);
  const status=document.createElement('p');status.id='r427WallpaperStatus16';status.setAttribute('role','status');d.append(status);
  const grid=document.createElement('div');grid.className='r427WallpaperChoices16';
  for(const k of ids){const b=document.createElement('button');b.type='button';b.dataset.wallpaper=k;const img=document.createElement('img');img.alt='';img.width=941;img.height=1672;img.hidden=true;const text=document.createElement('span');text.textContent=names[k];b.append(img,text);b.onclick=()=>choose(k);grid.append(b);}d.append(grid);
  const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.id='r427WallpaperFile16';file.hidden=true;file.onchange=()=>{const f=file.files?.[0];file.value='';void importFile(f,session);};d.append(file);
  const imp=document.createElement('button');imp.type='button';imp.id='r427WallpaperImport16';imp.textContent='استيراد الخلفيتين مرة واحدة';imp.onclick=()=>{if(authorized(session))file.click();};d.append(imp);
  const actions=document.createElement('div');actions.className='r427WallpaperActions16';
  for(const [label,handler] of [['استعادة الخلفية الأصلية',()=>choose('')],['إلغاء',close]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=handler;actions.append(b);}d.append(actions);d.addEventListener('close',()=>{session=null;});document.body.append(d);
 }refresh();if(!d.open)d.showModal();
}
function mount(card){
 const existing=$('r427WallpaperButton16');if(!manager()){existing?.remove();close();return;}if(!card||(existing&&card.contains(existing)))return;existing?.remove();
 const b=document.createElement('button');b.type='button';b.id='r427WallpaperButton16';b.dataset.command='wallpaper';b.title='تغيير الخلفية';b.setAttribute('aria-label','تغيير الخلفية');
 const art=document.createElement('span');art.className='r407-circle';art.textContent='▧';art.setAttribute('aria-hidden','true');const label=document.createElement('span');label.textContent='تغيير الخلفية';b.append(art,label);b.onclick=open;card.append(b);
}
function start(){
 if(!$('r427WallpaperLayer16')){const layer=document.createElement('div');layer.id='r427WallpaperLayer16';layer.setAttribute('aria-hidden','true');document.body.prepend(layer);}
 const h=$('home');if(h)new MutationObserver(()=>{if(!h.classList.contains('active')||!manager())close();}).observe(h,{attributes:true,attributeFilter:['class','data-r415-view']});
 load().then(setPair).catch(()=>{}).finally(()=>{ready=true;refresh();});
}
root.r427Wallpaper16=Object.freeze({mount,close});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
