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
assert len(a.s)==len(b.s)==441
changed=[]
for n,((i,x),(j,y)) in enumerate(zip(a.s,b.s)):
 assert i==j
 old=x.replace('42.34-STAGE12-SAFE-OPS-PERF-LAB','42.35-STAGE12-HOME-SRC-PERF-LAB').replace('42.34','42.35')
 if old!=y:changed.append((n,i))
assert changed==[(23,'pos7-v406-supplier-queries'),(171,'pos423-product-required-expiry-optional-and-movement-price-exception'),(356,'pos7-r370-quick-pay'),(359,'pos7-r408-commands'),(376,'pos7-r423-manager-kpis'),(393,'r427-print-script'),(419,'r427-tools28-command-search')],changed
for i,y in b.s:
 if y.strip():
  r=subprocess.run(['node','--check'],input=y,text=True,capture_output=True)
  assert r.returncode==0,(i,r.stderr)
print('PASS all',len(b.s),'scripts; scoped changes only',changed)
