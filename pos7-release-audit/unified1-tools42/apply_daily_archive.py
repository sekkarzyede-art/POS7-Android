from pathlib import Path
import hashlib, subprocess, sys
p=Path(sys.argv[1]);h=p.read_text(encoding='utf-8')
def once(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a))
 return s.replace(a,b,1)
def edit(id,fn):
 global h
 a=h.index('<script id="'+id+'">');b=h.index('</script>',a);s=fn(h[a:b]);subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True);h=h[:a]+s+h[b:]
daily=r'''
// Manager-only analytical archive. Never writes state, never hooks invoice persistence.
const dailyDB='pos7-tab2-manager-daily-v1',dailyStart='2026-12-13';
const dailyFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Beirut',year:'numeric',month:'2-digit',day:'2-digit'});
function dailyDay(t){const x=Object.fromEntries(dailyFmt.formatToParts(new Date(t)).map(p=>[p.type,p.value]));return x.year+'-'+x.month+'-'+x.day}
function dailySession(){const a=window.v250CurrentActor?.();return a?.userId==='USR-SUPER-1'&&can()&&document.getElementById('pos39ManagerOverlay')?a.sessionId:null}
function dailyAssert(session){if(!session||dailySession()!==session)throw Error('انتهت صلاحية الجلسة')}
function dailyLineage(){const first=(state.sales||[]).filter(x=>x.id!=null&&Number.isFinite(Date.parse(x.date))).reduce((a,x)=>!a||Date.parse(x.date)<Date.parse(a.date)?x:a,null);if(!first)throw Error('لا توجد نقطة تعريف ثابتة للسجل التجاري');return String(first.internalId||first.id)+'|'+String(first.number||first.no||'')+'|'+String(first.date)}
function dailyOpen(){return new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error('التخزين التحليلي غير متاح'));return}const q=indexedDB.open(dailyDB,1);q.onupgradeneeded=()=>{q.result.createObjectStore('days',{keyPath:['lineage','day']});q.result.createObjectStore('items',{keyPath:['lineage','day','kind']})};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('قاعدة السجل مشغولة'))})}
function dailyRead(db,lineage){return new Promise((resolve,reject)=>{const q=db.transaction('days').objectStore('days').getAll(IDBKeyRange.bound([lineage,''],[lineage,'9999']));q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
function dailyPoint(){
 const c=capital(),ids=new Set(),items=[];let invalid=0,flagged=0,negative=0,positive=0;
 for(const p of products()){const id=String(p.id??''),qty=Number(p.stock),cost=Number(p.cost);if(!id||ids.has(id)||p.stock==null||p.cost==null||p.stock===''||p.cost===''||!Number.isFinite(qty)||!Number.isFinite(cost)||cost<0){invalid++;continue}ids.add(id);if(qty<0)negative++;if(p.stock_revision_untrusted===true)flagged++;if(qty>0)positive+=qty*cost;items.push([id,qty,cost,String(p.category??''),p.stock_revision_untrusted===true?1:0])}
 for(const k of ['stock','cash','customerDue','customerCredit','supplierDue','supplierCredit','ownerLoan','ownerDeposit','net','fx'])if(!Number.isFinite(c[k]))throw Error('قيمة غير صالحة: '+k);
 return {items,point:{at:new Date().toISOString(),seq:Number(state.globalRecordSeq)||0,stock:c.stock,positive,cash:c.cash,cashRows:c.cashRows,customerDue:c.customerDue,customerCredit:c.customerCredit,supplierDue:c.supplierDue,supplierCredit:c.supplierCredit,ownerLoan:c.ownerLoan,ownerDeposit:c.ownerDeposit,net:c.net,fx:c.fx,count:items.length,negative,flagged,invalid}}
}
let dailyBusy=false;
async function dailyCapture(final=false){
 const session=dailySession();dailyAssert(session);if(dailyBusy)throw Error('السجل مشغول');dailyBusy=true;let db;
 try{const lineage=dailyLineage(),day=dailyDay(Date.now());if(day<dailyStart)throw Error('تاريخ الجهاز قبل بداية القياس');db=await dailyOpen();const rows=await dailyRead(db,lineage);dailyAssert(session);
 const last=rows.at(-1),existing=rows.find(x=>x.day===day);if(last&&last.day>day)throw Error('تاريخ الجهاز أقدم من آخر لقطة');if(last&&Number(state.globalRecordSeq||0)<(last.final||last.first).seq)throw Error('استعادة نسخة أقدم محتملة؛ لم يتم خلط السجل');if(existing&&!final)return rows;
 const {point,items}=dailyPoint();dailyAssert(session);if(dailyLineage()!==lineage||dailyDay(Date.now())!==day)throw Error('تغير المصدر أثناء القراءة');
 await new Promise((resolve,reject)=>{const tx=db.transaction(['days','items'],'readwrite'),store=tx.objectStore('days'),data=tx.objectStore('items'),q=store.get([lineage,day]);q.onsuccess=()=>{if(dailySession()!==session){tx.abort();return}const old=q.result;if(old&&!final)return;const row=old||{lineage,day,first:point};if(!old)data.put({lineage,day,kind:'first',items});if(final){row.final=point;data.put({lineage,day,kind:'final',items})}store.put(row)};tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('أُلغي التسجيل'));tx.onerror=()=>reject(tx.error)});
 return await dailyRead(db,lineage)
 }finally{db?.close();dailyBusy=false}
}
function dailyMetrics(rows){
 if(rows.length&&!rows.at(-1).final)rows=rows.slice(0,-1);
 const first=rows[0]?.first,last=rows.at(-1)?.final;if(!first||!last||rows.length<2)return null;
 for(let i=0;i<rows.length;i++){if(!rows[i].final)return null;if(i&&Math.round((Date.parse(rows[i].day)-Date.parse(rows[i-1].day))/86400000)!==1)return null}
 const samples=[first,...rows.map(x=>x.final)],elapsed=(Date.parse(last.at)-Date.parse(first.at))/86400000;
 if(elapsed<1||samples.some(x=>x.invalid||!Number.isFinite(x.stock)||x.stock<=0))return null;
 const average=samples.reduce((t,x)=>t+x.stock,0)/samples.length,avgCapital=samples.reduce((t,x)=>t+x.net,0)/samples.length;
 // Use the same invoice, return and expense rules as the existing manager sales report.
 const v=stats({from:new Date(Date.parse(first.at)+1),to:new Date(last.at)}),cogs=v.sales-v.gross;
 const turnover=cogs>=0?cogs/average:null;
 return {elapsed,average,cogs,turnover,days:turnover>0?elapsed/turnover:null,avgCapital,returnOnCapital:avgCapital>0?v.net/avgCapital:null,warning:samples.some(x=>x.negative||x.flagged)}
}
async function dailyShow(){
 const session=dailySession();dailyAssert(session);if($('pos43DailyDialog'))return;
 const d=document.createElement('dialog');d.id='pos43DailyDialog';d.dir='rtl';d.style.cssText='width:min(96vw,850px);max-height:90dvh;overflow:auto;border:1px solid #b5c9df;border-radius:12px;padding:14px;background:white;color:#173451;z-index:2147483001';
 const make=(parent,tag,label)=>{const e=document.createElement(tag);if(label!=null)e.textContent=label;parent.append(e);return e};
 const controls=make(d,'div'),title=make(d,'h2','السجل التحليلي اليومي'),status=make(d,'p','قراءة السجل المحلي…'),body=make(d,'div');const close=make(controls,'button','عودة'),finish=make(controls,'button','اعتماد لقطة نهاية اليوم');close.onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
 function render(rows){if(!d.isConnected||dailySession()!==session){d.close();return}body.replaceChildren();const m=dailyMetrics(rows);
 make(body,'p','البداية الفعلية: '+(rows[0]?.day||'غير مسجلة')+' | اللقطات دفترية وليست جردًا فعليًا. لا تشمل النسخة الاحتياطية التشغيلية هذا السجل المحلي.');
 if(m){make(body,'p','متوسط المخزون الدفتري '+money(m.average)+' | تكلفة المبيعات '+money(m.cogs));make(body,'p','دوران المخزون: '+(m.turnover==null?'غير متاح':m.turnover.toFixed(2)+' مرة')+' | مدة الدوران: '+(m.days==null?'غير متاح':m.days.toFixed(1)+' يوم'));make(body,'p','عائد الفترة على متوسط رأس المال: '+(m.returnOnCapital==null?'غير متاح':(m.returnOnCapital*100).toFixed(2)+'%')+' | عدد الأيام الفعلي: '+m.elapsed.toFixed(1));make(body,'p','تقدير من اللقطات والحركات الحالية؛ قد يتغير بتعديل الفواتير تاريخيًا.'+(m.warning?' تحذير: كميات سالبة أو مراجعات غير موثقة.':''))}
 else make(body,'p','الدوران والعائد غير متاحين حتى وجود يومين متتاليين على الأقل مع لقطات نهاية يوم مكتملة، وقيم صالحة.');
 for(const r of rows.slice().reverse().slice(0,90)){const x=r.final||r.first;const section=make(body,'section');section.style.cssText='border-top:1px solid #dbe3ed;padding:8px 0';make(section,'strong',r.day+' | '+(r.final?'لقطة نهاية يوم معتمدة':'لقطة أولية'));make(section,'p',new Date(x.at).toLocaleString('ar-LB')+' | مخزون '+money(x.stock)+' | نقد '+money(x.cash)+' | صافي رأس المال '+money(x.net));make(section,'small','لنا على العملاء '+money(x.customerDue)+' | علينا للموردين '+money(x.supplierDue)+' | لنا لدى الموردين '+money(x.supplierCredit)+' | علينا للعملاء '+money(x.customerCredit)+' | سلف المالك '+money(x.ownerLoan)+' | إيداعات المالك '+money(x.ownerDeposit));make(section,'p','أصناف سالبة: '+x.negative+' | غير موثقة: '+x.flagged+' | غير صالحة: '+x.invalid)}
 status.textContent=rows.length+' يومًا مسجلًا';
 }
 finish.onclick=async()=>{if(!confirm('اعتماد لقطة نهاية اليوم الآن؟ يمكن تحديثها اليوم فقط، ولا يؤدي ذلك إلى إقفال المبيعات أو ترحيل النقد.'))return;finish.disabled=true;try{render(await dailyCapture(true))}catch(e){status.textContent=e.message}finally{finish.disabled=false}};
 finish.disabled=true;try{render(await dailyCapture(false))}catch(e){status.textContent=e.message}finally{finish.disabled=false}
 const guard=new MutationObserver(()=>{if(!dailySession()||dailySession()!==session){guard.disconnect();if(d.open)d.close()}});guard.observe(document.body,{childList:true});d.addEventListener('close',()=>guard.disconnect(),{once:true});
}
window.pos43DailyArchive=Object.freeze({show:dailyShow});
'''
edit('pos7-r423-manager-kpis',lambda s:once(s,'function stockCard(){',daily+'\nfunction stockCard(){'))
edit('pos39-manager-readonly',lambda s:once(once(s,'function close(){clearInterval(watch);','function close(){document.getElementById("pos43DailyDialog")?.close();clearInterval(watch);'),'bar.append(back,title,status);','const daily=document.createElement("button");daily.type="button";daily.textContent="السجل اليومي";daily.onclick=()=>{if(active())window.pos43DailyArchive?.show().catch(e=>toast(e.message));};bar.append(back,title,status,daily);'))
p.write_text(h,encoding='utf-8');print('Daily archive:',hashlib.sha256(p.read_bytes()).hexdigest())
