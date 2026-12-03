(function(root){'use strict';
const $=id=>document.getElementById(id),actor=()=>root.v250CurrentActor?.(),admin=()=>actor()?.userId==='USR-SUPER-1';
let enabledSession=null,context=null,busy=false;
const labels={countMain:'جرد الصندوق الكبير',countCashier:'جرد الكاشيير',deliveryToggle:'ديليفري'};
function isHome(){return !!$('home')?.classList.contains('active');}
function canCash(){return admin()&&isHome()&&root.v250Can?.('cash')===true&&!(typeof pos391Private!=='undefined'&&pos391Private);}
function active(){return !!(admin()&&enabledSession&&actor()?.sessionId===enabledSession);}
function syncDelivery(){
 if(!active())enabledSession=null;
 const b=$('r407Commands')?.querySelector('[data-command="deliveryToggle"]'),on=active();
 if(b){if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));b.title='ديليفري — '+(on?'مفعّل':'غير مفعّل');b.setAttribute('aria-label',b.title);}
 const tile=$('saleDeliveryTile');if(tile&&on)tile.setAttribute('aria-pressed','true');
}
function setDelivery(value){if(!admin())return false;enabledSession=value?actor()?.sessionId:null;const tile=$('saleDeliveryTile');tile?.setAttribute('aria-pressed',String(!!value));syncDelivery();return active();}
function consume(){if(active())setDelivery(false);}
function el(p,t,txt){const n=document.createElement(t);if(txt!=null)n.textContent=txt;p.append(n);return n;}
function close(){context=null;$('r427Cash2Preview')?.remove();}
function reset(){enabledSession=null;close();$('saleDeliveryTile')?.setAttribute('aria-pressed','false');syncDelivery();}
function alive(){return !!(context&&canCash()&&actor()?.sessionId===context.session);}
const money=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toFixed(2);
function render(r){
 close();const p=el(document.body,'aside');p.id='r427Cash2Preview';p.dir='rtl';p.setAttribute('role','region');p.setAttribute('aria-label',r.title);
 context={scope:r.scope,session:actor()?.sessionId,report:r};
 const head=el(p,'header');el(head,'strong',r.title);const x=el(head,'button','×');x.type='button';x.onclick=close;
 el(p,'p',r.displayDay+' · '+r.displayTime+' — جميع القيم بالدولار');
 const totals=el(p,'div');totals.className='r427Cash2Totals';
 for(const [name,value] of root.r427Cash2.summary(r)){const item=el(totals,'div');el(item,'span',name);el(item,'b',money(value)).dir='ltr';}
 if(r.estimated)el(p,'p','بعض أسعار الصرف التاريخية غير متاحة؛ استُخدم سعر الصرف الحالي عند الحاجة.');
 el(p,'p','اضغط الأيقونة نفسها مرة ثانية لطباعة الكشف.');
 const print=el(p,'button','طباعة Bluetooth');print.type='button';print.className='primary';print.onclick=()=>press(r.scope);
 const table=el(p,'table');const tr=el(table,'tr');el(tr,'th','الحركة');el(tr,'th','المبلغ');
 for(const row of r.rows){const a=el(table,'tr');el(a,'td',[row.label,row.party,row.ref].filter(Boolean).join(' · '));el(a,'td',money(row.cents)).dir='ltr';}
 if(!r.rows.length)el(p,'p','لا توجد حركة نقدية اليوم.');
}
function fingerprint(r){return JSON.stringify([r.displayDay,r.opening,r.incoming,r.outgoing,r.balance,r.valuation,r.estimated,r.rows]);}
async function press(scope){
 if(!canCash()||busy)return false;
 try{const r=root.r427Cash2.snapshot(state,new Date(),scope);if(!alive()||context.scope!==scope){render(r);return true;}
 if(fingerprint(r)!==fingerprint(context.report)){render(r);toast('تغيرت الحركة؛ راجع الكشف ثم اضغط للطباعة');return false;}
 const session=context.session;busy=true;try{if(!alive()||actor()?.sessionId!==session)return false;const ok=await root.pos397SendCashReceipt(r);if(ok&&context?.session===session)close();return !!ok;}finally{busy=false;}
 }catch(e){close();toast(e.message||'تعذر جرد الصندوق');return false;}
}
function art(id){
 const defs='<defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7fbff"/><stop offset=".45" stop-color="#aabed0"/><stop offset="1" stop-color="#4a6683"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#8bc9ff"/><stop offset="1" stop-color="#18487e"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff1ab"/><stop offset="1" stop-color="#c18b28"/></linearGradient></defs>';
 let body='';
 if(id==='countMain')body='<rect x="32" y="11" width="110" height="110" rx="14" fill="url(#m)" stroke="#314b69" stroke-width="3"/><rect x="43" y="22" width="88" height="88" rx="9" fill="url(#b)" stroke="#26466b" stroke-width="3"/><circle cx="94" cy="66" r="25" fill="url(#m)" stroke="#2b4e75" stroke-width="3"/><path d="M94 43v46m-23-23h46m-40-17 34 34m0-34-34 34" stroke="#284661" stroke-width="5"/><rect x="48" y="47" width="8" height="37" rx="4" fill="#eaf5ff"/><circle cx="139" cy="99" r="23" fill="url(#g)" stroke="#b7852f" stroke-width="2"/><text x="139" y="108" text-anchor="middle" font-size="27" font-weight="bold" fill="#765016">$</text>';
 if(id==='countCashier')body='<rect x="39" y="9" width="90" height="59" rx="7" fill="url(#m)" stroke="#304e70" stroke-width="3"/><rect x="48" y="17" width="72" height="41" rx="3" fill="#194779"/><path d="M58 43h15V29H58zm22 0h15V25H80zm22 0h9V21h-9z" fill="#76dcaa"/><rect x="73" y="65" width="24" height="12" rx="3" fill="#64788e"/><rect x="17" y="76" width="142" height="39" rx="8" fill="url(#b)" stroke="#253d60" stroke-width="3"/><rect x="24" y="92" width="128" height="29" rx="5" fill="#e8f0f9" stroke="#5e7793"/><path d="M66 94v25m42-25v25" stroke="#657b90" stroke-width="3"/><rect x="32" y="99" width="26" height="13" rx="2" fill="#84ba83"/><rect x="75" y="99" width="25" height="13" rx="2" fill="#dfac92"/><circle cx="129" cy="108" r="10" fill="url(#g)"/>';
 if(id==='deliveryToggle')body='<rect x="12" y="27" width="92" height="66" rx="9" fill="url(#b)" stroke="#294a70" stroke-width="3"/><path d="M104 44h28l29 29v20h-57z" fill="url(#m)" stroke="#365571" stroke-width="3"/><path d="M111 50h17l20 19h-37z" fill="#e5f6ff"/><rect x="34" y="39" width="45" height="39" rx="4" fill="url(#g)"/><path d="M52 39h10v39" fill="#ffe8ad"/><circle cx="40" cy="98" r="16" fill="#223a52"/><circle cx="40" cy="98" r="7" fill="#b8c9d9"/><circle cx="130" cy="98" r="16" fill="#223a52"/><circle cx="130" cy="98" r="7" fill="#b8c9d9"/>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 132">'+defs+'<ellipse cx="88" cy="124" rx="73" ry="5" fill="#9aacc0" opacity=".4"/>'+body+'</svg>');
}
function mount(card){
 if(!card)return;
 if(!admin()){for(const id of Object.keys(labels))card.querySelector('[data-command="'+id+'"]')?.remove();reset();return;}
 for(const [id,label] of Object.entries(labels)){
  if(card.querySelector('[data-command="'+id+'"]'))continue;
  const b=el(card,'button');b.type='button';b.dataset.command=id;b.title=label;b.setAttribute('aria-label',label);
  const c=el(b,'span');c.className='r407-circle';const img=el(c,'img');img.src=art(id);img.alt='';img.width=176;img.height=132;img.decoding='async';img.draggable=false;el(b,'span',label);
  b.onclick=()=>{if(!admin())return;if(id==='deliveryToggle'){const on=setDelivery(!active());toast(on?'تم تفعيل الديليفري':'تم إلغاء الديليفري');}else press(id==='countMain'?'main':'cashier');};
 }
 syncDelivery();
}
function check(){if(context&&!alive())close();if(!active()&&enabledSession){enabledSession=null;const tile=$('saleDeliveryTile');tile?.setAttribute('aria-pressed','false');syncDelivery();}}
function start(){const h=$('home');if(h)new MutationObserver(check).observe(h,{attributes:true,attributeFilter:['class','data-r415-view']});new MutationObserver(check).observe(document.documentElement,{attributes:true,attributeFilter:['class']});document.addEventListener('click',check,true);document.addEventListener('visibilitychange',check);root.addEventListener('pageshow',check);}
root.r427Next=Object.freeze({mount,deliveryActive:active,setDelivery,consume,press,close,reset});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
