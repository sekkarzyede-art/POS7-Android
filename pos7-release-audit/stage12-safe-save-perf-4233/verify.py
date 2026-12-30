from pathlib import Path
from html.parser import HTMLParser
import subprocess,sys
class P(HTMLParser):
 def __init__(self):super().__init__();self.current=None;self.s=[]
 def handle_starttag(self,t,a):
  if t=='script':self.current=[dict(a).get('id',''),''];self.s.append(self.current)
 def handle_data(self,d):
  if self.current:self.current[1]+=d
 def handle_endtag(self,t):
  if t=='script':self.current=None
a=P();a.feed(Path(sys.argv[1]).read_text());b=P();b.feed(Path(sys.argv[2]).read_text())
assert len(b.s)==len(a.s)==440
changed=[]
for n,((i,x),(j,y)) in enumerate(zip(a.s,b.s)):
 assert i==j
 old=x.replace('42.32-STAGE12-AVG-COST-PERF-LAB','42.33-STAGE12-SAFE-CMT-PERF-LAB').replace('42.32','42.33')
 if old!=y:changed.append((n,i))
assert changed==[(6,'pos7-r322-native-state-storage'),(85,'pos7-v226-canonical-supplier-balance'),(112,'pos7-v300-debt-save-fix'),(284,'pos7-v485-7-86-customer-balance-from-statement-ledger'),(311,'pos173-three-baskets'),(316,'pos7-r307-invoice-home-coalesce')],changed
for i,y in b.s:
 if y.strip():
  r=subprocess.run(['node','--check'],input=y,text=True,capture_output=True)
  assert r.returncode==0,(i,r.stderr)
print('PASS all',len(b.s),'scripts; scoped changes only',changed)
