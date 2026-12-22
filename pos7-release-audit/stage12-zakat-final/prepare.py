from pathlib import Path
import json,re
P=Path(__file__).parent
s=(P/'installed_index.html').read_text()
def once(src,old,new):
 n=src.count(old)
 assert n==1, (n,old[:100])
 return src.replace(old,new,1)
# The sale receipt totals function is shared by Android HTML and Bluetooth canvas.
s=once(s,"const total=inv.includePrintDelivery?deliveredTotal(inv,s):totalUSD(inv);","const total=inv.includePrintDelivery?deliveredTotal(inv,s):totalUSD(inv);\n if(inv.includePrintDelivery)return [['إجمالي الفاتورة',fMoney(Math.round(total*1e8)/1e8,cur,inv)]];")
s=once(s,"(i===3?' class=\"grand\"':'')+'>'+k","(inv.includePrintDelivery||i===3?' class=\"grand\"':'')+'>'+k")
s=once(s,"stage8Totals(inv,s,cur).forEach(([k,v],i)=>draw(k+': '+v,i===3,'right',Math.round(fs*(i===3?1.12:.94))))","stage8Totals(inv,s,cur).forEach(([k,v],i)=>draw(k+': '+v,inv.includePrintDelivery||i===3,'right',Math.round(fs*(inv.includePrintDelivery||i===3?1.12:.94))))")
s=once(s,"عند تحديد الديليفري يظهر «المجموع النهائي» مع مجموع الفاتورة ورسم التوصيل.","عند تحديد الديليفري يظهر إجمالي الفاتورة شاملاً رسم التوصيل فقط، دون المبلغ المدفوع أو الأرصدة.")
# Local analytic snapshots. No accounting rows/revisions are changed.
s=once(s,"const floor10='2026-12-07',finite=Number.isFinite;","const floor10='2026-12-19',finite=Number.isFinite;")
s=once(s,"let inv=0,bad=0,negative=0,missing=0;\n for(const p of state.products){","let inv=0,bad=0,negative=0,missing=0,identity=0;const ids=new Set(),bars=new Set();\n for(const p of state.products){")
s=once(s,"const q=num(p.stock);if(!q)continue;","const id=String(p.id??''),bc=POS7IdentityGuardR352.norm(p.barcode);if(!Number.isSafeInteger(p.id)||p.id<=0||!bc||ids.has(id)||bars.has(bc))identity++;ids.add(id);bars.add(bc);\n  const q=num(p.stock);if(!q)continue;")
s=once(s,"row.inv=missing?null:round(inv);row.stockOK=!bad&&!missing;","if(identity)row.flags.push('تعارض في هوية المخزون • '+identity);\n row.inv=missing?null:round(inv);row.stockOK=!bad&&!missing&&!identity;")
# New manager fields are comparable to the saved-balance report (include Whish, no owner's wallet).
s=once(s,"if(row.inv!=null){row.size=round(row.inv+row.cash+row.due);row.cap=round(row.size-row.owe)}\n return row","""if(row.inv!=null){row.size=round(row.inv+row.cash+row.due);row.cap=round(row.size-row.owe)}
 try{
  const cust=Object.entries(state.customers||{}),supp=Object.entries(state.suppliers||{});
  const c=cust.map(([n,v])=>num(v)),p=supp.map(([n,v])=>num(v));
  const cash=['main_usd','cashier_usd','wish_usd','main_lbp','cashier_lbp','wish_lbp'].reduce((z,a)=>z+num(window.mcBalance(a))/(a.endsWith('lbp')?fx:1),0);
  // Record last registered sale, not an inference of actual demand.
  const latest=new Map();let first=null;
  const catalog=new Map(state.products.filter(x=>x&&!x.deleted&&!x.isDeleted).map(x=>[String(x.id),String(x.barcode??'')])),byBarcode=new Map([...catalog].map(([id,bc])=>[bc,id]));
  for(const d of state.sales||[]){if(!valid(d))continue;const t=Date.parse(d.date);if(!Number.isFinite(t))continue;const date=day(new Date(t));if(!first||date<first)first=date;
   for(const l of d.items||[]){const id=String(l.productId??l.id??''),bc=String(l.barcode??'');const matched=bc&&byBarcode.has(bc)&&(!catalog.has(id)||catalog.get(id)===bc)?byBarcode.get(bc):(!bc&&catalog.has(id)?id:null);if(matched==null)continue;if(date>(latest.get(matched)||''))latest.set(matched,date);}
  }
  let stagnant=0;for(const x of state.products||[]){if(!x||x.deleted||x.isDeleted||!(+x.stock>0))continue;const last=latest.get(String(x.id)),created=x.createdAt?day(new Date(x.createdAt)):null;
   if(x.frozen||(last&&last<=shift(k,-10))||(!last&&first&&created>=first&&created<=shift(k,-10)))stagnant+=num(x.stock)*num(x.cost);
  }
  const rec=c.reduce((z,v)=>z+Math.max(v,0),0),pay=p.reduce((z,v)=>z+Math.max(v,0),0);
  let aged=null,ageUnknown=null;
  try{
    if(state.customerOpeningBalances&&typeof state.customerOpeningBalances==='object'){
     const by=new Map();for(const d of state.sales||[]){if(!valid(d))continue;let debt=d.debtUSD??d.debt;if(debt==null||!Number.isFinite(+debt)||+debt<0)throw Error('دين ناقص');debt=+debt;if(d.debtUSD==null&&d.currency==='LBP'&&!d.multiCurrency){const rate=num(d.fxRate||d.exchangeRate);if(rate<=0)throw Error('صرف ناقص');debt/=rate}const when=day(new Date(d.date));const name=String(d.customer??'').trim();if(!by.has(name))by.set(name,[]);by.get(name).push({when,debt});}
     aged=0;ageUnknown=0;for(const [name,value] of cust){let left=Math.max(0,num(value));for(const inv of (by.get(name)||[]).sort((a,b)=>b.when.localeCompare(a.when))){const take=Math.min(left,inv.debt);if(inv.when<shift(k,-30))aged+=take;left-=take;if(left<=0)break}ageUnknown+=Math.max(0,left);}
    }
  }catch{aged=null;ageUnknown=null}
  row.manager={v:1,aged,ageUnknown,receivable:round(rec),payable:round(pay),cash:round(cash),cashCover:pay>0?cash/pay:null,working:row.stockOK?round(row.inv+c.reduce((z,v)=>z+v,0)-p.reduce((z,v)=>z+v,0)+cash):null,stagnant:row.stockOK?round(stagnant):null};
 }catch(e){row.flags.push('قراءة مؤشرات المدير ناقصة');}
 return row""")
