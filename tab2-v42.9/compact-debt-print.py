#!/usr/bin/env python3
"""Print-only patch for exact Tab2 V42.8 RC5 source. No APK build."""
from pathlib import Path
import sys, hashlib
BASE='f066534492b320698e0fbd1661aac08dfaafda72468d9a7bc750c2c30ee6a38a'
FINAL='50bfde830aea0f739d76644095f7c22fe9f2728654702878d4779aafee54899c'
FIELDS=[('المتبقي من الفاتورة','due','cur'),('المجموع مع الرصيد السابق قبل المدفوع','d.gross','cur'),('قيمة الفاتورة باللبناني','d.total',"'LBP'"),('المجموع مع الرصيد السابق باللبناني','d.gross',"'LBP'"),('المتبقي بعد المدفوع باللبناني','d.remaining',"'LBP'")]
def patch(data):
    assert hashlib.sha256(data).hexdigest()==BASE,'Unexpected input source; use exact RC5'
    h=data.decode('utf-8')
    ranges=[('function receiptHTML(','function receiptDocument(',"else if(debtPrintLayout(kind,inv)){",';}else {','html'),('function canvasReceipt(','function escPosBytes(',"else if(debtPrintLayout(kind,inv)){var d=debtPrintSummary",'next(1.5);}else {','canvas')]
    for a,b,start,end,kind in ranges:
        i=h.index(a);j=h.index(b,i);s=h[i:j];k=s.index(start);l=s.index(end,k);old=s[k:l];new=old
        for label,value,cur in FIELDS:
            target=(f"<div>{label} <b>'+fMoney({value},{cur},inv)+'</b></div>" if kind=='html' else f"draw('{label}: '+fMoney({value},{cur},inv),false,'right');")
            assert new.count(target)==1,(kind,label)
            new=new.replace(target,'',1)
        h=h[:i]+s[:k]+new+s[l:]+h[j:]
    out=h.encode('utf-8')
    assert hashlib.sha256(out).hexdigest()==FINAL
    return out
if __name__=='__main__':
    assert len(sys.argv)==3,'Usage: patch.py input.html output.html'
    src,dst=map(Path,sys.argv[1:]); result=patch(src.read_bytes());dst.write_bytes(result)
    print('SHA256',hashlib.sha256(result).hexdigest())
