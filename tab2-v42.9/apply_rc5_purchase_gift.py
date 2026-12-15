from pathlib import Path
import hashlib,json,re,subprocess,sys,tempfile

p=Path(sys.argv[1])
raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='e1c505ed5c83acb3f662ea4bbe8641704998f4e0d31515a5cfe97d6c77b2b952','Exact signed RC4 source required'
h=raw.decode('utf-8')
spec=json.loads(Path('tab2-v42.9/rc5-purchase-gift-ui.json').read_text())
def rep(a,b):
    global h
    assert h.count(a)==1,(a[:100],h.count(a))
    h=h.replace(a,b,1)
rep("var name=item.name||'صنف';if(isSale&&item.r429Free===true","var name=item.name||'صنف';if(!isSale&&item.rc5PurchaseGift){const g=item.rc5PurchaseGift;return name+' — '+g.paidQty+' مدفوع + '+g.freeQty+' هدية (متوسط)';}if(isSale&&item.r429Free===true")
# A fully returned gifted batch has its original exact value. Partial returns
# require specifying whether the returned units were free or paid; block rather
# than refunding a free unit using the averaged inventory cost.
rep("  if(prior>quantity(sale,inv,item.index))throw Error('الكمية تتجاوز المتاح للإرجاع');","  if(prior>quantity(sale,inv,item.index))throw Error('الكمية تتجاوز المتاح للإرجاع');\n  if(!sale&&line.rc5PurchaseGift&&(qty!==Number(line.qty)||prior!==qty||quantity(sale,inv,item.index)!==Number(line.qty)))throw Error('هذا الصنف يحتوي على هدية؛ يسمح حالياً بإرجاع كامل كمية السطر فقط منعاً لإرجاع قيمة نقدية مقابل قطعة مجانية.');")
rep("<span id=\"r427AboutVersion7\" dir=\"ltr\">42.9</span>","<span id=\"r427AboutVersion7\" dir=\"ltr\">42.9-RC5-GIFT-LAB</span>")
h+='\n'+spec['css']+'\n<script id="rc5-purchase-gift-ui">\n'+spec['js']+'\n</script>\n'
# Verify the added code and every executable inline script.
with tempfile.TemporaryDirectory() as d:
    q=Path(d)/'check.js'
    count=0
    for script in re.findall(r'<script\b[^>]*>(.*?)</script\s*>',h,flags=re.S|re.I):
        if script.strip():
            q.write_text(script)
            subprocess.run(['node','--check',str(q)],check=True)
            count+=1
    print('Checked inline scripts:',count)
    # Test the exact installed function that allocates received quantities/cost,
    # and the original purchase journal line generator against the resulting row.
    journal=next(x for x in h.splitlines() if x.startswith('function purchaseLines(inv){'))
    test=r"""
const fs=require('fs'),assert=require('assert');
const js=JSON.parse(fs.readFileSync('tab2-v42.9/rc5-purchase-gift-ui.json','utf8')).js;
const w={renderPurchaseCart(){},savePurchase(){}},d={getElementById(){return null}};
new Function('window','document','renderPurchaseCart','savePurchase','purchaseInvoicePaperHtml',js)(w,d,w.renderPurchaseCart,w.savePurchase,undefined);
const e=w.rc5PurchaseGift;
const row={sell:5};e.apply(row,30,2,10000);
assert.equal(row.qty,32);assert.equal(row.cost,3.125);assert.equal(row.qty*row.cost,100);assert(e.valid(row));
const q={sell:8};e.apply(q,3,4,999);assert.equal(Math.round(q.qty*q.cost*100),999);assert(e.valid(q));
q.qty++;assert(!e.valid(q));q.qty--;q.cost=0;assert(!e.valid(q));
assert.throws(()=>e.calculate(0,2,10000));assert.throws(()=>e.calculate(30,-2,10000));assert.throws(()=>e.calculate(30,2,10000.1));
e.apply(row,30,0,10000);assert(!row.rc5PurchaseGift);assert.equal(Math.round(row.qty*row.cost*100),10000);
e.apply(row,30,2,10000);
const purchaseLines=new Function('N','fx','cents','cashAccount','usdAmount',fs.readFileSync(process.argv[2],'utf8')+';return purchaseLines;')(Number,()=>90000,n=>Math.round(n*100),()=> '1113',(n,c)=>c==='LBP'?n/90000:n);
for(const paid of [0,60,100]){
 const inv={items:[row],total:row.qty*row.cost,currency:'USD',paid,paymentParts:paid?[{account:'main_usd',currency:'USD',amount:paid}]:[]};
 const j=purchaseLines(inv);assert.equal(j.find(x=>x.account==='1120').debitUSD,100);
 assert.equal(j.reduce((a,x)=>a+(x.debitUSD||0),0),j.reduce((a,x)=>a+(x.creditUSD||0),0));
 assert.equal(j.filter(x=>x.account==='1113').reduce((a,x)=>a+x.creditUSD,0),paid);
 assert.equal(j.filter(x=>x.account==='2110').reduce((a,x)=>a+x.creditUSD,0),100-paid);
}
console.log('Gift allocation, amount validation and actual purchase journal: PASS');
"""
    j=Path(d)/'journal.js';j.write_text(journal)
    t=Path(d)/'gift-test.cjs';t.write_text(test)
    subprocess.run(['node',str(t),str(j)],check=True)
p.write_bytes(h.encode('utf-8'))
print('RC5 gift HTML SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
