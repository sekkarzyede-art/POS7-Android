(function(root){
'use strict';
const KEY='pos7ZakatV1',DAY=86400000,AC='3220',RATE=.025;
const err=s=>{throw Error(s)},clone=x=>JSON.parse(JSON.stringify(x));
const num=(x,label='القيمة')=>{if(x==null||String(x).trim()===''||!Number.isFinite(Number(x)))err(label+' غير صالحة');return Number(x)};
const cents=x=>{const v=Math.round(num(x)*100);if(!Number.isSafeInteger(v))err('القيمة خارج الحدود');return v};
const money=x=>'$'+(x/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const str=x=>String(x??''),now=()=>new Date().toISOString();
const active=x=>x&&!x.cancelled&&!x.canceled&&!x.voided&&!x.reversed;
function day(x=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Beirut',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(x)).map(p=>[p.type,p.value]));return p.year+'-'+p.month+'-'+p.day}
function dateMs(s){if(!/^\d{4}-\d\d-\d\d$/.test(s)||!Number.isFinite(Date.parse(s+'T12:00:00Z'))||new Date(s+'T12:00:00Z').toISOString().slice(0,10)!==s)err('تاريخ غير صالح');return Date.parse(s+'T12:00:00Z')}
const islamic=new Intl.DateTimeFormat('en-u-ca-islamic-civil',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
function hijri(s){const p=Object.fromEntries(islamic.formatToParts(new Date(dateMs(s))).map(x=>[x.type,x.value]));return {y:+p.year,m:+p.month,d:+p.day}}
function lunarEnd(start){const t=dateMs(start),a=hijri(start);let previous=null;for(let n=348;n<=360;n++){const x=new Date(t+n*DAY).toISOString().slice(0,10),b=hijri(x);if(b.y===a.y+1&&b.m===a.m){if(b.d===a.d)return x;if(b.d<a.d)previous=x;}}if(previous)return previous;err('تعذر تحديد نهاية الحول القمري')}
const hd=s=>{const v=hijri(s);return v.d+'/'+v.m+'/'+v.y+' هـ (حسابي)'};
function store(data){const z=data[KEY];if(z==null)return {v:1,cycles:[]};if(z.v!==1||!Array.isArray(z.cycles))err('سجل الزكاة يحتاج مراجعة');return z}
function get(data,id){const c=store(data).cycles.filter(x=>x.id===id);if(c.length!==1)err('تعذر تحديد دورة الزكاة');return c[0]}
const config=c=>({exclude:0,liabilities:null,share:100,nisab:null,stockOverride:null,stockReason:'',...(c?.config||{})});
function compute(b,c){
 const stock=c.stockOverride==null?b.stock:c.stockOverride,ex=c.exclude??0,due=c.liabilities==null?b.liabilities:c.liabilities,share=num(c.share,'حصة الزكاة'),nisab=c.nisab;
 for(const v of [stock,b.cash,b.receivable,b.liabilities,ex,due])if(!Number.isSafeInteger(v))err('بيانات غير مكتملة');
 if(stock<0||b.receivable<0||b.liabilities<0||ex<0||ex>b.receivable||due<0||due>b.liabilities||share<=0||share>100||nisab!=null&&(!Number.isSafeInteger(nisab)||nisab<=0))err('راجع الاستبعادات والالتزامات والنصاب');
 const base=Math.max(0,stock+b.cash+b.receivable-ex-due),owned=Math.round(base*share/100);
 if(!Number.isSafeInteger(base)||!Number.isSafeInteger(owned))err('القيمة خارج الحدود');
 const meets=nisab==null?null:owned>=nisab;return {stock,cash:b.cash,receivable:b.receivable,ex,collectible:b.receivable-ex,liabilities:b.liabilities,due,share,nisab,base,owned,meets,owed:meets===false?0:Math.round(owned*RATE)};
}
function booked(data){
 const x=root.POS7R423.capital(),i=root.POS7R423.inventory();let bad=0;const seen=new Set(),bars=new Set();
 for(const p of data.products||[]){if(!p||p.deleted||p.isDeleted)continue;
  const q=Number(p.stock),sell=Number(p.sell),id=str(p.id),bar=root.POS7IdentityGuardR352?.norm?.(p.barcode)??str(p.barcode);
  if(!id||!bar||seen.has(id)||bars.has(bar)||!Number.isFinite(q)||q<0||q>0&&(!Number.isFinite(sell)||sell<=0))bad++;
  seen.add(id);bars.add(bar);
 }
 return {stock:cents(i.sale),cash:cents(x.cash),receivable:cents(x.receivable),liabilities:cents(x.liabilities),customer:cents(x.customerDue),supplierCredit:cents(x.supplierCredit),ownerLoan:cents(x.ownerLoan),supplier:cents(x.supplierDue),customerCredit:cents(x.customerCredit),ownerDeposit:cents(x.ownerDeposit),fx:num(x.fx,'سعر الصرف'),bad,at:now(),cashRows:x.cashRows.map(v=>({label:v.label,usd:cents(v.usd)}))};
}
function paid(c){let total=0;for(const v of c.payments||[]){if(!Number.isSafeInteger(v.usd)||v.usd<=0||!['pay','reverse'].includes(v.kind))err('سجل دفعات غير صالح');total+=v.kind==='pay'?v.usd:-v.usd;}if(total<0||c.approved&&total>c.approved.owed)err('مجموع دفعات الزكاة غير مطابق');return total}
function balance(c){return c.approved?c.approved.owed-paid(c):null}
function paymentMatches(data,v){
 const a=(data.mcLedger||[]).filter(x=>x.id===v.cashId&&x.ref===v.ref),b=(data.doubleEntryJournal||[]).filter(x=>x.sourceKey==='zakat:'+v.id&&!x.reversed),j=(data.accountingJournal||[]).filter(x=>x.foreignKey==='mcLedger:'+v.cashId);
 return a.length===1&&a[0].account===v.account&&a[0].amount===(v.kind==='pay'?-v.original:v.original)&&b.length===1&&b[0].id===v.journalId&&cents(b[0].totalDebitUSD)===v.usd&&cents(b[0].totalCreditUSD)===v.usd&&j.length===1;
}
function assertHistory(data,c){const ps=c.payments||[];if(new Set(ps.map(v=>v.id)).size!==ps.length||ps.some(v=>!paymentMatches(data,v)))err('سندات الزكاة تحتاج مطابقة قبل أي دفع');for(const r of ps.filter(x=>x.kind==='reverse'))if(ps.filter(x=>x.kind==='reverse'&&x.of===r.of).length!==1||!ps.some(x=>x.kind==='pay'&&x.id===r.of&&x.usd===r.usd&&x.original===r.original&&x.account===r.account))err('عكس سند الزكاة غير مطابق');paid(c)}
function requireOpen(data,date){const k=day(date);if([...(data.cashClosings||[]),...(data.cashClosingsV286||[])].some(x=>active(x)&&(!x.date||!Number.isFinite(Date.parse(x.date))||day(x.date)===k)))err('اليوم مقفل، لا يمكن تسجيل حركة صندوق')}
function nextSeq(rows,key){let n=Number(key||0);if(!Number.isSafeInteger(n)||n<0)err('عداد غير صالح');for(const x of rows){const m=/^JE-(\d+)$/.exec(str(x.entryNo));if(m)n=Math.max(n,+m[1])}if(!Number.isSafeInteger(++n))err('عداد خارج الحدود');return n}
function payPlan(data,c,r,date,actor,ids){
 if(!c.approved)err('اعتمد مبلغ الزكاة أولاً');assertHistory(data,c);requireOpen(data,date);
 let kind='pay',account=r.account,original,usd,fx,name=str(r.name).trim(),note=str(r.note).trim(),of=null;
 if(!name||!note||name.length>150||note.length>500)err('أدخل الاسم والبيان');
 if(r.reverse){const p=(c.payments||[]).find(x=>x.id===r.reverse&&x.kind==='pay');if(!p||(c.payments||[]).some(x=>x.kind==='reverse'&&x.of===p.id))err('السند غير متاح للعكس');kind='reverse';of=p.id;({account,original,usd,fx}=p);name=p.name;}
 else {if(!['main_usd','main_lbp'].includes(account))err('اختر الصندوق الكبير');original=num(r.amount,'المبلغ');fx=account==='main_usd'?1:num(data.fxRate,'سعر الصرف');if(fx<=0||original<=0||account==='main_usd'&&Math.abs(original-cents(original)/100)>1e-7||account==='main_lbp'&&!Number.isSafeInteger(original))err('مبلغ غير صالح حسب العملة');usd=cents(original/fx);if(usd<=0||usd>balance(c))err('المبلغ يتجاوز المتبقي أو أقل من سنت');const available=(data.mcLedger||[]).filter(x=>active(x)&&x.account===account).reduce((a,x)=>a+num(x.amount),0);if(available+1e-7<original)err('رصيد الصندوق الكبير غير كافٍ');}
 const inc=kind==='reverse',currency=account==='main_usd'?'USD':'LBP',ref=ids.ref,title=inc?'عكس سند صرف زكاة المال':'سند صرف زكاة المال',cashId=ids.cashId,amount=inc?original:-original;
 const v={id:ids.id,ref,cashId,date,kind,of,account,currency,original,usd,fx,name,note,actor};
 const cash={id:cashId,account,currency,amount,ref,title,party:name,partyType:'zakat',sourceId:v.id,userId:actor,date,fxRate:fx,exchangeRate:fx,zakatCycle:c.id};
 const lines=[{account:account==='main_usd'?'1113':'1114',debitUSD:inc?usd/100:0,creditUSD:inc?0:usd/100,currency,amountOriginal:original,exchangeRate:fx},{account:AC,debitUSD:inc?0:usd/100,creditUSD:inc?usd/100:0,currency:'USD',amountOriginal:usd/100,exchangeRate:1}];
 const seq=nextSeq(data.accountingJournal||[],data.accountingJournalSeq),entryNo='JE-'+String(seq).padStart(9,'0');
 const legacy={id:'CJ-'+cashId,entryNo,journalKey:entryNo,foreignKey:'mcLedger:'+cashId,sourceTable:'mcLedger',sourceRecordId:cashId,sourceRecordNo:ref,voucherNo:ref,ref,date,postedAt:date,movementType:inc?'سند قبض':'سند صرف',direction:inc?'IN':'OUT',account,accountName:account,currency,amount:original,signedAmount:amount,party:name,partyType:'زكاة المال',title,note,linkKey:ref};
 return {v,cash,lines,legacy,seq,title};
}
function applyPlan(data,c,p,post){
 if((data.mcLedger||[]).some(x=>x.id===p.cash.id||x.ref===p.v.ref)||(data.doubleEntryJournal||[]).some(x=>x.sourceKey==='zakat:'+p.v.id)||(c.payments||[]).some(x=>x.id===p.v.id))err('سند مكرر');
 (data.mcLedger??=[]).push(p.cash);const j=post({sourceType:'zakat',sourceId:p.v.id,reference:p.v.ref,date:p.v.date,description:p.title+' — '+p.v.name,lines:p.lines});
 if(!j?.id)err('تعذر إنشاء القيد');p.v.journalId=j.id;(data.accountingJournal??=[]).push(p.legacy);data.accountingJournalSeq=p.seq;(c.payments??=[]).push(p.v);if(!paymentMatches(data,p.v))err('تعذر مطابقة السند');return p.v;
}
function validateDates(z,c,start,end){dateMs(start);dateMs(end);if(end<=start)err('نهاية الحول يجب أن تلي البداية');if(z.cycles.some(x=>x.id!==c?.id&&start<x.end&&end>x.start))err('الحول يتداخل مع دورة محفوظة')}
function can(){const a=root.v250CurrentActor?.();return a?.userId==='USR-SUPER-1'&&!!a.sessionId&&root.v250Can?.('reports')===true?a:null}
function idle(){return !root.pos310PurchaseActive?.()&&!root.pos789SyncIsBusy?.()&&!root.POS7_R212_BATCH_ACTIVE&&!root.POS7_R348_SYNC_RESERVED&&!root.POS7_R166_RELOAD_REQUIRED&&!root.POS7_R167_RECONCILIATION_PENDING&&(!Array.isArray(saleCart)||!saleCart.length)&&(!Array.isArray(purchaseCart)||!purchaseCart.length)&&editingSaleId==null&&editingPurchaseId==null}
let preview=null,working=false;
function clearPreview(){if(!preview)return;clearTimeout(preview.timer);preview.node.remove();preview=null;}
function quick(b){if(working)return;const a=can();if(!a)return toast('للمدير فقط');if(preview&&preview.session===a.sessionId&&Date.now()<preview.until){clearPreview();return panel(a.sessionId);}
 clearPreview();working=true;(async()=>{try{if(!await root.r427Profit5.ask(a.sessionId)||can()?.sessionId!==a.sessionId)return;const z=store(state),c=z.cycles.at(-1);let value,label;
  if(c?.approved){value=balance(c);label='متبقي زكاة الحول المعتمد';}else{value=compute(booked(state),config(c)).owed;label='زكاة تقديرية للحول';}
  const n=document.createElement('div');n.className='pos7-zakat-preview';n.setAttribute('role','status');const x=document.createElement('strong');x.textContent=money(value);n.append(x,document.createTextNode(label+' — اضغط الأيقونة ثانيةً للتفاصيل'));document.body.append(n);
  preview={session:a.sessionId,node:n,until:Date.now()+3000,timer:setTimeout(clearPreview,3000)};
 }catch(e){toast(e.message)}finally{working=false}})();}
function panel(session){
 if(can()?.sessionId!==session||document.getElementById('pos7ZakatDialog'))return;
 const d=document.createElement('dialog');d.id='pos7ZakatDialog';d.dir='rtl';document.body.append(d);let selected=store(state).cycles.at(-1)?.id||null,b=null,draft=null,busy=false;
 const live=()=>can()?.sessionId===session&&d.open;
 const el=(p,t,s)=>{const n=document.createElement(t);if(s!=null)n.textContent=s;p.append(n);return n};
 const button=(p,s,fn)=>{const n=el(p,'button',s);n.type='button';n.onclick=fn;return n};
 const field=(p,s,type,value)=>{const l=el(p,'label',s),n=el(l,'input');n.type=type;n.value=value??'';if(type==='number'){n.min='0';n.step='0.01';n.inputMode='decimal';}return n};
 const row=(p,s,v)=>{const r=el(p,'div');r.className='zakat-row';el(r,'span',s);el(r,'strong',v);return r};
 const fail=e=>{toast(e.message||String(e))};
 function commit(fn){if(busy||!live()||!idle())return toast('أغلق عمليات الفواتير وتأكد من صلاحية المدير');busy=true;try{if(root.POS7R361Txn.run(()=>{if(!live()||!idle())err('انتهت الجلسة');fn()})){try{root.renderHome?.();root.renderCashboxPage?.();}catch{}return true}}finally{busy=false}return false;}
 function safe(fn){return ()=>{try{if(live())fn()}catch(e){fail(e)}}}
 function load(){b=null;try{b=booked(state)}catch(e){fail(e)}}
 load();
 function render(){
  if(!live())return;d.replaceChildren();const z=store(state),c=selected?get(state,selected):null,cf=config(c||draft);
  const head=el(d,'header');el(head,'h3','زكاة المال');button(head,'عودة',()=>d.close());
  const cycles=el(d,'div');cycles.className='zakat-grid';
  const select=el(el(cycles,'label','سجل دورات الزكاة'),'select');const fresh=el(select,'option','دورة جديدة');fresh.value='';for(const v of z.cycles){const o=el(select,'option',v.start+' — '+v.end+(v.approved?' | معتمدة':' | تقديرية'));o.value=v.id;}select.value=selected||'';select.onchange=safe(()=>{selected=select.value||null;draft=null;load();render()});
  const dates=el(d,'section');el(dates,'h4','بداية ونهاية الحول القمري');const grid=el(dates,'div');grid.className='zakat-grid';
  const initial=c?.start||draft?.start||(z.cycles.length?z.cycles.at(-1).end:day()),start=field(grid,'البداية','date',initial);
  // The previous due date is the start of the next lunar year.
  const end=field(grid,'النهاية (قابلة للتعديل)','date',c?.end||draft?.end||lunarEnd(start.value));const datesHint=el(dates,'p','');
  const hint=()=>{try{datesHint.textContent=hd(start.value)+' — '+hd(end.value)+' | '+Math.max(0,Math.round((dateMs(end.value)-dateMs(day()))/DAY))+' يوم متبقٍ، تقويم هجري حسابي قابل للتصحيح.'}catch{datesHint.textContent='راجع التاريخين'}};hint();start.onchange=()=>{try{end.value=lunarEnd(start.value);hint()}catch(e){fail(e)}};end.onchange=hint;
  const totals=el(d,'section');el(totals,'h4',c?.approved?'الوعاء المعتمد — لقطة ثابتة':'الوعاء التقديري الحالي');
  const snap=c?.approved?.snapshot||b;
  if(!snap){el(totals,'p','تعذر قراءة الحسابات الحالية.');if(!c?.approved)return;}
  if(snap){
   row(totals,'المخزون حسب سعر البيع المسجل',money(snap.stock));
   row(totals,'النقدي الكامل بدون المحفظة',money(snap.cash));
   for(const r of snap.cashRows||[])row(totals,r.label,money(r.usd));
   row(totals,'الديون التي لنا',money(snap.receivable));
   row(totals,'ذمم الزبائن الموجبة',money(snap.customer));row(totals,'أرصدة لنا عند الموردين',money(snap.supplierCredit));row(totals,'قروض موثقة لصالح المتجر',money(snap.ownerLoan));
   row(totals,'الديون التي علينا',money(snap.liabilities));row(totals,'ذمم الموردين',money(snap.supplier));row(totals,'أرصدة دائنة للزبائن',money(snap.customerCredit));row(totals,'التزامات مالك موثقة',money(snap.ownerDeposit));
   if(snap.bad)el(totals,'p','تنبيه تدقيق: '+snap.bad+' سجل مخزون فيه كمية/سعر/هوية تحتاج مراجعة. اعتماد قيمة سوق بديلة يتطلب سبباً.');
  }
  let fields,summary=el(totals,'div'),calc=null;
  if(!c?.approved){
   const f=el(totals,'div');f.className='zakat-grid';
   fields={exclude:field(f,'استبعاد الديون غير المرجوة ($)','number',cf.exclude/100),liabilities:field(f,'الالتزامات المؤهلة للخصم ($)','number',cf.liabilities==null?(snap?.liabilities??0)/100:cf.liabilities/100),share:field(f,'نسبة الحصة المزكّاة %','number',cf.share),nisab:field(f,'النصاب بالدولار وفق مرجعك','number',cf.nisab==null?'':cf.nisab/100),stock:field(f,'قيمة سوق بديلة اختيارية ($)','number',cf.stockOverride==null?'':cf.stockOverride/100),reason:field(f,'سبب تعديل قيمة السوق','text',cf.stockReason)};
   const read=()=>({exclude:cents(fields.exclude.value),liabilities:cents(fields.liabilities.value)===(snap?.liabilities??-1)?null:cents(fields.liabilities.value),share:num(fields.share.value),nisab:fields.nisab.value===''?null:cents(fields.nisab.value),stockOverride:fields.stock.value===''?null:cents(fields.stock.value),stockReason:fields.reason.value.trim()});
   const repaint=()=>{summary.replaceChildren();try{calc=compute(b,read());row(summary,'صافي المال الخاضع للزكاة',money(calc.owned));row(summary,'2.5% — '+(calc.meets===null?'تقديري قبل التحقق من النصاب':calc.meets?'بلغ النصاب':'دون النصاب'),money(calc.owed));}catch(e){calc=null;el(summary,'p',e.message)}};for(const f of Object.values(fields))f.oninput=repaint;repaint();
   const controls=el(d,'div');controls.className='zakat-actions';
   function save(approve){const conf=read(),s=start.value,e=end.value,asOf=day(),latest=booked(state),value=compute(latest,conf);validateDates(z,c,s,e);if(approve){if(conf.nisab==null)err('أدخل قيمة النصاب وفق مرجعك أولاً');if(latest.bad&&conf.stockOverride==null||conf.stockOverride!=null&&!conf.stockReason)err('راجع المخزون أو وثّق قيمة السوق البديلة وسببها');if(!confirm('تثبيت '+money(value.owed)+' للحول '+s+' — '+e+' اعتماداً على قراءة اليوم '+asOf+'؟ '+(e!==asOf?'لا تُعاد صياغة أرصدة تاريخ سابق ولا يُحتسب الدفع اللاحق مرتين.':'')))return;}else if(!confirm('حفظ إعدادات الحول دون ترحيل مالي؟'))return;
    if(commit(()=>{const all=store(state);validateDates(all,c,s,e);const old=c?get(state,c.id):null;if(old?.approved)err('تم اعتماد الحول مسبقاً');const n=old||{id:root.POS7R361Txn.id('ZC'),payments:[],audit:[],createdAt:now()};if(!old)all.cycles.push(n);n.audit.push({date:now(),actor:can().userId,action:approve?'approve':'draft',before:old?{start:n.start,end:n.end,config:n.config}:null});Object.assign(n,{start:s,end:e,config:conf});if(approve)n.approved={...value,snapshot:latest,at:now(),asOf};state[KEY]=all;selected=n.id;})){draft=null;load();render();}}
   button(controls,'حفظ بداية الحول',safe(()=>save(false)));button(controls,'اعتماد مبلغ الزكاة',safe(()=>save(true)));
  }else{
   const a=c.approved;row(summary,'الديون المستبعدة',money(a.ex));row(summary,'الالتزامات المخصومة',money(a.due));row(summary,'قيمة المخزون المستخدمة',money(a.stock));row(summary,'الحصة المزكّاة',a.share+'%');row(summary,'النصاب المعتمد',money(a.nisab));row(summary,'صافي الوعاء',money(a.owned));row(summary,'مبلغ الحول المعتمد',money(a.owed));row(summary,'المبلغ المدفوع',money(paid(c)));row(summary,'المتبقي',money(balance(c)));el(summary,'p','اعتمد بتاريخ '+a.asOf+'؛ لا يتغير المبلغ بتحركات المتجر اللاحقة.'+(balance(c)===0?' — تم أداء زكاة هذا الحول':''));
   button(dates,'حفظ تعديل تاريخ الحول',safe(()=>{const s=start.value,e=end.value;validateDates(z,c,s,e);if(!confirm('تعديل تاريخ الحول فقط مع بقاء المبلغ والدفعات؟'))return;if(commit(()=>{const v=get(state,c.id);validateDates(store(state),v,s,e);v.audit.push({date:now(),actor:can().userId,action:'dates',before:{start:v.start,end:v.end}});v.start=s;v.end=e;}))render();}));
   if(balance(c)>0){
    const payBox=el(d,'section');el(payBox,'h4','دفع الزكاة من الصندوق الكبير');const f=el(payBox,'div');f.className='zakat-grid';const ac=el(el(f,'label','عملة الصندوق'),'select');for(const [v,t] of [['main_usd','الصندوق الكبير USD'],['main_lbp','الصندوق الكبير LBP']]){const o=el(ac,'option',t);o.value=v;}const amount=field(f,'المبلغ المدفوع (عملة الصندوق)','number',balance(c)/100),name=field(f,'اسم المستفيد أو الجهة','text',''),note=field(f,'البيان','text','زكاة المال');ac.onchange=()=>{amount.value=ac.value==='main_usd'?balance(c)/100:Math.floor(balance(c)/100*num(state.fxRate));};
    button(payBox,'دفع كامل المتبقي',safe(()=>ac.onchange()));button(payBox,'تسجيل الدفع',safe(()=>postPayment({account:ac.value,amount:amount.value,name:name.value,note:note.value})));
   }
   function postPayment(r){const t=now(),uid=can().userId,ids={id:root.POS7R361Txn.id('ZP'),cashId:root.POS7R361Txn.id('CM'),ref:root.POS7R361Txn.id('ZAK')},v=payPlan(state,get(state,c.id),r,t,uid,ids);if(!confirm(v.title+' '+money(v.v.usd)+' — '+v.v.name+'؟'))return;if(commit(()=>{const current=get(state,c.id),p=payPlan(state,current,r,t,uid,ids);applyPlan(state,current,p,root.pos7PostJournalEntry);current.audit.push({date:t,actor:uid,action:p.v.kind,ref:p.v.ref});})){load();render();}}
   const ledger=el(d,'section');el(ledger,'h4','سجل مدفوعات الزكاة');const table=el(ledger,'table'),thead=el(el(table,'thead'),'tr');for(const t of ['الاسم','المبلغ بالدولار','البيان','التاريخ','السند','إجراء'])el(thead,'th',t);const tbody=el(table,'tbody');for(const p of c.payments||[]){const tr=el(tbody,'tr');for(const t of [p.name,(p.kind==='reverse'?'− ':'')+money(p.usd),p.note,day(p.date),p.ref])el(tr,'td',t);const a=el(tr,'td');if(p.kind==='pay'&&!c.payments.some(x=>x.kind==='reverse'&&x.of===p.id))button(a,'عكس',safe(()=>{const reason=prompt('سبب عكس الدفعة');if(reason?.trim())postPayment({reverse:p.id,name:p.name,note:reason});}));}
   if(!c.payments?.length)el(ledger,'p','لا توجد دفعات مسجلة.');
   button(ledger,'طباعة التقرير',safe(()=>{if(!root.pos427ShowPrintPreview)err('معاينة الطباعة غير متاحة');const esc=x=>str(x).replace(/[&<>"']/g,y=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[y]);const rows=(c.payments||[]).map(p=>'<tr>'+[p.name,(p.kind==='reverse'?'− ':'')+money(p.usd),p.note,day(p.date),p.ref].map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('');d.close();root.pos427ShowPrintPreview('<!doctype html><html dir="rtl"><meta charset="utf-8"><body><h2>سكر زيادة — تقرير زكاة المال</h2><p>'+esc(c.start+' — '+c.end)+'</p><p>المعتمد '+money(c.approved.owed)+' | المدفوع '+money(paid(c))+' | المتبقي '+money(balance(c))+'</p><table border="1" cellpadding="6"><tr><th>الاسم</th><th>المبلغ</th><th>البيان</th><th>التاريخ</th><th>السند</th></tr>'+rows+'</table></body></html>');}));
  }
  if(c?.audit?.length){const h=el(d,'details');el(h,'summary','سجل تعديل الحول والاعتماد');for(const v of c.audit)el(h,'p',day(v.date)+' — '+({draft:'حفظ الإعدادات',approve:'اعتماد المبلغ',dates:'تعديل التاريخ',pay:'دفع',reverse:'عكس دفعة'}[v.action]||v.action)+(v.before?.start?' | التاريخ السابق '+v.before.start+' — '+v.before.end:'')+(v.ref?' | '+v.ref:''));}
 }
 const hide=()=>{if(document.hidden&&d.open)d.close()};document.addEventListener('visibilitychange',hide);d.onclose=()=>{document.removeEventListener('visibilitychange',hide);d.remove()};d.showModal();try{render()}catch(e){fail(e);d.close();}
}
root.pos7ZakatQuick=quick;
// Remove transient preview as soon as app is hidden; no notifications or polling.
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPreview()});
root.addEventListener?.('blur',clearPreview);
if(typeof module!=='undefined')module.exports={compute,lunarEnd,day,payPlan,applyPlan,paymentMatches,paid,balance,validateDates,config};
})(typeof window==='undefined'?globalThis:window);
