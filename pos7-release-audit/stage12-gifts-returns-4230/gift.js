function editGift(x){
 const p=byCode(x),session=actor()?.sessionId;
 if(!admin()||!p||p.frozen||x.rc5PurchaseGift)return toast('اختر صنفاً معروفاً وغير مجمّد');
 const m=meta(x),d=dialog('pos4225LineGift','مدفوع ومجاني — '+x.name);
 const unit=m.mode==='box'?'ص':'علبة';
 const paid=input(d,'الكمية المدفوعة ('+unit+')',m.gift?0:m.count,m.mode==='box'?'1':'any');
 const free=input(d,'الكمية المجانية ('+unit+')',m.gift?m.count:0,m.mode==='box'?'1':'any');
 const cost=input(d,'سعر '+unit+' المدفوع قبل الحسم $',m.gift?N(p.cost)*(m.mode==='box'?m.pack:1):m.price,'any');
 const preview=el(d,'p');
 const values=()=>{
  const a=N(paid.value),b=N(free.value),price=N(cost.value);
  if(!paid.value.trim()||!free.value.trim()||![a,b,price].every(Number.isFinite)||a<0||b<0||!(a+b>0)||a>1e9||b>1e9||a>0&&!(price>0)||m.mode==='box'&&(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)))throw Error('أدخل الكميات المدفوعة والمجانية والسعر الصحيح');
  const paidMeta={...m,count:a,gift:false,price,discount:m.gift?0:m.discount};
  const freeMeta=clearVatFields({...m,count:b,gift:true,price:0,discount:0});
  if(a)derive(paidMeta);if(b)derive(freeMeta);
  return {a,b,paidMeta,freeMeta};
 };
 const paint=()=>{try{const {a,b,paidMeta}=values();preview.textContent='المخزون: '+((a+b)*(m.mode==='box'?m.pack:1))+' علبة | المدفوع قبل TVA: '+money(a?derive(paidMeta).netCents/100:0);}catch(e){preview.textContent=e.message}};
 for(const f of [paid,free,cost])f.oninput=paint;
 button(d,'اعتماد',()=>{
  if(!admin()||actor()?.sessionId!==session||!purchaseCart.includes(x)||!$('purchase')?.classList.contains('active')){d.close();return;}
  try{
   const {a,b,paidMeta,freeMeta}=values();
   if(a&&b){
    // Preserve the existing row identity; create a distinct second row.
    const first=m.gift?freeMeta:paidMeta,second=m.gift?paidMeta:freeMeta;
    const z={tmp:Date.now()+Math.random(),id:p.id,name:x.name,barcode:key(x.barcode),sell:N(x.sell??p.sell),sell2:N(x.sell2??p.sell2??0),sell3:N(x.sell3??p.sell3??0),piecesPerBox:x.piecesPerBox??p.piecesPerBox??null,expiryDate:x.expiryDate||''};
    const extra={...second,extra:true};delete extra.packPreferenceOrder;
    apply(z,extra);apply(x,first);purchaseCart.splice(purchaseCart.indexOf(x)+1,0,z);
   }else apply(x,a?paidMeta:freeMeta);
   renderPurchaseCart();d.close();
  }catch(e){toast(e.message);}
 },'primary');
 button(d,'إضافة سطر هدية مستقل',()=>{if(admin()&&actor()?.sessionId===session&&purchaseCart.includes(x)&&giftLine(p,true,x))d.close()});
 button(d,'إلغاء',()=>d.close());paint();d.showModal();
}
