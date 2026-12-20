const MAX_CENTS=1e12,MAX_UPLOAD_AGE=15*60*1000,MAX_DISPLAY_AGE=30*60*1000;
const h={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:h});
const fmt = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Beirut',year:'numeric',month:'2-digit',day:'2-digit'});
export function day(at){const p=Object.fromEntries(fmt.formatToParts(new Date(at)).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
async function authorized(token,expected){
 if(!/^[0-9a-f]{64}$/.test(token||'')||!/^[0-9a-f]{64}$/.test(expected||''))return false;
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
 const actual=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
 let mismatch=0;for(let i=0;i<64;i++)mismatch|=actual.charCodeAt(i)^expected.charCodeAt(i);return mismatch===0;
}
const metricKeys=['invoice_count','sales_today_cents','sales_month_cents','margin_bps','cashier_cents','main_cents','cash_total_cents'];
const validInt=v=>Number.isSafeInteger(v)&&Math.abs(v)<=MAX_CENTS;
const validMetric=(k,v)=>metricKeys.includes(k)&&validInt(v)&&(k!=='invoice_count'||(v>=0&&v<=10000000));
const financeKeys=['stock_sale_cents','customer_due_cents','supplier_due_cents','capital_net_cents','purchases_month_cents','expenses_month_cents'];
const financeValid=(k,v)=>financeKeys.includes(k)&&validInt(v)&&(!['customer_due_cents','supplier_due_cents'].includes(k)||v>=0);
export function validFinance(v){return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===financeKeys.length&&financeKeys.every(k=>financeValid(k,v[k]));}
export function splitDashboard(v){
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const old={},finance={};let at=null,hasAt=false;
 for(const [k,val] of Object.entries(v)){if(metricKeys.includes(k))old[k]=val;else if(financeKeys.includes(k))finance[k]=val;else if(k==='finance_observed_at'){at=val;hasAt=true;}else return null;}
 if(!validDashboard(old))return null;
 if(!hasAt&&!Object.keys(finance).length)return {dashboard:old,finance:null,financeAt:null};
 if(!hasAt||!Number.isSafeInteger(at)||!validFinance(finance))return null;
 return {dashboard:old,finance,financeAt:at};
}
export function validDashboard(v){return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>validMetric(k,v[k]));}
function validUploadDashboard(v,s,now){
 const d=splitDashboard(v);
 return !!d&&(!d.finance||(d.financeAt>=now-MAX_UPLOAD_AGE&&d.financeAt<=s.observed_at&&day(d.financeAt)===s.date));
}
export function validSample(s,now){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).every(k=>['date','net_cents','observed_at','month_net_cents','dashboard'].includes(k))
 && (!Object.hasOwn(s,'month_net_cents')||validInt(s.month_net_cents))

 && typeof s.date==='string' && validInt(s.net_cents)
 && Number.isSafeInteger(s.observed_at)&&s.observed_at>=now-MAX_UPLOAD_AGE&&s.observed_at<=now+60000
 && s.date===day(now)&&s.date===day(s.observed_at)
 && (!Object.hasOwn(s,'dashboard')||validUploadDashboard(s.dashboard,s,now));
}
const dash='—';
const money=v=>validInt(v)?(v<0?'−':'')+'$'+(Math.abs(v)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):dash;
const shortMoney=v=>validInt(v)?(v<0?'−':'')+'$'+(Math.abs(v)/100).toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2}):dash;
// Watch-face display: one decimal, compact K for thousands, no currency sign.
const numberOnly=v=>{if(!validInt(v))return dash;const a=Math.abs(v),k=a>=99995;const rounded=k?Math.floor((a+5000)/10000):Math.floor((a+5)/10);return (v<0&&rounded>0?'-':'')+Math.floor(rounded/10)+'.'+String(rounded%10)+(k?'K':'');};
const pct=v=>validInt(v)?(v<0?'−':'')+(Math.abs(v)/100).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:0})+'%':dash;
function fields(net,monthNet,metrics){
 const m=k=>validMetric(k,metrics[k])?metrics[k]:null;
 const count=m('invoice_count'),margin=m('margin_bps'),today=m('sales_today_cents'),month=m('sales_month_cents'),
   cashier=m('cashier_cents'),main=m('main_cents'),total=m('cash_total_cents');
 const inv=count===null?dash:count.toLocaleString('en-US');
 const dailyRows=[shortMoney(net),inv+' Inv'],monthRows=[shortMoney(monthNet),pct(margin)],
 salesRows=['D '+shortMoney(today),'M '+shortMoney(month)],
 cashRows=['الكاشير '+money(cashier),'الكبير '+money(main),'المجمع '+money(total)];
 return {
  display:money(net),month_display:money(monthNet),invoice_count_display:inv,margin_display:pct(margin),
  sales_today_display:money(today),sales_month_display:money(month),
  cashier_display:money(cashier),main_cash_display:money(main),cash_total_display:money(total),
  prft_tody_short:numberOnly(net),prft_month_short:numberOnly(monthNet),
  sales_today_short:numberOnly(today),sales_month_short:numberOnly(month),
  cashier_short:numberOnly(cashier),main_cash_short:numberOnly(main),cash_total_short:numberOnly(total),
  cash_three_short:[numberOnly(cashier),numberOnly(main),numberOnly(total)].join('/'),
  prft_tody_display:numberOnly(net),prft_tody_with_inv_display:dailyRows.join('\n'),prft_month_display:numberOnly(monthNet),prft_month_with_margin_display:monthRows.join('\n'),sales_display:numberOnly(today),sales_both_display:salesRows.join('\n'),cash_display:cashRows.join('\n'),
  prft_tody_inline:dailyRows.join(' · '),prft_month_inline:monthRows.join(' · '),sales_inline:salesRows.join(' · '),cash_inline:cashRows.join(' · ')
 };
}
function financeFields(row,now){
 const at=Date.parse(row?.finance_observed_at),ok=validFinance(row?.finance)&&Number.isFinite(at)&&at<=now+60000;
 const f=ok?row.finance:{},m=k=>f[k],short=k=>numberOnly(m(k));
 const stock=short('stock_sale_cents'),customer=short('customer_due_cents'),supplier=short('supplier_due_cents'),capital=short('capital_net_cents'),purchase=short('purchases_month_cents'),expense=short('expenses_month_cents');
 return {
   stock_sale_short:stock,customer_due_short:customer,supplier_due_short:supplier,capital_net_short:capital,purchases_month_short:purchase,expenses_month_short:expense,
   finance_three_short:[stock,customer,supplier].join('/'),
   stock_sale_display:money(m('stock_sale_cents')),customer_due_display:money(m('customer_due_cents')),supplier_due_display:money(m('supplier_due_cents')),capital_net_display:money(m('capital_net_cents')),purchases_month_display:money(m('purchases_month_cents')),expenses_month_display:money(m('expenses_month_cents')),
   finance_status:ok?(at<now-MAX_DISPLAY_AGE||day(at)!==day(now)?'stale':'ok'):'unavailable',
   finance_updated_at:ok?new Date(at).toISOString():null
 };
}
export function render(row,now){
 const currentDate=day(now),currentMonth=currentDate.slice(0,7),missing=()=>({...fields(null,null,{}),...financeFields(row,now),date:currentDate,month:currentMonth,status:'unavailable',month_status:'unavailable',dashboard_status:'unavailable'});
 if(!row||!validInt(row.net_cents))return missing();
 const at=Date.parse(row.observed_at);
 if(!Number.isFinite(at)||at>now+60000||day(at)!==row.business_day)return missing();
 const date=row.business_day,month=date.slice(0,7);
 const stale=at<now-MAX_DISPLAY_AGE||date!==currentDate, freshness=stale?'stale':'ok';
 const monthOK=validInt(row.month_net_cents)&&Date.parse(row.month_observed_at)===at;
 const dashboardOK=validDashboard(row.dashboard)&&Date.parse(row.dashboard_observed_at)===at;
 return {...fields(row.net_cents,monthOK?row.month_net_cents:null,dashboardOK?row.dashboard:{}),...financeFields(row,now),date,month,status:freshness,month_status:monthOK?freshness:'unavailable',dashboard_status:dashboardOK?freshness:'unavailable',updated_at:new Date(at).toISOString()};
}
async function readSmallJSON(req){
 if(Number(req.headers.get('content-length')||0)>1024||!req.body)return null;
 const reader=req.body.getReader(),chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>1024){await reader.cancel();return null;}chunks.push(value);}}
 catch{return null}
 finally{reader.releaseLock()}
 const bytes=new Uint8Array(total);let n=0;for(const chunk of chunks){bytes.set(chunk,n);n+=chunk.length;}
 try{return JSON.parse(new TextDecoder().decode(bytes));}catch{return null;}
}
export function makeHandler({readHash,writeHash,load,put,now=()=>Date.now()}){
 return async req=>{
  if(req.method==='GET'){
    if(!await authorized(req.headers.get('X-POS7-Watch-Token'),readHash))return reply(401,{error:'unauthorized'});
    try{return reply(200,render(await load(),now()));}catch{return reply(200,render(null,now()));}
  }
  if(req.method==='POST'){
    if(!await authorized(req.headers.get('X-POS7-Watch-Write-Token'),writeHash))return reply(401,{error:'unauthorized'});
    if(!(req.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))return reply(400,{error:'invalid_sample'});
    const sample=await readSmallJSON(req);
    if(!validSample(sample,now()))return reply(400,{error:'invalid_sample'});
    try{return await put(sample)===true?reply(200,{accepted:true}):reply(409,{error:'rejected_sample'});}catch{return reply(503,{error:'temporarily_unavailable'});}
  }
  return reply(405,{error:'method_not_allowed'});
 };
}

