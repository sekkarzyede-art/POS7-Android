(function(root){'use strict';
const $=id=>document.getElementById(id),actor=()=>root.v250CurrentActor?.(),admin=()=>actor()?.userId==='USR-SUPER-1',home=()=>$('home'),name='محفظة المالك';
let armed=null,timer=0;
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
function clear(){if(timer)clearTimeout(timer);timer=0;if(armed){const b=armed.button;b.querySelector('.r427WalletValue14')?.replaceChildren();delete b.dataset.walletPreview;b.title=name;b.setAttribute('aria-label',name);}armed=null;}
function click(b){
 if(!admin()||!home()?.classList.contains('active')||!b.isConnected){clear();return;}
 const a=actor(),second=armed?.button===b&&armed.session===a.sessionId&&performance.now()<armed.until;
 clear();
 if(second){root.openPage('ownerWalletPage');return;}
 try{
  const s=root.r427WalletCash14(),fx=Number(state.fxRate);
  if(!Number.isFinite(s.usd)||!Number.isFinite(s.lbp)||!(fx>0&&Number.isFinite(fx)))throw Error('رصيد أو سعر صرف غير متاح');
  const text=money(s.usd+s.lbp/fx);
  const v=b.querySelector('.r427WalletValue14');v.textContent=text;v.title=money(s.usd)+' USD + '+s.lbp.toLocaleString('en-US')+' ل.ل';
  b.dataset.walletPreview='1';b.title=name+' — '+text;b.setAttribute('aria-label',b.title+' — اضغط مرة ثانية لفتح المحفظة');
  armed={button:b,session:a.sessionId,until:performance.now()+3000};timer=setTimeout(clear,3000);
 }catch(e){clear();root.toast?.('تعذر قراءة نقد المحفظة');}
}
function mount(card){
 if(!card)return;
 const old=$('r427WalletQuick14');
 if(!admin()){clear();old?.remove();return;}
 if(old&&card.contains(old))return;
 old?.remove();
 const b=document.createElement('button');b.type='button';b.id='r427WalletQuick14';b.dataset.command='quickWallet';b.title=name;b.setAttribute('aria-label',name);
 const art=document.createElement('span');art.className='r407-circle r427WalletArt14';art.textContent='💼';art.setAttribute('aria-hidden','true');
 const v=document.createElement('span');v.className='r427WalletValue14';v.dir='ltr';v.setAttribute('role','status');art.append(v);
 const label=document.createElement('span');label.textContent=name;b.append(art,label);b.onclick=()=>click(b);card.append(b);
}
function start(){
 const h=home();if(!h)return;
 new MutationObserver(()=>{if(!h.classList.contains('active')||h.dataset.r415View!=='commands'||!admin())clear()}).observe(h,{attributes:true,attributeFilter:['class','data-r415-view']});
 document.addEventListener('click',e=>{if(armed&&!e.target.closest?.('#r427WalletQuick14'))clear()},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 root.addEventListener('blur',clear);
}
root.r427WalletQuick14=Object.freeze({mount,clear});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
