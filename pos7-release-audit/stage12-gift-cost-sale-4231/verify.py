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
assert len(b.s)==len(a.s) and b.s[-1][0]=='pos4225-helpers'
changed=[]
for n,((i,x),(j,y)) in enumerate(zip(a.s,b.s)):
 assert i==j
 old=x.replace('42.30-STAGE12-GIFTS-RETURNS-LAB','42.31-STAGE12-GIFT-COSTSALE-LAB').replace('42.30','42.31')
 if old!=y:changed.append((n,i))
allowed={438}
assert changed==[(25,''),(30,''),(35,''),(144,'pos7-customer-last-price-v374'),(173,'pos7-v428-expiry-batches-fefo'),(238,'pos7-v48571-sale-item-price-quantity-dialog'),(351,'pos7-r365-return-cards'),(424,'r429-free-sale'),(438,'pos4225-helpers')],changed
for i,y in b.s:
 if y.strip():
  r=subprocess.run(['node','--check'],input=y,text=True,capture_output=True)
  assert r.returncode==0,(i,r.stderr)
print('PASS all',len(b.s),'scripts; scoped changes only',changed)

