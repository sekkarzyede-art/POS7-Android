// Watch dashboard: only the nine requested aggregate metrics; no network or accounting writes.
(function(){
 'use strict';
 if(window.POS7WatchPublisherInstalled)return;
 window.POS7WatchPublisherInstalled=true;
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Beirut',year:'numeric',month:'2-digit',day:'2-digit'});
 const MAX=1e12;
 function day(d){const a=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));return a.year+'-'+a.month+'-'+a.day;}
 function cents(v){
   if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v)>1e10)return null;
   const s=Math.abs(v).toLocaleString('en-US',{useGrouping:false,minimumFractionDigits:2,maximumFractionDigits:2});
   const n=Number(s.replace('.',''))*Math.sign(v);
   return Number.isSafeInteger(n)&&Math.abs(n)<=MAX?(n===0?0:n):null;
 }
 function set(o,k,v){if(v!==null&&Number.isSafeInteger(v))o[k]=v;}
 // Same six ledger accounts, amount normalization, exchange rate and summation order as quickCashTotal.
 // A single read-only pass instead of six full filter/reduce passes.
 function cash(metrics){
   const fx=Number(state.fxRate||90000);
   if(!Number.isFinite(fx)||fx<=0||!Array.isArray(state.mcLedger)||typeof nv!=='function')return;
   const ids=['cashier_usd','cashier_lbp','main_usd','main_lbp','wish_usd','wish_lbp'];
   const bal=Object.fromEntries(ids.map(k=>[k,0]));
   for(const x of state.mcLedger){
     if(!x||!Object.hasOwn(bal,x.account))continue;
     const v=nv(x.amount||0);
     if(!Number.isFinite(v))return;
     bal[x.account]+=v;
   }
   const converted=ids.map(k=>k.endsWith('_lbp')?bal[k]/fx:bal[k]);
   set(metrics,'cashier_cents',cents(converted[0]+converted[1]));
   set(metrics,'main_cents',cents(converted[2]+converted[3]));
   set(metrics,'cash_total_cents',cents(converted.reduce((a,b)=>a+b,0)));
 }
 function calculate(now){
   const from=new Date(now.getFullYear(),now.getMonth(),now.getDate()),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1),to=new Date(next.getTime()-1),date=day(now);
   if(day(from)!==date||day(to)!==date||day(new Date(+from-1))===date||day(next)===date)return null;
   const d=window.pos423SalesStats({from,to}),net=cents(d.net);
   if(net===null)return null;
   const metrics={};let monthCents=null;
   set(metrics,'sales_today_cents',cents(d.sales));
   if(Array.isArray(d.invoices)&&d.invoices.length<=10000000)set(metrics,'invoice_count',d.invoices.length);
   try{
     const first=new Date(now.getFullYear(),now.getMonth(),1),start=date.slice(0,7)+'-01';
     if(day(first)===start&&day(new Date(+first-1))!==start){
       const m=window.pos423SalesStats({from:first,to});
       monthCents=cents(m.net);
       set(metrics,'sales_month_cents',cents(m.sales));
       // Report's weighted gross margin: gross profit / net sales; unavailable for nonpositive sales.
       if(m.sales>0&&Number.isFinite(m.margin))set(metrics,'margin_bps',cents(m.margin));
     }
   }catch(_){}
   try{cash(metrics);}catch(_){}
   return {date,cents:net,monthCents,metrics,observedAt:+now};
 }
 function ready(){
   return !document.hidden && document.readyState==='complete'
     && !!window.POS7_SPLASH_TIMING?.uiReadyAt
     && typeof state!=='undefined' && !!state && Array.isArray(state.products) && state.products.length>0 && Array.isArray(state.sales)
     && Array.isArray(state.salesReturns) && Array.isArray(state.expenses)
     && typeof window.pos423SalesStats==='function'
     && !window.POS7_R166_RELOAD_REQUIRED && !window.POS7_R167_RECONCILIATION_PENDING
     && !window.POS7_R212_BATCH_ACTIVE && !window.pos309HomeBatchActive?.()
     && !window.pos310PurchaseActive?.() && !window.P7TabletTest?.cashierBusy?.()
     && !window.P7TabletTest?.isBusy?.()
     && typeof window.Pos7WatchRelay?.publish==='function';
 }
 let pending=false,lastAttempt=0,lastSent=0,lastKey='';
 function tick(){
   if(pending||document.hidden||Date.now()-lastAttempt<25000)return;
   pending=true;
   const run=()=>{
     pending=false;
     try{
       if(!ready())return;
       lastAttempt=Date.now();
       const sample=calculate(new Date());
       if(!sample)return;
       const key=JSON.stringify([sample.date,sample.cents,sample.monthCents,sample.metrics]);
       if(key===lastKey&&sample.observedAt-lastSent<120000)return;
       const relay=window.Pos7WatchRelay;
       if(typeof relay.publishDashboard==='function')relay.publishDashboard(sample.date,String(sample.cents),sample.monthCents===null?'':String(sample.monthCents),String(sample.observedAt),JSON.stringify(sample.metrics));
       else if(sample.monthCents!==null&&typeof relay.publishMonth==='function')relay.publishMonth(sample.date,String(sample.cents),String(sample.monthCents),String(sample.observedAt));
       else relay.publish(sample.date,String(sample.cents),String(sample.observedAt));
       lastKey=key;lastSent=sample.observedAt;
     }catch(_){}
   };
   if(typeof requestIdleCallback==='function')requestIdleCallback(run);
   else setTimeout(run,700);
 }
 function start(){setTimeout(tick,10000);setInterval(tick,30000);}
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
})();
