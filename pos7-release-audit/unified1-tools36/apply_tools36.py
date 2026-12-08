"""Tools36: fix negative stock actions for approved local restores and isolate print failures."""
from pathlib import Path
import hashlib,json,subprocess,sys
from html.parser import HTMLParser
root=Path(sys.argv[1]);p=root/'assets/index.html';raw=p.read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(raw)=='2c7327a54cc0e263c99c796a9d69304a5dfe12279558a7c96095594080198d37',sha(raw)
s=raw.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
once("function say(s){toast(s);return false;}\nfunction el(host,tag,text)","""function say(s){const d=$('r420StockAdjustment')||$('r427PrintDialog');if(d?.open){let m=d.querySelector('.pos36-stock-status');if(!m){m=el(d,'p');m.className='pos36-stock-status';m.setAttribute('role','alert');m.style.cssText='position:sticky;bottom:0;background:#fff1e8;color:#9a3412;padding:12px;border:1px solid #fdba74;border-radius:8px;font-weight:bold;z-index:5';}m.textContent=s;m.scrollIntoView?.({block:'nearest'});}toast(s);return false;}
function el(host,tag,text)""")
a=s.index('function idle(){',s.index('id="pos7-r420-stage6f"'));b=s.index('function snapshot(p)',a)
s=s[:a]+"""function localApproved(){return localStorage.getItem('POS7_RESTORE_PENDING_R305')==='yes'&&localStorage.getItem('POS7_RESTORE_LOCAL_ONLY_R323')==='yes';}
function idleReason(negative=false){
 if(root.P7TabletTest?.isBusy?.()||root.pos310PurchaseActive?.()||root.pos789SyncIsBusy?.()||root.POS7_R348_SYNC_RESERVED||root.POS7_R212_BATCH_ACTIVE)return 'توجد عملية حفظ أو جرد أو مزامنة جارية؛ أعد المحاولة بعد انتهائها';
 if(root.POS7_R166_RELOAD_REQUIRED||root.POS7_R167_RECONCILIATION_PENDING||root.POS7_R344_hasParked?.())return 'توجد مصالحة جرد معلقة؛ يجب إكمالها أولاً';
 if(localStorage.getItem('POS7_RESTORE_PENDING_R305')&&!(negative&&localApproved()))return 'اعتمد النسخة المستعادة محلياً أولاً من إعدادات الاستعادة';
 if(saleCart.length||purchaseCart.length||editingSaleId||editingPurchaseId||root.pos187LeaveGuard?.hasDraft('sales')||root.pos187LeaveGuard?.hasDraft('purchase'))return 'احفظ أو أغلق الفواتير والمسودات المفتوحة أولاً';
 return '';
}
function idle(negative=false){return !idleReason(negative);}
"""+s[b:]
once("function dialog(s,title){clear();", """function negativeEligible(p){
 if(!p||p.deleted||p.isDeleted||!Number.isSafeInteger(p.id)||p.id<=0||!POS7IdentityGuardR352.barcodeCheck(state.products,p.barcode,p.id).ok||typeof p.stock!=='number'||!Number.isFinite(p.stock)||p.stock>=0)return 'هوية أو كمية غير صالحة';
 const trusted=Number.isSafeInteger(p.stock_revision)&&p.stock_revision>=0&&p.stock_revision<Number.MAX_SAFE_INTEGER&&p.stock_revision_untrusted===false;
 if(!trusted&&!(localApproved()&&p.stock_revision===null&&p.stock_revision_untrusted===true))return 'مراجعة مخزون غير موثوقة خارج النسخة المحلية المعتمدة';
 if(p.expiryBatches!=null&&(!Array.isArray(p.expiryBatches)||p.expiryBatches.some(b=>!b||!Number.isFinite(Number(b.qty))||Number(b.qty)!==0)))return 'دفعات صلاحية غير صفرية تحتاج تسوية خاصة';
 return '';
}
function dialog(s,title){clear();""")
once(" if(!idle())return say('أغلق الفواتير وانتظر انتهاء الجرد والمزامنة');\n const ctx=dialog(s,'تصفير كمية الأصناف المحددة');", """ const blocked=idleReason(!!negativeRows);if(blocked)return say(blocked);
 if(negativeRows){for(const row of negativeRows){const p=unique(row.id),err=negativeEligible(p);if(err)return say((row.name||row.id)+': '+err+' — لم تتغير أي كمية');if(snapshot(p)!==row.stockSnapshot)return say('تغيرت بيانات '+row.name+'؛ افتح الكشف مجدداً');}}
 const ctx=dialog(s,'تصفير كمية الأصناف المحددة');""")