# Efficient daily sampled availability: one dictionary per store, two bits per item per day, 61-day rolling history, idle only.
anchor="function capture(force){"
s=once(s,anchor,"""let availOwner=null,availCache=null,availKey=null;
function managerAvail(readOnly=false){
 const key=archiveKey();if(!key)return null;
 if(availOwner!==state||availKey!==key){
  availOwner=state;availKey=key;availCache=null;
  try{const q=JSON.parse(localStorage.getItem('managerAvailability1:'+key)||'null');if(q?.v===1&&Array.isArray(q.keys)&&q.days&&q.keys.length<=30000)availCache=q}catch{}
 }
 return availCache||(readOnly?null:(availCache={v:1,keys:[],days:{}}));
}
function captureManagerAvailability(k,r){
 if(!r.stockOK)return;
 try{
  const a=managerAvail();if(!a)return;
  const ix=new Map(a.keys.map((x,i)=>[x,i])),seen=[],positive=[];
  for(const p of state.products||[]){if(!p||p.deleted||p.isDeleted)continue;const key=JSON.stringify([String(p.id),String(p.barcode??'')]);
   if(!ix.has(key)){if(a.keys.length>=30000)return;ix.set(key,a.keys.length);a.keys.push(key)}
   const i=ix.get(key);seen.push(i);if(+p.stock>0&&!p.frozen)positive.push(i);
  }
  const encode=xs=>{const b=new Uint8Array(Math.ceil(a.keys.length/8));for(const i of xs)b[i>>3]|=1<<(i&7);return btoa(String.fromCharCode(...b))};
  const reading={at:r.at,seen:encode(seen),positive:encode(positive)},prior=a.days[k];if(prior&&prior.seen===reading.seen&&prior.positive===reading.positive)return;a.days[k]=reading;
  for(const d of Object.keys(a.days))if(d<shift(k,-61))delete a.days[d];
  localStorage.setItem('managerAvailability1:'+availKey,JSON.stringify(a));
 }catch(e){r.flags.push('تعذر حفظ قراءة التوفر المحلية')}
}
window.pos7ManagerAnalyticsHistory=()=>({rows:history(),availability:managerAvail(true)});
"""+anchor)
s=once(s,"h[k]=r;last=r.at;prev=id;","h[k]=r;last=r.at;prev=id;\n captureManagerAvailability(k,r);")
# Retain independent financial readings even when stock verification fails.
s=once(s,"k<day()&&r.stockOK&&Number.isFinite(r.inv)&&r.at>","k<day()&&((r.stockOK&&Number.isFinite(r.inv))||r.manager?.v===1)&&r.at>")
s=once(s,"if(v.stockOK&&Number.isFinite(v.inv))archive[date]=v;else delete archive[date]","if((v.stockOK&&Number.isFinite(v.inv))||v.manager?.v===1)archive[date]=v;else delete archive[date]")
s=once(s,"if(!r.stockOK)return;\n try{\n  const a=managerAvail();if(!a)return;","try{\n  const a=managerAvail();if(!a)return;if(!r.stockOK){if(a.days[k]){delete a.days[k];localStorage.setItem('managerAvailability1:'+availKey,JSON.stringify(a));}return;}")
# Extract / decode manager iframe. Keep escaping closing scripts and HTML start chars.
at=s.index('const markup=',s.index('id="pos39-manager-readonly"'))+len('const markup=')
m,n=json.JSONDecoder().raw_decode(s[at:]); end=at+n;hostEnd=s.index('</script>',end); h=s[end:hostEnd]
# Host only exports derived daily readings and sanitized active product rows. Doesn't alter financial data.
h=once(h,"data[k]=(s[k]||[]).map(x=>","data[k]=(k==='products'?(s[k]||[]).filter(x=>x&&!x.deleted&&!x.isDeleted):(s[k]||[])).map(x=>")
h=once(h,"return {app:'POS7',createdAt:new Date().toISOString(),data};}","const historic=window.pos7ManagerAnalyticsHistory?.();if(historic){data.managerDaily=historic.rows;data.managerAvailability=historic.availability;}return {app:'POS7',createdAt:new Date().toISOString(),data};}")
# Retain iframe and state throughout product operations. For full stock editor keep overlay hidden until editor closes.
h=once(h,"watch=0,waiting=false,lastRequest=0;","watch=0,waiting=false,lastRequest=0,productRoute=null;")
h=once(h,"function active(){const a=actor();return a&&a.sessionId===session&&$('home')?.classList.contains('active')&&$('home').dataset.r415View==='commands'}","function active(){const a=actor();return a&&a.sessionId===session&&((productRoute&&productRoute.session===session)||($('home')?.classList.contains('active')&&$('home').dataset.r415View==='commands'))}")
h=once(h,"waiting=false;session=null;lastRequest=0;","waiting=false;session=null;lastRequest=0;productRoute=null;")
h=once(h,"watch=setInterval(()=>{if(!active())close()},250);","watch=setInterval(()=>{if(!active()){close();return}if(productRoute)finishProductRoute()},250);")
h=once(h,"if(!active()||!window.v250Can?.('stock')||!['info','quantity'].includes(msg.action)","if(productRoute||!active()||!window.v250Can?.('stock')||!['info','quantity','freeze'].includes(msg.action)")
h=once(h,"""const id=matches[0].id,expected=session;
 close();
 if(actor()?.sessionId!==expected||!window.v250Can?.('stock'))return;
 if(msg.action==='quantity')return window.pos421OpenQuickProduct(id,'mStock');
 window.openPage('stock');
 if(actor()?.sessionId!==expected||!$('stock')?.classList.contains('active')||!window.v250Can?.('stock'))return;
 return window.openProductModal(id);
}""","""const id=matches[0].id,expected=session;
 if(msg.action==='freeze'){
  if(!confirm(matches[0].frozen?'إلغاء تجميد الصنف؟':'تجميد الصنف ومنع اختياره في البيع والشراء؟'))return;
  if(actor()?.sessionId!==expected||!window.v250Can?.('stock'))return;
  window.pos467ToggleFreeze(id);update();return;
 }
 productRoute={session:expected,action:msg.action,started:Date.now()};
 try{
  if(msg.action==='quantity'){window.pos421OpenQuickProduct(id,'mStock');return;}
  overlay.style.display='none';
  window.openPage('stock');
  if(actor()?.sessionId!==expected||!$('stock')?.classList.contains('active')||!window.v250Can?.('stock')){close();return;}
  window.openProductModal(id);
 }catch(e){finishProductRoute(true);}
}
function finishProductRoute(force=false){
 if(!productRoute)return;const route=productRoute;
 if(actor()?.sessionId!==route.session||!window.v250Can?.('stock')||document.hidden){close();return;}
 if(!force&&(Date.now()-route.started<300||(route.action==='quantity'?$('r421QuickProduct')?.open:$('productModal')?.classList.contains('show'))))return;
 if(route.action==='info'||!$('home')?.classList.contains('active')||$('home').dataset.r415View!=='commands'){
  try{window.openPage('home')}catch(e){close();return;}
  if(!$('home')?.classList.contains('active')||$('home').dataset.r415View!=='commands'){close();return;}
 }
 productRoute=null;if(overlay)overlay.style.display='';update();
}""")
# Escape in native modal must not close the preserved manager.
h=once(h,"if(e.key==='Escape'&&overlay)close()","if(e.key==='Escape'&&overlay&&!productRoute&&!document.querySelector('dialog[open]'))close()")
# Engine: identify all groups including composite duplicates and missing identities, preserve accounting totals.
m=once(m,"const UNKNOWN='@unknown', CASH='@cash', OTHER='@unattributed', EXCLUDED='@excluded-duplicate-id';","""const UNKNOWN='@unknown', CASH='@cash', OTHER='@unattributed', EXCLUDED='@excluded-duplicate-id';
const normCode=v=>{const x=String(v??'').trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660))).replace(/\\s+/g,'').toLowerCase();return /^\\d+$/.test(x)?x.replace(/^0+(?=\\d)/,''):x};
""")
m=once(m,"id:String(p.id??''),barcode:String(p.barcode??''),name:String(p.name??'')","id:String(p.id??''),invalidId:!Number.isSafeInteger(p.id)||p.id<=0,barcode:String(p.barcode??''),name:String(p.name??'')")

