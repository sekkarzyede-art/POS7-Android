"""Tools33: complete existing Whish payment paths, no ledger migration."""
from pathlib import Path
import hashlib,json,subprocess,sys
from html.parser import HTMLParser
root=Path(sys.argv[1]);p=root/'assets/index.html';raw=p.read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(raw)=='41cd4fd57a595c135b9f115e1d2e7fe41a4885911fe5eb4050832e67786ecc54'
s=raw.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
# Existing invoice selectors already contain wish_usd/wish_lbp. Preserve default accounts.
once("if(!['cashier_usd','cashier_lbp','main_usd','main_lbp'].includes(g.account))continue;","if(!Object.hasOwn(MC_ACCOUNTS,g.account))continue;")
once("function mcValidateOut(parts){for(let x of parts){if(['cashier_usd','cashier_lbp','main_usd','main_lbp'].includes(x.account)&&mcBalance(x.account)<nv(x.amount))return MC_ACCOUNTS[x.account]}return null}","function mcValidateOut(parts){const totals=new Map();for(const x of parts||[]){if(!Object.hasOwn(MC_ACCOUNTS,x.account))return 'صندوق غير صالح';totals.set(x.account,(totals.get(x.account)||0)+nv(x.amount))}for(const [a,n] of totals)if(mcBalance(a)+0.000001<n)return MC_ACCOUNTS[a];return null}")
once('  var A=accounts();\n  for(var i=0;i<(parts||[]).length;i++){\n    var x=parts[i]||{};\n    if(A[x.account] && typeof mcBalance==="function" && mcBalance(x.account)+0.000001<N(x.amount)){\n      return A[x.account];\n    }\n  }\n  return null;', '''  var A=accounts(), totals=new Map();
  for(var x of parts||[]){if(!Object.hasOwn(A,x.account))return 'صندوق غير صالح';totals.set(x.account,(totals.get(x.account)||0)+N(x.amount));}
  for(var [a,amount] of totals)if(mcBalance(a)+0.000001<amount)return A[a];
  return null;''')
# Customer account settlement, supplier already supports six sources.
once("main_lbp:{currency:'LBP',label:'الصندوق الكبير - ليرة لبنانية'}\n  };","main_lbp:{currency:'LBP',label:'الصندوق الكبير - ليرة لبنانية'},\n    wish_usd:{currency:'USD',label:'Whish / كرت دولار'},\n    wish_lbp:{currency:'LBP',label:'Whish / كرت لبناني'}\n  };")
old="const accounts={cashier_usd:'الكاشير — دولار',cashier_lbp:'الكاشير — ليرة',main_usd:'الصندوق الكبير — دولار',main_lbp:'الصندوق الكبير — ليرة'};"
new=old[:-2]+",wish_usd:'Whish / كرت — دولار',wish_lbp:'Whish / كرت — ليرة'};"
assert s.count(old)==2
s=s.replace(old,new)
# Account names in cash reports and financial center. Do not alter physical cashier/main inventory counts.
once("wu=cash('whish_usd'),wl=cash('whish_lbp')","wu=cash('wish_usd'),wl=cash('wish_lbp')")
once("['main_lbp','الصندوق الكبير ليرة']].map(([id,label])=>{const a=n(mcBalance(id));","['main_lbp','الصندوق الكبير ليرة'],['wish_usd','Whish / كرت دولار'],['wish_lbp','Whish / كرت ليرة']].map(([id,label])=>{const a=n(mcBalance(id));")
once("أرصدة الصناديق الأربعة، الليرة بسعر الصرف الحالي","أرصدة الصناديق الستة بما فيها Whish / كرت، الليرة بسعر الصرف الحالي")
once("main_lbp:'الصندوق الكبير - ليرة',multi:'عدة صناديق'","main_lbp:'الصندوق الكبير - ليرة',wish_usd:'Whish / كرت - دولار',wish_lbp:'Whish / كرت - ليرة',multi:'عدة صناديق'")
# Correct the legacy journal label mapping for canonical IDs, without rebuilding old entries.
once("main:'1114',whish_usd:'1115',card_usd:'1115',whish_lbp:'1116',card_lbp:'1116'","main:'1114',wish_usd:'1115',wish_lbp:'1116',whish_usd:'1115',card_usd:'1115',whish_lbp:'1116',card_lbp:'1116'")
once("if(/card|بطاقة/.test(s))return 'بطاقة';return 'كاش'","if(/^(?:wish|whish|card)_(?:usd|lbp)$/.test(s))return 'Whish / كرت';if(/card|بطاقة/.test(s))return 'بطاقة';return 'كاش'")
# Both Android HTML and Bluetooth/image invoice receipts share this read-only label.
helper="""function pos33PaymentSuffix(inv){const parts=Array.isArray(inv?.paymentParts)?inv.paymentParts:[],active=parts.filter(p=>Number(p.amount)>0),accounts=active.length?active.map(p=>String(p.account||'')):(Number(inv?.paid)>0?[String(inv.paymentSource||'')]:[]),isWish=a=>/^(?:wish|whish|card)_(?:usd|lbp)$/.test(a);if(!accounts.some(isWish))return '';return accounts.every(isWish)?' — Whish / كرت':' — كاش + Whish / كرت'}
"""
once("function salePaymentLabel(inv){return inv&&((inv.paymentType||inv.payment)==='credit'||inv.payment==='mixed-credit')?'دين / آجل':'نقدي'}",helper+"function salePaymentLabel(inv){return (inv&&((inv.paymentType||inv.payment)==='credit'||inv.payment==='mixed-credit')?'دين / آجل':'نقدي')+pos33PaymentSuffix(inv)}")
once("paymentName=due>0.009?(paid>0.009?'دين — دفع جزئي':'دين'):'نقدي'","paymentName=(due>0.009?(paid>0.009?'دين — دفع جزئي':'دين'):'نقدي')+pos33PaymentSuffix(inv)")
once("payment=due>.009?(paid>.009?'دين — دفع جزئي':'دين'):'نقدي'","payment=(due>.009?(paid>.009?'دين — دفع جزئي':'دين'):'نقدي')+pos33PaymentSuffix(inv)")
# Existing current prospective invoice and voucher journal engines must be byte-identical.
assert s.count('-tools31-tools32')==4
s=s.replace('-tools31-tools32','-tools31-tools32-tools33')
class P(HTMLParser):
 def __init__(self):super().__init__();self.active=False;self.s=[];self.ids=[]
 def handle_starttag(self,t,a):
  if t=='script':self.active=True;self.s.append('');self.ids.append(dict(a).get('id'))
 def handle_endtag(self,t):
  if t=='script':self.active=False
 def handle_data(self,d):
  if self.active:self.s[-1]+=d
