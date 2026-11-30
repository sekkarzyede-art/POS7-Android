(function(){'use strict';
const $=id=>document.getElementById(id);
function show(view,focus){
 const home=$('home');if(!home?.classList.contains('active'))return false;
 home.dataset.r415View=view;
 window.scrollTo(0,0);
 if(focus){const target=view==='cards'?$('r415Back'):home.querySelector('[data-command="homeCards"]');target?.focus({preventScroll:true});}
 return true;
}
function mount(){
 window.pos414MountCommands();
 const card=$('r407Commands'),home=$('home');
 if(!card||!home||card.querySelector('[data-command="homeCards"]'))return;
 const row=card.querySelector('.r407-row');if(!row)return;
 const b=document.createElement('button');b.type='button';b.dataset.command='homeCards';b.title='الرئيسية';b.setAttribute('aria-label','الرئيسية');
 const icon=document.createElement('span');icon.className='r407-circle';icon.setAttribute('aria-hidden','true');
 const label=document.createElement('span');label.textContent='الرئيسية';b.append(icon,label);
 b.onclick=()=>show('cards',true);
 row.prepend(b);
 card.querySelector('h3')?.remove();
 card.setAttribute('aria-label','الأوامر');
 const back=$('r415Back');back.onclick=()=>show('commands',true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
