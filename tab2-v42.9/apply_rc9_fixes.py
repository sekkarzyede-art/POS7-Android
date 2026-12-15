from pathlib import Path
import hashlib,json,re,subprocess,sys,tempfile
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='866a6ab2b546966d314bb3e0110f66db23edf2dbe5cec383b22378c89efe569b','Exact RC8 source required'
h=raw.decode('utf-8')
def rep(a,b,n=1):
    global h
    assert h.count(a)==n,(a[:150],h.count(a),n)
    h=h.replace(a,b)
# Login inputs are not work-session fields, on either save or restore.
spec=json.loads(Path('tab2-v42.9/rc9-login-field-isolation.json').read_text())
for op in spec['ops']:
    rep(op['old'],op['new'],op['count'])
# Display exact costs compactly without changing the stored number.
spec=json.loads(Path('tab2-v42.9/rc9-purchase-cost-display.json').read_text())
for a,b in spec['ops']:rep(a,b)
# Both commands reuse actual packaged artwork; favorites obtain the same source.
rep("img.src='r413-icons/'+b.dataset.command+'.webp';icon.replaceChildren(img);","img.src='r413-icons/'+({allSaleReturnsToday:'saleReturn',allPurchaseReturnsToday:'purchaseReturn'}[b.dataset.command]||b.dataset.command)+'.webp';icon.replaceChildren(img);")
# Capital is already a manager-only command in reports. Make it available in new default favorite configurations, without overwriting saved settings.
rep("'quickSales','quickPurchases','reportsCard'];\nlet rail", "'quickSales','quickPurchases','reportsCard','r423Capital'];\nlet rail")
# Explain the existing guard instead of silently hiding edit. Never bypass it.
rep("if(!linked&&!hasReturns&&!locked)a.push(['edit','تعديل']);","if(!linked&&!hasReturns&&!locked)a.push(['edit','تعديل']);else a.push(['editReason','تعديل']);")
rep("if(!canWrite(sale)||!active(x)||todayClosed||!day(x.date)||Date.parse(x.date)>+now)return a;","if(!canWrite(sale)||!active(x)||todayClosed||!day(x.date)||Date.parse(x.date)>+now){if(type==='invoice'&&canWrite(sale)&&active(x))a.push(['editReason','تعديل']);return a;}")
rep("return {sale,name,html,lookup,policy};","function editReason(x){if(!active(x))return 'الفاتورة ملغاة — العرض فقط';if(todayClosed)return 'اليوم مقفل';if(!day(x.date)||Date.parse(x.date)>+now)return 'تاريخ الفاتورة غير صالح أو مستقبلي';if(ids(x).some(v=>links.has(v)))return 'ألغِ السند المستقل المرتبط أولاً';if(ids(x).some(v=>returnLinks.has(v)))return 'الفاتورة مرتبطة بمرتجع؛ راجع المرتجع أولاً';if(x.locked||x.closed||x.finalized||x.accountingClosed||closing.some(c=>!Number.isFinite(Date.parse(c.date))||Date.parse(c.date)>=Date.parse(x.date)))return 'الفاتورة ضمن فترة مقفلة';return 'التعديل غير متاح وفق الصلاحيات الحالية';}\n return {sale,name,html,lookup,policy,editReason};")
rep("if(act==='edit')return sale?root.pos101EditInvoiceFromReport(x.id):root.pos106EditPurchaseFromReport(x.id);","if(act==='editReason')return toast(fresh.editReason(x));\n    if(act==='edit')return sale?root.pos101EditInvoiceFromReport(x.id):root.pos106EditPurchaseFromReport(x.id);")
# Auto-receipts are already queued by the outer Tools22 guard. Safe to use original single-commit path on new purchases with auto-print enabled when that guard is active. Edits retain existing durable behavior.
rep("if(editingPurchaseId!=null||(window.v250CurrentActor?.()?.userId==='USR-SUPER-1'&&window.pos408GetSettings?.().autoPrint))","if(editingPurchaseId!=null||(window.v250CurrentActor?.()?.userId==='USR-SUPER-1'&&window.pos408GetSettings?.().autoPrint&&!window.pos22SaveProbe?.isBusy?.()))")
# Expose the existing customer's ledger as a read-only historical source.
rep("window.pos398CustomerStatementBalanceUSD=function(name){","window.rc9CustomerLedger=function(name,from,to){return buildRows(name,new Date(from),new Date(to));};\nwindow.pos398CustomerStatementBalanceUSD=function(name){")
# Use canonical saved snapshots for every print route; if missing, only reconstruct a dated, unique, validated ledger event.
# Existing exact captured values remain authoritative; reconstructed values are labelled and never persisted.
a="function returnSummary368(inv,sale){"
b=r"""function rc9ReturnBalances(inv,sale){
 const good=v=>typeof v==='number'&&Number.isFinite(v),same=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
 const valid=x=>x&&good(x.rc7BalanceBeforeUSD)&&good(x.rc7BalanceAfterUSD);
 if(valid(inv))return {before:inv.rc7BalanceBeforeUSD,after:inv.rc7BalanceAfterUSD,reconstructed:false};
 try{
  const name=inv[sale?'customer':'supplier'],at=Date.parse(inv.date);
  if(!inv.r365||!name||inv.id==null||!Number.isFinite(at))return null;
  const matches=(window.POS7R365?.allReturns(sale)||[]).filter(x=>same(x.id,inv.id)&&same(x.number,inv.number)&&x[sale?'customer':'supplier']===name&&Date.parse(x.date)===at);
  if(matches.length!==1)return null;
  const x=matches[0];if(valid(x))return {before:x.rc7BalanceBeforeUSD,after:x.rc7BalanceAfterUSD,reconstructed:false};
  const total=Number(x.totalUSD),cash=Number(x.cashRefundUSD??x.cashRefund??0);
  if(!Number.isFinite(total)||total<=0||!Number.isFinite(cash)||cash<0||cash>total)return null;
  // Do not reconstruct an amended or reversed return without the original saved snapshot.
  if((state.returnAccountingReversals||[]).some(e=>e.sale===sale&&(same(e.originalId,x.id)||same(e.returnId,x.id))))return null;
  if(x.cancelled||x.status==='cancelled'||x.updatedAt||x.modifiedAt)return null;
  const led=sale?window.rc9CustomerLedger?.(name,0,at):window.posHotfixSupplierLedger?.build(name,0,at);
  if(!led||!Array.isArray(led.rows))return null;
  const scale=sale?100:1;let running=Math.round(Number(sale?led.balance:led.opening)*scale),before=null,found=0;
  if(!Number.isSafeInteger(running))return null;
  const id=r=>sale?r.raw?.id:r.id,stamp=r=>sale?r.ts:r.time;
  for(const row of led.rows){
   const delta=Math.round(Number(row.delta)*scale);if(!Number.isSafeInteger(delta))return null;
   if(stamp(row)===at){
    if(row.type==='return'&&same(id(row),x.id)){
     if(delta!==-Math.round(total*100))return null;
     before=running;found++;
    }else if(!(cash>0&&row.type===(sale?'returnPayment':'refund')&&(state.returnVouchers||[]).some(v=>same(v.id,id(row))&&same(v.returnId,x.id)&&Number(v.amountUSD)===cash)))return null;
   }
   running+=delta;
  }
  if(found!==1||before==null||running!==before-Math.round((total-cash)*100))return null;
  return {before:before/100,after:running/100,reconstructed:true};
 }catch(e){return null}
}
function returnSummary368(inv,sale){"""
rep(a,b)
rep(" var rows=[['إجمالي المرتجع',money(inv.totalUSD??inv.total)],['الرصيد السابق',fmtBalance(inv.rc7BalanceBeforeUSD)]"," var balances=rc9ReturnBalances(inv,sale);\n var rows=[['إجمالي المرتجع',money(inv.totalUSD??inv.total)],['الرصيد السابق',fmtBalance(balances?.before)]")
rep("['الرصيد بعد المرتجع',fmtBalance(inv.rc7BalanceAfterUSD)]];","['الرصيد بعد المرتجع',fmtBalance(balances?.after)]];\n if(balances?.reconstructed)rows.push(['مصدر الرصيد','معاد احتسابه من كشف الحساب المسجل']);")
# The cash and debt movement remains in the existing commit. Do not infer a balance when ledger history is incomplete.
assert h.count('42.9-RC8-STATEMENTS-LAB')==2
h=h.replace('42.9-RC8-STATEMENTS-LAB','42.9-RC9-FIXES-LAB')
with tempfile.TemporaryDirectory() as d:
    q=Path(d)/'check.js';count=0
    for script in re.findall(r'<script\b[^>]*>(.*?)</script\s*>',h,flags=re.S|re.I):
        if script.strip():
            q.write_text(script)
            subprocess.run(['node','--check',str(q)],check=True)
            count+=1
    print('Inline scripts checked:',count)
    i=h.index('function rc9ReturnBalances(');j=h.index('function returnSummary368(',i)
    (Path(d)/'balances.js').write_text(h[i:j])
    i=h.index('function rc9CostDisplay(');j=h.index('function draw(){',i)
    (Path(d)/'cost.js').write_text(h[i:j])
    subprocess.run(['node','tab2-v42.9/test_rc9_fixes.cjs',str(Path(d)/'balances.js'),str(Path(d)/'cost.js')],check=True)
p.write_bytes(h.encode('utf-8'))
print('RC9 exact merged candidate SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
