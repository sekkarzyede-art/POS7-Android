// Derive money from the saved invoice, not a contemporary VAT rate or product cost.
function allocatedCents(target,weights){
 const sum=weights.reduce((a,b)=>a+b,0);
 if(!Number.isSafeInteger(target)||target<0||!Number.isSafeInteger(sum)||sum<target||weights.some(w=>!Number.isSafeInteger(w)||w<0))throw Error('إجمالي الحسم التاريخي غير صالح');
 if(!sum)return weights.map(()=>0);
 const S=BigInt(sum),T=BigInt(target),parts=weights.map((w,i)=>{const n=BigInt(w)*T;return {i,v:Number(n/S),rem:n%S}});
 const order=[...parts].sort((a,b)=>a.rem===b.rem?a.i-b.i:a.rem>b.rem?-1:1);
 const left=target-parts.reduce((a,b)=>a+b.v,0);
 for(let i=0;i<left;i++)order[i].v++;
 return parts.map(a=>a.v);
}
function returnTargets(sale,inv){
 const rows=inv.items||[];
 if(!sale&&inv.pos4227Vat){
  const v=inv.pos4227Vat;
  const weights=rows.map(l=>{
   const m=l.pos4225Line;
   if(!m||![m.netCents,m.invoiceDiscountCents,m.vatCents].every(n=>Number.isSafeInteger(n)&&n>=0)||m.invoiceDiscountCents>m.netCents||m.gift&&(m.netCents||m.vatCents||m.invoiceDiscountCents))throw Error('بيانات الحسم أو TVA الأصلية غير مكتملة');
   return m.netCents-m.invoiceDiscountCents+m.vatCents;
  });
  const sums=k=>rows.reduce((sum,l)=>sum+l.pos4225Line[k],0);
  if(sums('netCents')!==v.baseCents||sums('invoiceDiscountCents')!==v.discountCents||sums('vatCents')!==v.taxCents||weights.reduce((a,b)=>a+b,0)!==v.totalCents||cents(inv.totalUSD??inv.total)!==v.totalCents)throw Error('TVA الأصلية لا تطابق إجمالي الفاتورة');
  return weights;
 }
 const disc=sale?cents(usd(inv,inv.discount??0)):cents(inv.discountUSD??0);
 if(!disc)return null;
 const weights=rows.map(l=>cents(usd(inv,num(sale?(l.sell??l.price):(l.cost??l.price))*num(l.qty))));
 const shares=allocatedCents(disc,weights);
 const targets=weights.map((w,i)=>w-shares[i]);
 const total=cents(inv.totalUSD??usd(inv,inv.total));
 if(targets.reduce((a,b)=>a+b,0)!==total){
  // Some legacy invoices retain sub-cent unit precision. Allocate the exact
  // documented invoice net rather than allowing cumulative rounding drift.
  if(Math.abs(weights.reduce((a,b)=>a+b,0)-disc-total)>Math.ceil(rows.length/2)||total<0||total>weights.reduce((a,b)=>a+b,0))throw Error('إجمالي الفاتورة والحسم التاريخي غير متطابقين');
  return allocatedCents(total,weights);
 }
 return targets;
}
function linePrice(sale,inv,line){
 const targets=returnTargets(sale,inv),i=inv.items.indexOf(line),q=num(line.qty);
 if(!(q>0)||i<0)throw Error('السطر الأصلي غير متاح');
 if(targets)return targets[i]/100/q;
 const raw=num(sale?(line.sell??line.price):(line.cost??line.price));
 if(raw<0)throw Error('سعر تاريخي غير صالح');
 return usd(inv,raw);
}
function returnValue(sale,inv,index,qty,already,planned){
 const line=inv.items[index],targets=returnTargets(sale,inv),unit=linePrice(sale,inv,line);
 const q=num(line.qty),cumulative=n=>targets?Math.round(targets[index]*n/q):cents(unit*n);
 if(targets&&already>0){
  let past=0,seen=0;
  for(const ret of effectiveReturns(sale).filter(r=>linked(r,inv)))for(const it of ret.items||[]){
   if(!sameLine(line,it))continue;
   if(!Number.isInteger(it.sourceLineIndex))throw Error('مرتجع سابق غير مرتبط بسطر محدد؛ راجع حساب الفاتورة');
   if(it.sourceLineIndex!==index)continue;
   if(it.lineTotalUSD==null)throw Error('قيمة مرتجع سابق غير موثقة');
   seen+=num(it.qty);past+=cents(it.lineTotalUSD);
  }
  if(Math.abs(seen-already)>1e-8||past!==cumulative(already))throw Error('مرتجع سابق مختلف عن الحسم أو TVA الأصلي؛ راجع الحساب قبل إرجاع المتبقي');
 }
 return cumulative(already+planned+qty)-cumulative(already+planned);
}
