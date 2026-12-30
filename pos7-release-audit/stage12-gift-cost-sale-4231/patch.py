from pathlib import Path
import hashlib,re,sys
D=Path(__file__).parent
OLD='42.30-STAGE12-GIFTS-RETURNS-LAB'
NEW='42.31-STAGE12-GIFT-COSTSALE-LAB'
assert len(OLD)==len(NEW)
raw=Path(sys.argv[1]).read_bytes();assert hashlib.sha256(raw).hexdigest()=='200b9af94614c420820bc9ab72a7b644035f3d5c3d6983abab1a5befc3a46a37'
s=raw.decode()
def once(s,a,b):
 assert s.count(a)==1,(a[:90],s.count(a));return s.replace(a,b,1)
def replace_script(id,fn):
 global s
 rx=r'(<script id="'+re.escape(id)+r'">)([\s\S]*?)(</script>)'
 s,n=re.subn(rx,lambda m:m[1]+fn(m[2])+m[3],s);assert n==1,(id,n)
def helper(js):
 js=once(js,'qty=paid.reduce((a,l)=>a+N(l.qty),0);p.cost=total/qty;','qty=all.reduce((a,l)=>a+N(l.qty),0);if(!(qty>0)||!Number.isFinite(total)||total<0)throw Error(\'تعذر احتساب كلفة المدفوع والمجاني\');p.cost=total/qty;')
 js,n=re.subn(r'   let row=saleCart.find\(x=>same\(x.id,p.id\)\);[\s\S]*?\n   if\(row&&root.r429Gift.toggle\(row\)\)\{renderCart\(\);d.close\(\);\}',"   if(root.r429Gift.addIndependent(p))d.close();",js);assert n==1
 # Show the effective purchase cost for the same SKU, calculated from net
 # invoice money (including allocated general discount and original VAT).
 js=once(js,'const allowed=admin(),page=$(\'purchase\');','''const allowed=admin(),page=$('purchase');
 const effective=new Map();
 if(allowed&&purchaseCart.some(gift)){try{const p=plan(purchaseCart);purchaseCart.forEach((x,i)=>{const k=key(x.barcode),a=effective.get(k)||{paid:0,free:0,cents:0};a[gift(x)?'free':'paid']+=N(x.qty);a.cents+=p.bases[i]-p.shares[i]+p.taxes[i];effective.set(k,a)});}catch(e){effective.clear()}}
''')
 js=once(js,"  if(p&&!p.frozen)button(panel,'+ سطر جديد',()=>giftLine(p,false,x));","""  const e=effective.get(key(x.barcode));if(e?.paid>0&&e.free>0)el(panel,'small','الكلفة الفعلية بعد المجاني: '+money(e.cents/100/(e.paid+e.free))+' ('+(e.paid+e.free)+' علبة)').className='pos4227-line-tax';
  if(p&&!p.frozen)button(panel,'+ سطر جديد',()=>giftLine(p,false,x));""")
 return js
