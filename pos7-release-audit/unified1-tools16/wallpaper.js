(function(root){'use strict';
const $=id=>document.getElementById(id),actor=()=>root.v250CurrentActor?.(),manager=()=>actor()?.userId==='USR-SUPER-1';
let dbPromise, url='', ready=false,busy=false,session=null;
function authorized(s){return manager()&&s!=null&&actor()?.sessionId===s}
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('POS7_LOCAL_WALLPAPERS_V1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('images'))r.result.createObjectStore('images')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('storage blocked'))}).catch(e=>{dbPromise=null;throw e});return dbPromise}
async function read(){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('images','readonly'),r=t.objectStore('images').get('custom');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function write(blob){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('images','readwrite'),s=t.objectStore('images');if(blob)s.put(blob,'custom');else s.delete('custom');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('storage aborted'))})}
function refresh(){const layer=$('r427WallpaperLayer16');if(layer)layer.style.backgroundImage=url?'url("'+url+'")':'';if(url)document.documentElement.dataset.r427Wallpaper='custom';else delete document.documentElement.dataset.r427Wallpaper;
 const d=$('r427WallpaperPicker16');if(!d)return;
 const im=$('r427WallpaperPreview16');if(url){if(im.src!==url)im.src=url;im.hidden=false}else{im.removeAttribute('src');im.hidden=true}
 $('r427WallpaperImport16').disabled=!ready||busy;
 $('r427WallpaperReset16').disabled=!ready||busy||!url;$('r427WallpaperClose16').disabled=busy;
 $('r427WallpaperStatus16').textContent=busy?'جارٍ حفظ الخلفية…':!ready?'جارٍ قراءة الخلفية…':url?'الخلفية الحالية محفوظة على الجهاز':'اختر أي صورة من الجهاز (JPG أو PNG أو WebP).';
}
function setImage(blob){const old=url;url=blob instanceof Blob&&blob.type.startsWith('image/')?URL.createObjectURL(blob):'';refresh();if(old)URL.revokeObjectURL(old)}
function close(){const d=$('r427WallpaperPicker16');if(d?.open)d.close();session=null}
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
async function importFile(file,s){
 if(!ready||busy||!file||!authorized(s))return;busy=true;refresh();
 try{const blob=await prepare(file);if(!authorized(s))return;await write(blob);setImage(blob);if(authorized(s)){root.toast?.('تم اعتماد الخلفية')}}
 catch(e){if(authorized(s))root.toast?.('تعذر اعتماد الصورة: '+(e.message||'خطأ في الملف'))}
 finally{busy=false;refresh()}
}
async function reset(){const s=session;if(!ready||busy||!authorized(s))return;busy=true;refresh();try{await write(null);setImage(null);if(authorized(s))root.toast?.('تم استعادة الخلفية الأصلية')}catch(e){if(authorized(s))root.toast?.('تعذر استعادة الخلفية الأصلية')}finally{busy=false;refresh()}}
function open(){if(!manager()||busy)return;session=actor()?.sessionId;if(!authorized(session))return;
 let d=$('r427WallpaperPicker16');if(!d){d=document.createElement('dialog');d.id='r427WallpaperPicker16';d.dir='rtl';d.setAttribute('aria-label','تغيير الخلفية');
 const title=document.createElement('h3');title.textContent='تغيير الخلفية';d.append(title);
 const status=document.createElement('p');status.id='r427WallpaperStatus16';status.setAttribute('role','status');d.append(status);
 const preview=document.createElement('img');preview.id='r427WallpaperPreview16';preview.alt='الخلفية الحالية';preview.hidden=true;d.append(preview);
 const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';input.id='r427WallpaperFile16';input.hidden=true;input.onchange=()=>{const f=input.files?.[0],s=session;input.value='';void importFile(f,s)};d.append(input);
 for(const [id,label,handler] of [['r427WallpaperImport16','اختيار صورة من الجهاز',()=>{if(authorized(session)&&ready&&!busy)input.click()}],['r427WallpaperReset16','استعادة الخلفية الأصلية',reset],['r427WallpaperClose16','إغلاق',close]]){const b=document.createElement('button');b.id=id;b.type='button';b.textContent=label;b.onclick=handler;d.append(b)}
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.addEventListener('close',()=>{if(!d.open)session=null});document.body.append(d)
 }refresh();if(!d.open)d.showModal()
}
function mount(card){const existing=$('r427WallpaperButton16');if(!manager()){existing?.remove();close();return}if(!card||(existing&&card.contains(existing)))return;existing?.remove();
 const b=document.createElement('button');b.type='button';b.id='r427WallpaperButton16';b.dataset.command='wallpaper';b.title='تغيير الخلفية';b.setAttribute('aria-label','تغيير الخلفية');
 const art=document.createElement('span');art.className='r407-circle';art.setAttribute('aria-hidden','true');art.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 132"><rect x="25" y="15" width="126" height="102" rx="13" fill="#e4e9ee" stroke="#385d83" stroke-width="4"/><circle cx="118" cy="44" r="13" fill="#efb94c"/><path d="M29 104l39-45 25 29 15-17 39 38H29z" fill="#477a92"/><path d="M30 104l38-45 25 29-13 16z" fill="#74b0aa"/></svg>';const label=document.createElement('span');label.textContent='تغيير الخلفية';b.append(art,label);b.onclick=open;card.append(b)
}
function start(){if(!$('r427WallpaperLayer16')){const l=document.createElement('div');l.id='r427WallpaperLayer16';l.setAttribute('aria-hidden','true');document.body.prepend(l)}
 read().then(setImage).catch(()=>{}).finally(()=>{ready=true;refresh()});
 // Do not close on home rerender or native file picker focus transitions. Guard every privileged action instead.
}
root.r427Wallpaper16=Object.freeze({mount,close});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start()
})(window);
