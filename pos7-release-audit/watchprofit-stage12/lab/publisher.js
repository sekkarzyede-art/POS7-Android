// Stage12 Watch publisher: sole output is a local IPC message to an isolated relay.
// No fetch, XMLHttpRequest, database write, state mutation, or accounting sync.
(function(){
 'use strict';
 if(window.POS7WatchPublisherInstalled)return;
 window.POS7WatchPublisherInstalled=true;
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Beirut',year:'numeric',month:'2-digit',day:'2-digit'});
 function day(d){const a=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));return a.year+'-'+a.month+'-'+a.day;}
 function centsFor(from,to){
   const v=window.pos423SalesStats({from,to}).net;
   if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v)>1e10)return null;
   const formatted=Math.abs(v).toLocaleString('en-US',{useGrouping:false,minimumFractionDigits:2,maximumFractionDigits:2});
   const n=Number(formatted.replace('.',''))*Math.sign(v);
   return Number.isSafeInteger(n)?(n===0?0:n):null;
 }
 function calculate(now){
   const from=new Date(now.getFullYear(),now.getMonth(),now.getDate()),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1),to=new Date(next.getTime()-1),date=day(now);
   if(day(from)!==date||day(to)!==date||day(new Date(+from-1))===date||day(next)===date)return null;
   const cents=centsFor(from,to);if(cents===null)return null;
   let monthCents=null;
   try {
     const first=new Date(now.getFullYear(),now.getMonth(),1),monthStart=date.slice(0,7)+'-01';
     if(day(first)===monthStart&&day(new Date(+first-1))!==monthStart)monthCents=centsFor(first,to);
   }catch(_){/* Daily remains available if monthly data cannot be calculated. */}
   return {date,cents,monthCents,observedAt:+now};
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
 let pending=false,lastAttempt=0;
 function tick(){
   if(pending||document.hidden||Date.now()-lastAttempt<60000)return;
   pending=true;
   const run=()=>{
     pending=false;
     try{
       if(!ready())return;
       lastAttempt=Date.now();
       const sample=calculate(new Date());
       if(sample){
         if(sample.monthCents!==null&&typeof window.Pos7WatchRelay.publishMonth==='function')
           window.Pos7WatchRelay.publishMonth(sample.date,String(sample.cents),String(sample.monthCents),String(sample.observedAt));
         else window.Pos7WatchRelay.publish(sample.date,String(sample.cents),String(sample.observedAt));
       }
     }catch(_){/* The optional watch path can never interrupt the cashier. */}
   };
   if(typeof requestIdleCallback==='function')requestIdleCallback(run);
   else setTimeout(run,700);
 }
 function start(){setTimeout(tick,30000);setInterval(tick,120000);}
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
})();
