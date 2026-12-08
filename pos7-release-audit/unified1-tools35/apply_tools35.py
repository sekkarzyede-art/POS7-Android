"""Tools35: negative stock report selection, audited zero/freeze, existing protections."""
from pathlib import Path
import hashlib,json,subprocess,sys
from html.parser import HTMLParser
root=Path(sys.argv[1]);p=root/'assets/index.html';raw=p.read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(raw)=='044820d6a2471cc56de46af403972286fc9ae38a32db5720f3c2a588cc1d9bac',sha(raw)
s=raw.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:140],s.count(a))
 s=s.replace(a,b,1)
# Only the negative report receives administrative actions; preserve other reports.
once("rows.push(Object.freeze({name,barcode,qty,cents:c}));","rows.push(Object.freeze({name,barcode,qty,cents:c,...(mode==='negative'?{id:p.id,frozen:!!p.frozen,stockSnapshot:root.r420Stage6F.negativeSnapshot(p)}:{})}));")
once("const ctx=dialog('طباعة '+title,s);if(!ctx)return;const {area}=ctx;","const ctx=dialog(mode==='negative'?'المنتجات السالبة وطباعة':'طباعة '+title,s);if(!ctx)return;const {area}=ctx;")
once(" let page=0;const size=100,pages=Math.max(1,Math.ceil(r.rows.length/size));"," let page=0;const size=100,pages=Math.max(1,Math.ceil(r.rows.length/size));\n const negative=mode==='negative',selected=new Set();let selectionStatus,zeroBtn,freezeBtn,allBox;\n function selectionChanged(){if(!negative)return;if(selectionStatus)selectionStatus.textContent='المحدد: '+selected.size+' من '+r.rows.length;if(zeroBtn)zeroBtn.disabled=!selected.size;if(freezeBtn)freezeBtn.disabled=!r.rows.some(x=>selected.has(x)&&!x.frozen);if(allBox){allBox.checked=!!r.rows.length&&selected.size===r.rows.length;allBox.indeterminate=selected.size>0&&selected.size<r.rows.length;}}")
once("function render(){table.replaceChildren();const head=add(table,'tr');for(const t of (countOnly?","function render(){table.replaceChildren();const head=add(table,'tr');if(negative)add(head,'th','تحديد');for(const t of (countOnly?")
once("for(const row of r.rows.slice(page*size,(page+1)*size)){const tr=add(table,'tr');add(tr,'td',row.name);","for(const row of r.rows.slice(page*size,(page+1)*size)){const tr=add(table,'tr');if(negative){const c=add(add(tr,'td'),'input');c.type='checkbox';c.checked=selected.has(row);c.setAttribute('aria-label','تحديد '+row.name);c.onchange=()=>{if(!alive(s))return close();if(c.checked)selected.add(row);else selected.delete(row);selectionChanged();};}add(tr,'td',row.name+(negative&&row.frozen?' (مجمّد)':''));")
once("prev.disabled=page===0;next.disabled=page+1>=pages;}\n prev.onclick=","prev.disabled=page===0;next.disabled=page+1>=pages;selectionChanged();}\n prev.onclick=")
once(" const status=add(area,'p',''),p=add(area,'button','طباعة Bluetooth — كامل الكشف');"," const status=add(area,'p',''),actions=add(area,'div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center';const p=add(actions,'button','طباعة Bluetooth — كامل الكشف');")
once("const p=add(actions,'button','طباعة Bluetooth — كامل الكشف');p.type='button';p.className='primary';p.disabled=!r.rows.length;\n p.onclick=async()=>{if(!alive(s)||!admin()||p.disabled)return;","""const p=add(actions,'button','طباعة Bluetooth — كامل الكشف');p.type='button';p.className='primary';p.disabled=!r.rows.length;
 if(negative){
  const labelAll=add(area,'label');allBox=add(labelAll,'input');allBox.type='checkbox';add(labelAll,'span',' تحديد جميع الأصناف في الكشف');
  allBox.onchange=()=>{if(!alive(s))return close();selected.clear();if(allBox.checked)for(const row of r.rows)selected.add(row);render();};
  selectionStatus=add(area,'p','');selectionStatus.setAttribute('aria-live','polite');
  const hint=add(area,'p','التصفير تسوية مخزون، والتجميد يمنع البيع والشراء. حدد الأصناف أولاً؛ يمكنك التصفير والتجميد معاً.');
  zeroBtn=add(actions,'button','تصفير');zeroBtn.type='button';zeroBtn.className='soft';
  freezeBtn=add(actions,'button','تجميد');freezeBtn.type='button';freezeBtn.className='soft';
  const refresh=()=>{if(alive(s))stockValuesReport('negative',s);else close();};
  zeroBtn.onclick=()=>{if(!alive(s)||!admin()||p.disabled||!selected.size)return;root.r420Stage6F.negativeZero(s,[...selected],refresh);};
  freezeBtn.onclick=()=>{if(!alive(s)||!admin()||p.disabled||!selected.size)return;if(root.r420Stage6F.negativeFreeze(s,[...selected]))refresh();};
  selectionChanged();
 }
 p.onclick=async()=>{if(!alive(s)||!admin()||p.disabled)return;""")
