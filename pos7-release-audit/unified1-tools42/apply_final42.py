from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]); raw=p.read_bytes();h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest()=='583f1ea16d08cb682dd4b819fb9527de6ad59312057cd9637e6a7ea33d98b2ec'
def scope(id,edits):
 global h
 a=h.index('<script id="'+id+'">');b=h.index('</script>',a);s=h[a:b]
 for x,y in edits:
  assert s.count(x)==1,(id,x[:100],s.count(x));s=s.replace(x,y,1)
 subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True)
 h=h[:a]+s+h[b:]
for marker in ['onclick="pos7R364OpenReturns(true)"','onclick="pos7R364OpenReturns(false)"',"['saleReturn','مرتجع بيع','↩','sales',()=>pos7R364OpenReturns(true)]","['purchaseReturn','مرتجع شراء','↪','purchase',()=>pos7R364OpenReturns(false)]",'window.pos306ReturnInvoice=(sale,id)=>window.pos7R364OpenReturns(sale,id);']:
 assert h.count(marker)==1,marker
scope('pos7-r365-return-cards',[
 ("let invoiceScope=sale&&!original?'1':'all'", "let invoiceScope=!original?'1':'all'"),
 ('if(sale&&!original){','if(!original){'),
 ("scopeInfo.textContent=!party.value?'اختر العميل أولًا.'", "scopeInfo.textContent=!party.value?(sale?'اختر العميل أولًا.':'اختر المورد أولًا.')"),
 ("currentTerm=sale||original?null:currentTerm;", "currentTerm=null;"),
 ("if(sale){query.addEventListener('input',()=>{", "query.addEventListener('input',()=>{"),
 (' });}\n if(scopeSelect)scopeSelect.onchange=', ' });\n if(scopeSelect)scopeSelect.onchange=')])
