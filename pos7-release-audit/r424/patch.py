from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]); raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='1e756b6a24a6f4580b09dbf747ec4ba0f0545c898c3f9d28f4f35cf8c3e6feef'
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a));s=s.replace(a,b,1)
for a,b in [('485.7.229-r423-tab2','485.7.229-r424-tab2'),("VERSION='R423'","VERSION='R424'"),('المتقدم — R423','المتقدم — R424')]:rep(a,b)
rep("()=>choice('pos712InvoiceNumber','profit-invoice-one')","()=>window.pos424OpenInvoiceProfit()")
rep('<button onclick="pos712Run(\'profit-invoice-one\')">عرض الفاتورة وربحها</button>','<button onclick="pos424InvoiceFromHub()">عرض الفاتورة وربحها</button>')
d=Path(__file__).parent
s+='\n<style id="pos7-r424-manager-style">\n'+(d/'pulse.css').read_text()+'\n</style>\n<script id="pos7-r424-store-pulse">\n'+(d/'pulse.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r423-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r424-tab2'"))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
