from pathlib import Path
import sys, hashlib, subprocess, re
from html.parser import HTMLParser
p=Path(sys.argv[1]); raw=p.read_bytes(); h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest()=='cd7ea7f01d204c136879968cb38f2010e19dc5edc89ea2cda18336da2517849c'
def rep(a,b):
 global h
 assert h.count(a)==1,(a[:120],h.count(a)); h=h.replace(a,b,1)
def scope(id,edits):
 global h
 start=h.index('<script id="'+id+'">');end=h.index('</script>',start)
 before=h[start:end];after=before
 for a,b in edits:
  assert after.count(a)==1,(id,a[:100],after.count(a));after=after.replace(a,b,1)
 h=h[:start]+after+h[end:]
rep('onclick="setPurchasePayment(\'cash\')">نقدي','onclick="setPurchasePayment(\'cash\',true)">نقدي')
scope('pos7-v367-purchase-calculator-defaults',[
 ('window.setPurchasePayment=setPurchasePayment=function(value){','window.setPurchasePayment=setPurchasePayment=function(value,explicit){'),
 ("if(typeof editingPurchaseId==='undefined'||editingPurchaseId==null)pos34FillCash('purchase');","if(explicit===true||typeof editingPurchaseId==='undefined'||editingPurchaseId==null)pos34FillCash('purchase');")])
rep("basePurchaseOpen(id);if(editingPurchaseId==null)return;\n    ['supplier','purchaseCurrency','purchaseRate'].forEach(unlock);", """basePurchaseOpen(id);if(editingPurchaseId==null)return;
    const saved=(state.purchases||[]).find(x=>String(x.id)===String(editingPurchaseId));
    if(saved){const credit=nv(saved.debtUSD??saved.debt)>0.009;purchasePayment=credit?'credit':'cash';window.purchasePayment=purchasePayment;
      document.getElementById('pCashBtn')?.classList.toggle('sel',!credit);document.getElementById('pCreditBtn')?.classList.toggle('sel',credit);
      document.getElementById('purchaseCreditBox')?.classList.toggle('hidden',!credit);const hint=document.getElementById('purchasePaymentTypeHint');if(hint)hint.textContent=credit?'فاتورة شراء دين: يمكن دفع جزء أو عدم الدفع، والمتبقي يُسجل في ذمة المورد.':'فاتورة شراء نقدية: يجب إكمال الدفع للمورد قبل الحفظ.';}
    ['supplier','purchaseCurrency','purchaseRate'].forEach(unlock);""")