once("['printStockNegative','طباعة المنتجات السالبة',","['printStockNegative','المنتجات السالبة وطباعة',")
# Reuse Stage6F batch transaction. Only the negative path may zero an already-frozen item.
once("function eligible(p){if(!p||","function eligible(p,allowFrozen=false){if(!p||")
once("||p.frozen||typeof p.stock!=='number'||","||(!allowFrozen&&p.frozen)||typeof p.stock!=='number'||")
once("function batchOpen(s){\n if(s!==actor()?.sessionId||!need())return false;","function batchOpen(s,negativeRows=null,onDone=null){\n if(s!==actor()?.sessionId||!need()||(negativeRows&&!admin()))return false;")
once("const ctx=dialog(s,'تصفير كمية الأصناف المحددة');ctx.d.classList.add('r427-zero-dialog');ctx.items=new Map();","const ctx=dialog(s,'تصفير كمية الأصناف المحددة');ctx.d.classList.add('r427-zero-dialog');ctx.items=new Map();ctx.negativeOnly=!!negativeRows;ctx.onDone=onDone;")
once("ctx.reason.value='تصفير كمية الأصناف المحددة';\n ctx.save=","ctx.reason.value=negativeRows?'تسوية الكميات السالبة بعد مراجعة الجرد':'تصفير كمية الأصناف المحددة';\n if(negativeRows){const l=el(ctx.d,'label');ctx.freezeAfter=el(l,'input');ctx.freezeAfter.type='checkbox';el(l,'span',' تجميد الأصناف بعد التصفير');q.hidden=true;results.hidden=true;}\n ctx.save=")
once(" paint();q.focus();return true;\n}\nfunction batchCommit(ctx)",""" if(negativeRows){for(const row of negativeRows){const p=unique(row.id);if(!p||p.stock>=0||snapshot(p)!==row.stockSnapshot||!eligible(p,true)||p.deleted||p.isDeleted){clear();return say('تغيرت البيانات أو يوجد صنف يحتاج تسوية خاصة للهوية أو الصلاحية؛ لم تتغير أي كمية');}ctx.items.set(String(p.id),{p,before:snapshot(p),stock:p.stock});}}
 paint();if(!negativeRows)q.focus();return true;
}
function batchCommit(ctx)""")
once("if(!confirm('تأكيد تصفير '+ctx.items.size+' صنف؟ لن تحذف الأصناف أو الفواتير.'))return false;","const freezeAfter=ctx.negativeOnly&&ctx.freezeAfter?.checked===true;\n if(ctx.negativeOnly&&!admin())return false;\n if(!confirm('تأكيد تصفير '+ctx.items.size+' صنف'+(freezeAfter?' وتجميدها':'')+'؟ لن تحذف الأصناف أو الفواتير.'))return false;")
once("if(p!==item.p||!eligible(p)||p.deleted||p.isDeleted||p.stock===0||","if(p!==item.p||!eligible(p,ctx.negativeOnly)||p.deleted||p.isDeleted||p.stock===0||(ctx.negativeOnly&&p.stock>=0)||")
once("for(const {p,rec} of rows){p.stock=0;state.inventoryCounts.push","for(const {p,rec} of rows){p.stock=0;if(freezeAfter)p.frozen=true;state.inventoryCounts.push")
once("ps[0].stock!==0||ps[0].stock_revision!==rec.revisionAfter","ps[0].stock!==0||(freezeAfter&&ps[0].frozen!==true)||ps[0].stock_revision!==rec.revisionAfter")
once("reason:'606 — '+reason});}catch(e){clear();return say('حفظت التسوية؛ تعذر طلب تسجيل المراقبة');}clear();toast('تم تصفير '+rows.length+' صنف محليًا');return true;","reason:'606 — '+reason+(freezeAfter?' + تجميد':'')});}catch(e){clear();return say('حفظت التسوية؛ تعذر طلب تسجيل المراقبة');}if(ctx.negativeOnly)refreshNegativeCaches();clear();toast('تم تصفير '+rows.length+' صنف'+(freezeAfter?' وتجميدها':'')+' محليًا');ctx.onDone?.();return true;")
# Freeze uses same flag and atomic storage; no stock, invoice, journal or cash edits.
once("function adminTile(id,label,icon,handler,after){","""function refreshNegativeCaches(){root.pos714InvalidateReports?.();root.pos486InvalidateInventoryCaches?.();root.pos464InvalidateStockSearch?.();root.pos307MarkHomeDirty?.();root.renderProducts?.();root.renderPurchasePicker?.();root.pos32RefreshQuickSale?.();}
function negativeZero(s,rows,onDone){
 if(!admin()||s!==actor()?.sessionId||!need()||!Array.isArray(rows)||!rows.length)return false;
 if(rows.length>100)return say('حدد حتى 100 صنف للتصفير في الدفعة الواحدة');
 return batchOpen(s,rows,onDone);
}
function negativeFreeze(s,rows){
 if(!admin()||s!==actor()?.sessionId||!need()||!Array.isArray(rows)||!rows.length)return false;
 if(!idle())return say('أغلق الفواتير وانتظر انتهاء الجرد والمزامنة');
 if(rows.length>100)return say('حدد حتى 100 صنف للتجميد في الدفعة الواحدة');
 const targets=new Map();for(const row of rows){const p=unique(row.id);if(!p||p.deleted||p.isDeleted||typeof p.stock!=='number'||!Number.isFinite(p.stock)||p.stock>=0||snapshot(p)!==row.stockSnapshot)return say('تغير الصنف أو الكمية؛ افتح الكشف من جديد');if(!p.frozen)targets.set(String(p.id),{p,before:snapshot(p)});}
 if(!targets.size)return say('الأصناف المحددة مجمدة أصلًا');
 if(!confirm('تأكيد تجميد '+targets.size+' صنف؟ ستبقى الكميات كما هي ولن تحذف البيانات.'))return false;
 if(!admin()||s!==actor()?.sessionId||!need()||!idle())return false;
 let disk;try{disk=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return say('تعذر قراءة التخزين');}
 for(const [id,{p,before}] of targets){const copies=disk?.products?.filter(x=>String(x.id)===id);if(unique(id)!==p||snapshot(p)!==before||copies?.length!==1||snapshot(copies[0])!==before)return say('تغير الصنف المحفوظ؛ افتح الكشف مجدداً');}
 if(!root.POS7R359Accounting.atomic(()=>{for(const {p} of targets.values())p.frozen=true;}))return say('لم يتم اعتماد التجميد');
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');for(const [id,{p}] of targets){const copies=saved?.products?.filter(x=>String(x.id)===id);if(copies?.length!==1||copies[0].frozen!==true||copies[0].stock!==p.stock)throw Error('freeze readback');}}catch(e){return say('تعذر تأكيد التجميد؛ راجع المدير قبل التكرار');}
 refreshNegativeCaches();try{root.v250Audit('STOCK_FREEZE_BATCH','تجميد أصناف سالبة',{docType:'مخزون',docId:'FREEZE-'+crypto.randomUUID(),reason:'الأصناف: '+[...targets.keys()].join(',')});}catch(e){toast('حفظ التجميد؛ تعذر تسجيل المراقبة');return true;}
 toast('تم تجميد '+targets.size+' صنف');return true;
}
function adminTile(id,label,icon,handler,after){""")
once("root.r420Stage6F=Object.freeze({mount,clear});","root.r420Stage6F=Object.freeze({mount,clear,negativeZero,negativeFreeze,negativeSnapshot:snapshot});")
# Keep all existing scripts unchanged except Stage6F/report and version.
assert s.count('-tools33-tools34')==4
s=s.replace('-tools33-tools34','-tools33-tools34-tools35')
class P(HTMLParser):
 def __init__(self):super().__init__();self.active=False;self.s=[];self.ids=[]
 def handle_starttag(self,t,a):
  if t=='script':self.active=True;self.s.append('');self.ids.append(dict(a).get('id'))
 def handle_endtag(self,t):
  if t=='script':self.active=False
 def handle_data(self,d):
  if self.active:self.s[-1]+=d
