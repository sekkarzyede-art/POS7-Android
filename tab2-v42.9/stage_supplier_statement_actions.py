"""Staged RC3 supplier statement actions. No live accounting migration.
Only existing supported document routes are wired. Return/supplier voucher edits
and reversals of returns/refund receipts are deliberately NOT implemented here.
"""
from pathlib import Path
import json, sys, subprocess, tempfile
target=Path(sys.argv[1])
with tempfile.TemporaryDirectory() as tmp:
    p=Path(tmp)/'index.html'
    p.write_bytes(target.read_bytes())
    subprocess.run([sys.executable,str(Path(__file__).with_name('fix_supplier_cash_return.py')),str(p)],check=True)
    h=p.read_text(encoding='utf-8')
    a=h.index('<script id="pos7-v406-supplier-queries">')
    b=h.index('</script>',a)
    s=h[a:b]
    for op in json.loads("[{\"old\":\"function renderStatement(name){var shared=window.posHotfixSupplierLedger;\",\"replacement\":\"function ledgerActions(type,id){\\n if(id==null||!['purchase','payment','return','refund'].includes(type))return '—';\\n var safeId=E(encodeURIComponent(String(id))),admin=window.v250CurrentActor?.()?.userId==='USR-SUPER-1';\\n var options=[['view','عرض']];\\n if(admin&&type==='purchase')options.push(['edit','تعديل'],['return','إرجاع']);\\n if(admin&&type==='payment')options.push(['cancel','إرجاع']);\\n return '<div class=\\\"pos406-invoice-actions\\\">'+options.map(function(a){return '<button type=\\\"button\\\" class=\\\"soft\\\" data-pos406-ledger-action=\\\"'+a[0]+'\\\" data-ledger-type=\\\"'+type+'\\\" data-id=\\\"'+safeId+'\\\">'+a[1]+'</button>'}).join('')+'</div>';\\n}\\ndocument.getElementById('pos406Result').addEventListener('click',function(e){\\n var b=e.target.closest('button[data-pos406-ledger-action]');if(!b||currentType!=='statement'||!currentName)return;\\n var kind=b.dataset.ledgerType,action=b.dataset.pos406LedgerAction,id=decodeURIComponent(b.dataset.id||'');\\n var list=kind==='purchase'?state.purchases:kind==='payment'?state.supplierPayments:kind==='return'?window.POS7R365?.returns(false):kind==='refund'?state.returnVouchers:[];\\n var doc=(list||[]).find(function(x){return String(x.id)===id&&x.supplier===currentName&&window.POS7R365?.active(x)});\\n if(!doc)return toast('المستند غير موجود أو ملغى');\\n if(kind==='refund'&&doc.kind!=='return_receipt')return;\\n if(action==='view'){\\n  if(kind==='purchase')return showPurchaseReport(doc.id);\\n  if(kind==='return')return window.pos368OpenReturns(false,[doc.id]);\\n  if(kind==='refund')return window.pos366VoucherAction(doc.id,'view');\\n  if(kind==='payment')return window.pos418ShowVoucher('supplier',doc.id);\\n }\\n if(window.v250CurrentActor?.()?.userId!=='USR-SUPER-1')return toast('هذا الإجراء للمدير فقط');\\n if(kind==='purchase'&&(action==='edit'||action==='return')){\\n  var same=function(a,c){return a!=null&&c!=null&&String(a)===String(c)};\\n  var refs=(state.supplierPayments||[]).filter(function(v){return window.POS7R365.active(v)&&v.supplier===doc.supplier&&(same(v.invoiceId,doc.id)||same(v.purchaseId,doc.id)||(v.allocations||[]).some(function(a){return same(a.invoiceId,doc.id)}))});\\n  if(refs.length)return toast('ألغِ سند الصرف المرتبط أولاً: '+refs.map(v=>v.ref||v.number||v.id).join('، '));\\n  if(action==='edit')return window.pos106EditPurchaseFromReport(doc.id);\\n  return window.pos306ReturnInvoice(false,doc.id);\\n }\\n if(kind==='payment'&&action==='cancel'){\\n  if(typeof window.cancelSupplierPayment!=='function')return toast('مسار إلغاء السند غير متاح');\\n  window.cancelSupplierPayment(doc.id);\\n  if(doc.cancelled)renderStatement(currentName);\\n }\\n});\\nfunction renderStatement(name){var shared=window.posHotfixSupplierLedger;\",\"count\":1},{\"old\":\"x.type==='purchase'?'فاتورة':'—'\",\"replacement\":\"ledgerActions(x.type,x.id)\",\"count\":2},{\"old\":\"change:q,type:'purchase'})\",\"replacement\":\"change:q,type:'purchase',id:x.id})\",\"count\":1},{\"old\":\"change:-p,type:'payment'})\",\"replacement\":\"change:-p,type:'payment',id:x.id})\",\"count\":1}]"):
        assert s.count(op['old'])==op['count'],op['old']
        s=s.replace(op['old'],op['replacement'])
    subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True)
    h=h[:a]+s+h[b:]
    target.write_bytes(h.encode('utf-8'))
print('Staged supplier ledger actions patched; not an APK build.')
