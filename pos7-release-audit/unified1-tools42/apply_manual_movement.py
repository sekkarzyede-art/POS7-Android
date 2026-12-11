from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);raw=p.read_bytes();h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest()=='35f06742795d4e48565a4aef7788d9a49d82e712693d54b67be06febbc72275a','Exact V42.0 required'
def script(id,fn):
 global h
 a=h.index('<script id="'+id+'">'); b=h.index('</script>',a)
 s=h[a:b];s=fn(s);subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True)
 h=h[:a]+s+h[b:]
def patch_legacy(s):
 a=s.index('window.pos234RunMovement=function(){');b=s.index("\ndocument.addEventListener('click'",a)
 s=s[:a]+'''window.pos234RunMovement=function(){
 var p=ps().find(function(x){return String(x.id)===String(window.pos235SelectedProductId)});
 if(!p){alert('اختر الصنف أولاً من نتائج البحث');document.getElementById('pos235ProductSearch')?.focus();return;}
 const from=document.getElementById('pos234From')?.value||'',to=document.getElementById('pos234To')?.value||'';
 return window.pos42RenderStockMovement(p,from,to);
}
'''+s[b:];return s
script('pos7-v235-product-movement-search',patch_legacy)
def patch_shared(s):
 old="  push(a.date,label,a.actorName||a.source,a.id,delta,fmt(before)+' ← '+fmt(after)+(a.reason?' · '+str(a.reason):''),{before,after});"
 new="""  const kind=label==='تعديل يدوي'||a.source==='تسوية كمية مباشرة'?'تعديل يدوي':a.source==='تصفير أصناف محددة'?'تصفير المخزون':label;
  push(a.date,kind,a.actorName||a.source||(kind==='تعديل يدوي'?'تعديل الصنف':'—'),a.id,delta,'من '+fmt(before)+' إلى '+fmt(after)+(a.reason?' · '+str(a.reason):''),{before,after});"""
 assert s.count(old)==1;s=s.replace(old,new,1)
 marker='root.pos42OpenStockLedger=open;'
 assert s.count(marker)==1
 renderer="""// Single ledger for the existing detailed inventory report and the new item statement.
function renderStockMovement(p,from,to){
 if(!root.r420Reports?.admin?.())return root.r420Reject?.(416,'حركة منتج مفصلة');
 const a=from?new Date(from+'T00:00:00').getTime():-Infinity,b=to?new Date(to+'T23:59:59.999').getTime():Infinity;
 const box=document.getElementById('pos234StockReportResult');if(!box)return false;
 root.pos234CurrentTitle='';root.pos234CurrentHtml='';box.replaceChildren();
 if(a>b){box.textContent='تاريخ البداية يجب أن يسبق النهاية';return false;}
 let r;try{r=ledger(state,p,a,b);}catch(e){box.textContent=e.message||'تعذر قراءة كشف الصنف';return false;}
 const esc=x=>str(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const cell=x=>'<td>'+esc(x)+'</td>';
 const row=(values,cls='')=>'<tr'+(cls?' class="'+cls+'"':'')+'>'+values.map(cell).join('')+'</tr>';
 let rows=row(['—','رصيد أول المدة','—','—','—',fmt(r.opening),'—'],'pos234-total');
 for(const x of r.rows){rows+=row([new Date(x.ts).toLocaleString('en-GB'),x.type,x.ref,x.delta>0?fmt(x.delta):'—',x.delta<0?fmt(-x.delta):'—',fmt(x.balance),[x.party,x.note,Math.abs(x.mismatch)>1e-7?'فرق الرصيد '+fmt(x.mismatch):''].filter(Boolean).join(' · ')]);}
 rows+=row(['—','رصيد آخر المدة','—',fmt(r.incoming),fmt(r.outgoing),fmt(r.closing),'إجمالي الوارد والصادر'],'pos234-total');
 const warning=[r.openingSource,...r.warnings].map(x=>'<p class="muted">'+esc(x)+'</p>').join('');
 const body='<div class="muted">الصنف: <b>'+esc(p.name)+'</b> • الباركود: '+esc(p.barcode)+' • الرصيد الحالي: '+fmt(r.current)+' • تكلفة الوحدة الحالية: $'+esc(Number.isFinite(Number(p.cost))?Number(p.cost).toFixed(2):'غير متاح')+'</div>'+warning+'<div class="pos234-table-wrap"><table class="pos234-table"><thead><tr>'+['التاريخ والوقت','العملية','المرجع','وارد','صادر','الرصيد','البيان (الطرف والكمية قبل/بعد)'].map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
 const title='حركة منتج مفصلة — '+p.name;
 box.innerHTML='<div class="pos234-report-title">'+esc(title)+'</div><div class="pos234-toolbar"><button class="primary" onclick="pos234PrintCurrent()">🖨️ طباعة</button><button class="soft" onclick="pos234WhatsAppCurrent()">🟢 إرسال عبر واتساب</button></div>'+body;
 root.pos234CurrentTitle=title;root.pos234CurrentHtml=body;box.scrollIntoView?.({block:'start'});return true;
}
root.pos42RenderStockMovement=renderStockMovement;
"""
 return s.replace(marker,renderer+marker,1)
script('pos42-stock-ledger',patch_shared)
p.write_bytes(h.encode());print('V42 manual stock movement report',hashlib.sha256(p.read_bytes()).hexdigest())
