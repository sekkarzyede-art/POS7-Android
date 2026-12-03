(function(root){'use strict';
const KEY='POS7_CREDIT_30_DAY_BLOCK_TOOLS4',ID='credit30Block',label='منع الدين بعد 30 يومًا', $=id=>document.getElementById(id);
const manager=()=>root.v250CurrentActor?.()?.userId==='USR-SUPER-1';
function enabled(){try{return localStorage.getItem(KEY)!=='off'}catch(e){return true}}
function day(d){const x=new Date(d);if(!Number.isFinite(x.getTime()))return null;if(typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d))return Date.parse(d)/86400000;return Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())/86400000}
function oldest(name,now=new Date()){
 if(!name||name==='زبون نقدي')return 0;
 if(typeof root.pos372CustomerDebtInfo!=='function'||typeof root.pos372OpenInvoiceAges!=='function')throw Error('تعذر التحقق من الدين');
 const info=root.pos372CustomerDebtInfo(name);
 if(!Number.isFinite(Number(info?.debt)))throw Error('تعذر التحقق من رصيد العميل');
 if(Number(info.debt)<=0.005)return 0;
 const rows=root.pos372OpenInvoiceAges(name);
 if(!Array.isArray(rows))throw Error('تعذر التحقق من الفواتير غير المسددة');
 const today=day(now);let max=0;
 for(const r of rows){
  if(!(Number(r.remaining)>0.009)||r.inv?.cancelled||r.inv?.status==='cancelled')continue;
  const d=day(r.inv?.date);if(d===null)throw Error('تاريخ فاتورة غير مسددة غير صالح');
  max=Math.max(max,today-d);
 }
 return max;
}
function locked(name){if(!enabled())return false;try{return oldest(name)>30}catch(e){return true}}
function error(name,type){
 if(type!=='credit')return '';
 if(typeof root.pos7AllowCredit==='function'&&!root.pos7AllowCredit())return 'البيع الآجل غير مسموح من إعدادات البيع';
 if(!enabled())return '';
 try{const age=oldest(String(name||'').trim());return age>30?'ممنوع حفظ فاتورة الدين: للعميل فاتورة غير مسددة منذ '+age+' يومًا. السماح من أيقونة منع الدين للمدير فقط.':''}
 catch(e){return 'تعذر التحقق من الدين؛ لم تُحفظ الفاتورة.'}
}
function permit(name,type){const msg=error(name,type);if(msg){toast(msg);return false}return true}
function sync(){
 const on=enabled(),admin=manager(), b=$('r407Commands')?.querySelector('[data-command="'+ID+'"]');
 if(b){b.setAttribute('aria-pressed',String(on));b.title=label+' — '+(on?'مفعّل':'غير مفعّل');b.setAttribute('aria-label',b.title)}
 const panel=$('r427Debt30Settings');if(panel){panel.hidden=!admin;const v=$('r427Debt30State');if(v)v.textContent=on?'المنع مفعّل':'المنع غير مفعّل';for(const e of panel.querySelectorAll('[data-debt30]')){e.disabled=!admin;e.setAttribute('aria-pressed',String(e.dataset.debt30===(on?'on':'off')))}}
}
function setEnabled(on){if(!manager()||typeof on!=='boolean')return false;try{localStorage.setItem(KEY,on?'on':'off');if(enabled()!==on)throw Error('storage');}catch(e){toast('تعذر حفظ إعداد منع الدين');sync();return false}sync();root.pos372RefreshCreditFlag?.();toast(on?'تم تفعيل منع الدين بعد 30 يومًا':'تم إلغاء منع الدين بعد 30 يومًا');return true}
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 132"><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#eff8ff"/><stop offset="1" stop-color="#7799bd"/></linearGradient></defs><rect x="8" y="8" width="160" height="116" rx="20" fill="url(#b)"/><rect x="29" y="25" width="112" height="85" rx="10" fill="#fff" stroke="#315a88" stroke-width="4"/><path d="M29 50h112V35q0-10-10-10H39q-10 0-10 10z" fill="#275b91"/><path d="M53 18v17m64-17v17" stroke="#203d58" stroke-width="8" stroke-linecap="round"/><text x="84" y="88" font-family="Arial" font-size="38" font-weight="bold" text-anchor="middle" fill="#183e67">30</text><circle cx="135" cy="97" r="22" fill="#b82c38" stroke="#fff" stroke-width="4"/><path d="M122 97h26" stroke="white" stroke-width="5" stroke-linecap="round"/></svg>';
function mount(card){if(!card)return;let b=card.querySelector('[data-command="'+ID+'"]');if(!manager()){b?.remove();sync();return}if(!b){b=document.createElement('button');b.type='button';b.dataset.command=ID;const c=document.createElement('span');c.className='r407-circle';const img=document.createElement('img');img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);img.alt='';img.width=176;img.height=132;img.draggable=false;img.decoding='async';c.append(img);const text=document.createElement('span');text.textContent=label;b.append(c,text);b.onclick=()=>setEnabled(!enabled());card.append(b)}sync()}
function install(){
 const old=root.saveSale;if(typeof old!=='function'||old._tools4Debt)return;
 function save(){const name=String($('customer')?.value||'').trim(),type=typeof salePaymentType!=='undefined'?salePaymentType:root.salePaymentType;if(!permit(name,type))return false;return old.apply(this,arguments)}
 save._tools4Debt=true;root.saveSale=save;try{saveSale=save}catch(e){}
}
root.r427DebtPolicy=Object.freeze({enabled,oldest,locked,error,permit,setEnabled,mount,sync,install});
install();
function start(){install();sync();const p=$('saleSettingsPage');if(p)new MutationObserver(sync).observe(p,{attributes:true,attributeFilter:['class']});const h=$('home');if(h)new MutationObserver(sync).observe(h,{attributes:true,attributeFilter:['class']});for(const e of document.querySelectorAll('#r427Debt30Settings [data-debt30]'))e.onclick=()=>setEnabled(e.dataset.debt30==='on');}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
root.addEventListener('pageshow',()=>{install();sync()});
})(window);
