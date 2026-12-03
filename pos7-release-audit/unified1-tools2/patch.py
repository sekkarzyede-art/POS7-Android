from pathlib import Path
import hashlib,sys,re
p=Path(sys.argv[1]); raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='41e942641538af68440413eadba41c4cbb1a8c9245246f5325b441c16b5af0e9','Expected exact signed Layout1 Art1'
s=raw.decode();base=Path(__file__).parent
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1';new=old+'-tools2'
def once(x,a,b):
 assert x.count(a)==1,(a[:100],x.count(a))
 return x.replace(a,b,1)
def script(id,fn):
 global s
 mark='<script id="'+id+'">';assert s.count(mark)==1,id
 a=s.index(mark)+len(mark);b=s.index('</script>',a);s=s[:a]+fn(s[a:b])+s[b:]
# New quick commands and placement, no staff permission expansion.
def group(x):
 x=once(x,"'quickExpenses','calculator']","'quickExpenses','calculator','countMain','countCashier']")
 x=once(x,"'editLatestCustomerSale','monthlyInvoiceProfit']","'editLatestCustomerSale','monthlyInvoiceProfit','deliveryToggle']")
 return once(x,'root.r427Layout1?.mount(card);','root.r427Layout1?.mount(card);root.r427Next?.mount(card);')
script('r427-group-script',group)
script('pos7-r414-commands',lambda x:once(x,"if(c?.hidden)$('pos151CalcToggle')?.click()","if(c)$('pos151CalcToggle')?.click()"))
# Center the existing floating calculator on open, allow header dragging; keep existing arithmetic.
def calc(x):
 x=once(x,'function show(open){','let dragPosition=null,dragStart=null;\nfunction fitPanel(){if(panel.hidden)return;const v=window.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight,left=v?.offsetLeft||0,top=v?.offsetTop||0;panel.style.maxWidth=Math.max(0,w-16)+"px";panel.style.maxHeight=Math.max(0,h-16)+"px";const r=panel.getBoundingClientRect(),x=dragPosition?.x??left+(w-r.width)/2,y=dragPosition?.y??top+(h-r.height)/2;panel.style.left=Math.max(left+8,Math.min(left+w-r.width-8,x))+"px";panel.style.top=Math.max(top+8,Math.min(top+h-r.height-8,y))+"px";}\nfunction show(open){dragPosition=null;')
 x=once(x,"toggle.setAttribute('aria-label',open?'إخفاء الحاسبة':'فتح الحاسبة');place()}","toggle.setAttribute('aria-label',open?'إخفاء الحاسبة':'فتح الحاسبة');place();fitPanel()}")
 x=once(x,"window.addEventListener('resize',place);window.addEventListener('scroll',place,{passive:true});if(window.visualViewport)window.visualViewport.addEventListener('resize',place);place();[300,1200,4500].forEach(function(ms){setTimeout(place,ms)});","let frame=0;const reposition=()=>{place();fitPanel();if(!panel.hidden){cancelAnimationFrame(frame);frame=requestAnimationFrame(fitPanel)}};window.addEventListener('resize',reposition);window.addEventListener('scroll',reposition,{passive:true});if(window.visualViewport){window.visualViewport.addEventListener('resize',reposition);window.visualViewport.addEventListener('scroll',reposition)}reposition();[300,1200,4500].forEach(ms=>setTimeout(reposition,ms));\nconst handle=panel.firstElementChild;handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button,input'))return;const r=panel.getBoundingClientRect();dragStart={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};handle.setPointerCapture(e.pointerId);e.preventDefault()});handle.addEventListener('pointermove',e=>{if(!dragStart||dragStart.id!==e.pointerId)return;dragPosition={x:dragStart.left+e.clientX-dragStart.x,y:dragStart.top+e.clientY-dragStart.y};fitPanel()});for(const name of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(name,()=>{if(!panel.hidden){const r=panel.getBoundingClientRect();dragPosition={x:r.left,y:r.top};}dragStart=null;});")
 return x
script('pos151-script',calc)
# Legacy drag of the small launcher moves only the launcher, not the open panel.
script('pos156-drag-keyboard',lambda x:once(x,"panel.style.left=Math.max(8,Math.min(innerWidth-288,position.x-112))+'px';panel.style.top=Math.max(8,Math.min(innerHeight-panel.offsetHeight-8,position.y+44))+'px';return true","return true"))
# Clear sensitive preview and transient print flag synchronously on successful logout.
script('pos7-v250-single-auth',lambda x:once(x,"next.currentSessionId=null;r420Commit(next);document.getElementById('r427Preview')?.remove();","next.currentSessionId=null;r420Commit(next);window.r427Next?.reset();document.getElementById('r427Preview')?.remove();"))
# Keep old history, explicit account selections, and historical edit parts.
s=once(s,"onclick=\"mcAddPayRow('purchase',{account:'cashier_lbp'})\"","onclick=\"mcAddPayRow('purchase',{account:'main_lbp'})\"")
anchor="if(box&&!box.children.length)mcAddPayRow('purchase',{account:'cashier_lbp'});"
s=once(s,anchor,anchor.replace("cashier_lbp","__TOOLS2_EDIT__"))
s=s.replace("mcAddPayRow('purchase',{account:'cashier_lbp'})","mcAddPayRow('purchase',{account:'main_usd'})")
s=once(s,"__TOOLS2_EDIT__","cashier_lbp")
s=once(s,"mcAddPayRow('purchase',{account:'cashier_lbp',currency:'LBP',amount:0})","mcAddPayRow('purchase',{account:'main_usd',currency:'USD',amount:0})")
s=s.replace("setPurchaseSource('daily')","setPurchaseSource('main')")
s=once(s,"purchaseSource='daily',expenseSource='daily'","purchaseSource='main',expenseSource='main'")
s=once(s,"setExpenseSource('daily')","setExpenseSource('main')")
script('pos7-r365-return-cards',lambda x:once(x,"account.value=sale?'cashier_usd':'main_usd';","account.value=sale?'main_usd':'cashier_usd';"))
def supplier(x):
 x=once(x,"function row(account='cashier_usd',amount='')","function row(account='main_usd',amount='')")
 assert x.count("row('cashier_usd','')")==2
 x=x.replace("row('cashier_usd','')","row('main_usd','')")
 x=once(x,"pos168AddSupplierPayRow=function(account='cashier_lbp'","pos168AddSupplierPayRow=function(account='main_lbp'")
 assert x.count("querySelector('.pos168-account')?.value||'cashier_usd'")==2
 return x.replace("querySelector('.pos168-account')?.value||'cashier_usd'","querySelector('.pos168-account')?.value||'main_usd'")
