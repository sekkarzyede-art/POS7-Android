(function(){'use strict';
const labels={r423SalesMonth:'مقارنة مبيعات الشهرين',r423SalesDay:'مقارنة مبيعات اليومين',r423Inventory:'رأس مال المخزون',r423Capital:'صافي رأس مال المتجر',r423Dormant:'رأس مال البضاعة المجمدة',r423CustomerBalance:'رصيد عميل',dailyCashPrint:'جردة النقدي اليومي',supplierBalancesPrint:'طباعة أرصدة الموردين',customerBalancesPrint:'طباعة أرصدة العملاء'};
function mount(){
 const header=document.querySelector('header.homeTop'),card=document.getElementById('r407Commands');if(!header||!card||header.dataset.r425Ready)return;
 header.dataset.r425Ready='1';header.id='r425Header';header.classList.add('r425-header');
 const picture=document.createElement('img');picture.id='r425HeaderArtwork';picture.src='r425-art/header.webp';picture.alt='متجر';picture.width=960;picture.height=324;picture.decoding='async';picture.draggable=false;header.prepend(picture);
 let badge=document.getElementById('pos7HeaderVersion');if(!badge){badge=document.createElement('span');badge.id='pos7HeaderVersion';header.append(badge);}badge.textContent='R425';badge.setAttribute('aria-label','إصدار البرنامج R425');
 for(const node of [...header.children])if(node!==picture&&node!==badge){node.style.setProperty('display','none','important');node.style.setProperty('visibility','hidden','important');node.style.setProperty('pointer-events','none','important');}
 // Keep the original user-switch operation accessible from the legacy home card screen, not from the banner.
 const back=document.getElementById('r415Back');if(back&&!document.getElementById('r425SwitchUser')){const b=document.createElement('button');b.id='r425SwitchUser';b.type='button';b.className='soft';b.textContent='تبديل المستخدم';b.onclick=()=>window.v250Switch();back.after(b);}
 for(const [id,label] of Object.entries(labels)){
  const b=card.querySelector('[data-command="'+id+'"]'),circle=b?.querySelector('.r407-circle');if(!b||!circle)continue;
  const img=document.createElement('img');img.src='r425-art/'+id+'.webp';img.width=240;img.height=180;img.alt='';img.loading='lazy';img.decoding='async';img.draggable=false;circle.replaceChildren(img);b.dataset.r425Art='1';b.lastElementChild.textContent=label;b.setAttribute('aria-label',label);b.title=label;
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
