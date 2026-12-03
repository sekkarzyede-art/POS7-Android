from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='c6ceacb58228673622f916e58659c8694502d24a5e312d2dbbd0973adf276b02','Expected exact signed R415 source'
s=raw.decode()
def once(x,a,b):
 assert x.count(a)==1,(a[:100],x.count(a))
 return x.replace(a,b,1)
def script(id,fn,tag='script'):
 global s
 mark='<'+tag+' id="'+id+'">';assert s.count(mark)==1,id
 a=s.index(mark)+len(mark);b=s.index('</'+tag+'>',a)
 s=s[:a]+fn(s[a:b])+s[b:]
# Scope the existing daily cash ledger, preserving its historical conversion and sign rules.
def cash(x):
 x=once(x,'function snapshot(book,now){',"""function snapshot(book,now,scope='all'){
  const titles={all:'جرد الصندوق اليومي',cashier:'جرد نقدي الكاشير اليوم — بالدولار',main:'جرد نقدي الصندوق الكبير اليوم — بالدولار'};
  if(!Object.hasOwn(titles,scope))throw Error('Unknown cash report scope');""")
 x=once(x,'book.expenses,book.returnVouchers]','book.expenses,book.returnVouchers,book.salesReturns,book.purchaseReturns]')
 x=once(x,'if(!row||!cashAccounts.has(row.account)||!row.date)continue;','if(!row||!cashAccounts.has(row.account)||!row.date)continue;\n   if(scope!==\'all\'&&!row.account.startsWith(scope+\'_\'))continue;')
 x=once(x,'positiveRate(row.fxRate,row.exchangeRate,rateByRef.get(ref)','positiveRate(row.fxRate,row.exchangeRate,row.rate,rateByRef.get(ref)')
 x=once(x,'return {displayDay,displayTime,rows,incoming,outgoing,balance:incoming-outgoing,estimated};','return {displayDay,displayTime,rows,incoming,outgoing,balance:incoming-outgoing,estimated,title:titles[scope],scope};')
 x=once(x,"const title=append(dialog,'h2','معاينة جرد الصندوق اليومي');","const title=append(dialog,'h2',report.title||'معاينة جرد الصندوق اليومي');")
 x=once(x,"document.getElementById('pos397DailyCash')?.focus({preventScroll:true});","document.getElementById(report.scope==='cashier'?'pos416CashierCash':report.scope==='main'?'pos416MainCash':'pos397DailyCash')?.focus({preventScroll:true});")
 x=once(x,'window.pos397PrintDailyCash=function(){\n  if(canPrint())showPreview(snapshot(state,new Date()));\n };',"window.pos397PrintDailyCash=function(scope='all'){\n  if(canPrint())showPreview(snapshot(state,new Date(),scope));\n };")
 return x
script('pos397-daily-cash',cash)
s=once(s,'id="pos397DailyCash" onclick="pos397PrintDailyCash()" aria-label="معاينة جرد الصندوق اليومي">🖨️ جرد الصندوق اليومي</button>', '''id="pos397DailyCash" onclick="pos397PrintDailyCash()" aria-label="معاينة جرد الصندوق اليومي">🖨️ جرد الصندوق اليومي</button><button type="button" id="pos416CashierCash" class="soft" onclick="pos397PrintDailyCash('cashier')" aria-label="طباعة نقدي الكاشير بالدولار">🖨️ نقدي الكاشير $</button><button type="button" id="pos416MainCash" class="soft" onclick="pos397PrintDailyCash('main')" aria-label="طباعة نقدي الصندوق الكبير بالدولار">🖨️ نقدي الصندوق الكبير $</button>''')
def printer(x):
 x=once(x,"text('جرد الصندوق اليومي',width/2,29,'center','rtl',28,width-18);","text(report.title||'جرد الصندوق اليومي',width/2,29,'center','rtl',28,width-18);")
 return once(x,"pos7SendNativeBluetooth(bytes,'جرد الصندوق اليومي',true)","pos7SendNativeBluetooth(bytes,report.title||'جرد الصندوق اليومي',true)")
