"""Tools34: preserve explicitly selected account at invoice and voucher boundaries."""
from pathlib import Path
import hashlib,json,subprocess,sys,re
from html.parser import HTMLParser
root=Path(sys.argv[1]);p=root/'assets/index.html';raw=p.read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(raw)=='d877de2ba19182eb20956561644d07fb8ab8d161813bc1fb0ecb7e484ebac80f'
s=raw.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
# Shared fill operation never recreates selected rows; split payments remain intact.
helper="""function pos34FillCash(kind){
 const box=document.getElementById(kind+'PayRows');if(!box)return false;
 let rows=[...box.querySelectorAll('.mc-payrow')];
 if(!rows.length){mcAddPayRow(kind,{account:kind==='sale'?'cashier_usd':'main_usd',amount:0});rows=[...box.querySelectorAll('.mc-payrow')];}
 if(!rows.length)return false;
 const existing=mcRows(kind),changes=mcRows(kind,true);
 if(rows.length>1&&existing.length>0){mcCalc(kind);return true;}
 const first=rows[0],account=first.querySelector('.mc-account'),amount=first.querySelector('.mc-amount');
 if(!account||!Object.hasOwn(MC_ACCOUNTS,account.value)||!amount)return false;
 mcSyncRowCurrency(account);
 const rate=Number(document.getElementById(kind+'Rate')?.value||state.fxRate);
 if(!Number.isFinite(rate)||rate<=0)return false;
 const total=mcInvoiceTotalUSD(kind)+changes.reduce((n,x)=>n+mcEqUSD(x.amount,x.currency,rate),0),currency=mcCur(account.value);
 amount.value=(Math.max(0,total)*(currency==='LBP'?rate:1)).toFixed(currency==='LBP'?0:2);
 mcCalc(kind);return true;
}
"""
once("function mcInvoiceTotalUSD(kind)",helper+"function mcInvoiceTotalUSD(kind)")
once("if(kind==='sale')entries=entries.filter(([v])=>!v.startsWith('main_'));","")
once("else acc.value=c==='LBP'?'cashier_lbp':'cashier_usd';","else mcSyncRowCurrency(acc);")
once("if(data.currency)d.querySelector('.mc-currency').value=data.currency;","")
once("currency:r.querySelector('.mc-currency').value,amount:nv(r.querySelector('.mc-amount').value||0)","currency:mcCur(r.querySelector('.mc-account').value),amount:nv(r.querySelector('.mc-amount').value||0)")
# Existing sale button, including pos169CashSale, uses the same fill operation.
start=s.index("  function pos134FillFullCashUSD(){");end=s.index("\n  const pos134SetSalePaymentTypeBase",start)
assert "mcAddPayRow('sale',{account:'cashier_usd'" in s[start:end]
s=s[:start]+"""  function pos134FillFullCashUSD(){
    if(typeof editingSaleId!=='undefined'&&editingSaleId!=null)return;
    if(!Array.isArray(saleCart)||!saleCart.length)return;
    return pos34FillCash('sale');
  }
"""+s[end:]
once("فاتورة نقدية: تم اختيار كاشيير الدولار وملء كامل قيمة الفاتورة تلقائياً.","فاتورة نقدية: المبلغ بعملة الصندوق المختار؛ الدفعات المقسمة تبقى كما هي.")
once("""  if(typeof editingPurchaseId==='undefined'||editingPurchaseId==null){
    var account=list[0].querySelector('.mc-account'),currency=list[0].querySelector('.mc-currency');
    if(account)account.value='main_usd';if(currency)currency.value='USD';
  }
""","")
start=s.index("  }else if(paymentRows.length){",s.index('id="pos7-v367-purchase-calculator-defaults"'))
end=s.index("\n  if(typeof mcCalc==='function')mcCalc('purchase');",start)
assert "amount.value=" in s[start:end]
s=s[:start]+"""  }else if(paymentRows.length){
    if(typeof editingPurchaseId==='undefined'||editingPurchaseId==null)pos34FillCash('purchase');
  }"""+s[end:]
