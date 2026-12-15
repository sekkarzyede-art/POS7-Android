"""RC3 cash/debt choice for both sales and purchase returns.
Apply ONLY to exact reconstructed RC3; no daily close, UI redesign or migration.
"""
from pathlib import Path
import hashlib, json, subprocess, sys
p=Path(sys.argv[1]); raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='1e929b6f79057630d62c48bc954f7e6d074475444e827bee74e97ddb9e47425b', 'Exact successful RC3 HTML required'
h=raw.decode('utf-8')
changes=json.loads("[[\"pos7-r365-returns-engine\",\"  group.debt=Math.min(balances.get(name),group.total);balances.set(name,balances.get(name)-group.debt);\",\"  const mode=settlements.get(group.invoice.id)||(balances.get(name)>0?'credit':'cash');\\n  if(mode!=='cash'&&mode!=='credit')throw Error('طريقة تسوية المرتجع غير صالحة');\\n  group.mode=mode;\\n  group.debt=mode==='cash'?0:Math.min(balances.get(name),group.total);balances.set(name,balances.get(name)-group.debt);\"],[\"pos7-r365-returns-engine\",\"  group.cash=(settlements.get(group.invoice.id)||'cash')==='cash'?excess:0;\",\"  group.cash=group.mode==='cash'?excess:0;\"],[\"pos7-r365-return-cards\",\"   row(card,'تخفيض الدين',money(g.debt));\\n   if(g.total>g.debt){\\n    const select=node(node(card,'label','تسوية المتبقي'),'select');\\n    option(select,'credit',sale?'رصيد لصالح العميل':'مبلغ مستحق لنا لدى المورد');\\n    option(select,'cash',sale?'رد النقد فعليًا':'قبض النقد فعليًا');\\n    select.value=settings.get(g.invoice.id)||'cash';\\n    select.onchange=()=>{settings.set(g.invoice.id,select.value);render();};\\n   }\",\"   const select=node(node(card,'label','طريقة تسوية المرتجع'),'select');\\n   option(select,'credit',sale?'تخفيض دين العميل / رصيد لصالحه':'تخفيض دين المورد / رصيد لنا');\\n   option(select,'cash',sale?'رد النقد فعليًا':'قبض النقد فعليًا');\\n   select.value=g.mode;\\n   select.onchange=()=>{settings.set(g.invoice.id,select.value);render();};\\n   row(card,'تخفيض الدين',money(g.debt));\"]]")
for section,old,new in changes:
    a=h.index('<script id="'+section+'">'); b=h.index('</script>',a)
    s=h[a:b]; assert s.count(old)==1,(section,old)
    s=s.replace(old,new,1)
    subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True)
    h=h[:a]+s+h[b:]
p.write_bytes(h.encode('utf-8'))
print('RC3 return settlement patch:',hashlib.sha256(p.read_bytes()).hexdigest())
