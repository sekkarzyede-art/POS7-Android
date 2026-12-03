from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='555c315a3e48c3b67808ab5a09d89dc6c5e572fed58ad9e254840c513de9cccd','Exact Tools1 APK source required'
s=raw.decode();d=Path(__file__).parent
def once(x,a,b):
 assert x.count(a)==1,repr(a)+' count '+str(x.count(a))
 return x.replace(a,b,1)
def script(id,fn):
 global s
 marker='<script id="'+id+'">'
 assert s.count(marker)==1,id
 a=s.index(marker)+len(marker);b=s.index('</script>',a)
 s=s[:a]+fn(s[a:b])+s[b:]
def groups(x):
 x=once(x,"['suppliers','newSupplier','editSupplier','supplierStatement','pay','monthlySupplierProfit']","['supplierStatement','suppliers','supplierBalance','dueDatesSupplier','newSupplier','editSupplier','pay','monthlySupplierProfit']")
 x=once(x,"['customers','newCustomer','editCustomer','customerStatement','receive','monthlyCustomerProfit','customerViability','absentCustomer']","['customerStatement','customers','r423CustomerBalance','dueDates','newCustomer','editCustomer','receive','monthlyCustomerProfit','customerViability','absentCustomer']")
 x=once(x," ['inquiries','الاستعلامات','#f7f8ee','#e1e5c9',['r423CustomerBalance','supplierBalance','dueDates','r423SalesDay','r423SalesMonth']],\n","")
 x=once(x,"['reportsCard','profitToday'","['reportsCard','r423SalesDay','r423SalesMonth','profitToday'")
 return once(x,"['printLatestSale','printLatestCustomerSale'","['printerCard','printLatestSale','printLatestCustomerSale'")
def mgr(x):
 return once(groups(x),"root.r427Tools?.mount(card);","root.r427Tools?.mount(card);root.r427Layout1?.mount(card);")
def staff(x):
 x=groups(x)
 x=once(x,"'113':['inquiries','r423CustomerBalance'","'113':['customers','r423CustomerBalance'")
 return once(x,"'210':['inquiries','supplierBalance'","'210':['suppliers','supplierBalance'")
script('r427-group-script',mgr)
script('r427-staff-layout',staff)
# Original due-date route is still guarded by its existing both permission check.
script('pos7-r414-commands',lambda x:once(x,"['dueDates','مواعيد التحصيل والدفع','both',()=>pos7OpenDueNotifications()]","['dueDates','مواعيد التحصيل والدفع','both',()=>pos7OpenDueNotifications('sale')]"))
def due(x):
 x=once(x,"function openModal(){var rows=dueRows(),today=localDate();","function openModal(filter){var rows=dueRows(),today=localDate();if(filter==='sale'||filter==='purchase')rows=rows.filter(function(x){return x.kind===filter});")
 x=once(x,"<h2 style=\"margin:0\">🔔 مواعيد التحصيل والدفع</h2>","<h2 style=\"margin:0\">🔔 '+(filter==='sale'?'مواعيد تحصيل العملاء':filter==='purchase'?'مواعيد الدفع للموردين':'مواعيد التحصيل والدفع')+'</h2>")
 return once(x,"markDueDone(row.dataset.kind,row.dataset.id);openModal()","markDueDone(row.dataset.kind,row.dataset.id);openModal(filter)")
script('pos7-due-dates-feature',due)
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1';new=old+'-layout1'
assert s.count(old)==3
s=s.replace(old,new)
s+='\n<style id="r427-layout1-style">\n'+(d/'layout.css').read_text()+'\n</style>\n<script id="r427-layout1">\n'+(d/'layout.js').read_text()+'\n</script>\n'
p.write_bytes(s.encode())
g=p.parents[3]/'build.gradle'
if g.exists():
 v=g.read_text();assert v.count(old)==1;g.write_text(v.replace(old,new));assert 'com.sokkarzeyedeh.pos7.permissionslab427' in g.read_text()
Path('/tmp/unified1-layout.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
