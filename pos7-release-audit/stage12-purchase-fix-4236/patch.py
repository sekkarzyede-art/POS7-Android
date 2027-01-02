import hashlib,sys
from pathlib import Path
OLD='42.35-STAGE12-HOME-SRC-PERF-LAB'
NEW='42.36-STAGE12-BUY-SAFE-PERF-LAB'
assert len(OLD)==len(NEW)
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()=='1532910ea62519d9b132e7b4d0417242a408a6b5d5897890666be491bf549351'
s=raw.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
# Keep the original private numeric conversion and price predicates.
# Normalize in the same scope that validates the purchase; the dialog receives only values.
once("if(invalidPrice4235.length){window.pos4235PurchasePriceErrors(invalidPrice4235);return false;}",
"""if(invalidPrice4235.length){var errors4236=invalidPrice4235.map(function(x){return {name:String(x.name||x.productName||x.barcode||'صنف دون اسم'),barcode:String(x.barcode||''),sell:numValue(x.sell),cost:numValue(x.cost)}});try{window.pos4235PurchasePriceErrors(errors4236)}catch(e){var msg='راجع سعر البيع الأول للأصناف التالية:\\n'+errors4236.map(function(x){return x.name+(x.barcode?' ('+x.barcode+')':'')+' — البيع '+x.sell+' $، التكلفة '+x.cost+' $'}).join('\\n');try{alert(msg)}catch(ignore){toast(msg)}}return false;}""")
once('const sell=numValue(row.sell),cost=numValue(row.cost);','const sell=row.sell,cost=row.cost;')
s=s.replace(OLD,NEW).replace('42.35','42.36')
assert OLD not in s and NEW in s
Path(sys.argv[2]).write_text(s)
print(hashlib.sha256(s.encode()).hexdigest())