script('pos7-v168-supplier-multipay',supplier)
def expense(x):
 x=once(x,'var usdAccounts={cashier_usd:"صندوق الكاشير — دولار",main_usd:"الصندوق الكبير — دولار",','var usdAccounts={main_usd:"الصندوق الكبير — دولار",cashier_usd:"صندوق الكاشير — دولار",')
 x=once(x,'var lbpAccounts={cashier_lbp:"صندوق الكاشير — ليرة",main_lbp:"الصندوق الكبير — ليرة",','var lbpAccounts={main_lbp:"الصندوق الكبير — ليرة",cashier_lbp:"صندوق الكاشير — ليرة",')
 x=once(x,'if(map[old])s.value=old;else s.value=currency==="USD"?"cashier_usd":"cashier_lbp"','if(map[old])s.value=old;else{var peer=String(old||"").replace(/_(usd|lbp)$/,"_"+currency.toLowerCase());s.value=map[peer]?peer:(currency==="USD"?"main_usd":"main_lbp")}')
 return once(x,'if(a)a.value="";if(nt)nt.value="";renderExpenses();','if(a)a.value="";if(nt)nt.value="";var nextAccount=document.getElementById("expenseAccount");if(nextAccount)nextAccount.value=currency==="USD"?"main_usd":"main_lbp";renderExpenses();')
script('pos7-v485-expense-accounting-and-reports',expense)
script('pos7-v48571-quick-expense',lambda x:once(x,"pick.value=source.value||'cashier_usd'","pick.value='main_usd'"))
# Delivery is a transient print-only flag. No saved invoice, amount or ledger mutation.
s=once(s,"document.getElementById('saleDeliveryTile').setAttribute('aria-pressed','false');currentSaleReportId=id;","document.getElementById('saleDeliveryTile').setAttribute('aria-pressed',String(!!window.r427Next?.deliveryActive()));currentSaleReportId=id;")
s=once(s,"onclick=\"this.setAttribute('aria-pressed',this.getAttribute('aria-pressed')==='true'?'false':'true')\">ديليفري","onclick=\"var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',String(on));if(!on)window.r427Next?.consume()\">ديليفري")
def printer(x):
 x=once(x,"includePrintDelivery:tile.getAttribute('aria-pressed')==='true'","includePrintDelivery:tile.getAttribute('aria-pressed')==='true'||!!window.r427Next?.deliveryActive()")
 x=once(x,"settings=read();if(!inv)return toast('لم يتم العثور على الفاتورة');if(btBusy)return toast('الطابعة تنفذ عملية أخرى؛ انتظر حتى تنتهي');if(forceAndroid)","settings=read();if(!inv)return toast('لم يتم العثور على الفاتورة');if(btBusy)return toast('الطابعة تنفذ عملية أخرى؛ انتظر حتى تنتهي');if(kind==='sale'&&window.r427Next?.deliveryActive()){inv=Object.assign({},inv,{includePrintDelivery:true});window.r427Next.consume();}if(forceAndroid)")
 x=once(x,"text('جرد الصندوق اليومي',width/2,29,'center','rtl',28,width-18);","text(report.title||'جرد الصندوق اليومي',width/2,29,'center','rtl',28,width-18);")
 x=once(x,"(last?(report.estimated?142:114):0)","(last?(report.scope?(window.r427Cash2.summary(report).length*32+30+(report.estimated?28:0)):(report.estimated?142:114)):0)")
 x=once(x,"for(const [label,cents] of [['الداخل',report.incoming],['الخارج',-report.outgoing],['صافي نقد اليوم',report.balance]])","for(const [label,cents] of (report.scope?window.r427Cash2.summary(report):[['الداخل',report.incoming],['الخارج',-report.outgoing],['صافي نقد اليوم',report.balance]]))")
 x=once(x,"pos7SendNativeBluetooth(bytes,'balance-report:جرد الصندوق اليومي',true)","pos7SendNativeBluetooth(bytes,'balance-report:'+(report.title||'جرد الصندوق اليومي'),true)")
 return x
script('pos408-printer-settings-and-receipt',printer)
assert s.count(old)==3;s=s.replace(old,new)
s+='\n<style id="r427-tools2-style">'+(base/'tools2.css').read_text()+'</style>\n<script id="r427-tools2-core">'+(base/'core.js').read_text()+'</script>\n<script id="r427-tools2-ui">'+(base/'ui.js').read_text()+'</script>\n'
p.write_bytes(s.encode())
g=p.parents[3]/'build.gradle';g.write_text(once(g.read_text(),old,new))
Path('/tmp/unified1-tools2.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Art1, Tools2 visual/default/receipt changes, no ledger migration')
