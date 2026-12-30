from pathlib import Path
import hashlib,re,sys
OLD='42.32-STAGE12-AVG-COST-PERF-LAB'
NEW='42.33-STAGE12-SAFE-CMT-PERF-LAB'
assert len(OLD)==len(NEW)
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()=='26a89773d8d0a94f4fdffb7df6d51316aa37196ffb44805a4f6d601c20a89866'
s=raw.decode()
def once(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a));return s.replace(a,b,1)
def script(id,fn):
 global s
 s,n=re.subn(r'(<script id="'+re.escape(id)+r'">)([\s\S]*?)(</script>)',lambda m:m[1]+fn(m[2])+m[3],s)
 assert n==1,(id,n)
def native(js):
 js=once(js,'failedNativeWrites:0};','failedNativeWrites:0,saleProofHits:0,saleProofMisses:0};\nvar pendingSaleProof=null,lastSaleProof=null;')
 js=once(js,'function valid(text){','''// Confirmation data relates only to the next attempted write and is published
// only after native success. It is not a substitute for native validation/durability.
function saleProofStart(id,before){
 if(!active||fault||before!==perf.successfulWrites)return null;
 var token=Object.freeze({});pendingSaleProof={token:token,id:String(id),before:before};lastSaleProof=null;return token;
}
function saleProofCancel(token){
 if(pendingSaleProof&&pendingSaleProof.token===token)pendingSaleProof=null;
 if(lastSaleProof&&lastSaleProof.token===token)lastSaleProof=null;
}
function saleProofTake(token,id,count){
 var p=lastSaleProof;
 if(!token||!p||p.token!==token||p.id!==String(id)||p.count!==count||count!==perf.successfulWrites||p.raw!==cache||fault||!active){perf.saleProofMisses++;return null;}
 lastSaleProof=null;perf.saleProofHits++;return p.result;
}
function saleProofFromParsed(parsed,id){
 var inv=parsed.sales.filter(x=>String(x.id)===id),journal=(parsed.doubleEntryJournal||[]).filter(x=>x.sourceKey==='sale:'+id&&!x.reversed);
 var entry=journal[0],debit=Number(entry?.totalDebitUSD),credit=Number(entry?.totalCreditUSD);
 return Object.freeze({invoice:inv.length===1?JSON.stringify(inv[0]):null,journalOK:journal.length===1&&!!entry.posted&&!!entry.balanced&&Number.isFinite(debit)&&Number.isFinite(credit)&&Math.abs(debit-credit)<=0.000001});
}
function valid(text,proof){''')
 js=once(js,"  throw Error('R322: بنية بيانات المتجر غير صحيحة');","  throw Error('R322: بنية بيانات المتجر غير صحيحة');\n if(proof){try{proof.result=saleProofFromParsed(parsed,proof.id)}catch(e){proof.result=Object.freeze({invoice:null,journalOK:false})}}")
 js=once(js,'var next=String(value);','var proof=pendingSaleProof;pendingSaleProof=null;lastSaleProof=null;\n   if(proof&&proof.before!==perf.successfulWrites)proof=null;\n   var next=String(value);')
 js=once(js,'candidate=valid(next);','candidate=valid(next,proof);')
 js=once(js,'cache=next;stockSnapshot=candidate;perf.successfulWrites++;','''cache=next;stockSnapshot=candidate;perf.successfulWrites++;
   if(proof&&proof.result)lastSaleProof={token:proof.token,id:proof.id,count:perf.successfulWrites,raw:cache,result:proof.result};''')
 js=once(js,'status:status,stockState:stockState,perf:','status:status,stockState:stockState,saleProofStart:saleProofStart,saleProofTake:saleProofTake,saleProofCancel:saleProofCancel,perf:')
 return js