# Opening calculator is not a fresh transaction: do not zero partial credit payments on reopening.
once("    window.setPurchasePayment((typeof purchasePayment!=='undefined'&&purchasePayment==='credit')?'credit':'cash');","    if(typeof purchasePayment==='undefined'||purchasePayment!=='credit')pos34FillCash('purchase');")
once("    window.setPurchasePayment(v);\n    return r;","    if(v==='cash')window.setPurchasePayment(v);\n    return r;")
# Return engine and UI allow all six existing account codes.
once("const cashCodes={cashier_usd:'1111',cashier_lbp:'1112',main_usd:'1113',main_lbp:'1114'};","const cashCodes={cashier_usd:'1111',cashier_lbp:'1112',main_usd:'1113',main_lbp:'1114',wish_usd:'1115',wish_lbp:'1116'};")
once("for(const [key,label] of [['cashier_usd','الكاشير USD'],['main_usd','الصندوق الكبير USD'],['cashier_lbp','الكاشير LBP'],['main_lbp','الصندوق الكبير LBP']])option(account,key,label);","for(const [key,label] of Object.entries(MC_ACCOUNTS))option(account,key,label);")
# Quick customer/supplier commit already uses the selected account; strengthen its existing atomic movement assertion.
once("movements[0].ref!==ref||Math.abs(Number(movements[0].amount)-sign*p.amount)>1e-8","movements[0].ref!==ref||movements[0].account!==p.account||movements[0].currency!==p.currency||Math.abs(Number(movements[0].amount)-sign*p.amount)>1e-8")
# Quick expenses: show all six and hand the selected currency/account to the existing authorized expense save.
once("pick.innerHTML=source.innerHTML;pick.value='main_usd';","pick.innerHTML=Object.entries(MC_ACCOUNTS).map(([a,l])=>'<option value=\"'+a.replace(/^wish_/,'whish_')+'\">'+l+'</option>').join('');pick.value='main_usd';")
once("if(curEl)curEl.value='USD';if(typeof window.pos485SyncExpenseAccounts==='function')window.pos485SyncExpenseAccounts();if(catEl)","if(curEl)curEl.value=account.value.endsWith('_lbp')?'LBP':'USD';if(typeof window.pos485SyncExpenseAccounts==='function')window.pos485SyncExpenseAccounts();if(catEl)")
once("if(accountEl)accountEl.value=account.value;if(noteEl)","if(!accountEl)return toast('الصندوق غير متاح');accountEl.value=account.value;if(accountEl.value!==account.value)return toast('الصندوق المختار غير متاح');if(noteEl)")
once("أدخل قيمة بالدولار أكبر من صفر","أدخل مبلغًا أكبر من صفر بعملة الصندوق")
# Debt list currency selector retains account family when currency is changed.
once("""window.pos318Accounts=function(){let c=document.getElementById("pos318Cur").value;document.getElementById("pos318Acc").innerHTML=accounts[c].map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join("")};""",'''window.pos318Accounts=function(){let c=document.getElementById("pos318Cur").value,a=document.getElementById("pos318Acc"),old=a.value,peer=old.replace(/_(usd|lbp)$/,'_'+c.toLowerCase());a.innerHTML=accounts[c].map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join("");if(accounts[c].some(x=>x[0]===peer))a.value=peer};''')
assert s.count('-tools32-tools33')==4
s=s.replace('-tools32-tools33','-tools32-tools33-tools34')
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
 if old.replace('-tools32-tools33','-tools32-tools33-tools34')!=new:
  changed.append((i,b.ids[i]))
  r=subprocess.run(['node','--check'],input=new,text=True,capture_output=True)
  assert r.returncode==0,(i,r.stderr)
for k in ['pos7-r357-prospective-journal','pos7-r359-accounting','pos168-parallel-splash','r427-tools2-core','r427-unified-invoices']:
 i=a.ids.index(k);assert a.s[i]==b.s[i],k
# Execute exact new UI-fill helper plus actual row reader, currency synchronization and cash posting function.
def extract(start,end):
 i=s.index(start);return s[i:s.index(end,i)]
