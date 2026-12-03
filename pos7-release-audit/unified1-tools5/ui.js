(function(root){'use strict';
const $=id=>document.getElementById(id),actor=()=>root.v250CurrentActor?.(),manager=()=>actor()?.userId==='USR-SUPER-1';
function bind(panel,handle,get,set){
 const fit=()=>{if(!panel.isConnected||!panel.getClientRects().length)return;const v=root.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight,l=v?.offsetLeft||0,t=v?.offsetTop||0;
 panel.style.maxWidth=Math.max(0,w-16)+'px';panel.style.maxHeight=Math.max(0,h-16)+'px';const r=panel.getBoundingClientRect(),p=get()||{x:l+(w-r.width)/2,y:t+(h-r.height)/2};
 panel.style.left=Math.max(l+8,Math.min(l+w-r.width-8,p.x))+'px';panel.style.top=Math.max(t+8,Math.min(t+h-r.height-8,p.y))+'px';};
 let drag=null;handle.style.touchAction='none';handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button,input,select'))return;const r=panel.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};handle.setPointerCapture(e.pointerId);e.preventDefault()});
 handle.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;set({x:e.clientX-drag.x,y:e.clientY-drag.y});fit()});for(const type of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(type,()=>{drag=null;});
 fit();requestAnimationFrame(fit);return fit;
}
root.r427Float5={bind};function refit(){const p=$('r427Cash2Preview');if(!p)return;const v=root.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight,l=v?.offsetLeft||0,t=v?.offsetTop||0; p.style.maxWidth=Math.max(0,w-16)+'px';p.style.maxHeight=Math.max(0,h-16)+'px';const r=p.getBoundingClientRect();p.style.left=Math.max(l+8,Math.min(l+w-r.width-8,r.left))+'px';p.style.top=Math.max(t+8,Math.min(t+h-r.height-8,r.top))+'px';}
root.addEventListener('resize',refit,{passive:true});root.visualViewport?.addEventListener('resize',refit,{passive:true});root.visualViewport?.addEventListener('scroll',refit,{passive:true});
const KEY='POS7_PROFIT_PIN_TOOLS5',enc=new TextEncoder();let pinOpen=null;
function hex(a){return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function derive(pin,salt){if(!crypto?.subtle)throw Error('تعذر استخدام التشفير الآمن');const k=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array(salt.match(/../g).map(x=>parseInt(x,16))),iterations:210000},k,256)))}
async function matches(pin){const raw=localStorage.getItem(KEY);if(raw===null)return pin==='1212';const v=JSON.parse(raw);if(v?.v!==1||!/^[a-f0-9]{32}$/.test(v.salt)||!/^[a-f0-9]{64}$/.test(v.digest))return false;const got=await derive(pin,v.salt);let diff=0;for(let i=0;i<got.length;i++)diff|=got.charCodeAt(i)^v.digest.charCodeAt(i);return diff===0;}
function dialog(change,session){if(pinOpen)return Promise.resolve(false);if(change&&!manager())return Promise.resolve(false);
 return new Promise(resolve=>{const d=document.createElement('dialog');d.id='r427Profit5Dialog';d.dir='rtl';document.body.append(d);pinOpen=d;
 const add=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;d.append(n);return n};
 const title=add('h3',change?'تغيير كلمة سر الأرباح':'🔒 عرض الأرباح');
 const fields=(change?['كلمة السر القديمة','كلمة السر الجديدة','تأكيد كلمة السر الجديدة']:['كلمة السر']).map(text=>{const l=add('label',text);const i=add('input');i.type='password';i.autocomplete='off';i.setAttribute('aria-label',text);return i});
 const status=add('p');status.className='r427PinStatus';status.setAttribute('role','status');const actions=add('div');actions.className='r427PinActions';
 const save=document.createElement('button'),cancel=document.createElement('button');save.type=cancel.type='button';save.textContent=change?'حفظ':'دخول';cancel.textContent='إلغاء';actions.append(save,cancel);
 let busy=false,done=false;function finish(ok){if(done)return;done=true;pinOpen=null;d.remove();resolve(ok);}
 cancel.onclick=()=>finish(false);d.addEventListener('cancel',e=>{e.preventDefault();finish(false)});
 save.onclick=async()=>{if(busy||done)return;busy=true;save.disabled=true;try{
 if(!session||actor()?.sessionId!==session||(change&&!manager()))return finish(false);
 if(!await matches(fields[0].value)){status.textContent='كلمة السر غير صحيحة';return;}
 if(done||actor()?.sessionId!==session||(change&&!manager()))return finish(false);
 if(change){const pin=fields[1].value;if(pin.length<4||pin.length>64||pin!==fields[2].value){status.textContent='أدخل كلمة سر من 4 إلى 64 حرفًا وتأكيدًا مطابقًا';return;}
 const salt=hex(crypto.getRandomValues(new Uint8Array(16))),digest=await derive(pin,salt);if(done||actor()?.sessionId!==session||!manager())return finish(false);localStorage.setItem(KEY,JSON.stringify({v:1,salt,digest}));toast('تم تغيير كلمة سر الأرباح');}
 finish(true);
 }catch(e){status.textContent=e.message||'تعذر التحقق';}finally{busy=false;save.disabled=false;}};
 d.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();save.click()}});d.showModal();fields[0].focus();
 });
}
root.r427Profit5={ask:session=>dialog(false,session)};
function settings(){const p=$('saleSettingsPage');if(!p)return;let b=$('r427Profit5Settings');if(!b){b=document.createElement('button');b.id='r427Profit5Settings';b.type='button';b.className='soft';b.textContent='🔒 تغيير كلمة سر الأرباح';b.onclick=()=>{if(manager())dialog(true,actor()?.sessionId)};p.append(b)}b.hidden=!manager();}
function price(cost,margin=10){return Math.ceil(Math.max(0,Number(cost))*(1+Math.max(10,Number(margin)||10)/100)*100-1e-8)/100}
const val=id=>String($(id)?.value??'').trim(),num=id=>typeof nv==='function'?nv(val(id)):Number(val(id));
function fail(msg,id){toast(msg);const e=$(id);e?.focus();e?.scrollIntoView({block:'nearest'});return false}
function validate(prefix){
 const name=val(prefix+'Name'),barcode=val(prefix+'Barcode'),cost=num(prefix+'Cost'),sell=num(prefix+'Sell'),pieces=num(prefix+'PiecesPerBox');
 if(!name)return fail('اسم الصنف إلزامي',prefix+'Name');if(!barcode)return fail('الباركود إلزامي',prefix+'Barcode');
 if(!Number.isFinite(cost)||cost<=0)return fail('سعر التكلفة إلزامي وأكبر من صفر',prefix+'Cost');
 if(!Number.isSafeInteger(pieces)||pieces<=0)return fail('عدد القطع إلزامي ويجب أن يكون صحيحًا أكبر من صفر',prefix+'PiecesPerBox');
 if(!Number.isFinite(sell)||sell+1e-8<price(cost))return fail('سعر البيع الأول يجب ألا يقل عن '+price(cost).toFixed(2)+' دولار (ربح 10% من التكلفة)',prefix+'Sell');
 if(prefix==='p'){
 const products=state.products||[],same=products.filter(p=>normalizeBarcode(p.barcode)===normalizeBarcode(barcode)),names=products.filter(p=>String(p.name||'').trim().toLowerCase()===name.toLowerCase());
 if(same.length>1||names.some(p=>normalizeBarcode(p.barcode)!==normalizeBarcode(barcode))||same.some(p=>String(p.name||'').trim().toLowerCase()!==name.toLowerCase()))return fail('الاسم أو الباركود مرتبط بصنف آخر',prefix+'Barcode');
 }
 return true;
}
function checkNewRows(rows,products){for(const r of rows||[]){if((products||[]).some(p=>normalizeBarcode(p.barcode)===normalizeBarcode(r.barcode)))continue;if(!String(r.name||'').trim()||!String(r.barcode||'').trim()||!(Number(r.cost)>0)||!Number.isSafeInteger(Number(r.piecesPerBox))||Number(r.piecesPerBox)<=0||!(Number(r.sell)+1e-8>=price(r.cost))){toast('راجع بيانات الصنف الجديد: '+r.name+' — الحقول إلزامية والربح 10% على الأقل');return false;}}return true;}
root.r427Product5={price,validate,checkNewRows};
function arrange(id,prefix){const modal=$(id),box=modal?.querySelector('.modalbox'),actions=modal?.querySelector('.pos182-left-actions');if(!box||!actions)return;
 // Preserve original elements and their handlers; one scrollable body and fixed footer.
 const shell=document.createElement('div');shell.className='r427Product5Shell';const head=document.createElement('header');head.textContent='بيانات الصنف';shell.append(head,box,actions);modal.append(shell);let position=null;
 const fit=root.r427Float5.bind(shell,head,()=>position,v=>position=v);
 const resize=()=>{if(modal.classList.contains('show'))fit();};
 root.addEventListener('resize',resize,{passive:true});root.visualViewport?.addEventListener('resize',resize,{passive:true});root.visualViewport?.addEventListener('scroll',resize,{passive:true});
 new MutationObserver(()=>{if(!modal.classList.contains('show')){position=null;shell.style.left='';shell.style.top='';}else{fit();requestAnimationFrame(fit);}}).observe(modal,{attributes:true,attributeFilter:['class']});
 for(const suffix of ['Name','Barcode','Cost','Sell','PiecesPerBox'])$(prefix+suffix)?.setAttribute('required','');
 for(const suffix of ['Cost','Margin','Sell'])$(prefix+suffix)?.addEventListener('input',()=>{
 if(prefix==='m'&&typeof editingProductId!=='undefined'&&editingProductId)return;
 const c=num(prefix+'Cost'),s=$(prefix+'Sell'),m=$(prefix+'Margin');if(!(c>0)||!s||!m)return;
 if(suffix!=='Sell'&&(!val(prefix+'Sell')||num(prefix+'Sell')<price(c)||suffix==='Margin'))s.value=price(c,num(prefix+'Margin'));
 if(suffix!=='Sell'&&num(prefix+'Margin')<10)m.value='10';
 });
}
function start(){settings();const p=$('saleSettingsPage');if(p)new MutationObserver(settings).observe(p,{attributes:true,attributeFilter:['class']});arrange('productModal','m');arrange('purchaseNewProductModal','p');}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