replace_script('pos4225-helpers',helper)
replace_script('r429-free-sale',lambda _: (D/'sale-gift.js').read_text())
# Core functions exist in an anonymous script; anchored replacements are exact.
s=once(s,"function originalSaleQty(id){if(!editingSaleId)return 0;let inv=state.sales.find(x=>x.id===editingSaleId),it=inv?.items?.find(x=>x.id===id);return nv(it?.qty||0)}","function originalSaleQty(id){if(!editingSaleId)return 0;let inv=state.sales.find(x=>String(x.id)===String(editingSaleId));return (inv?.items||[]).filter(x=>String(x.id)===String(id)).reduce((a,x)=>a+nv(x.qty),0)}")
s=once(s,"function saleAvailable(p){let inCart=saleCart.find(x=>x.id===p.id);return Math.max(0,nv(p.stock||0)+originalSaleQty(p.id)-nv(inCart?.qty||0))}","function saleAvailable(p){let inCart=saleCart.filter(x=>String(x.id)===String(p.id)).reduce((a,x)=>a+nv(x.qty),0);return Math.max(0,nv(p.stock||0)+originalSaleQty(p.id)-inCart)}")
s=once(s,"x=saleCart.find(y=>y.id===id);if(!p)return;","x=saleCart.find(y=>String(y.id)===String(id)&&y.r429Free!==true);if(!p)return;")
s=once(s,"if(x){x.qty+=increment;saleCart=saleCart.filter(y=>y.id!==id);saleCart.push(x)}","if(x){x.qty+=increment;saleCart=saleCart.filter(y=>y!==x);const g=saleCart.findIndex(y=>String(y.id)===String(id)&&y.r429Free===true);if(g>=0)saleCart.splice(g,0,x);else saleCart.push(x)}")
# A scan with only a gift in the cart creates a paid row before that gift, rather
# than increasing the free quantity. Stock and product references remain genuine.
s=once(s,"else saleCart.push({id:p.id,name:p.name,barcode:p.barcode,sell:p.sell,cost:p.cost,qty:increment});","else {const z={id:p.id,name:p.name,barcode:p.barcode,sell:p.sell,cost:p.cost,qty:increment},g=saleCart.findIndex(y=>String(y.id)===String(id)&&y.r429Free===true);if(g>=0)saleCart.splice(g,0,z);else saleCart.push(z)}")
s=once(s,"function changeSale(id,d){let x=saleCart.find(y=>y.id===id),","function changeSale(id,d){let x=saleCart.find(y=>String(y.id)===String(id)&&y.r429Free!==true)||saleCart.find(y=>String(y.id)===String(id)),")
s=once(s,"if(x.qty<=0)saleCart=saleCart.filter(y=>y.id!==id);renderCart();","if(x.qty<=0)saleCart=saleCart.filter(y=>y!==x);renderCart();")
s=once(s,"function setSaleQty(id,value){let x=saleCart.find(y=>y.id===id),","function setSaleQty(id,value){let x=saleCart.find(y=>String(y.id)===String(id)&&y.r429Free!==true)||saleCart.find(y=>String(y.id)===String(id)),")
s=once(s,"let max=Math.max(0,nv(p.stock||0)+originalSaleQty(id));if(q<=0){saleCart=saleCart.filter(y=>y.id!==id);","let max=Math.max(0,nv(p.stock||0)+originalSaleQty(id)-saleCart.filter(y=>y!==x&&String(y.id)===String(id)).reduce((a,y)=>a+nv(y.qty),0));if(q<=0){saleCart=saleCart.filter(y=>y!==x);")
s=once(s,"function removeSaleItem(id){saleCart=saleCart.filter(y=>y.id!==id);","function removeSaleItem(id){let x=saleCart.find(y=>String(y.id)===String(id)&&y.r429Free!==true)||saleCart.find(y=>String(y.id)===String(id));saleCart=saleCart.filter(y=>y!==x);")
# Ensure last-customer prices and scan handling skip gift lines.
def prices(js):
 js=once(js,"var row=inv.items.find(function(it){return (it.id!=null&&String(it.id)===String(product.id))||(it.barcode&&product.barcode&&String(it.barcode)===String(product.barcode))});","var row=inv.items.find(function(it){return it.r429Free!==true&&((it.id!=null&&String(it.id)===String(product.id))||(it.barcode&&product.barcode&&String(it.barcode)===String(product.barcode)))});")
 return js.replace("return String(r.id)===String(id)","return r.r429Free!==true&&String(r.id)===String(id)")
replace_script('pos7-customer-last-price-v374',prices)
# Price dialog for paid row must honor aggregate stock of the paired gift.
def price_dialog(js):
 return once(js,"max=Math.max(0,Number(product.stock||0)+original);","max=Math.max(0,Number(product.stock||0)+original-(saleCart||[]).filter(y=>y!==x&&String(y.id)===String(x.id)).reduce((a,y)=>a+Number(y.qty||0),0));")
replace_script('pos7-v48571-sale-item-price-quantity-dialog',price_dialog)
# Disambiguate saved line identities and expiry source selection by paid/free.
s=once(s,"let k=String(i.id);(pools[k]||(pools[k]=[])).push(i)});\n    return (newItems||[]).map(i=>{let o=(pools[String(i.id)]||[]).shift()","let k=String(i.id)+'|'+String(i.r429Free===true);(pools[k]||(pools[k]=[])).push(i)});\n    return (newItems||[]).map(i=>{let o=(pools[String(i.id)+'|'+String(i.r429Free===true)]||[]).shift()")
s=once(s,"let k=String(i.id);\n      (pools[k]||(pools[k]=[])).push(i);","let k=String(i.id)+'|'+String(i.r429Free===true);\n      (pools[k]||(pools[k]=[])).push(i);")
s=once(s,"let oldLine=(pools[String(i.id)]||[]).shift();","let oldLine=(pools[String(i.id)+'|'+String(i.r429Free===true)]||[]).shift();")
def expiry(js):
 a="var src=cart.find(function(x){return (x.id!=null&&line.id!=null&&String(x.id)===String(line.id))||(x.barcode&&line.barcode&&String(x.barcode)===String(line.barcode))});"
 b="var src=cart.find(function(x){return (x.r429Free===true)===(line.r429Free===true)&&((x.id!=null&&line.id!=null&&String(x.id)===String(line.id))||(x.barcode&&line.barcode&&String(x.barcode)===String(line.barcode)))});"
 return once(js,a,b)
replace_script('pos7-v428-expiry-batches-fefo',expiry)
# The normal render uses the real product id, but gift token is used only after
# paint. Distinct label in return source selector.
replace_script('pos7-r365-return-cards',lambda js:once(js,"source.line.pos4225Line?.gift?' — مجاني'","(source.line.r429Free===true||source.line.pos4225Line?.gift)?' — مجاني'"))
s=s.replace(OLD,NEW).replace('42.30','42.31')
Path(sys.argv[2]).write_text(s);print(hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest())