m=once(m,"const pro=s.products.map((p,i)=>","const pro=s.products.filter(p=>p&&!p.deleted&&!p.isDeleted).map((p,i)=>")
m=once(m,"key:'p:'+String(p.barcode??'')+'|'+String(p.id??'')+'|'+(p.barcode?'':i)","key:'p:'+String(p.barcode??'')+'|'+String(p.id??'')+'|'+i")
# Existing key format used for partner links and tests; preserve old keys when unique, only suffix actual duplicate composites.
m=once(m,"if(new Set(pro.map(p=>p.key)).size!==pro.length)throw Error('هوية صنف مركبة مكررة: لا يمكن التحليل دون مراجعة');const ids=index(pro,p=>p.id),bars=index(pro,p=>p.barcode),byKey=new Map(pro.map(p=>[p.key,p]));","const composites=grouping(pro,p=>JSON.stringify([p.id,p.barcode]));for(const group of composites.values())if(group.length===1&&group[0].barcode)group[0].key='p:'+group[0].barcode+'|'+group[0].id+'|';const ids=index(pro,p=>p.id),bars=index(pro,p=>normCode(p.barcode)),byKey=new Map(pro.map(p=>[p.key,p]));")
m=once(m,"const excludedKeys=new Set([...ids.values()].filter(v=>v.length>1).flat().map(p=>p.key));","""const conflicts=[...Array.from(ids.entries()).filter(([k,v])=>v.length>1).map(([key,rows])=>({type:'معرّف مكرر',key,rows})),...Array.from(bars.entries()).filter(([k,v])=>v.length>1).map(([key,rows])=>({type:'باركود مكرر',key,rows})),...pro.filter(p=>p.invalidId||!normCode(p.barcode)).map(p=>({type:'هوية غير صالحة أو ناقصة',key:p.id||p.barcode,rows:[p]}))];
 const excludedKeys=new Set(conflicts.flatMap(g=>g.rows.map(p=>p.key)));""")
