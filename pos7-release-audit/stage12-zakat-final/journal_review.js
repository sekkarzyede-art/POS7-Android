// Read-only evidence: a revision is not a replacement for a missing posted journal.
function rc10PurchaseEvidence(data,r){
 const matches=(data.purchases||[]).filter(x=>String(x.id)===r.id&&x.number===r.number);
 if(matches.length!==1)return null;
 const revisions=(data.recordRevisions||[]).filter(x=>String(x.snapshot?.id)===r.id&&x.snapshot?.number===r.number);
 const entries=(data.doubleEntryJournal||[]).filter(e=>e.sourceKey==='purchase:'+r.id||e.sourceType==='purchaseAdjustment'&&String(e.r357DocumentId??e.r359DocumentId)===r.id);
 return{invoice:matches[0],revisions,entries};
}
function openJournals(){
 const a=actor();
 if(a?.userId!=='USR-SUPER-1'||!idle())return toast('للمدير فقط بعد إغلاق الفواتير المفتوحة');
 const session=a.sessionId,rows=root.RC10Accounting.historicalJournalReview();
 const permitted=()=>actor()?.userId==='USR-SUPER-1'&&actor()?.sessionId===session&&idle();
 document.getElementById('rc10JournalReview')?.remove();
 const d=document.createElement('dialog');d.id='rc10JournalReview';d.dir='rtl';d.style.cssText='width:min(94vw,850px);max-height:85vh;overflow:auto;padding:18px';document.body.append(d);d.onclose=()=>d.remove();
 const el=(tag,t,p=d)=>{const x=document.createElement(tag);if(t!=null)x.textContent=t;p.append(x);return x};
 const fmt=(v,cur='USD')=>v!=null&&v!==''&&Number.isFinite(Number(v))?Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' '+cur:'غير متاح';
 const amount=(inv,k)=>inv[k+'USD']!=null?fmt(inv[k+'USD']):fmt(inv[k],String(inv.currency||'عملة غير محددة'));
 const invoiceInfo=(inv,box)=>{
  for(const [label,value] of [['المورد',inv.supplier||'غير متاح'],['تاريخ الفاتورة',inv.date||'غير متاح'],['إجمالي الفاتورة',amount(inv,'total')],['المدفوع في الفاتورة',amount(inv,'paid')],['المتبقي في الفاتورة',amount(inv,'debt')]])el('div',label+': '+value,box);
 };
 const accountName=k=>({'1120':'مخزون البضائع','2110':'ذمم الموردين'})[String(k)]||String(k);
 el('h3','تدقيق قيود فواتير الشراء المعدلة');
 el('p','اعتماد فرق القيد الموثق وحده يضيف قيداً مستقلاً اليوم دون حركة جديدة للصندوق أو البضاعة أو رصيد المورد. غياب القيد الأساسي لا يعني أن الفاتورة أو رصيد المورد خاطئ.');
 const eligible=rows.filter(r=>r.eligible).length;
 el('p','الفواتير للمراجعة: '+rows.length+' | قابلة للاعتماد: '+eligible+' | تحتاج أدلة إضافية: '+(rows.length-eligible));
 const selected=[];let ok;
 const updateSelection=()=>{if(ok)ok.disabled=!selected.some(x=>x.r.eligible&&!x.c.disabled&&x.c.checked);};
 for(const r of rows){
  const block=el('section','');block.style.cssText='border-bottom:1px solid #ddd;padding:12px 0';
  const label=el('label','',block);label.style.cssText='display:flex;align-items:center;gap:8px';
  const c=el('input','',label);c.type='checkbox';c.disabled=!r.eligible;c.onchange=updateSelection;
  el('strong',r.number+' — '+r.reason,label);selected.push({r,c});
  const det=el('details','',block);el('summary','عرض تفاصيل الفاتورة والمراجعات والقيود',det);
  const body=el('div','',det);
  det.ontoggle=()=>{
   if(!det.open)return;
   if(!permitted()){d.close();return;}
   body.replaceChildren();const e=rc10PurchaseEvidence(state,r);
   if(r.eligible){const live=root.RC10Accounting.historicalJournalReview().find(x=>x.id===r.id);if(!live?.eligible||live.fingerprint!==r.fingerprint){c.checked=false;c.disabled=true;updateSelection();el('p','تغيرت أدلة القيد؛ أعد فتح التدقيق.',body);return;}}
   if(!e){el('p','تغيرت هوية الفاتورة؛ أعد فتح التدقيق.',body);return;}
   el('h4','الفاتورة الحالية',body);invoiceInfo(e.invoice,body);
   el('h4','نسخ الفاتورة قبل التعديل ('+e.revisions.length+')',body);
   if(!e.revisions.length)el('p','لا توجد نسخة تعديل محفوظة مرتبطة بالرقم والمعرّف.',body);
   else for(const rev of e.revisions){const box=el('div','',body);box.style.cssText='border:1px solid #ddd;padding:8px;margin:6px 0';el('strong','نسخة محفوظة بتاريخ '+(rev.date||rev.createdAt||'غير متاح'),box);invoiceInfo(rev.snapshot,box);}
   if(e.revisions.length)el('small','نسخ التعديل المتاحة ليست بالضرورة القيد الأصلي أو دليل الترحيل.',body);
   el('h4','القيود المحاسبية المرتبطة ('+e.entries.length+')',body);
   if(!e.entries.length)el('p','لا يوجد قيد مزدوج مطابق متاح؛ الفرق المحاسبي غير مثبت.',body);
   for(const j of e.entries){const box=el('div','',body);box.style.cssText='border:1px solid #ddd;padding:8px;margin:6px 0';el('strong',(j.sourceKey||j.sourceType||'قيد')+' | '+(j.date||'غير متاح')+' | '+(j.reversed?'معكوس':j.posted===true?'مرحل':'غير مؤكد الترحيل'),box);for(const l of j.lines||[])el('div',accountName(l.account)+' — مدين: '+fmt(l.debitUSD)+' | دائن: '+fmt(l.creditUSD),box);}
   el('h4','نتيجة التدقيق',body);el('p',r.reason,body);
   if(r.delta){for(const x of r.delta)el('div',accountName(x.account)+' — '+(x.value>=0?'مدين ':'دائن ')+fmt(Math.abs(x.value)/100),body);}
   else el('p','لا يتم حساب فرق على قيد أساسي غير متاح أو مكرر.',body);
   if(!r.eligible)el('p','لا يمكن الاعتماد من هذه النافذة دون أدلة محاسبية كافية. راجع النسخة الاحتياطية قبل التعديل وحركات الفاتورة. لا تعِد تسجيل الفاتورة أو تسديدها.',body);
  };
 }
 if(!rows.length)el('p','لا فروق ظاهرة في القيود المتاحة.');
 ok=el('button','اعتماد القيود المحددة');ok.type='button';updateSelection();
 ok.onclick=()=>{
  const picked=selected.filter(x=>x.r.eligible&&!x.c.disabled&&x.c.checked).map(x=>x.r);
  if(!picked.length)return toast('اختر قيداً موثقاً');
  if(!permitted())return toast('تغيرت الجلسة أو توجد عملية جارية');
  const now=new Date().toISOString(),day=x=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Beirut'}).format(new Date(x));
  if([...(state.cashClosings||[]),...(state.cashClosingsV286||[])].some(x=>!x.cancelled&&(!x.date||!Number.isFinite(Date.parse(x.date))||day(x.date)===day(now))))return toast('اليوم مقفل');
  if(!confirm('تأكيد استكمال '+picked.length+' قيداً محاسبياً موثقاً بتاريخ اليوم؟'))return;
  const result=root.POS7R361Txn.run(()=>root.RC10Accounting.applyJournalReviewed(picked,now,actor()));
  if(result){d.close();toast('تم استكمال القيود المحددة');}
 };
 const cancel=el('button','إغلاق دون تعديل');cancel.type='button';cancel.onclick=()=>d.close();d.showModal();
}
