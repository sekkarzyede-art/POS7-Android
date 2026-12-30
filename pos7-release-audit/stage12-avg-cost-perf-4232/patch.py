from pathlib import Path
import hashlib,re,sys
D=Path(__file__).parent
OLD='42.31-STAGE12-GIFT-COSTSALE-LAB'
NEW='42.32-STAGE12-AVG-COST-PERF-LAB'
assert len(OLD)==len(NEW),(len(OLD),len(NEW))
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()=='c05b358deb12c917dd8de44fd6cb8c2a9ec2de0b78a0633bf6c1d87a28ced8f4'
s=raw.decode()
def once(s,a,b):
 assert s.count(a)==1,(a[:120],s.count(a));return s.replace(a,b,1)
def script(id,fn):
 global s
 s,n=re.subn(r'(<script id="'+re.escape(id)+r'">)([\s\S]*?)(</script>)',lambda m:m[1]+fn(m[2])+m[3],s)
 assert n==1,(id,n)
def helper(js):
 js=once(js,'const prior=JSON.parse(oldStateRaw),lines=inv.items||[];','const lines=inv.items||[];')
 a=js.index(' for(const code of touched){',js.index('function finalize('))
 b=js.index(' commitPackPreferences(lines);',a)
 js=js[:a]+''' // Cost is finalized once, for all affected products, by R310 after this metadata check.
 for(const code of touched){const p=(state.products||[]).find(z=>same(z.barcode,code));if(!p)throw Error('صنف التعبئة غير موجود في المخزون');}
'''+js[b:]
 # Existing stable product lookup already indexes the catalog. No map allocation for
 # each ordinary render; do not use normalized lookup when exact identity differs.
 js=once(js,"const rows=new Map(purchaseCart.map(x=>[key(x.tmp),x])),products=new Map((state.products||[]).map(p=>[key(p.barcode),p]));","const rows=new Map(purchaseCart.map(x=>[key(x.tmp),x]));if(!rows.size)return;const pending=[...box.querySelectorAll('.purchase-row[data-purchase-tmp]')].filter(r=>!r.querySelector('.pos4225-line'));if(!pending.length)return;const wanted=new Set(pending.map(r=>rows.get(r.dataset.purchaseTmp)).filter(Boolean).map(x=>key(x.barcode))),products=new Map();for(const p of state.products||[])if(wanted.has(key(p.barcode)))products.set(key(p.barcode),p);")
 js=once(js,"for(const row of box.querySelectorAll('.purchase-row[data-purchase-tmp]')){\n  const x=rows.get(row.dataset.purchaseTmp)","for(const row of pending){\n  const x=rows.get(row.dataset.purchaseTmp)")
 js=once(js,"root.pos4225={admin,pack", "const costSave=root.saveSale;root.saveSale=saveSale=function(){if(editingSaleId==null){try{root.pos4232Cost.saleCartCost(saleCart)}catch(e){toast(e.message);return false}}return costSave.apply(this,arguments)};\nroot.pos4225={admin,pack")
 return js
script('pos4225-helpers',helper)
def r310(js):
 js=once(js,'const oldCart=JSON.stringify(purchaseCart||[]);','const oldCart=JSON.stringify(purchaseCart||[]),cartSnapshot=JSON.parse(oldCart);')
 js=once(js,'result=original.apply(this,arguments);','const beforeCost=window.pos4232Cost.snapshot(cartSnapshot,previous?.items||[]);\n     result=original.apply(this,arguments);')
 js=once(js,'window.pos4225?.finalize(inv,JSON.parse(oldCart),oldState);','window.pos4225?.finalize(inv,cartSnapshot);\n     window.pos4232Cost.purchase(inv,previous,beforeCost);')
 return js