m=once(m,"let b=String(l.barcode??''),id=String(l.productId??l.id??''),bs=bars.get(b)||[]","let b=normCode(l.barcode),id=String(l.productId??l.id??''),bs=bars.get(b)||[]")
# Collect probable invoice links without modifying them. Only scan when conflicts exist.
m=once(m,"const purchases=[],lots=new Map();","""if(conflicts.length){
 const refs=new Map();for(const [table,items] of Object.entries(s))if(['sales','purchases','salesReturns','purchaseReturns'].includes(table))for(const inv of items)for(const line of inv.items||[]){for(const key of ['i:'+String(line.productId??line.id??''),'b:'+normCode(line.barcode)]){if(!refs.has(key))refs.set(key,new Set());refs.get(key).add(table+':'+String(inv.number??inv.id));}}
 for(const g of conflicts)g.rows=g.rows.map(p=>({name:p.name,id:p.id,barcode:p.barcode,stock:p.stock,possibleRefs:new Set([...(refs.get('i:'+p.id)||[]),...(refs.get('b:'+normCode(p.barcode))||[])]).size}));
 }
 const purchases=[],lots=new Map();""")
m=once(m,"perf:perfInput(s,docs),excludedKeys,schema:","perf:perfInput(s,docs),excludedKeys,conflicts,managerDaily:s.managerDaily||{},managerAvailability:s.managerAvailability||null,schema:")
# Recorded local stock isn't disqualified by cloud revision flags.
m=once(m,"const reliable=d.pro.every(p=>!p.untrusted&&p.stock>=0)&&d.excludedKeys.size===0&&d.customers.every(x=>F(x.balance))&&d.suppliers.every(x=>F(x.balance));","const reliable=d.asOf>='2026-12-19'&&d.pro.every(p=>p.stock>=0&&(p.stock===0||p.cost>0))&&d.excludedKeys.size===0&&d.customers.every(x=>F(x.balance))&&d.suppliers.every(x=>F(x.balance));")
m=once(m,"cash, cashCover:","cash, cashCover:") if False else m
m=once(m,"cash,cashCover:ratio(cash,payable),aged","cash,cashCover:ratio(cash,payable),stockLocalOK:reliable,aged")
# Unified sales / purchasing policy.
m=once(m,"function evaluate(d,{end=d.end,fixed=null,fixedCategories=[]}={}){","""function quantityPolicy(products,{minQty=10,highPercent=150,lowPercent=50,weakMargin=10,strongMargin=15}={}){
 const active=products.filter(p=>!p.frozen&&p.now.qty>0&&p.now.count>0&&p.now.revenue>0);
 const mean=active.length?sum(active,p=>p.now.qty)/active.length:null;
 const min=Math.max(1,Math.min(100000,Number(minQty)||10)),hi=Math.max(100,Math.min(1000,Number(highPercent)||150))/100,lo=Math.max(1,Math.min(99,Number(lowPercent)||50))/100;
 return {mean,high:mean===null?null:Math.max(min,mean*hi),low:mean===null?null:mean*lo,weak:Math.max(0,Math.min(100,Number(weakMargin)||10))/100,strong:Math.max(0,Math.min(100,Number(strongMargin)||15))/100,count:active.length,min};
}
function classifyProducts(products,policy){
 for(const p of products){const a=p.now;
  p.velocity=policy.mean===null?'unknown':a.qty<=0||a.qty<policy.low?'slow':a.qty>=policy.high?'fast':'medium';
  p.marginBand=!F(a.margin)?'unknown':a.margin<=0?'loss':a.margin<.05?'veryWeak':a.margin<policy.weak?'weak':a.margin<policy.strong?'good':'strong';
  p.purchaseGroup=p.stock!==0||p.frozen?'none':!a.count||!F(a.profit)||!F(a.margin)?'review':a.profit<=0?'loss':p.velocity==='fast'&&['good','strong'].includes(p.marginBand)?'priority':p.velocity==='fast'?'priceReview':p.velocity==='slow'&&p.marginBand==='strong'?'limited':p.velocity==='slow'&&['weak','veryWeak'].includes(p.marginBand)?'lowPriority':p.marginBand==='strong'||p.marginBand==='good'?'normal':'review';
 }
 return policy;
}
function evaluate(d,{end=d.end,fixed=null,fixedCategories=[],minQty=10,highPercent=150,lowPercent=50,weakMargin=10,strongMargin=15}={}){""")
m=once(m,"const byName=new Map(d.customers.map","const policy=classifyProducts(products,quantityPolicy(products,{minQty,highPercent,lowPercent,weakMargin,strongMargin}));\n const byName=new Map(d.customers.map")
m=once(m,"out=products.filter(p=>!p.frozen&&p.stock===0&&p.now.profit>0)","out=products.filter(p=>['priority','normal','limited','priceReview'].includes(p.purchaseGroup))")
m=once(m,"for(let p of out)add(3,1,p.key,p.name,p.now.profit,'ربح تاريخي','صنف نافد كان مربحًا؛ راجع الطلب والتوفر قبل الشراء.');","for(let p of out)add(3,p.purchaseGroup==='priority'?1:2,p.key,p.name,p.now.profit,'ربح تاريخي',p.purchaseGroup==='priority'?'أولوية مراجعة الشراء: حركة بيع مرتفعة وهامش جيد.':p.purchaseGroup==='priceReview'?'نازل الهامش رغم كثرة البيع؛ راجع السعر والكلفة.':'راجع الطلب المسجل والتوفر قبل الشراء.');")
m=once(m,"excludedProducts:d.excludedKeys.size,stockPositive","excludedProducts:d.excludedKeys.size,identityConflicts:d.conflicts,policy,stockPositive")
# Daily snapshot metrics: full period only when all days are covered; otherwise report explicit documented subperiod.
m=once(m,"const evaluate40=(d,o)=>{const r=evaluate(d,o);r.performance40=perfMetrics(d,r);r.history40=historyMetrics(d,r);return r};","""const referenceDay='2026-12-19';
function dailyMetrics(d,p){
 const rows=[];let count=0;
 for(let k=p.from;k<=p.to;k=shift(k,1)){
  const x=d.managerDaily[k];if(k>=referenceDay&&x?.k===k&&x.stockOK===true&&F(x.inv)&&x.inv>=0){rows.push(x);count++;}
 }
 const full=rows.length===days(p.from,p.to)&&rows.length>0,avg=rows.length?sum(rows,x=>x.inv)/rows.length:null;
 const completeManager=full&&rows.every(x=>x.manager?.v===1&&F(x.manager.working)),last=d.managerDaily[p.to]?.manager;
 const oldEnd=last?.v===1?last:{};
 let covered=null;
 if(rows.length){const set=new Set(rows.map(x=>x.k));const vals=d.sales.filter(x=>set.has(x.date));const profits=summary(vals);const cost=F(profits.profit)?profits.revenue-profits.profit:null;
  covered={count,from:rows[0].k,to:rows.at(-1).k,average:avg,turnover:cost>=0?ratio(cost,avg):null,gmroi:ratio(profits.profit,avg)};
 }
 const cap=completeManager?sum(rows,x=>x.manager.working)/rows.length:null;
 return {count,full,avg:full?avg:null,turnover:full&&F(p.profit)&&p.revenue-p.profit>=0?ratio(p.revenue-p.profit,avg):null,gmroi:full?ratio(p.profit,avg):null,capitalReturn:ratio(p.net,cap),cap,covered,end:oldEnd};
}
function applyAvailability(d,r){
 const a=d.managerAvailability;if(!a||a.v!==1||!Array.isArray(a.keys)||a.keys.length>30000||!a.days)return null;
 function readings(from,to){const rows=[];for(let k=from;k<=to;k=shift(k,1)){if(new Date(k+'T12:00:00Z').getUTCDay()===0)continue;const x=a.days[k];if(!x||typeof x.seen!=='string'||typeof x.positive!=='string')return null;try{rows.push({seen:atob(x.seen),positive:atob(x.positive)})}catch{return null}}return rows.length?rows:null}
 const rows=readings(r.from,r.end),past=readings(r.old.from,r.old.to);if(!rows||!r.now.coverage)return null;
 const ix=new Map(a.keys.map((x,i)=>[x,i]));let slow=0,known=0;
 const bit=(v,i)=>!!(v.charCodeAt(i>>3)&(1<<(i&7)));
 for(const p of r.products){const i=ix.get(JSON.stringify([p.id,p.barcode]));if(i===undefined||!rows.every(x=>bit(x.seen,i)))continue;p.availableSamples=rows.filter(x=>bit(x.positive,i)).length;p.sampleDays=rows.length;known++;
  if(!p.frozen&&p.stock>0&&p.availableSamples>=Math.ceil(rows.length*.8)&&p.velocity==='slow'){p.slowObserved=true;slow++}
  if(!p.frozen&&p.availableSamples>=Math.ceil(rows.length*.8)&&p.now.qty>0)p.coverSamples=p.stock/(p.now.qty/p.availableSamples);
  if(!p.frozen&&past&&r.old.coverage&&past.every(x=>bit(x.seen,i))&&p.availableSamples>=Math.ceil(rows.length*.8)){
   const prev=past.filter(x=>bit(x.positive,i)).length;if(prev>=Math.ceil(past.length*.8)&&p.old.qty>0&&p.now.qty>=0)p.observedTrend=(p.now.qty/p.availableSamples)/(p.old.qty/prev)-1;
  }
 }
 return {slow,known,days:rows.length,comparison:!!past&&r.old.coverage};
}
const evaluate40=(d,o)=>{const r=evaluate(d,o);r.performance40=perfMetrics(d,r);r.history40=historyMetrics(d,r);r.daily={now:dailyMetrics(d,r.now),old:dailyMetrics(d,r.old)};const cashDate=r.history40?.cashDaily?.find(x=>x.day===r.old.to);if(cashDate&&F(cashDate.value)){r.daily.old.end={...r.daily.old.end,cash:cashDate.value,cashCover:ratio(cashDate.value,r.daily.old.end.payable)};}r.availability=applyAvailability(d,r);return r};""")
# Engine tests will call exported pure policy and daily helpers.
m=once(m,"return {normalize,evaluate:evaluate40,observe,","return {normalize,evaluate:evaluate40,quantityPolicy,classifyProducts,dailyMetrics,observe,")
# Display conflicts and local/cloud distinctions.
m=once(m,"p.untrusted?'مخزون موجب لكن مراجعة الرصيد غير موثوقة.'","p.untrusted?'رصيد محلي؛ علامة تدقيق المزامنة لم تعتمد سحابيًا.'")
m=once(m,"عدل الكمية</button></div><span","عدل الكمية</button><button type=\"button\" data-product-action=\"freeze\" data-product-key=\"${esc(p.key)}\">${p.frozen?'إلغاء التجميد':'تجميد'}</button></div><span")
m=once(m,"if(!['info','quantity'].includes(d.productAction))","if(!['info','quantity','freeze'].includes(d.productAction))")
m=once(m,"function renderCapital(r){","""function identityPanel(r){if(!r.identityConflicts?.length)return note('لا تعارض حالي في المعرّفات أو الباركودات ضمن هذه اللقطة.','green');
 return panel('أصناف تحتاج مراجعة الهوية — لا تحذف صنفًا مرتبطًا بحركة',r.identityConflicts.map(g=>'<details><summary>'+esc(g.type)+' • '+esc(g.key)+' ('+g.rows.length+')</summary>'+g.rows.map(p=>'<p>'+esc(p.name)+' | ID '+esc(p.id)+' | '+esc(p.barcode)+' | كمية '+num(p.stock)+' | '+num(p.possibleRefs)+' مستند بيع أو شراء أو مرتجع محتمل الارتباط؛ افحص بقية السجلات قبل الحذف</p>').join('')+'</details>').join(''));}
function renderCapital(r){""")
m=once(m,"return grid([metric('المخزون الموجب بالكلفة'","return identityPanel(r)+grid([metric('المخزون الموجب بالكلفة'")
m=once(m,"لا توجد لقطات مخزون يومية مكتملة في النسخة. لا نختلق متوسط المخزون أو تغير رأس المال المعطل تاريخيًا.","يبدأ اعتماد القراءات المحلية من 19/12/2026، وتظهر الفترات الموثقة فعليًا في التقييم الإداري.")
m=once(m,"function renderPerformance(r){let n=r.now,o=r.old,p=r.performance40,a=p.now,b=p.old;let rows=[","function renderPerformance(r){let n=r.now,o=r.old,p=r.performance40,a=p.now,b=p.old,d=r.daily.now,e=r.daily.old;let rows=[")
subs={
"['متوسط قيمة المخزون',null,null":"['متوسط قيمة المخزون',d.avg,e.avg",
"['دوران المخزون',null,null":"['دوران المخزون',d.turnover,e.turnover",
"['البضاعة الجامدة',sum(r.risk,p=>p.stockValue),null":"['البضاعة الجامدة',sum(r.risk,p=>p.stockValue),e.end.stagnant??null",
"['البضاعة قليلة الطلب',null,null":"['البضاعة قليلة الحركة رغم التوفر المرصود',r.availability?.slow??null,null",
"['كفاءة الشراء',null,null,pct,'قياس العائد على البضاعة المشتراة.','يلزم تحديد الدفعات المباعة وقيمة المخزون المتوسط دون تكرار.']":"['العائد الإجمالي على متوسط المخزون (GMROI)',d.gmroi,e.gmroi,pct,'إجمالي الربح ÷ متوسط المخزون بالكلفة؛ مقياس بديل لكفاءة رأس المال، وليس ربح دفعات الشراء بعينها.','يلزم تاريخ المخزون المكتمل؛ كفاءة دفعات الشراء تحتاج إسنادًا موثقًا للدفعات المباعة.']",
"['الديون الأقدم من 30 يومًا — تقديري',p.aged,null":"['الديون الأقدم من 30 يومًا — تقديري',p.aged,e.end.aged??null",
"['ذمم الزبائن الموجبة المحفوظة',r.receivable,null":"['ذمم الزبائن الموجبة المحفوظة',r.receivable,e.end.receivable??null",
"['ذمم الموردين الموجبة المحفوظة',r.payable,null":"['ذمم الموردين الموجبة المحفوظة',r.payable,e.end.payable??null",
"['السيولة حسب دفتر الحركة',p.cash,null":"['السيولة حسب دفتر الحركة',p.cash,e.end.cash??null",
"['التغطية النقدية لذمم الموردين',p.cashCover,null":"['التغطية النقدية لذمم الموردين',p.cashCover,e.end.cashCover??null",
"['رأس المال العامل وفق الأرصدة المسجلة',p.working,null":"['رأس المال العامل الدفتري المحلي',p.working,e.end.working??null",
"المخزون غير موثق أو سالب أو هوية أصناف متعارضة؛ لا يعتمد رأس المال قبل المراجعة.":"تحقق من الكميات السالبة والكلفة المفقودة والهوية والأرصدة. علامة مراجعة المزامنة لا تمنع قراءة المخزون المحلي.",
"['العائد على متوسط رأس المال',null,null":"['العائد على متوسط رأس المال',d.capitalReturn,e.capitalReturn"
}
for a,b in subs.items():m=once(m,a,b)
m=once(m,"let matched=r.matched;if(!o.coverage&&matched)","""x+=identityPanel(r)+note('مرجع المخزون المحلي 19/12/2026. قراءة الدفتر لا تعني جردًا ماديًا مستقلًا. عدد علامات مراجعة المزامنة: '+num(p.stockFlagged)+'؛ عدد الكميات السالبة: '+num(p.stockNegative)+'.');
 if(d.covered&&!d.full){const v=d.covered;x+=panel('الفترة الموثّقة المتاحة فقط',grid([metric('أيام القراءات',num(v.count)+' من 30','blue',v.from+' — '+v.to+'؛ قد توجد أيام ناقصة'),metric('متوسط القراءات',money(v.average)),metric('دوران أيام القراءات فقط',num(v.turnover)),metric('عائد المخزون لأيام القراءات فقط',pct(v.gmroi))])+note('لا تساوي هذه النتائج حساب 30 يومًا كاملاً. لا ترحيل ولا تقدير للأيام التي لا تحتوي لقطة.'))}
 let matched=r.matched;if(!o.coverage&&matched)""")