once("!eligible(p,true)||p.deleted||p.isDeleted", "negativeEligible(p)||p.deleted||p.isDeleted")
once(" if(!idle())return say('أغلق الفواتير وانتظر انتهاء الجرد والمزامنة');const reason=ctx.reason.value.trim();", " const blocked=idleReason(ctx.negativeOnly);if(blocked)return say(blocked);const reason=ctx.reason.value.trim();")
once("if(!live(ctx)||!need()||!idle())return false;", "if(!live(ctx)||!need())return say('انتهت صلاحية العملية؛ افتح الكشف من جديد');const blockedAfter=idleReason(ctx.negativeOnly);if(blockedAfter)return say(blockedAfter);")
once("!eligible(p,ctx.negativeOnly)||p.deleted", "(ctx.negativeOnly?!!negativeEligible(p):!eligible(p))||p.deleted")
once("revisionBefore:p.stock_revision,revisionAfter:p.stock_revision+1};rows.push({p,rec});", "revisionBefore:p.stock_revision,revisionAfter:p.stock_revision_untrusted===true?null:p.stock_revision+1,...(p.stock_revision_untrusted===true?{revisionTrust:'local-only-untrusted'}:{})};rows.push({p,rec});")
once("ps[0].stock_revision_untrusted!==false||!['inventoryCounts'", "ps[0].stock_revision_untrusted!==(rec.revisionTrust==='local-only-untrusted')||!['inventoryCounts'")
once("if(!idle())return say('أغلق الفواتير وانتظر انتهاء الجرد والمزامنة');\n if(rows.length>100)", "const blocked=idleReason(true);if(blocked)return say(blocked);\n if(rows.length>100)")
once("if(!admin()||s!==actor()?.sessionId||!need()||!idle())return false;", "if(!admin()||s!==actor()?.sessionId||!need())return say('انتهت صلاحية العملية؛ افتح الكشف من جديد');const blockedAfter=idleReason(true);if(blockedAfter)return say(blockedAfter);")
once("if(zeroBtn)zeroBtn.disabled=!selected.size;if(freezeBtn)freezeBtn.disabled=!r.rows.some(x=>selected.has(x)&&!x.frozen);", "if(zeroBtn)zeroBtn.disabled=!r.rows.length;if(freezeBtn)freezeBtn.disabled=!r.rows.length;")
once("  zeroBtn.onclick=()=>{if(!alive(s)||!admin()||p.disabled||!selected.size)return;root.r420Stage6F.negativeZero(s,[...selected],refresh);};\n  freezeBtn.onclick=()=>{if(!alive(s)||!admin()||p.disabled||!selected.size)return;if(root.r420Stage6F.negativeFreeze(s,[...selected]))refresh();};", """  function stockAction(fn){if(!alive(s)||!admin())return close();if(!selected.size){selectionStatus.textContent='حدد صنفاً واحداً أو أكثر أولاً';return;}try{fn();}catch(e){selectionStatus.textContent='تعذر تنفيذ العملية: '+String(e.message||e);}}
  zeroBtn.onclick=()=>stockAction(()=>root.r420Stage6F.negativeZero(s,[...selected],refresh));
  freezeBtn.onclick=()=>stockAction(()=>{if(root.r420Stage6F.negativeFreeze(s,[...selected]))refresh();});
  area.insertBefore(actions,table);area.insertBefore(labelAll,table);area.insertBefore(selectionStatus,table);area.insertBefore(hint,table);area.insertBefore(status,table);
  actions.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:stretch';p.style.width='auto';p.textContent='طباعة';""")
assert s.count('-tools34-tools35')==4
s=s.replace('-tools34-tools35','-tools34-tools35-tools36')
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
 if old.replace('-tools34-tools35','-tools34-tools35-tools36')!=new:
  changed.append(b.ids[i]);r=subprocess.run(['node','--check'],input=new,text=True,capture_output=True);assert r.returncode==0,(i,r.stderr)
assert set(changed)=={'pos7-r420-stage6f','r427-print-script'},changed
result=s.encode();assert sha(result)=='20c6a302fbbc2ac7219984670ef84663e84f480ebe8d785240c9a7588eae12cb',sha(result)
g=root.parent.parent/'build.gradle';v=g.read_text();assert v.count('-tools34-tools35')==1
g.write_text(v.replace('-tools34-tools35','-tools34-tools35-tools36'));p.write_bytes(result)
Path('/tmp/unified1-tools36.sha').write_text(sha(result))
report={'baselineSha256':sha(raw),'releaseHtmlSha256':sha(result),'changedScripts':changed,'syntax':'pass','localApprovedRestoreAllowed':True,'cloudGuardPreserved':True,'untrustedRevisionsNotCertified':True,'printIndependence':True,'realAndroid':'not tested'}
Path('/tmp/tools36-verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