test="""const assert=require('node:assert/strict');global.window=global;
const state={fxRate:90000,mcLedger:[]},nv=x=>Number(x)||0,mcCalc=()=>{},mcInvoiceTotalUSD=()=>100;
let rows=[],changes=[];
const document={getElementById(id){if(id.endsWith('Rate'))return {value:90000};if(id.endsWith('ChangeRows'))return {querySelectorAll:()=>changes};return {querySelectorAll:()=>rows}}};
function row(account,amount){let a={value:account},c={value:mcCur(account)},n={value:String(amount)},r={querySelector:k=>({'.mc-account':a,'.mc-currency':c,'.mc-amount':n}[k])};a.closest=()=>r;c.closest=()=>r;a.options=Object.keys(MC_ACCOUNTS).map(value=>({value}));return r}
function mcAddPayRow(kind,data){rows.push(row(data.account,data.amount||0))}
"""+extract("const MC_ACCOUNTS=","function mcFmt")+extract("function mcEqUSD(","function mcAccountOptions")+extract("function mcSyncRowCurrency(","function mcInvoiceTotalUSD(")+extract("function mcPost(","function mcBalance(")+"""
const J=POS7R357Journal,A=POS7R359Accounting;
const code={cashier_usd:'1111',cashier_lbp:'1112',main_usd:'1113',main_lbp:'1114',wish_usd:'1115',wish_lbp:'1116'};
const net=(ls,k)=>ls.filter(x=>x.account===k).reduce((n,x)=>n+x.debitUSD-x.creditUSD,0);
let count=0;
for(const account of Object.keys(MC_ACCOUNTS)){const currency=mcCur(account),amount=currency==='LBP'?9000000:100;
 for(const kind of ['sale','purchase']){
 rows=[row(account,0)];changes=[];state.mcLedger=[];
 assert(pos34FillCash(kind));assert.equal(rows[0].querySelector('.mc-account').value,account);
 const parts=mcRows(kind);assert.deepEqual(parts,[{account,currency,amount}]);mcPost(parts,kind==='sale'?1:-1,'TEST','test','party','2026-12-08');
 assert.equal(state.mcLedger.length,1);assert.equal(state.mcLedger[0].account,account);assert.equal(state.mcLedger[0].amount,kind==='sale'?amount:-amount);
 const inv={id:1,number:'TEST',date:'2026-12-08',fxRate:90000,currency:'USD',total:100,paid:100,items:[{cost:70,qty:1,sell:100}],paymentParts:parts,changeParts:[]};
 const ls=J.lines(kind,inv);for(const a of Object.keys(code))assert.equal(net(ls,code[a]),a===account?(kind==='sale'?100:-100):0);count++;
 }
 for(const kind of ['customerPayment','supplierPayment']){
 const part={account,currency,amount},v={id:2,ref:'TEST',date:'2026-12-08',fxRate:90000,amountUSD:100,payments:[part]};
 state.mcLedger=[];mcPost(v.payments,kind==='customerPayment'?1:-1,'TEST','test','party','2026-12-08');
 assert.equal(state.mcLedger[0].account,account);
 const ls=A.lines(kind,v);for(const a of Object.keys(code))assert.equal(net(ls,code[a]),a===account?(kind==='customerPayment'?100:-100):0);count++;
 }
}
for(const kind of ['sale','purchase']){
 rows=[row('cashier_usd',40),row('wish_lbp',5400000)];changes=[];
 const before=JSON.stringify(mcRows(kind));pos34FillCash(kind);assert.equal(JSON.stringify(mcRows(kind)),before);count++;
 rows=[];pos34FillCash(kind);assert.equal(mcRows(kind)[0].account,kind==='sale'?'cashier_usd':'main_usd');count++;
}
console.log(JSON.stringify({cases:count}));
"""
# Insert production journals before the test references.
j=b.s[b.ids.index('pos7-r357-prospective-journal')]+b.s[b.ids.index('pos7-r359-accounting')]
test=test.replace("const J=POS7R357Journal",j+"\nconst J=POS7R357Journal",1)
r=subprocess.run(['node','-'],input=test,text=True,capture_output=True);assert r.returncode==0,r.stderr
cases=json.loads(r.stdout.strip().splitlines()[-1])['cases']
result=s.encode()
g=root.parent.parent/'build.gradle';v=g.read_text();assert v.count('-tools32-tools33')==1
g.write_text(v.replace('-tools32-tools33','-tools32-tools33-tools34'));p.write_bytes(result)
Path('/tmp/unified1-tools34.sha').write_text(sha(result))
report={'baselineSha256':sha(raw),'releaseHtmlSha256':sha(result),'changedScripts':changed,'syntax':'pass','uiRowAndPostingComponentCases':cases,'journalEnginesUnchanged':True,'realAndroidEndToEnd':'not tested','historyMigration':False}
Path('/tmp/tools34-verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
