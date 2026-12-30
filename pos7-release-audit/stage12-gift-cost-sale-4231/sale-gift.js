(function(root){'use strict';
const isFree=x=>!!x&&x.r429Free===true&&x.sell===0&&Number.isFinite(x.r429GiftPrice)&&x.r429GiftPrice>=0&&(x.sellUSD==null||Number(x.sellUSD)===0);
const admin=()=>root.v250CurrentActor?.()?.userId==='USR-SUPER-1';
const active=()=>admin()&&document.getElementById('sales')?.classList.contains('active');
const same=(a,b)=>String(a)===String(b),N=v=>Number(String(v??'').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/,/g,''));
const product=id=>(state.products||[]).find(x=>same(x.id,id));
const all=id=>saleCart.filter(x=>same(x.id,id));
const paid=id=>all(id).find(x=>x.r429Free!==true);
const free=id=>all(id).find(x=>x.r429Free===true);
const tokenMap=new Map();
const lookup=id=>tokenMap.get(String(id))||paid(id)||free(id);
const max=p=>pos7AllowNegativeStock()?Infinity:Math.max(0,N(p.stock)+originalSaleQty(p.id));
const total=id=>all(id).reduce((a,x)=>a+N(x.qty),0);
function toggle(x){
 if(!admin()||!x||!saleCart.includes(x))return false;
 if(x.r429Free===true){if(!isFree(x)||paid(x.id))return false;x.sell=x.r429GiftPrice;if(x.r429GiftUSD!==undefined)x.sellUSD=x.r429GiftUSD;delete x.r429GiftUSD;delete x.r429GiftPrice;delete x.r429Free}
 else{if(free(x.id)||!Number.isFinite(Number(x.sell))||Number(x.sell)<0)return false;x.r429GiftPrice=Number(x.sell);if(x.sellUSD!=null){x.r429GiftUSD=x.sellUSD;x.sellUSD=0}x.sell=0;x.r429Free=true}
 return true;
}
function cleanRow(p,source,q,price){return {id:p.id,name:source?.name||p.name,barcode:p.barcode,qty:q,sell:price,cost:N(source?.cost??p.cost),...(source?.piecesPerBox!=null?{piecesPerBox:source.piecesPerBox}:{})};}
function adjust(x,q){
 if(!active()||!saleCart.includes(x))return false;
 const p=product(x.id);if(!p||p.frozen||!Number.isFinite(q)||q<0)return toast('راجع كمية الصنف');
 if(q>max(p)-(total(x.id)-N(x.qty))+1e-8)return toast('الكمية المطلوبة مع الهدية تتجاوز المتوفر');
 if(q===0)saleCart=saleCart.filter(y=>y!==x);else x.qty=q;
 renderCart();return true;
}
function addIndependent(p){
 if(!active()||!p||p.frozen)return false;
 if(all(p.id).some(x=>x.expiryBatchId||x.pos428BatchOffer||x.pos423MovementCard))return toast('هذا الصنف مرتبط بعرض دفعة؛ أضف الهدية في فاتورة عادية');
 const g=free(p.id);
 if(g){split(g);return true;}
 if(total(p.id)+1>max(p)+1e-8)return toast('الكمية غير كافية لإضافة الهدية');
 const x=cleanRow(p,paid(p.id),1,N(paid(p.id)?.sell??p.sell));
 if(!Number.isFinite(x.sell)||x.sell<=0||!Number.isFinite(x.cost)||x.cost<0)return toast('راجع سعر الصنف وكلفته');
 saleCart.push(x);if(!toggle(x)){saleCart.pop();return false;}renderCart();return true;
}
function split(x){
 if(!active()||!saleCart.includes(x))return false;
 const p=product(x.id),a=paid(x.id),b=free(x.id),session=root.v250CurrentActor()?.sessionId,edit=editingSaleId;
 if(!p||p.frozen||all(x.id).some(y=>y.expiryBatchId||y.pos428BatchOffer||y.pos423MovementCard)||all(x.id).length>2)return toast('لا يمكن تقسيم هذا السطر المرتبط بعرض أو دفعة');
 const d=document.createElement('dialog');d.dir='rtl';d.id='pos4231SaleGift';d.className='pos4225-dialog';document.getElementById(d.id)?.close();document.body.append(d);
 const el=(tag,t)=>{const e=document.createElement(tag);if(t)e.textContent=t;d.append(e);return e};
 el('h3','مدفوع ومجاني — '+p.name);
 const field=(title,v)=>{const l=el('label',title),f=document.createElement('input');f.type='number';f.min='0';f.step='any';f.value=String(v);l.append(f);return f};
 const aq=field('الكمية المدفوعة',a?.qty??0),bq=field('الكمية المجانية',b?.qty??0),status=el('p');
 const value=()=>{const pa=N(aq.value),fr=N(bq.value),currency=N(a?.sell??b?.r429GiftPrice??p.sell);if(!aq.value.trim()||!bq.value.trim()||!Number.isFinite(pa)||!Number.isFinite(fr)||pa<0||fr<0||pa+fr<=0||pa+fr>max(p)+1e-8||pa>0&&!(currency>0))throw Error('راجع الكميتين والكمية المتوفرة');return {pa,fr,currency}};
 const preview=()=>{try{const {pa,fr,currency}=value();status.textContent='المجموع: '+(pa+fr)+' | المدفوع: $'+(pa*currency).toFixed(2)}catch(e){status.textContent=e.message}};
 aq.oninput=preview;bq.oninput=preview;
 const ok=el('button','اعتماد');ok.type='button';ok.className='primary';ok.onclick=()=>{
  if(!active()||root.v250CurrentActor()?.sessionId!==session||editingSaleId!==edit||paid(x.id)!==a||free(x.id)!==b){d.close();return;}
  try{
   const {pa,fr,currency}=value();
   let pl=a,gl=b;
   // Keep existing row identity when present. New rows use the genuine product
   // id, independent object identity, and no copied historical batch/record IDs.
   if(pa&&!pl){pl=cleanRow(p,b,pa,currency);const i=gl?saleCart.indexOf(gl):saleCart.length;saleCart.splice(i,0,pl)}
   if(fr&&!gl){gl=cleanRow(p,pl,fr,currency||N(p.sell));saleCart.push(gl);if(!toggle(gl)){saleCart.pop();throw Error('تعذر إضافة الهدية')}}
   if(pl){if(pa)pl.qty=pa;else saleCart=saleCart.filter(y=>y!==pl)}
   if(gl){if(fr)gl.qty=fr;else saleCart=saleCart.filter(y=>y!==gl)}
   d.close();renderCart();
  }catch(e){status.textContent=e.message}
 };
 const cancel=el('button','إلغاء');cancel.type='button';cancel.onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});preview();d.showModal();
 return true;
}
function draw(){
 tokenMap.clear();const allowed=admin(),rows=[...document.querySelectorAll('#sales #cart .sale-row')];
 for(const [i,row] of rows.entries()){
  const x=saleCart[i],qty=row.querySelector('.sale-qty');if(!x||!qty||!same(row.dataset.saleId,x.id))continue;
  let b=row.querySelector('.r429-gift');
  if(!allowed){b?.remove();continue}
  if(!b){b=document.createElement('button');b.type='button';b.className='r429-gift';b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z"/></svg>';row.append(b)}
  b.title='تقسيم المدفوع والمجاني';b.setAttribute('aria-label','تقسيم المدفوع والمجاني');b.onclick=()=>split(x);b.setAttribute('aria-pressed',String(isFree(x)));
  if(!isFree(x))continue;
  // The product ID stays real in accounting; only the gift row DOM token
  // differs so delegated price/name/total clicks never select its paid twin.
  const token='gift:'+i+':'+String(x.id);tokenMap.set(token,x);row.dataset.saleId=token;
  const title=row.querySelector('.sale-name-text')||row.querySelector('.pos7-edit-item-name');
  if(title)title.textContent=x.name+' — مجاناً';
  const buttons=qty.querySelectorAll('button'),input=qty.querySelector('input');
  if(buttons[0])buttons[0].onclick=()=>adjust(x,Math.max(0,N(x.qty)-1));
  if(buttons[1])buttons[1].onclick=()=>adjust(x,N(x.qty)+1);
  if(input)input.onchange=()=>{const q=N(input.value);if(!input.value.trim()||!Number.isFinite(q)||q<0||adjust(x,q)!==true)input.value=x.qty};
  const del=row.querySelector('.del');if(del)del.onclick=()=>adjust(x,0);
 }
}
root.r429Gift=Object.freeze({isFree,toggle,addIndependent,split,paid,free,adjust});
const render=root.renderCart;root.renderCart=renderCart=function(){const r=render.apply(this,arguments);draw();return r};
for(const name of ['editSaleItemPrice','editSaleItemTotal','addPos379OfferToSale','addPos379OfferAtPrice']){
 const old=root[name];if(typeof old!=='function')continue;root[name]=function(id){
  const x=lookup(id);if(x?.r429Free===true){if(name==='editSaleItemPrice'||name==='editSaleItemTotal')return split(x);return toast('ألغِ الهدية أولاً')}
  return old.apply(this,arguments)
 }
}
const save=root.saveSale;root.saveSale=saveSale=function(){
 const gifts=saleCart.filter(x=>x.r429Free===true);
 if(gifts.length){
  if(!admin()||gifts.some(x=>!isFree(x)))return toast('راجع صلاحية الهدية وسعرها');
  for(const id of new Set(gifts.map(x=>String(x.id)))){
   const p=product(id),rows=all(id);
   if(!p||p.frozen||rows.filter(x=>x.r429Free===true).length!==1||rows.filter(x=>x.r429Free!==true).length>1||rows.some(x=>x.expiryBatchId||x.pos428BatchOffer||x.pos423MovementCard||!Number.isFinite(N(x.qty))||N(x.qty)<=0||!Number.isFinite(N(x.cost))||N(x.cost)<0)||total(id)>max(p)+1e-8)return toast('راجع المدفوع والمجاني والمخزون للصنف '+(p?.name||id));
  }
  const gross=saleCart.reduce((a,x)=>a+Number(x.sell)*Number(x.qty),0);
  if(!(gross>0))return toast('يجب أن تحتوي الفاتورة على صنف مدفوع؛ لا تحفظ فاتورة مجانية بالكامل');
  if(!root.pos744BelowCostAllowed()){
   const discount=Math.max(0,Number(document.getElementById('saleDiscount')?.value)||0),cost=saleCart.reduce((a,x)=>a+Number(x.cost)*Number(x.qty),0);
   if(gross-discount+root.pos423MovementLoss(saleCart)+1e-6<cost){if(window.pos4223CostDiagnostic?.(false))return false;return toast('ممنوع حفظ الفاتورة: الخصم جعل صافي البيع أقل من كلفة الأصناف المدفوعة')}
  }
 }
 return save.apply(this,arguments)
};
})(window);
