from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]);raw=p.read_bytes();s=raw.decode()
assert hashlib.sha256(raw).hexdigest()=='47f4e81ec364f9d19d4901836a78dd181fa7e65d399ae6fdd000b0ace06dae93','exact verified R416 source required'
def put(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
for a,b in [('485.7.229-r416-tab2','485.7.229-r417-tab2'),("VERSION='R416'","VERSION='R417'"),('المتقدم — R416','المتقدم — R417')]:put(a,b)
src=Path(__file__).parent
for t in ['r369SaleInquiry','pos440CustomerPriceButton','pos486LowStockToggle','pos414OpenReprint','pos383-audit-sales-shortcut','pos486-expiry-toggle','pos192Toggle','pos297BackSaleInvoice',"button.setAttribute('aria-controls',id)"]:
 assert t in s,t
assert 'pos7-r417-sale-circles' not in s
s+='\n<style id="pos7-r417-sale-circles-style">\n'+(src/'sale.css').read_text()+'\n</style>\n<script id="pos7-r417-sale-circles">\n'+(src/'sale.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r416-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r417-tab2'",1))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
