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
assert len(a.s)==440 and len(b.s)==441 and b.s[-2][0]=="pos4234-operation"
changed=[]
for n,((i,x),(j,y)) in enumerate(zip(a.s,[r for r in b.s if r[0]!="pos4234-operation"])):
 assert i==j
 old=x.replace('42.33-STAGE12-SAFE-CMT-PERF-LAB','42.34-STAGE12-SAFE-OPS-PERF-LAB').replace('42.33','42.34')
 if old!=y:changed.append((n,i))
assert changed==[(25,''),(139,'pos7-v365-open-new-sale-print-send'),(311,'pos173-three-baskets'),(357,'pos7-r380-perf-diagnostics'),(418,'r427-tools22-save-guard-perf')],changed
for i,y in b.s:
 if y.strip():
  r=subprocess.run(['node','--check'],input=y,text=True,capture_output=True)
  assert r.returncode==0,(i,r.stderr)
print('PASS all',len(b.s),'scripts; scoped changes only',changed)
