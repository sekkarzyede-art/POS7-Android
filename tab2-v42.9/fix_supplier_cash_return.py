"""RC3 supplier cash-return settlement. Apply to reconstructed, exact approved RC3 only.
Does not rewrite existing returns or live accounting data. Does not include daily close.
"""
from pathlib import Path
import hashlib, json, subprocess, sys

p=Path(sys.argv[1])
raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='1e929b6f79057630d62c48bc954f7e6d074475444e827bee74e97ddb9e47425b', 'Exact successful RC3 HTML required'
h=raw.decode('utf-8')
changes=json.loads("[[\"pos7-r365-returns-engine\",\"  group.debt=Math.min(balances.get(name),group.total);balances.set(name,balances.get(name)-group.debt);\",\"  const supplierCash=!sale&&settlements.get(group.invoice.id)==='cash';\\n  group.debt=supplierCash?0:Math.min(balances.get(name),group.total);balances.set(name,balances.get(name)-group.debt);\"],[\"pos7-r365-returns-engine\",\"  group.cash=(settlements.get(group.invoice.id)||'cash')==='cash'?excess:0;\",\"  group.cash=(settlements.get(group.invoice.id)||(sale?'cash':'credit'))==='cash'?excess:0;\"],[\"pos7-r365-return-cards\",\"   row(card,'تخفيض الدين',money(g.debt));\\n   if(g.total>g.debt){\",\"   if(!sale){\\n    const select=node(node(card,'label','طريقة تسوية مرتجع المشتريات'),'select');\\n    option(select,'credit','تخفيض دين المورد');\\n    option(select,'cash','قبض نقدي من المورد');\\n    select.value=settings.get(g.invoice.id)||'credit';\\n    select.onchange=()=>{settings.set(g.invoice.id,select.value);render();};\\n   }\\n   row(card,'تخفيض الدين',money(g.debt));\\n   if(sale&&g.total>g.debt){\"]]")
for section,old,new in changes:
    start=h.index('<script id="'+section+'">')
    end=h.index('</script>',start)
    s=h[start:end]
    assert s.count(old)==1,(section,old)
    s=s.replace(old,new,1)
    subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True)
    h=h[:start]+s+h[end:]
p.write_bytes(h.encode('utf-8'))
print('RC3 supplier settlement patch:',hashlib.sha256(p.read_bytes()).hexdigest())