a=P();a.feed(raw.decode());b=P();b.feed(s);assert a.ids==b.ids and len(b.s)==416
changed=[]
for i,(old,new) in enumerate(zip(a.s,b.s)):
 if old.replace('-tools31-tools32','-tools31-tools32-tools33')!=new:
  changed.append((i,b.ids[i]))
  r=subprocess.run(['node','--check'],input=new,text=True,capture_output=True)
  assert r.returncode==0,(i,r.stderr)
for k in ['pos7-r357-prospective-journal','pos7-r359-accounting','pos168-parallel-splash','pos193-quick-script','r427-tools2-core']:
 i=a.ids.index(k);assert a.s[i]==b.s[i],k
# Run actual journal modules, exercise both currencies and mixed receipts, reversals and rejected currencies.
j=b.s[b.ids.index('pos7-r357-prospective-journal')]+b.s[b.ids.index('pos7-r359-accounting')]
test="""const assert=require('node:assert/strict');global.window=global;global.state={fxRate:90000,doubleEntryJournal:[]};
"""+j+helper+"""
const J=POS7R357Journal,A=POS7R359Accounting,rate=90000;
const leg=(account,currency,amount)=>({account,currency,amount});
const net=(ls,k)=>ls.filter(x=>x.account===k).reduce((n,x)=>n+x.debitUSD-x.creditUSD,0);
const balanced=ls=>assert.equal(ls.reduce((n,x)=>n+Math.round((x.debitUSD-x.creditUSD)*100),0),0);
let count=0;
for(const [account,currency,code,mult] of [['wish_usd','USD','1115',1],['wish_lbp','LBP','1116',rate]]){
 for(const kind of ['sale','purchase']){
  const inv={id:1,number:'TEST',date:'2026-12-08',fxRate:rate,currency:'USD',total:100,paid:100,items:[{cost:70,qty:1,sell:100}],paymentParts:[leg(account,currency,100*mult)],changeParts:[]};
  const ls=J.lines(kind,inv);balanced(ls);assert.equal(net(ls,code),kind==='sale'?100:-100);assert.equal(net(ls,'1111'),0);assert.equal(net(ls,'1112'),0);assert.equal(pos33PaymentSuffix(inv),' — Whish / كرت');count++;
 }
 for(const kind of ['customerPayment','supplierPayment']){
  const v={id:2,ref:'TEST',date:'2026-12-08',fxRate:rate,amountUSD:100,payments:[leg(account,currency,100*mult)]};
  const ls=A.lines(kind,v);balanced(ls);assert.equal(net(ls,code),kind==='customerPayment'?100:-100);const rev=A.plan(kind,v,'cancel',null,'REV');balanced(rev.lines);assert.equal(net(rev.lines,code),-net(ls,code));count++;
 }
}
const mix={id:3,fxRate:rate,amountUSD:100,payments:[leg('cashier_usd','USD',40),leg('wish_lbp','LBP',60*rate)]};
const ls=A.lines('customerPayment',mix);balanced(ls);assert.equal(net(ls,'1111'),40);assert.equal(net(ls,'1116'),60);assert.equal(pos33PaymentSuffix({paymentParts:mix.payments}),' — كاش + Whish / كرت');count++;
assert.throws(()=>A.lines('supplierPayment',{...mix,payments:[leg('wish_usd','LBP',100*rate)]}));count++;
console.log(JSON.stringify({journalCases:count}));
"""
r=subprocess.run(['node','-'],input=test,text=True,capture_output=True);assert r.returncode==0,r.stderr
tests=json.loads(r.stdout.strip().splitlines()[-1])
result=s.encode()
g=root.parent.parent/'build.gradle';v=g.read_text();assert v.count('-tools31-tools32')==1
g.write_text(v.replace('-tools31-tools32','-tools31-tools32-tools33'));p.write_bytes(result)
Path('/tmp/unified1-tools33.sha').write_text(sha(result))
report={'baselineSha256':sha(raw),'releaseHtmlSha256':sha(result),'scripts':len(b.s),'changedScripts':changed,'syntax':'pass','journalCases':tests['journalCases'],'prospectiveJournalEnginesUnchanged':True,'cashierAndMainPhysicalCountsUnchanged':True,'historyMigration':False,'realAndroid':'not tested'}
Path('/tmp/tools33-verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
