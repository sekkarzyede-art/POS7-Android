from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);raw=p.read_bytes();h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest()=='fa67772f824f83622a87582baff7c6c149f2b6500a52dea827589b65f131afb1','Expected staged V42.2 source'
def one(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a));return s.replace(a,b,1)
def edit(id,fn):
 global h
 a=h.index('<script id="'+id+'">');b=h.index('</script>',a);s=fn(h[a:b]);subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True);h=h[:a]+s+h[b:]
def dormant(s):
 s=one(s,'map(p=>({name:p.name,barcode:p.barcode,qty:n(p.stock),cost:n(p.cost),value:n(p.stock)*n(p.cost),last:', 'map(p=>({id:p.id,name:p.name,barcode:p.barcode,qty:n(p.stock),cost:n(p.cost),value:n(p.stock)*n(p.cost),last:')
 a=s.index('function dormantCard(){');b=s.index('function customerCard()',a)
 return s[:a]+'''function dormantCard(){
 const x=dormant(),v=dialog('رأس مال البضاعة المجمدة'),session=window.v250CurrentActor?.()?.sessionId;
 const allowed=()=>!!session&&window.v250CurrentActor?.()?.sessionId===session&&window.v250CurrentActor?.()?.userId==='USR-SUPER-1'&&can()&&window.v250Can?.('stock')===true;
 row(v.body,'قيمة البضاعة بالتكلفة',money(x.total));row(v.body,'عدد الأصناف',String(x.rows.length));el(v.body,'p','كمية موجبة ولم يجرِ عليها بيع منذ أكثر من 12 يومًا، أو لا يوجد بيع مسجل لها.');
 function route(p,kind){
  if(!allowed()||!v.d.open)return toast('لا توجد صلاحية لهذا الأمر');
  const matches=(state.products||[]).filter(q=>q&&String(q.id)===String(p.id));
  if(p.id==null||matches.length!==1||matches[0].deleted||matches[0].isDeleted||String(matches[0].barcode??'')!==String(p.barcode??''))return toast('تغيرت بيانات الصنف؛ أعد فتح التقرير');
  const live=matches[0];v.d.close();if(!allowed())return;
  if(kind==='quantity'){
   window.pos421OpenQuickProduct(live.id,'mStock');
   const editor=$('r421QuickProduct'),input=$('r421Value');if(editor?.open&&input&&editor.contains(input)){input.value='0';input.focus();input.select();}
   return;
  }
  return window.pos42OpenStockLedger({id:live.id,barcode:String(live.barcode??''),recentMonths:2});
 }
 button(v.footer,'تفاصيل',()=>{if(!can())return;v.body.replaceChildren();row(v.body,'الإجمالي',money(x.total));const table=el(v.body,'table');const h=el(table,'thead'),tr=el(h,'tr');for(const k of ['الصنف','الكمية','القيمة','آخر بيع','اختصارات الصنف'])el(tr,'th',k);const body=el(table,'tbody');let offset=0;const more=button(v.footer,'عرض المزيد',draw);
  function draw(){if(!allowed())return;for(const p of x.rows.slice(offset,offset+50)){const tr=el(body,'tr');for(const val of [p.name||p.barcode||'صنف',String(p.qty),money(p.value),p.last?date(new Date(p.last)):'لا يوجد بيع مسجل'])el(tr,'td',val);const td=el(tr,'td'),group=el(td,'div');group.style.cssText='display:flex;flex-wrap:wrap;gap:6px';const q=button(group,'تصفير / تعديل الكمية',()=>route(p,'quantity')),l=button(group,'كشف حساب الصنف',()=>route(p,'ledger'));q.style.minHeight=l.style.minHeight='44px';}offset+=50;more.hidden=offset>=x.rows.length;}draw();},{once:true});
}
'''+s[b:]
def ledger(s):
 s=one(s,'function open(){\n if(!root.r420Reports','function open(preset=null){\n if(!root.r420Reports')
 s=one(s,"btn(d,'عرض كشف الحساب',run);const existing=", """btn(d,'عرض كشف الحساب',run);const exact=preset&&preset.recentMonths===2?list(state.products).filter(p=>!p.deleted&&!p.isDeleted&&str(p.id)===str(preset.id)&&str(p.barcode)===str(preset.barcode)):null;
 if(preset&&exact?.length!==1){d.remove();return root.toast?.('تعذر تحديد الصنف؛ أعد فتح التقرير');}
 if(exact?.length===1){const end=new Date(),begin=new Date(end.getFullYear(),end.getMonth()-2,1);begin.setDate(Math.min(end.getDate(),new Date(begin.getFullYear(),begin.getMonth()+1,0).getDate()));const localDate=t=>[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');from.value=localDate(begin);to.value=localDate(end);choose(exact[0]);}
 const existing=exact?.length===1?'':""")
 s=one(s,'d.showModal();search.focus();\n}', 'd.showModal();if(exact?.length===1)run();else search.focus();\n}')
 return s
edit('pos7-r423-manager-kpis',dormant)
edit('pos42-stock-ledger',ledger)
p.write_bytes(h.encode('utf-8'));print('Candidate SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
