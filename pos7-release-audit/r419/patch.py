from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]); raw=p.read_bytes(); s=raw.decode()
assert hashlib.sha256(raw).hexdigest()=='c21eab8be0f138c57c68cb4e99db2e9b1d7fafa2ba02d8dcaf5308c21930e2d7','exact R418 source required'
def put(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
for a,b in [('485.7.229-r418-tab2','485.7.229-r419-tab2'),("VERSION='R418'","VERSION='R419'"),('المتقدم — R418','المتقدم — R419')]:put(a,b)
put('<div><b>أصناف فاتورة الشراء</b><div class="muted" id="purchaseSupplierMini">اختر المورد من حاسب</div></div>','<div id="purchaseSupplierMini" hidden></div>')
put("s.value.trim()||'اختر المورد من حاسب'","s.value.trim()")
put('<div class="pos7-purchase-stat pos7-purchase-total"><small>الإجمالي بالليرة</small><b id="pos7PurchaseInvoiceTotalLBP">0 ل.ل</b></div>','<div class="pos7-purchase-stat pos7-purchase-total"><small>الإجمالي بالليرة</small><b id="pos7PurchaseInvoiceTotalLBP">0 ل.ل</b></div>\n <button type="button" id="r419PurchaseCalc" class="calc-btn" onclick="openPurchaseCalculator()">حاسب</button>')
src=Path(__file__).parent
s+='\n<style id="pos7-r419-purchase-style">\n'+(src/'purchase.css').read_text()+'\n</style>\n<script id="pos7-r419-purchase-tools">\n'+(src/'purchase.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r418-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r419-tab2'",1))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