start=h.index('<script id="pos7-r423-manager-kpis">');end=h.index('</script>',start);s=h[start:end]
a=s.index('function names(kind)');b=s.index('const bar=',a)
new='''function names(kind){const c=kind==='customer',key=c?'customer':'supplier';return [...new Set([...Object.keys((c?state.customers:state.suppliers)||{}),...Object.keys((c?state.customerOpeningBalances:state.supplierOpeningBalances)||{}),...(c?state.sales||[]:state.purchases||[]).map(x=>x?.[key]),...(c?state.customerPayments||[]:state.supplierPayments||[]).map(x=>x?.[key]),...(c?state.salesReturns||[]:[...(state.purchaseReturns||[]),...(state.purchasesReturns||[]),...(state.supplierReturns||[])]).map(x=>x?.[key]),...(state.returnVouchers||[]).map(x=>x?.[key]),...(state.openingBalanceEntries||[]).filter(x=>x.partyType===kind).map(x=>x.partyName)].filter(v=>typeof v==='string'&&v.trim()&&v!=='زبون نقدي'))];}
function capital(){
 if(window.v250CurrentActor?.()?.userId!=='USR-SUPER-1'||!can())throw Error('لا توجد صلاحية لهذا الأمر');
 const stockData=inventory(),stock=stockData.cost,fx=rate(),accounts=[['cashier_usd','الكاشير دولار'],['cashier_lbp','الكاشير ليرة'],['main_usd','الصندوق الكبير دولار'],['main_lbp','الصندوق الكبير ليرة'],['wish_usd','Whish / كرت دولار'],['wish_lbp','Whish / كرت ليرة']];
 const balances=new Map(accounts.map(([id])=>[id,0]));
 for(const x of state.mcLedger||[]){if(!active(x))continue;const id=String(x.account||'').replace(/^whish_/,'wish_');if(balances.has(id))balances.set(id,balances.get(id)+n(x.amount));}
 const cashRows=accounts.map(([id,label])=>({label,id,original:balances.get(id),usd:balances.get(id)/(id.endsWith('_lbp')?fx:1)}));
 const dollars=cashRows.filter(x=>x.id.endsWith('_usd')).reduce((t,x)=>t+x.original,0),lira=cashRows.filter(x=>x.id.endsWith('_lbp')).reduce((t,x)=>t+x.original,0),cash=cashRows.reduce((t,x)=>t+x.usd,0);
 const c=window.pos381WithBalanceIndex(()=>names('customer').map(name=>n(window.pos398CustomerStatementBalanceUSD(name))),null,[]);
 // The shared supplier ledger is signed (including prepayments). The legacy balance helper clamps negative values to zero.
 const s=names('supplier').map(name=>{const ledger=window.posHotfixSupplierLedger?.build(name);if(!ledger||!Number.isFinite(ledger.current))throw Error('تعذر قراءة كشف المورد '+name);return ledger.current/100;});
 const pos=xs=>xs.reduce((t,x)=>t+Math.max(0,x),0),neg=xs=>xs.reduce((t,x)=>t+Math.max(0,-x),0);
 const customerDue=pos(c),customerCredit=neg(c),supplierDue=pos(s),supplierCredit=neg(s);
 // Only documented owner advances and deposits; never count the personal wallet or unpaid profit twice.
 const tx=state.ownerWallet?.transactions||[],sum=kind=>tx.filter(x=>active(x)&&x.type===kind).reduce((t,x)=>t+n(x.amountUSD),0);
 const ownerLoan=Math.max(0,sum('owner_loan')-sum('loan_repayment')),ownerDeposit=Math.max(0,sum('owner_deposit')-sum('owner_deposit_refund'));
 const receivable=customerDue+supplierCredit+ownerLoan,liabilities=supplierDue+customerCredit+ownerDeposit;
 return {stock,dollars,lira,cash,cashRows,customerDue,customerCredit,supplierDue,supplierCredit,ownerLoan,ownerDeposit,receivable,liabilities,net:stock+cash+receivable-liabilities,fx,negative:stockData.negative};
}
'''
s=s[:a]+new+s[b:]
a=s.index('function capitalCard(){');b=s.index('function dormantCard()',a)
s=s[:a]+'''function capitalCard(x=capital()){
 if(window.v250CurrentActor?.()?.userId!=='USR-SUPER-1'||!can())return toast('لا توجد صلاحية لهذا الأمر');
 const v=dialog('صافي رأس مال المتجر');
 row(v.body,'المخزون بالتكلفة',money(x.stock));row(v.body,'السيولة الإجمالية',money(x.cash));
 for(const c of x.cashRows)row(v.body,c.label+(c.id.endsWith('_lbp')?' ('+c.original.toLocaleString('en-US')+' ل.ل)':''),money(c.usd));
 row(v.body,'لنا على العملاء',money(x.customerDue));row(v.body,'لنا لدى الموردين',money(x.supplierCredit));row(v.body,'سلف مستحقة على المالك',money(x.ownerLoan));
 row(v.body,'إجمالي ما لنا',money(x.receivable));row(v.body,'علينا للموردين',money(x.supplierDue));row(v.body,'علينا للعملاء',money(x.customerCredit));row(v.body,'إيداعات المالك المستحقة',money(x.ownerDeposit));row(v.body,'إجمالي ما علينا',money(x.liabilities));
 row(v.body,'صافي رأس مال المتجر',money(x.net));
 el(v.body,'p','المخزون بالتكلفة + سيولة المتجر + ما لنا − ما علينا. لا تدخل المحفظة الشخصية أو الأرباح غير المسحوبة مرة ثانية. لا يشمل أصولًا أو ديونًا غير مسجلة. سعر الصرف: '+x.fx.toLocaleString('en-US')+' ل.ل/$');
 if(x.negative)el(v.body,'p','تنبيه: '+x.negative+' صنف بكمية سالبة؛ دخلت بقيمتها المسجلة.');
 const session=window.v250CurrentActor()?.sessionId,guard=()=>{if(window.v250CurrentActor()?.userId!=='USR-SUPER-1'||window.v250CurrentActor()?.sessionId!==session||!can())v.d.close();};
 const observer=new MutationObserver(guard);observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-r415-view']});v.d.addEventListener('close',()=>observer.disconnect(),{once:true});
}
function bindCapitalPreview(b){
 const card=$('r407Commands'),home=$('home');let armed=null,timer=0,deadline=0;
 function clear(){clearTimeout(timer);timer=0;armed=null;deadline=0;delete b.dataset.r422Preview;b.querySelector('.r422-profit-overlay')?.remove();b.title='صافي رأس مال المتجر';b.setAttribute('aria-label',b.title);}
 b.dataset.r422Profit='capital';
 b.onclick=()=>{const a=window.v250CurrentActor?.();if(a?.userId!=='USR-SUPER-1'||!a.sessionId||!can()){clear();return toast('لا توجد صلاحية لهذا الأمر');}
  if(armed&&armed.session===a.sessionId&&performance.now()<deadline){const x=armed.data;clear();return capitalCard(x);}
  clear();try{const x=capital(),icon=b.querySelector('.r407-circle');if(!icon||!Number.isFinite(x.net))throw Error('تعذر احتساب رأس المال');const overlay=el(icon,'span',money(x.net));overlay.className='r422-profit-overlay';overlay.dir='ltr';overlay.setAttribute('aria-hidden','true');b.dataset.r422Preview=x.net<0?'loss':'profit';b.title='صافي رأس مال المتجر — '+money(x.net);b.setAttribute('aria-label',b.title+' — اضغط للتفاصيل');armed={session:a.sessionId,data:x};deadline=performance.now()+3000;timer=setTimeout(clear,3000);}catch(e){clear();toast('تعذر احتساب رأس المال: '+e.message);}
 };
 card.addEventListener('click',e=>{if(armed&&!b.contains(e.target))clear();},true);
 new MutationObserver(()=>{if(armed&&(!home.classList.contains('active')||home.dataset.r415View!=='commands'||window.v250CurrentActor()?.sessionId!==armed.session))clear();}).observe(home,{attributes:true,attributeFilter:['class','data-r415-view']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});window.addEventListener('blur',clear);
}
'''+s[b:]
old="toast('تعذر احتساب المؤشر: '+e.message)}};}";assert s.count(old)==1
s=s.replace(old,"toast('تعذر احتساب المؤشر: '+e.message)}};if(id==='r423Capital')bindCapitalPreview(b);}",1)
subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True);h=h[:start]+s+h[end:]
assert hashlib.sha256(h.encode()).hexdigest()=='07824da1ab41873e695680d99cfe48a1fcc0046db62aa6179fbca00bf5b24daa'
p.write_bytes(h.encode());print('Final42 candidate:',hashlib.sha256(p.read_bytes()).hexdigest())
