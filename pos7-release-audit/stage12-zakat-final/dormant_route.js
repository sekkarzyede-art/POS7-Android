function dormantCard(){
 let x=dormant();const v=dialog('رأس مال البضاعة المجمدة'),session=window.v250CurrentActor?.()?.sessionId;
 const allowed=()=>!!session&&window.v250CurrentActor?.()?.sessionId===session&&window.v250CurrentActor?.()?.userId==='USR-SUPER-1'&&can()&&window.v250Can?.('stock')===true;
 let limit=50,details=false,child=null;
 const detailsButton=button(v.footer,'تفاصيل',()=>{if(!allowed())return;details=true;paint();});
 const more=button(v.footer,'عرض المزيد',()=>{if(!allowed())return;limit+=50;paint(true);});
 const closeParent=v.d.onclose;
 v.d.onclose=()=>{if(child?.open)child.close();closeParent?.();};
 function paint(keepScroll=false){
  const pos=v.d.scrollTop;v.body.replaceChildren();
  row(v.body,details?'الإجمالي':'قيمة البضاعة بالتكلفة',money(x.total));
  row(v.body,'عدد الأصناف',String(x.rows.length));
  detailsButton.hidden=details;more.hidden=!details||limit>=x.rows.length;
  if(!details){el(v.body,'p','كمية موجبة ولم يجرِ عليها بيع منذ أكثر من 12 يومًا، أو لا يوجد بيع مسجل لها.');return;}
  if(!x.rows.length)el(v.body,'p','لا توجد أصناف مطابقة.');
  else{
   const table=el(v.body,'table'),tr=el(el(table,'thead'),'tr');for(const k of ['الصنف','الكمية','القيمة','آخر بيع','اختصارات الصنف'])el(tr,'th',k);const body=el(table,'tbody');
   for(const p of x.rows.slice(0,limit)){const tr=el(body,'tr');for(const val of [p.name||p.barcode||'صنف',String(p.qty),money(p.value),p.last?date(new Date(p.last)):'لا يوجد بيع مسجل'])el(tr,'td',val);const group=el(el(tr,'td'),'div');group.style.cssText='display:flex;flex-wrap:wrap;gap:6px';const q=button(group,'تصفير / تعديل الكمية',()=>route(p,'quantity')),l=button(group,'كشف حساب الصنف',()=>route(p,'ledger'));q.style.minHeight=l.style.minHeight='44px';}
  }
  if(keepScroll)v.d.scrollTop=pos;
 }
 function route(p,kind){
  if(child?.open||!allowed()||!v.d.open)return toast('لا توجد صلاحية لهذا الأمر');
  const matches=(state.products||[]).filter(q=>q&&String(q.id)===String(p.id));
  if(p.id==null||matches.length!==1||matches[0].deleted||matches[0].isDeleted||String(matches[0].barcode??'')!==String(p.barcode??''))return toast('تغيرت بيانات الصنف؛ أعد فتح التقرير');
  const live=matches[0],before=live.stock,pos=v.d.scrollTop;
  // Native dialogs are stacked: do not close or recreate the parent report.
  if(kind==='quantity')window.pos421OpenQuickProduct(live.id,'mStock');
  else window.pos42OpenStockLedger({id:live.id,barcode:String(live.barcode??''),recentMonths:2});
  const editor=$(kind==='quantity'?'r421QuickProduct':'pos42StockLedger');
  if(!editor?.open)return;
  child=editor;
  if(kind==='quantity'){const input=$('r421Value');if(input&&editor.contains(input)){input.value='0';input.focus();input.select();}}
  editor.addEventListener('close',()=>{
   if(child===editor)child=null;
   if(!v.d.isConnected||!v.d.open)return;
   if(!allowed()){v.d.close();return;}
   const current=(state.products||[]).filter(q=>q&&String(q.id)===String(p.id));
   if(kind==='quantity'&&(current.length!==1||current[0].stock!==before||current[0].deleted||current[0].isDeleted)){
    try{x=dormant();v.d.scrollTop=pos;paint(true);}catch(e){toast('تعذر تحديث القائمة؛ أعد فتح التقرير');}
   }
   v.d.scrollTop=pos;
  },{once:true});
 }
 paint();
}
