(function(root){'use strict';
const $=id=>document.getElementById(id),actor=()=>root.v250CurrentActor?.(),manager=()=>actor()?.userId==='USR-SUPER-1';
let dbPromise,url='',ready=false,busy=false,pickerSession=null;
function authorized(s){return manager()&&s!=null&&actor()?.sessionId===s}
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('POS7_LOCAL_WALLPAPERS_V1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('images'))r.result.createObjectStore('images')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('storage blocked'))}).catch(e=>{dbPromise=null;throw e});return dbPromise}
async function read(){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('images','readonly'),r=t.objectStore('images').get('custom');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function write(blob){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('images','readwrite'),s=t.objectStore('images');if(blob)s.put(blob,'custom');else s.delete('custom');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('storage aborted'))})}

function refresh(){const layer=$('r427WallpaperLayer16');if(layer)layer.style.backgroundImage=url?'url("'+url+'")':'';if(url)document.documentElement.dataset.r427Wallpaper='custom';else delete document.documentElement.dataset.r427Wallpaper;
 const b=$('r427WallpaperButton16'),r=$('r427WallpaperReset16');if(b)b.disabled=!ready||busy;if(r)r.disabled=!ready||busy||!url;
}
function setImage(blob){const old=url;url=blob instanceof Blob&&blob.type.startsWith('image/')?URL.createObjectURL(blob):'';refresh();if(old)URL.revokeObjectURL(old)}

async function prepare(file){
 if(!file||file.size<=0||file.size>24*1024*1024)throw Error('اختر صورة بحجم لا يتجاوز 24 ميغابايت');
 const head=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const png=head.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>head[i]===v);
 const jpg=head[0]===255&&head[1]===216&&head[2]===255;
 const webp=head.length>=12&&String.fromCharCode(...head.slice(0,4))==='RIFF'&&String.fromCharCode(...head.slice(8,12))==='WEBP';
 if(!png&&!jpg&&!webp)throw Error('الصيغ المدعومة JPG وPNG وWebP فقط');
 const source=URL.createObjectURL(file),im=new Image();let canvas;
 try{im.src=source;await im.decode();const w=im.naturalWidth,h=im.naturalHeight;if(w<1||h<1||w*h>48000000)throw Error('أبعاد الصورة كبيرة جدًا');
 const scale=Math.min(1,1600/Math.max(w,h));canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('تعذر تجهيز الصورة');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height);
 let blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.82));if(!blob||blob.type!=='image/webp')blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.82));if(!blob||blob.size>2*1024*1024)throw Error('تعذر ضغط الصورة');return blob;
 }finally{URL.revokeObjectURL(source);if(canvas){canvas.width=1;canvas.height=1}}
}

async function importFile(file,s){if(!ready||busy||!file||!authorized(s))return;busy=true;refresh();try{const blob=await prepare(file);if(!authorized(s))return;await write(blob);setImage(blob);if(authorized(s))root.toast?.('تم اعتماد الخلفية')}catch(e){if(authorized(s))root.toast?.('تعذر اعتماد الصورة: '+(e.message||'خطأ في الملف'))}finally{busy=false;refresh()}}
async function reset(){const s=actor()?.sessionId;if(!ready||busy||!url||!authorized(s))return;busy=true;refresh();try{await write(null);setImage(null);if(authorized(s))root.toast?.('تم استعادة الخلفية الأصلية')}catch(e){if(authorized(s))root.toast?.('تعذر استعادة الخلفية الأصلية')}finally{busy=false;refresh()}}
function open(){const s=actor()?.sessionId,input=$('r427WallpaperFile16');if(!input||!ready||busy||!authorized(s))return;pickerSession=s;input.value='';input.click()}
function mount(card){const specs=[['r427WallpaperReset16','wallpaperReset','استعادة الخلفية الأصلية','↶',reset],['r427WallpaperButton16','wallpaper','تغيير الخلفية','▧',open]];
 for(const [id,command,label,glyph,handler] of specs){const old=$(id);if(!manager()){old?.remove();pickerSession=null;continue}if(!card||(old&&card.contains(old)))continue;old?.remove();const b=document.createElement('button');b.type='button';b.id=id;b.dataset.command=command;b.title=label;b.setAttribute('aria-label',label);const art=document.createElement('span');art.className='r407-circle';art.textContent=glyph;art.setAttribute('aria-hidden','true');const text=document.createElement('span');text.textContent=label;b.append(art,text);b.onclick=handler;card.append(b)}refresh()}
function start(){if(!$('r427WallpaperLayer16')){const l=document.createElement('div');l.id='r427WallpaperLayer16';l.setAttribute('aria-hidden','true');document.body.prepend(l)}if(!$('r427WallpaperFile16')){const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';input.id='r427WallpaperFile16';input.hidden=true;input.onchange=()=>{const f=input.files?.[0],s=pickerSession;pickerSession=null;input.value='';void importFile(f,s)};input.addEventListener('cancel',()=>{pickerSession=null});document.body.append(input)}read().then(setImage).catch(()=>{}).finally(()=>{ready=true;refresh()})}
root.r427Wallpaper16=Object.freeze({mount});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start()
})(window);