m=once(m,"function renderPurchase(r){let out=r.products.filter(x=>!x.frozen&&x.stock===0&&x.now.profit>0),slow=r.risk.filter(x=>!x.frozen),groups={out,slow,negative:r.negativeStock,unknown:[]};let xs=filter==='all'?out:groups[filter]||[];","""function policyPanel(r){let p=r.policy;return note('متوسط صافي الكمية خلال 30 يومًا: '+num(p.mean)+' • كثير البيع ≥ '+num(p.high)+' • قليل البيع < '+num(p.low)+' • أصناف باعت: '+num(p.count)+'. تقاس الوحدات بوحدة البيع المسجلة، لا بقيمة الدولار. عند نقص أيام التوفر تصنيف للحركة المسجلة لا للطلب الحقيقي.')+panel('حدود التصنيف — لهذه الجلسة', '<div class="toolbar"><label>أقل كمية لكثير البيع <input id="minQty" type="number" min="1" value="'+(options.minQty??10)+'"></label><label>نسبة كثير البيع % <input id="highPercent" type="number" min="100" max="1000" value="'+(options.highPercent??150)+'"></label><label>نسبة قليل البيع % <input id="lowPercent" type="number" min="1" max="99" value="'+(options.lowPercent??50)+'"></label><label>هامش ضعيف أقل من % <input id="weakMargin" type="number" min="5" max="100" value="'+(options.weakMargin??10)+'"></label><label>هامش مرتفع من % <input id="strongMargin" type="number" min="5" max="100" value="'+(options.strongMargin??15)+'"></label><button id="applyPolicy">تطبيق</button></div>');}
function renderPurchase(r){let out=r.products.filter(x=>x.purchaseGroup!=='none'),slow=r.risk.filter(x=>!x.frozen),groups={out,slow,negative:r.negativeStock,unknown:[]};for(const k of ['priority','normal','priceReview','limited','lowPriority','loss','review'])groups[k]=out.filter(x=>x.purchaseGroup===k);groups.cover=r.products.filter(x=>F(x.coverSamples)&&x.coverSamples>45);groups.up=r.products.filter(x=>F(x.observedTrend)&&x.observedTrend>=.2);groups.down=r.products.filter(x=>F(x.observedTrend)&&x.observedTrend<=-.2);let xs=filter==='all'?out:groups[filter]||[];""")
# Replace original purchase first tile with decision groups: no more 'any positive' as profitable.
m=once(m,"return note('الطلب الحقيقي لا يمكن استنتاجه من المبيعات وحدها عند نفاد الصنف. سجل التوفر اليومي غير مكتمل؛ لا تصنيف قطعي لنمو الطلب أو تراجعه ولا كمية شراء تلقائية.')+grid([tile('out','أصناف نافدة كانت مربحة',num(out.length),'مراجعة حاجة الشراء','amber'),","return policyPanel(r)+note('النفاد وحده لا يثبت قوة الطلب. القرارات توصيات للمراجعة وليست أوامر شراء تلقائية.')+grid([tile('priority','نافدة — أولوية الشراء',num(groups.priority.length),'حركة مرتفعة وهامش جيد/مرتفع','green'),tile('normal','نافدة — شراء طبيعي',num(groups.normal.length),'هامش جيد وحركة ليست مرتفعة','green'),tile('priceReview','نافدة — مراجعة سعر وكلفة',num(groups.priceReview.length),'حركة مرتفعة وهامش ضعيف','amber'),tile('limited','نافدة — شراء محدود',num(groups.limited.length),'قليلة الحركة وهامش مرتفع','blue'),tile('lowPriority','نافدة — أولوية منخفضة',num(groups.lowPriority.length),'قليلة الحركة وهامش ضعيف','gray'),tile('loss','نافدة — دون ربح',num(groups.loss.length),'لا توصية شراء','red'),tile('review','نافدة — معلومات تحتاج مراجعة',num(groups.review.length),'لا أدلة كافية على الأولوية','amber'),")
m=once(m,"let med=valid.map(x=>x.now.revenue).sort((a,b)=>a-b),threshold=med.length?med[Math.floor(med.length/2)]:0;let gs={top,low:valid.filter(x=>x.now.revenue>=threshold&&F(x.now.margin)&&x.now.margin<.10),high:valid.filter(x=>x.now.revenue<threshold&&F(x.now.margin)&&x.now.margin>=.15)","let gs={top,low:valid.filter(x=>x.velocity==='fast'&&F(x.now.margin)&&x.now.margin>0&&x.now.margin<r.policy.weak),high:valid.filter(x=>x.velocity==='slow'&&F(x.now.margin)&&x.now.margin>=r.policy.strong)")
m=once(m,"return grid([tile('top','الأكثر مساهمة في الأرباح'","return policyPanel(r)+grid([tile('top','الأكثر مساهمة في الأرباح'")
m=once(m,"'حد تجريبي: هامش أقل من 10%'","'هامش أقل من '+pct(r.policy.weak)+' وكمية ≥ '+num(r.policy.high)")
m=once(m,"'هامش ≥ 15%'","'هامش ≥ '+pct(r.policy.strong)+' وكمية < '+num(r.policy.low)")
m=once(m,"if(b.id==='applyFixed'){","if(b.id==='applyPolicy'){const v=Object.fromEntries(['minQty','highPercent','lowPercent','weakMargin','strongMargin'].map(k=>[k,Number($(k).value)]));if(!Object.values(v).every(Number.isFinite)||v.minQty<1||v.minQty>100000||v.highPercent<100||v.highPercent>1000||v.lowPercent<1||v.lowPercent>=100||v.weakMargin<5||v.strongMargin<v.weakMargin||v.strongMargin>100)return alert('راجع حدود التصنيف');Object.assign(options,v);send('refresh',null);return;}if(b.id==='applyFixed'){")
# On snapshot refresh retain scroll position, currently selected page/filter, search and paging.
m=once(m,"result=x.result;$('print').disabled=false;","const scrollY=window.scrollY;result=x.result;$('print').disabled=false;")
m=once(m,"render();reviewRecords();};w.onerror","render();requestAnimationFrame(()=>window.scrollTo(0,scrollY));reviewRecords();};w.onerror")
m=once(m,"tile('unknown','مشتريات زائدة عن الحاجة','غير متاح','يحتاج تاريخ المخزون والتوفر','gray'),tile('unknown','أصناف يتزايد الطلب عليها','غير متاح','لا نحكم على الطلب من المبيعات وحدها','gray'),tile('unknown','أصناف يتراجع الطلب عليها','غير متاح','نستبعد أيام النفاد؛ السجل ناقص','gray')","tile('cover','غطاء مخزون مرتفع (تقديري)',r.availability?num(groups.cover.length):'غير متاح','أكثر من 45 يوم بيع وفق اللقطات؛ لا يثبت شراءً زائدًا','amber'),tile('up','ارتفاع معدل البيع المرصود',r.availability?.comparison?num(groups.up.length):'غير متاح','زيادة 20% مع توفر مرصود كافٍ في الفترتين','green'),tile('down','انخفاض معدل البيع المرصود',r.availability?.comparison?num(groups.down.length):'غير متاح','انخفاض 20% مع توفر مرصود كافٍ؛ لا يثبت تراجع الطلب','amber')")
# Preserve details of velocity / availability in row.
m=once(m,"${m('الكمية المباعة',num(p.now.qty))}","${m('الكمية المباعة',num(p.now.qty))}${m('حركة البيع',({fast:'كثيرة',medium:'متوسطة',slow:'قليلة',unknown:'غير متاح'})[p.velocity]??'غير متاح')}${F(p.availableSamples)?m('لقطات توفر الصنف',p.availableSamples+' / '+p.sampleDays):''}")
# Current and historic records use different definitions, avoid silently comparing point-in-time current to old end.
# Pricing is actionable only for products currently in stock or with actual recorded sales/purchases in the recent window.
# Include today's partial activity in eligibility without changing the 30-completed-day performance figures.
m=once(m,"function classifyProducts(products,policy){","function pricingEligible(p,saleActivity,purchaseActivity){return !p.frozen&&(p.stock>0||saleActivity||purchaseActivity)}\nfunction classifyProducts(products,policy){")
m=once(m,"return {...p,...t,last,age,group,stockValue,baseRate,cover,availabilityKnown:false,markup","const pricingActive=pricingEligible(p,ls.some(x=>x.date>=from&&x.date<=d.asOf),(purchaseByProd.get(p.key)||[]).some(x=>x.date>=from&&x.date<=d.asOf));\n return {...p,...t,last,age,group,stockValue,baseRate,cover,availabilityKnown:false,pricingActive,markup")
m=once(m,"price=products.filter(p=>!p.frozen&&p.priceImpact>0)","price=products.filter(p=>p.pricingActive&&p.priceImpact>0)")
m=once(m,"return {normalize,evaluate:evaluate40,quantityPolicy,classifyProducts,","return {normalize,evaluate:evaluate40,quantityPolicy,classifyProducts,pricingEligible,")
m=once(m,"function renderPricing(r){let p=r.products.filter(x=>!x.frozen)","function renderPricing(r){let p=r.products.filter(x=>x.pricingActive)")
m=once(m,"return note('هامش البيع التاريخي = الربح ÷ الإيراد؛","return note('يظهر في ذكاء التسعير المخزون المتوفر أو الأصناف التي لها حركة بيع أو شراء مسجلة خلال آخر 30 يومًا مكتملة واليوم الجاري. الأصناف الصفرية غير النشطة والمجمّدة مستبعدة من هذا التقرير فقط.')+note('هامش البيع التاريخي = الربح ÷ الإيراد؛")
m=once(m,"let a=selectedRows.filter(x=>qmatch(x)&&(!selectedEntity||x.key===selectedEntity||x.name===selectedEntity));","let a=selectedRows.filter(x=>(page!==7||x.pricingActive)&&qmatch(x)&&(!selectedEntity||x.key===selectedEntity||x.name===selectedEntity));")
# Expose the decoded source for diagnostics, preserve embedded HTML escaping.
(P/'manager_corrected.html').write_text(m)
(P/'manager_host_corrected.js').write_text(h)
enc=json.dumps(m,ensure_ascii=False).replace('<','\\u003c')
s=s[:at]+enc+h+s[hostEnd:]
# Native quick-command dormant modal: retain parent, update list after quantity edit.
a=s.index('function dormantCard(){');b=s.index('function customerCard(){',a)
s=s[:a]+(P/'dormant_route.js').read_text()+s[b:]
# Improve read-only historical purchase evidence without weakening approval requirements.
a=s.index('function openJournals(){');b=s.index('root.rc10OpenJournalReview=openJournals;',a)
s=s[:a]+(P/'journal_review.js').read_text()+s[b:]
(P/'index.html').write_text(s)
print('Source prepared, no APK built:',len(s))
