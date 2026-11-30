from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]);raw=p.read_bytes();s=raw.decode()
assert hashlib.sha256(raw).hexdigest()=='4cd660f7238e13c472b37fb163ffa938b619d085d76929185b6544e12e030234','verified R417 source required'
def put(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
for a,b in [('485.7.229-r417-tab2','485.7.229-r418-tab2'),("VERSION='R417'","VERSION='R418'"),('المتقدم — R417','المتقدم — R418')]:put(a,b)
a=s.index('<script id="pos7-r417-sale-circles">');b=s.index('</script>',a)
h=s[a:b]
def edit(a,b):
 global h
 assert h.count(a)==1,(a[:100],h.count(a))
 h=h.replace(a,b,1)
# The visual toolbar must not depend on dynamically constructed controls.
edit(" // Only mount once the stable source controls actually exist.\n if(specs.filter(s=>!['expiry','stock'].includes(s[0])).some(s=>!sales.querySelector(s[2])))return;"," // Render immediately; resolve the old controls only when the action is requested.")
edit("function source(s){return sales.querySelector(s[2]);}","function source(s){return sales.querySelector(s[2])||(['#pos440CustomerPriceButton','#pos192Toggle','#pos297BackSaleInvoice','#r369SaleInquiry'].includes(s[2])?document.querySelector(s[2]):null);}")
edit("if(original&&!original.disabled)original.click();else toast('الأمر غير متاح حالياً');", """if(original){if(!original.disabled)original.click();else toast('الأمر غير متاح حالياً');return;}
     // Stable original functions provide a safe fallback if their visual controls are late.
     const direct={inquiry:()=>window.pos369Inquiry?.(),price:()=>window.pos440ToggleCustomerPrice?.(),print:()=>window.pos414OpenReprint?.(),home:()=>window.openPage?.('home'),audit:()=>{window.pos383RenderDaily?.();window.openPage?.('dailyInventoryCount')},add:()=>window.pos171AddSaleProduct?.()};
     if(direct[s[0]])direct[s[0]]();else toast('الأمر غير متاح حالياً؛ أعد فتح فاتورة البيع');""")
edit("for(const e of [sales.querySelector('#pos383AuditBadge'),sales.querySelector('#pos486LowStockToggle'),sales.querySelector('#pos486SaleAlerts')])if(e)obs.observe(e,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style']});",
"""const watched=new WeakSet();
 function watch(){for(const e of [sales.querySelector('#pos383AuditBadge'),sales.querySelector('#pos486LowStockToggle'),sales.querySelector('#pos486SaleAlerts')])if(e&&!watched.has(e)){watched.add(e);obs.observe(e,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style']});}sync();}
 watch();""")
edit("if(!sales.classList.contains('active'))clear();else sync();","if(!sales.classList.contains('active'))clear();else watch();")
edit("if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();\nwindow.addEventListener('load',mount,{once:true});","""// Install immediately because the actual sale heading is already in the document.
mount();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
window.addEventListener('load',mount,{once:true});
// Opening a sale is an independent recovery point; no polling or repeated DOM rebuild.
const sale=document.getElementById('sales');
if(sale)new MutationObserver(()=>{if(sale.classList.contains('active')&&!document.getElementById('r417Tools'))mount();}).observe(sale,{attributes:true,attributeFilter:['class']});""")
s=s[:a]+h+s[b:]
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r417-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r418-tab2'",1))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