script('pos408-printer-settings-and-receipt',printer)
script('pos397-daily-cash-style',lambda x:x+'''
#pos416CashierCash,#pos416MainCash{min-height:44px;position:static;white-space:normal}
.pos391-private #home #pos416CashierCash,.pos391-private #home #pos416MainCash{display:none!important}
''','style')
# Only defaults for new documents, not the accounting commit or recorded payment parts.
s=once(s,"onclick=\"mcAddPayRow('purchase',{account:'cashier_lbp'})\"","onclick=\"mcAddPayRow('purchase',{account:'main_lbp'})\"")
assert s.count("mcAddPayRow('purchase',{account:'cashier_lbp'})")==5
# Historical edit fallback creates an empty row; leave this code unchanged.
anchor="if(box&&!box.children.length)mcAddPayRow('purchase',{account:'cashier_lbp'});"
s=once(s,anchor,"/* R416 preserve historical empty edit row */"+anchor.replace("cashier_lbp","__R416_EDIT_FALLBACK__"))
assert s.count("mcAddPayRow('purchase',{account:'cashier_lbp'})")==4
s=s.replace("mcAddPayRow('purchase',{account:'cashier_lbp'})","mcAddPayRow('purchase',{account:'main_usd'})")
s=once(s,"__R416_EDIT_FALLBACK__","cashier_lbp")
s=once(s,"mcAddPayRow('purchase',{account:'cashier_lbp',currency:'LBP',amount:0})","mcAddPayRow('purchase',{account:'main_usd',currency:'USD',amount:0})")
assert s.count("setPurchaseSource('daily')")==4
s=s.replace("setPurchaseSource('daily')","setPurchaseSource('main')")
s=once(s,"purchaseSource='daily',expenseSource='daily'","purchaseSource='main',expenseSource='main'")
s=once(s,"setExpenseSource('daily')","setExpenseSource('main')")
# Return receipts go to cashier; return payouts use main by default. Manual selection remains.
script('pos7-r365-return-cards',lambda x:once(x,"account.value=sale?'cashier_usd':'main_usd';","account.value=sale?'main_usd':'cashier_usd';"))
def supplier(x):
 x=once(x,"function row(account='cashier_usd',amount='')","function row(account='main_usd',amount='')")
 assert x.count("row('cashier_usd','')")==2
 x=x.replace("row('cashier_usd','')","row('main_usd','')")
 x=once(x,"pos168AddSupplierPayRow=function(account='cashier_lbp'","pos168AddSupplierPayRow=function(account='main_lbp'")
 assert x.count("querySelector('.pos168-account')?.value||'cashier_usd'")==2
 x=x.replace("querySelector('.pos168-account')?.value||'cashier_usd'","querySelector('.pos168-account')?.value||'main_usd'")
 return x
script('pos7-v168-supplier-multipay',supplier)
def expense(x):
 x=once(x,'if(map[old])s.value=old;else s.value=currency==="USD"?"cashier_usd":"cashier_lbp"','if(map[old])s.value=old;else{var peer=String(old||"").replace(/_(usd|lbp)$/,"_"+currency.toLowerCase());s.value=map[peer]?peer:(currency==="USD"?"main_usd":"main_lbp")}')
 return once(x,'if(a)a.value="";if(nt)nt.value="";renderExpenses();','if(a)a.value="";if(nt)nt.value="";var nextAccount=document.getElementById("expenseAccount");if(nextAccount)nextAccount.value=currency==="USD"?"main_usd":"main_lbp";renderExpenses();')
script('pos7-v485-expense-accounting-and-reports',expense)
script('pos7-v48571-quick-expense',lambda x:once(x,"pick.value=source.value||'cashier_usd'","pick.value='main_usd'"))
# Customer multipay, quick receipts and POS sale already default to cashier. Keep them.
# R415 report lifecycle remains unchanged. No ledger rebuild, migration or cloud changes added.
s=once(s,"const VERSION='R415', MAX=250;","const VERSION='R416', MAX=250;")
s=once(s,"تشخيص الأداء المتقدم — R415","تشخيص الأداء المتقدم — R416")
p.write_bytes(s.encode())
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';g.write_text(once(g.read_text(),'485.7.229-r415-tab1','485.7.229-r416-tab1'))
Path('/tmp/r416-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