script('pos7-r322-native-state-storage',native)
def sale(js):
 js=once(js,'phase(tx,"checkpoint");return tx','try{tx.proof=window.POS7_R322_NATIVE_STORE.saleProofStart?.(inv.id,writes)}catch(e){}phase(tx,"checkpoint");return tx')
 a=js.index('  function confirm(tx)');b=js.index('  function rollback(tx)',a)
 js=js[:a]+'''  function confirm(tx){
    const store=window.POS7_R322_NATIVE_STORE,count=store.perf().successfulWrites;
    if(count!==tx.writes+1)throw Error('Stage5 unexpected write count');
    const proof=tx.proof?store.saleProofTake?.(tx.proof,tx.inv.id,count):null;
    let invoice,journalOK;
    if(proof){invoice=proof.invoice;journalOK=proof.journalOK}
    else{const saved=JSON.parse(localStorage.getItem(KEY)||'null'),inv=(saved?.sales||[]).filter(x=>String(x.id)===String(tx.inv.id)),journal=(saved?.doubleEntryJournal||[]).filter(x=>x.sourceKey==='sale:'+String(tx.inv.id)&&!x.reversed),entry=journal[0],debit=Number(entry?.totalDebitUSD),credit=Number(entry?.totalCreditUSD);invoice=inv.length===1?JSON.stringify(inv[0]):null;journalOK=journal.length===1&&!!entry.posted&&!!entry.balanced&&Number.isFinite(debit)&&Number.isFinite(credit)&&Math.abs(debit-credit)<=0.000001}
    store.saleProofCancel?.(tx.proof);
    if(invoice!==JSON.stringify(tx.inv)||journalOK!==true)throw Error('Stage5 invoice or journal not confirmed');
    committed.add(tx.inv);record('single_write_confirmed')
  }
'''+js[b:]
 js=once(js,'function rollback(tx){try{if(','function rollback(tx){try{window.POS7_R322_NATIVE_STORE.saleProofCancel?.(tx.proof);if(')
 return js
script('pos7-v300-debt-save-fix',sale)
def basket(js):
 js=once(js,'function apply(s){busy=true;','function apply(s){const wasBusy=busy;busy=true;')
 js=once(js,'}finally{busy=false}}\nfunction switchTo','}finally{busy=wasBusy}}\nfunction switchTo')
 js=once(js,"if(ready&&id==='sales'&&editingSaleId==null)","if(ready&&!busy&&id==='sales'&&editingSaleId==null)")
 # If an uncertain native commit returns false and requires reload, do not clear/overwrite the original draft.
 js=once(js,'saved=!wasEditing&&','saved=r!==false&&!window.POS7_R166_RELOAD_REQUIRED&&!wasEditing&&')
 js=once(js,'}finally{busy=false;checkpoint()}};','}finally{busy=false;if(!window.POS7_R166_RELOAD_REQUIRED)checkpoint()}};')
 return js
script('pos173-three-baskets',basket)
def home(js):
 js=once(js,'return originalHome.apply(this,arguments);','const wasDirty=dirty;dirty=false;\n   try{return originalHome.apply(this,arguments)}catch(e){dirty=dirty||wasDirty;throw e}')
 js=once(js,' function wrap(name){',''' // Expensive dashboard refresh is needed at the next actual Home entry,
 // not behind an invoice page. Accounting state/write flow is untouched.
 function flush(){
   if(depth!==0||!dirty)return;
   const home=document.getElementById('home');
   if(home&&!home.classList.contains('active'))return;
   renderHome();
 }
 function wrap(name){''')
 js=once(js,'if(depth===0&&dirty){\n         dirty=false;\n         renderHome();\n       }','flush();')
 js=once(js,'if(depth===0&&dirty){dirty=false;renderHome()}','flush()')
 return js
script('pos7-r307-invoice-home-coalesce',home)
# No customer/supplier lists are needed until the corresponding page is opened.
script('pos7-v485-7-86-customer-balance-from-statement-ledger',lambda js:once(js,'try{window.renderCustomers()}catch(e){}','try{if(document.getElementById("customers")?.classList.contains("active"))window.renderCustomers()}catch(e){}'))
script('pos7-v226-canonical-supplier-balance',lambda js:once(js,'try{renderSuppliers()}catch(e){}try{renderHome()}','try{if(document.getElementById("suppliers")?.classList.contains("active"))renderSuppliers()}catch(e){}try{renderHome()}'))
s=s.replace(OLD,NEW).replace('42.32','42.33')
Path(sys.argv[2]).write_text(s)
print(hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest())
