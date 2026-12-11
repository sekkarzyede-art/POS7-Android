(function(root){'use strict';
const list=x=>Array.isArray(x)?x:[], str=x=>String(x??''), finite=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x)), num=x=>finite(x)?Number(x):NaN;
const barcode=x=>str(x).trim().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)-(d<='٩'?0x660:0x6f0))).replace(/\s+/g,'').toLowerCase().replace(/^0+(?=\d+$)/,'');
const active=x=>x&&!x.cancelled&&!x.canceled&&!x.voided&&!x.reversed&&!/^(cancelled|canceled|voided|deleted|reversed)$/i.test(str(x.status));
const ref=x=>str(x.number||x.no||x.ref||x.recordNo||x.id||'—'), time=x=>Date.parse(x), fmt=x=>Number.isFinite(x)?String(Number(x.toFixed(8))):'غير متاح';
function ledger(s,p,from=-Infinity,to=Infinity){
 const warnings=new Set(), events=[], ids=new Set([str(p.id)]), products=list(s.products), productSet=new Map(), bcMap=new Map(), exMap=new Map();
 const put=(m,k,v)=>{if(!k)return;const a=m.get(k)||[];a.push(v);m.set(k,a);};
 for(const x of products){put(productSet,str(x.id),x);put(bcMap,barcode(x.barcode),x);put(exMap,str(x.barcode),x);}
 for(const m of list(s.pos7R387BarcodeMerges))if(str(m.keptId)===str(p.id)&&m.retired?.id!=null)ids.add(str(m.retired.id));
 const selected=(x,log=false)=>{
  const id=x.productId??x.product_id??(log?null:x.id), b=str(x.barcode??x.productBarcode), key=barcode(b), direct=ids.has(str(id));
  const exact=exMap.get(b)||[], equiv=bcMap.get(key)||[], candidate=exact.length===1?exact[0]:equiv.length===1?equiv[0]:null;
  if(id!=null){if(direct){if(!b||candidate===p||((exact.length===1&&exact[0]===p)||(equiv.length===1&&equiv[0]===p)))return true;warnings.add('مرجع صنف متعارض؛ استبعد من الحساب حتى المراجعة.');return false;}if(candidate===p){warnings.add('باركود مرتبط بهوية مختلفة؛ استبعد من الحساب حتى المراجعة.');}return false;}
  if(candidate===p)return true;if(key&&key===barcode(p.barcode)&&!candidate)warnings.add('باركود غير فريد؛ استبعد السطر الملتبس.');return false;
 };
 if(!p||productSet.get(str(p.id))?.length!==1)throw Error('هوية الصنف غير فريدة');
 const push=(date,type,party,number,delta,note='',anchor=null)=>{const ts=time(date);if(!Number.isFinite(ts)||!Number.isFinite(delta)){warnings.add('حركة دون تاريخ أو كمية صالحة لم تدخل الحساب.');return;}events.push({ts,date,type,party:str(party)||'—',ref:str(number)||'—',delta,note,anchor,seq:events.length});};
 const qty=(doc,ret=false)=>list(doc.items).reduce((q,x)=>{if(!selected(x))return q;let n=num(ret?(x.stockQty??(doc.affectsInventory===false||x.damaged?0:x.qty)):x.qty);if(!Number.isFinite(n)||n<0){warnings.add('كمية تاريخية غير صالحة؛ استبعدت.');return q;}return q+n;},0);
 const hasLine=doc=>list(doc.items).some(x=>selected(x));
 for(const [kind,docs,party,sign,label] of [['sale',list(s.sales),'customer',-1,'بيع'],['purchase',list(s.purchases),'supplier',1,'شراء']]){
  const revisions=new Map();for(const r of list(s.recordRevisions))if(r.targetType===kind&&r.snapshot&&r.targetRecordNo!=null)put(revisions,str(r.targetRecordNo),r);
  const seen=new Set();
  for(const doc of docs){if(!doc)continue;const identity=str(doc.recordNo||doc.id||ref(doc));if(seen.has(identity)){warnings.add('فاتورة مكررة الهوية؛ احتسبت مرة واحدة.');continue;}seen.add(identity);
   const rs=(revisions.get(str(doc.recordNo))||[]).filter(r=>str(r.snapshot.id)===str(doc.id)).sort((a,b)=>time(a.date)-time(b.date));
   if(!hasLine(doc)&&!rs.some(r=>hasLine(r.snapshot)))continue;
   if(!rs.length){if(active(doc)){const n=qty(doc);if(n)push(doc.date,label,doc[party],ref(doc),sign*n);if(doc.lastEditAt||Number(doc.waRevisionNo)>0)warnings.add('بعض الفواتير المعدلة لا تتوفر نسختها السابقة؛ عرضت حالتها المحفوظة.');}else warnings.add('فاتورة ملغاة دون سجل سابق كافٍ؛ لم نفترض حركة إلغاء.');continue;}
   let prior=rs[0].snapshot, q=active(prior)?qty(prior):0;
   if(q)push(prior.date,label,prior[party],ref(doc),sign*q);
   for(let i=0;i<rs.length;i++){
    const next=rs[i+1]?.snapshot||doc, n=active(next)?qty(next):0, d=sign*(n-q);
    if(d){const when=rs[i].date;if(!Number.isFinite(time(when))||time(when)<time(prior.date)){warnings.add('تاريخ تعديل فاتورة غير صالح.');}else push(when,active(next)?'تعديل '+label:'إلغاء '+label,next[party]||prior[party],ref(doc),d,'الكمية '+fmt(q)+' ← '+fmt(n));}
    q=n;prior=next;
   }
  }
 }
 for(const [arrays,party,sign,label] of [[[s.salesReturns],'customer',1,'مرتجع بيع'],[[s.purchaseReturns,s.purchasesReturns,s.supplierReturns],'supplier',-1,'مرتجع شراء']]){
  const seen=new Set();for(const r of arrays.flatMap(list)){if(!active(r)||!hasLine(r))continue;const k=str(r.id??r.number);if(k&&seen.has(k))continue;if(k)seen.add(k);const n=qty(r,true);push(r.date,label,r[party],ref(r),sign*n,n===0?'دون تأثير في المخزون':r.invoiceNumber?'الفاتورة الأصلية '+str(r.invoiceNumber):'');}
 }
 const seenAdjust=new Set();for(const [logs,label] of [[s.inventoryAdjustments,'تسوية مخزون'],[s.inventoryCounts,'جرد'],[s.inventoryManualEdits,'تعديل يدوي']])for(const a of list(logs)){
  if(!active(a)||!selected(a,true))continue;const key=a.cloudEventId!=null?'cloud:'+str(a.cloudEventId):a.id!=null?'id:'+str(a.id):null;if(key&&seenAdjust.has(key))continue;if(key)seenAdjust.add(key);
  const before=num(a.stockBefore??a.before??a.oldQty), after=num(a.actualQty??a.after??a.newQty), recorded=num(a.delta??a.difference);
  if(!Number.isFinite(before)||!Number.isFinite(after)){if(Number.isFinite(recorded))push(a.date,label,a.actorName||a.source,a.id,recorded,'لا يتوفر الرصيد قبل/بعد');else warnings.add('تسوية دون كمية موثقة؛ لم تدخل الحساب.');continue;}
  const delta=after-before;if(Number.isFinite(recorded)&&Math.abs(recorded-delta)>1e-7){warnings.add('فرق في سجل تسوية المخزون؛ لم يدخل الحساب حتى المراجعة.');continue;}
  push(a.date,label,a.actorName||a.source,a.id,delta,fmt(before)+' ← '+fmt(after)+(a.reason?' · '+str(a.reason):''),{before,after});
 }
 events.sort((a,b)=>a.ts-b.ts||a.seq-b.seq);const current=num(p.stock);if(!Number.isFinite(current))throw Error('الرصيد الحالي غير صالح');
 const first=events.findIndex(e=>e.anchor),sum=rows=>rows.reduce((a,x)=>a+x.delta,0);
 let running=first>=0?events[first].anchor.before-sum(events.slice(0,first)):current-sum(events);
 const initial=running,openingSource=first>=0?'محسوب بالاستناد إلى أول رصيد قبل تسوية موثقة':'محسوب عكسيًا من الرصيد الحالي؛ الافتتاحي غير موثق';
 if(first<0)warnings.add('الرصيد الافتتاحي تقديري، وليس نتيجة جرد افتتاحي مثبت.');
 let opening=initial,closing=initial,rows=[],incoming=0,outgoing=0;
 for(const e of events){const before=running;running+=e.delta;const mismatch=e.anchor?before-e.anchor.before:0;if(Math.abs(mismatch)>1e-7)warnings.add('توجد فروقات بين الرصيد المحسوب وكميات التسويات المسجلة؛ لم تُنشأ حركات وهمية.');if(e.ts<from){opening=running;closing=running;}else if(e.ts<=to){rows.push({...e,balance:running,mismatch});closing=running;incoming+=Math.max(0,e.delta);outgoing+=Math.max(0,-e.delta);}}
 if(Math.abs(running-current)>1e-7)warnings.add('الرصيد المحسوب حتى آخر حركة لا يطابق المخزون الحالي؛ يلزم مراجعة الحركات الناقصة.');
 return {rows,opening,closing,incoming,outgoing,current,computedCurrent:running,openingSource,warnings:[...warnings],count:events.length};
}
function open(){
 if(!root.r420Reports?.admin?.())return root.r420Reject?.(416,'كشف حساب الصنف');
 const actor=root.v250CurrentActor?.();if(!actor?.sessionId)return;const session=actor.sessionId,allow=()=>root.r420Reports?.admin?.()&&root.v250CurrentActor?.()?.sessionId===session;
 document.getElementById('pos42StockLedger')?.remove();const d=document.createElement('dialog');d.id='pos42StockLedger';d.dir='rtl';d.style.cssText='width:min(1100px,95vw);max-height:90vh;overflow:auto;border:1px solid #aab7c6;border-radius:14px;padding:16px;background:#fff;color:#17314b';document.body.append(d);
 const el=(p,t,v)=>{const n=document.createElement(t);if(v!=null)n.textContent=v;p.append(n);return n;},btn=(p,v,fn)=>{const b=el(p,'button',v);b.type='button';b.onclick=fn;return b;},field=(p,label,type)=>{const l=el(p,'label',label+' '),n=el(l,'input');n.type=type;return n;};
 const head=el(d,'div');el(head,'h2','كشف حساب الصنف – حركة المخزون');btn(head,'إغلاق ×',()=>d.close());const search=field(d,'الصنف / الباركود','search');search.placeholder='اكتب اسم الصنف أو الباركود';search.autocomplete='off';search.style.width='100%';
 const matches=el(d,'div'),dates=el(d,'div'),from=field(dates,'من','date'),to=field(dates,'إلى','date');from.value=document.getElementById('reportFrom')?.value||'';to.value=document.getElementById('reportTo')?.value||'';const status=el(d,'p'),result=el(d,'div');let chosen=null;
 function choose(p){chosen=p;search.value=p.name;matches.replaceChildren();status.textContent='الصنف: '+p.name+' · '+str(p.barcode);}
 function renderSearch(){chosen=null;result.replaceChildren();matches.replaceChildren();const q=str(search.value).trim().toLowerCase();if(!q)return;const all=list(state.products).filter(p=>!p.deleted&&!p.isDeleted);const found=all.filter(p=>str(p.name).toLowerCase().includes(q)||(barcode(q)&&barcode(p.barcode)===barcode(q)));for(const p of found.slice(0,40))btn(matches,p.name+' · '+str(p.barcode),()=>{if(allow())choose(p);});if(found.length>40)el(matches,'small','ضيّق البحث لإظهار بقية الأصناف.');if(!found.length)el(matches,'p','لا توجد أصناف مطابقة.');}
 search.addEventListener('input',renderSearch);
 function run(){if(!allow()){d.close();return;}if(!chosen){status.textContent='اختر الصنف من نتائج البحث.';return;}const p=list(state.products).find(x=>str(x.id)===str(chosen.id));if(!p){status.textContent='الصنف لم يعد متاحًا.';return;}
  const a=from.value?new Date(from.value+'T00:00:00').getTime():-Infinity,b=to.value?new Date(to.value+'T23:59:59.999').getTime():Infinity;if(a>b){status.textContent='تاريخ البداية أكبر من النهاية.';return;}
  let r;try{r=ledger(state,p,a,b);}catch(e){status.textContent=e.message;return;}result.replaceChildren();status.textContent=p.name+' · '+str(p.barcode)+' | '+(from.value||'كل السجل')+' — '+(to.value||'حتى الآن');
  const summary=el(result,'div');summary.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px';for(const [label,v] of [['رصيد البداية',r.opening],['الدخول',r.incoming],['الخروج',r.outgoing],['رصيد نهاية الفترة',r.closing],['رصيد المخزون الحالي',r.current],['الرصيد المحسوب حتى آخر حركة',r.computedCurrent]]){const box=el(summary,'div');box.style.cssText='padding:10px;border:1px solid #d7dfe8;border-radius:8px';el(box,'small',label);el(box,'h3',fmt(v));}el(result,'p',r.openingSource);for(const w of r.warnings)el(result,'p','⚠ '+w);
  const wrap=el(result,'div');wrap.style.overflowX='auto';const table=el(wrap,'table');table.className='statement-table';const tr=el(el(table,'thead'),'tr');for(const col of ['التاريخ والوقت','الحركة','العميل / المورد / المنفذ','المرجع','دخول','خروج','الرصيد','ملاحظات'])el(tr,'th',col);const body=el(table,'tbody');let offset=0;const more=btn(result,'عرض المزيد',()=>draw());function draw(){for(const x of r.rows.slice(offset,offset+100)){const row=el(body,'tr');for(const v of [new Date(x.ts).toLocaleString('en-GB'),x.type,x.party,x.ref,x.delta>0?fmt(x.delta):'—',x.delta<0?fmt(-x.delta):'—',fmt(x.balance),x.note+(Math.abs(x.mismatch)>1e-7?' · فرق الرصيد '+fmt(x.mismatch):'')])el(row,'td',v);}offset+=100;more.hidden=offset>=r.rows.length;}draw();if(!r.rows.length)el(result,'p','لا توجد حركات ضمن الفترة المحددة.');
 }
 btn(d,'عرض كشف الحساب',run);const existing=document.getElementById('pos742Product')?.value?.trim();if(existing){search.value=existing;const found=list(state.products).filter(p=>str(p.name)===existing||str(p.id)===existing||barcode(p.barcode)===barcode(existing));if(found.length===1)choose(found[0]);else renderSearch();}
 const stop=()=>{if(!allow()&&d.open)d.close();};const mo=new MutationObserver(stop);mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});d.onclose=()=>{mo.disconnect();d.remove();};d.showModal();search.focus();
}
root.pos42OpenStockLedger=open;
// Expose only the read-only calculation in the Node fixture, not an extra browser data API.
if(typeof module!=='undefined'&&module.exports)module.exports={ledger};
})(typeof window!=='undefined'?window:globalThis);
