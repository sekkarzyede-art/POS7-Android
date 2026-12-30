// 42.32: prospective moving-average inventory value. No startup migration,
// historical replay, network access or additional persistence.
(function(root){'use strict';
const n=v=>{const z=Number(v);if(v==null||v===''||!Number.isFinite(z))throw Error('كلفة أو كمية غير موثقة');return z};
const cents=v=>{const c=Math.round((n(v)+Number.EPSILON)*100);if(!Number.isSafeInteger(c))throw Error('قيمة المخزون خارج الحدود');return c};
const key=x=>String(x?.barcode??'').trim();
const snap=p=>({stock:n(p.stock),cost:n(p.cost)});
function snapshot(rows,oldRows=[]){
 const wanted=new Set([...rows,...oldRows].map(key)),m=new Map();
 for(const p of state.products||[]){const k=key(p);if(!wanted.has(k))continue;if(m.has(k))throw Error('باركود مكرر؛ راجع الصنف '+p.name);m.set(k,snap(p));}
 return m;
}
// Cent allocation matches the original return algorithm for invoice discount.
// All stored purchase invoice costs are USD on the current purchase path.
function allocate(target,weights){
 const sum=weights.reduce((a,b)=>a+b,0);
 if(target<0||!Number.isSafeInteger(target)||!Number.isSafeInteger(sum)||weights.some(x=>!Number.isSafeInteger(x)||x<0))throw Error('توزيع قيمة غير صالح');
 if(!sum){if(target)throw Error('فاتورة بقيمة دون أصناف مدفوعة');return weights.map(()=>0)}
 const T=BigInt(target),S=BigInt(sum),q=weights.map((w,i)=>({i,c:Number(T*BigInt(w)/S),r:T*BigInt(w)%S}));
 let left=target-q.reduce((a,b)=>a+b.c,0);const ordered=q.slice().sort((a,b)=>a.r===b.r?a.i-b.i:a.r>b.r?-1:1);
 for(let i=0;i<left;i++)ordered[i].c++;
 return q.map(x=>x.c);
}
function amounts(inv){
 if(!inv)return new Map();
 const rows=inv.items||[],cur=String(inv.currency||'USD').toUpperCase(),rate=cur==='LBP'?n(inv.fxRate||inv.exchangeRate):1;
 if(!['USD','LBP'].includes(cur)||rate<=0)throw Error('عملة الكلفة غير موثقة');
 const total=cents(inv.totalUSD??n(inv.total)/rate);
 const weights=rows.map(l=>cents(n(l.qty)*n(l.cost)/rate));
 let a;
 if(inv.pos4227Vat){a=rows.map(l=>{const m=l.pos4225Line;if(!m||![m.netCents,m.invoiceDiscountCents,m.vatCents].every(x=>Number.isSafeInteger(x)&&x>=0)||m.invoiceDiscountCents>m.netCents)throw Error('بيانات TVA غير موثقة');return m.netCents-m.invoiceDiscountCents+m.vatCents});}
 else{const disc=cents(inv.discountUSD??0),gross=weights.reduce((x,y)=>x+y,0);
  a=disc&&gross-disc===total?weights.map((w,i)=>w):allocate(total,weights);
  if(disc&&gross-disc===total){const d=allocate(disc,weights);a=weights.map((w,i)=>w-d[i]);}
 }
 if(a.some(x=>x<0)||a.reduce((x,y)=>x+y,0)!==total)throw Error('كلفة الأصناف لا تطابق إجمالي فاتورة الشراء');
 const m=new Map();
 rows.forEach((l,i)=>{const k=key(l),q=n(l.qty),v=m.get(k)||{qty:0,value:0};if(!k||q<=0)throw Error('هوية أو كمية شراء غير صالحة');v.qty+=q;v.value+=a[i];m.set(k,v);});
 return m;
}
// Retain historic sale cost; only the stock value still on hand changes.
// Do not silently fabricate profit if a legacy stock pool cannot absorb a refund.
function next(before,deltaQty,deltaCents,name){
 const q=n(before.stock)+n(deltaQty),value=cents(n(before.stock)*n(before.cost))+n(deltaCents);
 if(!Number.isSafeInteger(value)||n(before.cost)<0)throw Error('قيمة مخزون غير صالحة: '+name);
 if(Math.abs(q)<1e-8){if(value!==0)throw Error('تسوية كلفة لازمة للصنف '+name+'؛ كمية المخزون تصبح صفراً مع فرق '+(value/100).toFixed(2)+'$');return {qty:0,cost:before.cost};}
 if(value/q<0)throw Error('قيمة المرتجع تتجاوز كلفة المخزون المتبقي للصنف '+name+'؛ يلزم مراجعة الكلفة قبل الاعتماد');
 return {qty:q,cost:value/100/q};
}
function purchase(inv,previous,before){
 const a=amounts(inv),b=amounts(previous),wanted=new Set([...a.keys(),...b.keys()]),products=new Map();
 for(const p of state.products||[]){const k=key(p);if(!wanted.has(k))continue;if(products.has(k))throw Error('باركود مكرر: '+p.name);products.set(k,p);}
 const updates=[];
 for(const k of wanted){
  const p=products.get(k),old=before.get(k)||{stock:0,cost:0},x=a.get(k)||{qty:0,value:0},y=b.get(k)||{qty:0,value:0};
  if(!p)throw Error('صنف الشراء غير موجود: '+k);
  const v=next(old,x.qty-y.qty,x.value-y.value,p.name);
  if(Math.abs(n(p.stock)-v.qty)>1e-7)throw Error('كمية المخزون لا تطابق فاتورة الشراء: '+p.name);
  updates.push([p,v.cost]);
 }
 for(const [p,c] of updates)p.cost=c;
 return updates.length;
}
function returns(sale,groups,stock){
 const values=new Map(),byId=new Map([...stock.keys()].map(p=>[String(p.id),p]));
 for(const g of groups)for(const l of g.items){const p=byId.get(String(l.productId??l.id));if(!p)throw Error('تعذر تحديد صنف المرتجع');const v=sale?(l.damaged?0:cents(n(l.cost)*n(l.qty))):-cents(l.lineTotalUSD);values.set(p,(values.get(p)||0)+v);}
 const updates=new Map();
 for(const [p,q] of stock)updates.set(p,next(snap(p),q,values.get(p)||0,p.name));
 return updates;
}
// New sales use the current weighted cost even if the cart was opened earlier.
// Allocate the exact cents removed from each SKU, avoiding rounding drift
// across paid/free rows without an extra catalog scan.
function saleCartCost(rows){
 if(!rows.length)return;
 const groups=new Map();
 for(const l of rows){const k=String(l.id),g=groups.get(k)||{rows:[],qty:0};const qty=n(l.qty);if(qty<=0)throw Error('كمية بيع غير صالحة');g.rows.push(l);g.qty+=qty;groups.set(k,g);}
 const matched=new Map();for(const p of state.products||[]){const id=String(p.id);if(groups.has(id)){if(matched.has(id))throw Error('معرف صنف مكرر');matched.set(id,p);}}
 for(const [id,g] of groups){const p=matched.get(id);if(!p)throw Error('الصنف غير موجود في المخزون');
  const cost=n(p.cost),stock=n(p.stock);if(cost<0)throw Error('كلفة الصنف غير صالحة');
  const value=cents(stock*cost)-cents((stock-g.qty)*cost);
  if(value<0)throw Error('كلفة بيع غير صالحة');
  // Split a cent precisely using cumulative quantities (including fractional units).
  let used=0,sum=0;
  for(const x of g.rows){sum+=n(x.qty);const target=Math.round(value*sum/g.qty),part=target-used;used=target;x.cost=part/100/n(x.qty);if(x.costUSD!=null)x.costUSD=x.cost;}
 }
}
function saleEditValue(old,rows){
 const resolve=typeof pos7R387ScopedResolver==='function'?pos7R387ScopedResolver():pos7R387ProductForLine;
 const groups=new Map();
 for(const [list,sign] of [[old.items||[],1],[rows,-1]])for(const l of list){const p=resolve(l);if(!p)throw Error('هوية صنف غير موثقة');const g=groups.get(p)||{qty:0,value:0};g.qty+=sign*n(l.qty);g.value+=sign*n(l.qty)*n(l.cost);groups.set(p,g);}
 const updates=new Map();for(const [p,g] of groups)updates.set(p,next(snap(p),g.qty,cents(g.value),p.name));return updates;
}
root.pos4232Cost=Object.freeze({snapshot,amounts,next,purchase,returns,saleCartCost,saleEditValue});
})(window);
