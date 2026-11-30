from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='5757b3ce4abb6859353b9cac769f8e73e07ef7adc8691b8c544bc3ff452ec8ab'
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a));s=s.replace(a,b,1)
for a,b in [('485.7.229-r421-tab2','485.7.229-r422-tab2'),("VERSION='R421'","VERSION='R422'"),('المتقدم — R421','المتقدم — R422')]:rep(a,b)
rep('inset:auto 1px 1px auto;z-index:3;min-width:28px','inset:1px 1px auto auto;z-index:3;min-width:28px')
rep("['profitCurrentMonth','الشهر الحالي'","['profitCurrentMonth','ربح الشهر الحالي'")
rep('window.pos410NetSummary=netSummary;', '''window.pos410NetSummary=netSummary;
window.pos422NetValue=function(r){if(!window.v250Can?.('reports'))return null;var v=reportTotals(r);return {amount:v.net,text:money(v.net)};};''')
rep('lastButton===b&&now-lastAt<450','lastButton===b&&now-lastAt<450&&!b.dataset.r422Profit')
d=Path(__file__).parent
s+='\n<style id="pos7-r422-profit-style">\n'+(d/'profit.css').read_text()+'\n</style>\n<script id="pos7-r422-profit-preview">\n'+(d/'profit.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r421-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r422-tab2'"))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