script('pos7-r310-purchase-single-commit',r310)
# Apply stock valuation delta in the existing edited-sale path before the same persist.
start=s.index('function saveEditedSale108(){');end=s.index('const priorSaveSale=saveSale;',start);edit=s[start:end]
edit=once(edit,"saveRevision(old,'قبل تعديل فاتورة البيع ", "let valueUpdates;try{valueUpdates=window.pos4232Cost.saleEditValue(old,saleCart)}catch(e){return toast(e.message)};\n    saveRevision(old,'قبل تعديل فاتورة البيع ")
edit=once(edit,"(old.items||[]).forEach(i=>{let p=(state.products||[]).find(x=>String(x.id)===String(i.id));if(p)p.stock+=nv(i.qty)});\n    (saleCart||[]).forEach(i=>{let p=(state.products||[]).find(x=>String(x.id)===String(i.id));if(p)p.stock-=nv(i.qty)});","for(const [p,v] of valueUpdates){p.stock=v.qty;p.cost=v.cost;}")
s=s[:start]+edit+s[end:]

def returns(js):
 # Resolve all selected lines using a single per-transaction product index where available.
 js=once(js,'const grouped=new Map(),stock=new Map(),plannedByInvoice=new Map();','const grouped=new Map(),stock=new Map(),plannedByInvoice=new Map(),remainingByInvoice=new Map(),requested=new Map();\n const resolve=typeof pos7R387ScopedResolver===\'function\'?pos7R387ScopedResolver():product;\n for(const x of items){const k=String(x.invoice.id)+\'|\'+x.index;requested.set(k,(requested.get(k)||0)+num(x.qty));}')
 js=once(js,'const prior=items.filter(x=>eq(x.invoice.id,inv.id)&&x.index===item.index).reduce((s,x)=>s+num(x.qty),0);\n  if(prior>quantity(sale,inv,item.index))','const prior=requested.get(String(inv.id)+\'|\'+item.index);\n  if(!remainingByInvoice.has(inv))remainingByInvoice.set(inv,quantities(sale,inv));\n  const remaining=Math.max(0,remainingByInvoice.get(inv)[item.index]);\n  if(prior>remaining)')
 js=once(js,'quantity(sale,inv,item.index)!==Number(line.qty)','remaining!==Number(line.qty)')
 js=once(js,'const p=product(line),unit=linePrice(sale,inv,line),cost=sale?usd(inv,line.cost):unit;','const p=resolve(line);if(!p)throw Error(\'تعذر تحديد هوية الصنف \'+(line.name||line.barcode||\'\'));const unit=linePrice(sale,inv,line),cost=sale?usd(inv,line.cost):unit;')
 js=once(js,'const already=num(line.qty)-quantity(sale,inv,item.index);','const already=num(line.qty)-remaining;')
 js=once(js,"const prepared={...line,id:p.id,productId:p.id,sourceLineIndex:item.index,qty,price:unit,sell:unit,cost,stockQty:", "const costCents=sale?cents(cost*(already+earlier+qty))-cents(cost*(already+earlier)):cents(cost*qty);\n  const prepared={...line,id:p.id,productId:p.id,sourceLineIndex:item.index,qty,price:unit,sell:unit,cost:sale?costCents/100/qty:cost,stockQty:")
 js=once(js,"group.cost+=cents(cost*qty);group.damageCost+=sale&&item.damaged?cents(cost*qty):0;","group.cost+=costCents;group.damageCost+=sale&&item.damaged?costCents:0;")

 js=once(js,"if(group.total<=0)throw Error('قيمة المرتجع يجب أن تكون موجبة');","if(group.total===0){if(!group.items.every(l=>sale?l.r429Free===true:l.pos4225Line?.gift===true))throw Error('مرتجع صفر القيمة مسموح للهدايا الموثقة فقط');group.stockOnly=true;group.mode='credit';}else if(group.total<0)throw Error('قيمة مرتجع غير صالحة');")
 js=once(js,'return {groups:[...grouped.values()],stock,account,rate,sale};','const groups=[...grouped.values()],valuation=window.pos4232Cost.returns(sale,groups,stock);\n return {groups,stock,valuation,account,rate,sale};')
 js=once(js,"r365:true,requestId:token,status:'active',debtReductionAppliedToInvoice:false,","r365:true,requestId:token,status:'active',debtReductionAppliedToInvoice:false,...(g.stockOnly?{pos4232StockOnly:true}:{}),")
 js=once(js,"window.pos7PostJournalEntry({sourceType:sale?'salesReturn':'purchaseReturn',sourceId:id,reference:number,date,description:'مرتجع '+number+' — '+ret.invoiceNumber,lines});","const bookLines=lines.filter(l=>l.debitUSD||l.creditUSD);\n   if(bookLines.length)window.pos7PostJournalEntry({sourceType:sale?'salesReturn':'purchaseReturn',sourceId:id,reference:number,date,description:'مرتجع '+number+' — '+ret.invoiceNumber,lines:bookLines});\n   else if(g.stockOnly)ret.pos4232NoJournal=true;else throw Error('قيد المرتجع فارغ');")
 js=once(js,'for(const [product,change] of p.stock)product.stock+=change;','for(const [product,v] of p.valuation){product.stock=v.qty;product.cost=v.cost;}')
 # Scoped reversal is also value-consistent; no phantom journal for a stock-only
 # return with zero inventory value. This writer stays experimental as before.
 js=once(js,"const j=postJournal({sourceType:'rc3_'+event.kind+'_reversal',sourceId:event.id,reference:event.number,date:event.date,description:event.reason,lines});if(!j?.id)throw Error('تعذر توثيق قيد العكس');event.journalId=j.id;","if(lines.length){const j=postJournal({sourceType:'rc3_'+event.kind+'_reversal',sourceId:event.id,reference:event.number,date:event.date,description:event.reason,lines});if(!j?.id)throw Error('تعذر توثيق قيد العكس');event.journalId=j.id;}else if(event.stockOnly)event.pos4232NoJournal=true;else throw Error('قيد العكس فارغ');")
 js=once(js,"if(total<=0||cents(r.debtReduction||0)+cents(r.creditAmountUSD||0)+cash!==total||r.debtReductionAppliedToInvoice!==false)throw Error('تسوية المرتجع غير متوازنة');const lines=inverse(originalJournal(sale?'salesReturn':'purchaseReturn',r.id));return {r,date,stock,lines,total};","if(total<0||(total===0&&!r.pos4232StockOnly)||cents(r.debtReduction||0)+cents(r.creditAmountUSD||0)+cash!==total||r.debtReductionAppliedToInvoice!==false)throw Error('تسوية المرتجع غير متوازنة');const lines=r.pos4232NoJournal&&r.pos4232StockOnly?[]:inverse(originalJournal(sale?'salesReturn':'purchaseReturn',r.id));const vals=new Map();for(const l of r.items){const p=findProduct(l),v=sale?(l.damaged?0:-cents(Number(l.cost)*Number(l.qty))):cents(l.lineTotalUSD);vals.set(p,(vals.get(p)||0)+v);}const valuation=new Map();for(const [p,d] of stock)valuation.set(p,window.pos4232Cost.next({stock:p.stock,cost:p.cost},d,vals.get(p)||0,p.name));return {r,date,stock,lines,total,valuation};")
 js=once(js,"e.stockChanges=[];for(const [product,delta] of p.stock){e.stockChanges.push({productId:product.id,barcode:product.barcode,delta,before:product.stock,after:product.stock+delta});product.stock+=delta;}created=add(e,p.lines);","e.stockOnly=Boolean(p.r.pos4232StockOnly);e.stockChanges=[];for(const [product,v] of p.valuation){e.stockChanges.push({productId:product.id,barcode:product.barcode,delta:v.qty-product.stock,before:product.stock,after:v.qty});product.stock=v.qty;product.cost=v.cost;}created=add(e,p.lines);")
 return js
script('pos7-r365-returns-engine',returns)
# Avoid repeated resolver scans for all return lines in cost module.
s=once(s,'<script id="pos4225-helpers">','<script id="pos4232-cost">'+(D/'cost.js').read_text()+'</script>\n<script id="pos4225-helpers">')
# Give the existing return confirmation a clear no-money label.
script('pos7-r365-return-cards',lambda js:once(js,"const select=node(node(card,'label','طريقة تسوية المرتجع'),'select');","if(g.stockOnly){row(card,'مرتجع هدية','مخزون فقط — دون حركة نقدية أو دين');continue;}\n   const select=node(node(card,'label','طريقة تسوية المرتجع'),'select');"))
s=s.replace(OLD,NEW).replace('42.31','42.32')
Path(sys.argv[2]).write_text(s)