a=P();a.feed(raw.decode());b=P();b.feed(s);assert a.ids==b.ids and len(b.s)==416
changed=[]
for i,(old,new) in enumerate(zip(a.s,b.s)):
 if old.replace('-tools33-tools34','-tools33-tools34-tools35')!=new:
  changed.append(b.ids[i]);r=subprocess.run(['node','--check'],input=new,text=True,capture_output=True);assert r.returncode==0,(i,r.stderr)
assert set(changed)=={'pos7-r420-stage6f','r427-print-script'},changed
# Exercise exact production freeze handler with mock persistence/session, not an Android end-to-end test.
mod=b.s[b.ids.index('pos7-r420-stage6f')]
test="""const assert=require('node:assert/strict');global.window=global;global.crypto=require('node:crypto').webcrypto;let actor={userId:'USR-SUPER-1',sessionId:'S',name:'Admin'},allow=true,confirmOK=true;
const state={products:[{id:1,name:'A',barcode:'1',stock:-3,stock_revision:1,stock_revision_untrusted:false},{id:2,name:'B',barcode:'2',stock:5,stock_revision:1,stock_revision_untrusted:false}],inventoryCounts:[],inventoryAdjustments:[],mcLedger:[],doubleEntryJournal:[]},KEY='db';
let disk=JSON.stringify(state);const localStorage={getItem:k=>k===KEY?disk:null},saleCart=[],purchaseCart=[],editingSaleId=null,editingPurchaseId=null,toast=()=>{},confirm=()=>confirmOK;
window.v250CurrentActor=()=>actor;window.r420CanCommand=()=>allow;window.r420Execution={requireCodes:()=>allow};window.v250Audit=()=>{};window.POS7R359Accounting={atomic:fn=>{fn();disk=JSON.stringify(state);return true}};
"""+mod+"""
const api=window.r420Stage6F,row=p=>({id:p.id,stockSnapshot:api.negativeSnapshot(p)}),p=state.products[0],q=state.products[1];
const before=JSON.stringify(state);assert.equal(api.negativeFreeze('S',[row(q)]),false);assert.equal(JSON.stringify(state),before);
confirmOK=false;assert.equal(api.negativeFreeze('S',[row(p)]),false);assert.equal(JSON.stringify(state),before);
confirmOK=true;actor.userId='STAFF';assert.equal(api.negativeFreeze('S',[row(p)]),false);actor.userId='USR-SUPER-1';
assert.equal(api.negativeFreeze('WRONG',[row(p)]),false);const stale=row(p);p.stock=-4;assert.equal(api.negativeFreeze('S',[stale]),false);p.stock=-3;
assert.equal(api.negativeFreeze('S',[row(p)]),true);assert.equal(p.frozen,true);assert.equal(p.stock,-3);assert.equal(q.stock,5);assert.equal(q.frozen,undefined);
assert.equal(state.inventoryCounts.length,0);assert.equal(state.mcLedger.length,0);assert.equal(state.doubleEntryJournal.length,0);assert.equal(JSON.parse(disk).products[0].frozen,true);
assert.equal(api.negativeFreeze('S',[row(p)]),false);
console.log('7 freeze guard cases passed');
"""
r=subprocess.run(['node','-'],input=test,text=True,capture_output=True);assert r.returncode==0,r.stderr
result=s.encode()
g=root.parent.parent/'build.gradle';v=g.read_text();assert v.count('-tools33-tools34')==1
g.write_text(v.replace('-tools33-tools34','-tools33-tools34-tools35'));p.write_bytes(result)
Path('/tmp/unified1-tools35.sha').write_text(sha(result))
report={'baselineSha256':sha(raw),'releaseHtmlSha256':sha(result),'changedScripts':changed,'syntax':'pass','freezeGuardCases':7,'zeroEngine':'existing Stage6F with opt-in freeze and negative-only validation','limitPerBatch':100,'realAndroid':'not tested','historicalRecordsChanged':False}
Path('/tmp/tools35-verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