rep("if(box&&!box.children.length)mcAddPayRow('purchase',{account:'cashier_lbp'});","if(box&&!box.children.length)mcAddPayRow('purchase',{account:'main_usd'});")
rep("if(p&&nv(p.stock)+delta[k]<-0.000001)return 'لا يمكن تقليل فاتورة الشراء لأن كمية من '+p.name+' خرجت من المخزون'", "if(p&&delta[k]<-0.000001&&nv(p.stock)+delta[k]<-0.000001)return 'لا يمكن تقليل فاتورة الشراء لأن كمية من '+p.name+' خرجت من المخزون'")
rep("if(paidUSD>totalUSD+0.011)return toast('المدفوع بعد طرح المبلغ المُعاد أكبر من قيمة الفاتورة');\n    let balances=", "if(paidUSD>totalUSD+0.011)return toast('المدفوع بعد طرح المبلغ المُعاد أكبر من قيمة الفاتورة');\n    if(purchasePayment==='cash'&&totalUSD-paidUSD>0.009){toast('فاتورة الشراء نقدية — أكمل الدفع للمورد أو اختر دين');return false;}\n    let balances=")
rep("renderPurchaseCart();renderHome();toast('تم تحديث الفاتورة وحساب المورد والصناديق والكشوفات والتقارير');setTimeout(()=>showPurchaseReport(id,true),250);", "pos42ClosePurchaseCalculator();renderPurchaseCart();renderHome();toast('تم تحديث الفاتورة وحساب المورد والصناديق والكشوفات والتقارير');pos42SchedulePurchaseReport(id);return true;")
rep("renderPurchaseCart();toast('تم تحديث فاتورة الشراء وعكس أثر الصندوق السابق بشكل صحيح');setTimeout(()=>showPurchaseReport(old.id,true),250);", "pos42ClosePurchaseCalculator();renderPurchaseCart();toast('تم تحديث فاتورة الشراء وعكس أثر الصندوق السابق بشكل صحيح');pos42SchedulePurchaseReport(old.id);return true;")
rep("closePurchaseCalculator();toast('تم حفظ فاتورة المشتريات بنجاح');setTimeout(()=>showPurchaseReport(id,true),250)", "pos42ClosePurchaseCalculator();toast('تم حفظ فاتورة المشتريات بنجاح');pos42SchedulePurchaseReport(id)")
rep('function closePurchaseReport(){\n  document.getElementById(\'purchaseReportModal\')?.classList.remove(\'show\');\n  if(purchaseReportReturnHome){\n    purchaseReportReturnHome=false;\n    openPage(\'home\');\n  }\n}', '''// Tools42: close only the completed purchase's calculator, not other legitimate dialogs.
let pos42PurchasePreviewTimer=0;
function pos42ClosePurchaseCalculator(){
  document.getElementById('purchaseCalculatorModal')?.classList.remove('show');
  document.body.classList.remove('pos720-purchase-calculator-open');
}
function pos42SchedulePurchaseReport(id){
  clearTimeout(pos42PurchasePreviewTimer);
  const session=window.v250CurrentActor?.()?.sessionId;
  pos42PurchasePreviewTimer=setTimeout(()=>{
    pos42PurchasePreviewTimer=0;
    if(!session||window.v250CurrentActor?.()?.sessionId!==session)return;
    if(!document.getElementById('purchase')?.classList.contains('active')||editingPurchaseId!=null||purchaseCart.length)return;
    if(document.getElementById('purchaseCalculatorModal')?.classList.contains('show'))return;
    if(!(state.purchases||[]).some(x=>String(x.id)===String(id)&&!x.cancelled))return;
    showPurchaseReport(id,true);
  },250);
}
function closePurchaseReport(){
  clearTimeout(pos42PurchasePreviewTimer);pos42PurchasePreviewTimer=0;
  document.getElementById('purchaseReportModal')?.classList.remove('show');
  if(purchaseReportReturnHome){
    purchaseReportReturnHome=false;
    if(editingPurchaseId==null&&!purchaseCart.length)pos42ClosePurchaseCalculator();
    openPage('home');
  }
}''')
scope('pos7-v149-purchase-cash-credit',[("""    var beforeLen=(state.purchases||[]).length;
    var editing=typeof editingPurchaseId!=='undefined'?editingPurchaseId:null;
    var out=priorSavePurchase.apply(this,arguments);
    try{
      if(editing!=null){
        var edited=(state.purchases||[]).find(function(x){return x.id===editing});
        if(edited){edited.payment=mode;edited.paymentType=mode;}
      }else if((state.purchases||[]).length>beforeLen){
        var inv=state.purchases[state.purchases.length-1];
        if(inv){inv.payment=mode;inv.paymentType=mode;}
      }
      if(typeof persist==='function')persist();
    }catch(e){}
    return out;""", """    var beforeIds=new Set((state.purchases||[]).map(x=>String(x.id)));
    var editing=typeof editingPurchaseId!=='undefined'?editingPurchaseId:null;
    var out=priorSavePurchase.apply(this,arguments);
    if(out===false)return false;
    var inv=editing!=null?(editingPurchaseId==null?(state.purchases||[]).find(x=>String(x.id)===String(editing)):null):(state.purchases||[]).find(x=>!beforeIds.has(String(x.id)));
    if(!inv)return false;
    inv.payment=mode;inv.paymentType=mode;
    if(typeof persist==='function')persist();
    return out;""")])
scope('pos7-v191-purchase-save-error-alert',[("var oldUpdatedAt=wasEditing?String((((state.purchases||[]).find(function(x){return String(x.id)===editId})||{}).updatedAt)||''):'';", "var oldInvoice=wasEditing?JSON.stringify((state.purchases||[]).find(function(x){return String(x.id)===editId})||null):'';"),("if(edited && String(edited.updatedAt||'')!==oldUpdatedAt)return out;", "if(out!==false&&edited&&editingPurchaseId==null&&JSON.stringify(edited)!==oldInvoice)return out;")])
rep("if(!saved)return result;var after=clone(saved);", "if(result===false||!saved)return result;var after=clone(saved);")
rep("if(success&&saved){var oldReminderDate=", "if(r!==false&&success&&saved){var oldReminderDate=")
old='-tools40-hotfix-tools41-performance';new=old+'-tools42-purchase-edit';assert h.count(old)==4,h.count(old);h=h.replace(old,new)
assert hashlib.sha256(h.encode()).hexdigest()=='288387d91f16c9284285ae1dc0e710f83beb232c8405520d91497a95cd946a52'
class Scripts(HTMLParser):
 def __init__(self):super().__init__();self.active=False;self.s=[]
 def handle_starttag(self,t,a):
  if t=='script':self.active=True;self.s.append('')
 def handle_endtag(self,t):
  if t=='script':self.active=False
 def handle_data(self,d):
  if self.active:self.s[-1]+=d
q=Scripts();q.feed(h)
for i,s in enumerate(q.s):
 if s.strip():
  r=subprocess.run(['node','--check'],input=s,text=True,capture_output=True)
  if r.returncode:raise SystemExit(f'Script {i}: {r.stderr}')
p.write_bytes(h.encode());print('Tools42 source verified',hashlib.sha256(p.read_bytes()).hexdigest(),len(q.s))
