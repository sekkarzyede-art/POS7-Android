(function(root){'use strict';
const accounts=new Set(['cashier_usd','cashier_lbp','main_usd','main_lbp']),rate=(...a)=>a.map(Number).find(x=>Number.isFinite(x)&&x>0),cents=n=>Math.sign(n)*Math.round(Math.abs(n)*100);
function snapshot(book,now,scope){
 if(!['cashier','main'].includes(scope)||!Array.isArray(book.mcLedger)||!Number.isFinite(+now))throw Error('دفتر الصندوق غير متاح');
 const start=+new Date(now.getFullYear(),now.getMonth(),now.getDate()),end=+now,fx=rate(book.fxRate);
 if(!fx)throw Error('سعر الصرف غير صالح');
 const refs=new Map(),rates=[];
 function collect(ref,r,t){if(!r)return;if(ref&&!refs.has(String(ref)))refs.set(String(ref),r);if(Number.isFinite(t)&&t<start)rates.push({r,t});}
 for(const name of ['sales','purchases','customerPayments','supplierPayments','expenses','returnVouchers','salesReturns','purchaseReturns']){
  for(const d of book[name]||[]){if(!d)continue;const r=rate(d.fxRate,d.exchangeRate,d.rate),t=Date.parse(d.date);for(const ref of [d.number,d.ref,d.recordNo,d.voucherNo,d.voucherNumber])collect(ref,r,t);}
 }
 for(const row of book.mcLedger){if(!row)continue;collect(row.ref,rate(row.fxRate,row.exchangeRate,row.rate),Date.parse(row.date));}
 rates.sort((a,b)=>b.t-a.t);
 const priorRate=rates[0]?.r||fx,opening={USD:0,LBP:0},closing={USD:0,LBP:0},groups=new Map();let estimated=false;
 for(const [i,row] of book.mcLedger.entries()){
  if(!row||!accounts.has(row.account)||!row.account.startsWith(scope+'_'))continue;
  const t=Date.parse(row.date),a=Number(row.amount),cur=row.account.endsWith('_lbp')?'LBP':'USD';
  if(!Number.isFinite(t)||row.amount==null||row.amount===''||!Number.isFinite(a)||(row.currency&&String(row.currency).toUpperCase()!==cur))throw Error('توجد حركة غير صالحة في دفتر الصندوق');
  if(t>end)continue;closing[cur]+=a;if(t<start){opening[cur]+=a;continue;}if(!a)continue;
  const ref=String(row.ref||''),label=String(row.title||'حركة صندوق'),party=String(row.party||'');
  const r=rate(row.fxRate,row.exchangeRate,row.rate,refs.get(ref),refs.get(ref.replace(/-REV$/i,'')),refs.get(label.match(/\b(?:SAL|PUR)-\d+\b/i)?.[0]));
  if(cur==='LBP'&&!r)estimated=true;
  const usd=cur==='USD'?a:a/(r||fx),key=ref?JSON.stringify([ref,t,label,party,Math.sign(a)]):'row:'+i;
  const g=groups.get(key)||{stamp:t,label,party,ref,usd:0};g.usd+=usd;groups.set(key,g);
 }
 const rows=[...groups.values()].sort((a,b)=>a.stamp-b.stamp).map(x=>({...x,cents:cents(x.usd)}));
 let incoming=0,outgoing=0;for(const r of rows){if(r.cents>=0)incoming+=r.cents;else outgoing-=r.cents;}
 const openingCents=cents(opening.USD+opening.LBP/priorRate),balance=cents(closing.USD+closing.LBP/fx),valuation=balance-openingCents-incoming+outgoing;
 if(opening.LBP&&!rates.length)estimated=true;
 if(![incoming,outgoing,openingCents,balance,valuation].every(Number.isSafeInteger))throw Error('تعذر احتساب الرصيد');
 return {scope,title:scope==='cashier'?'جرد الكاشيير':'جرد الصندوق الكبير',displayDay:new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',year:'numeric'}).format(now),displayTime:new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now),rows,incoming,outgoing,opening:openingCents,balance,valuation,estimated};
}
function summary(r){const out=[['الرصيد الافتتاحي',r.opening],['مجموع الداخل',r.incoming],['مجموع الخارج',-r.outgoing]];if(r.valuation)out.push(['فرق تقييم الليرة والتقريب',r.valuation]);out.push(['الرصيد النهائي',r.balance]);return out;}
root.r427Cash2=Object.freeze({snapshot,summary});
})(typeof window==='undefined'?globalThis:window);
