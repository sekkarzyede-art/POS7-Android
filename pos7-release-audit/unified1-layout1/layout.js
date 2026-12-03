(function(root){'use strict';
const manager=()=>root.v250CurrentActor?.()?.userId==='USR-SUPER-1';
const art='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 132"><defs><linearGradient id="p" x2="0" y2="1"><stop stop-color="#f0f6ff"/><stop offset="1" stop-color="#607d9b"/></linearGradient></defs><ellipse cx="87" cy="121" rx="69" ry="6" fill="#cad6e3"/><rect x="18" y="35" width="140" height="76" rx="14" fill="url(#p)" stroke="#294c6d" stroke-width="2"/><rect x="47" y="9" width="82" height="55" rx="3" fill="#fff" stroke="#91a3b8"/><path d="M59 25h57M59 35h41" stroke="#9aadc1" stroke-width="4"/><path d="M36 78h105" stroke="#385674" stroke-width="8"/><rect x="43" y="83" width="89" height="39" rx="3" fill="#fff" stroke="#9baec2"/><path d="M54 96h49M54 106h37" stroke="#8ca1b8" stroke-width="4"/><circle cx="140" cy="53" r="5" fill="#18a56c"/></svg>');
function mount(card){
 if(!card||!manager())return;
 const due=card.querySelector('button[data-command="dueDates"]');
 if(due&&!card.querySelector('[data-command="dueDatesSupplier"]')){
  const b=due.cloneNode(true);b.removeAttribute('id');b.dataset.command='dueDatesSupplier';b.classList.remove('r413-pressed','r413-selected');
  b.onclick=()=>{if(!manager()||root.v250Can?.('sales')!==true||root.v250Can?.('purchase')!==true)return;root.pos7OpenDueNotifications('purchase');};
  card.append(b);
 }
 if(!card.querySelector('[data-command="printerCard"]')){
  const b=document.createElement('button');b.type='button';b.dataset.command='printerCard';b.title='بطاقة الطابعة';b.setAttribute('aria-label','بطاقة الطابعة');
  const c=document.createElement('span');c.className='r407-circle';c.setAttribute('aria-hidden','true');const img=document.createElement('img');img.src=art;img.alt='';img.width=176;img.height=132;img.decoding='async';img.draggable=false;c.append(img);const t=document.createElement('span');t.textContent='بطاقة الطابعة';b.append(c,t);
  b.onclick=()=>{if(manager())root.pos408OpenSettings();};card.append(b);
 }
}
root.r427Layout1=Object.freeze({mount});
})(window);
