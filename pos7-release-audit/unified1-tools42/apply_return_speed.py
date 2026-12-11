from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]); raw=p.read_bytes(); h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest()=='288387d91f16c9284285ae1dc0e710f83beb232c8405520d91497a95cd946a52','Exact Tools42 source required'
# Scope all changes to return dialog and the quantity helper. The commit/plan code stays identical.
def scope(id, edits):
 global h
 a=h.index('<script id="'+id+'">'); b=h.index('</script>',a); old=h[a:b]; new=old
 for before,after in edits:
  assert new.count(before)==1,(id,before[:120],new.count(before));new=new.replace(before,after,1)
 h=h[:a]+new+h[b:]
 subprocess.run(['node','--check'],input=new.split('>',1)[1],text=True,check=True)
scope('pos7-r365-returns-engine',[
 ('function quantity(sale,inv,index){','function quantities(sale,inv){'),
 (' return Math.max(0,remaining[index]);\n}', ' return remaining;\n}\nfunction quantity(sale,inv,index){return Math.max(0,quantities(sale,inv)[index]);}'),
 ('window.POS7R365={active,returns,quantity,price:', 'window.POS7R365={active,returns,quantity,quantities,price:')])
scope('pos7-r365-return-cards',[
 (''' function invoiceLines(){
  return getDocs().filter(x=>active(x)&&x[partyKey]===party.value&&(!original||same(x.id,original.id)))
   .sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))
   .flatMap(invoice=>(invoice.items||[]).map((line,index)=>({invoice,line,index,price:sourcePrice(sale,invoice,line)})));
 }''',''' // One read-only working set per interaction; never survives a later input or click.
 let view=null,resultLimit=40;
 function resetView(){view=null;}
 function working(){
  if(view)return view;
  const byInvoice=new Map();for(const inv of getDocs()){const id=String(inv.id);if(!byInvoice.has(id))byInvoice.set(id,inv);}
  return view={byInvoice,lines:null,quantities:new Map(),products:null,search:new WeakMap()};
 }
 function invoiceLines(){
  const v=working();if(v.lines)return v.lines;
  v.lines=getDocs().filter(x=>active(x)&&x[partyKey]===party.value&&(!original||same(x.id,original.id)))
   .sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))
   .flatMap(invoice=>(invoice.items||[]).map((line,index)=>{
    let ready=false,price;return {invoice,line,index,get price(){if(!ready){price=sourcePrice(sale,invoice,line);ready=true;}return price;}};
   }));
  return v.lines;
 }
 function indexedProduct(line){
  const v=working();
  if(!v.products){const ids=new Map(),exact=new Map(),equiv=new Map();const put=(m,k,p)=>{const arr=m.get(k);if(arr)arr.push(p);else m.set(k,[p]);};
   for(const p of state.products||[]){put(ids,String(p.id),p);put(exact,String(p.barcode),p);put(equiv,barcodeKey(p.barcode),p);}v.products={ids,exact,equiv};}
  const {ids,exact,equiv}=v.products,id=line.productId??line.id,bc=String(line.barcode??'');
  const a=bc?exact.get(bc)||[]:[],b=bc?equiv.get(barcodeKey(bc))||[]:[],c=id==null?[]:ids.get(String(id))||[];
  if(c.length===1&&(!bc||(a.length===1&&a[0]===c[0])||(b.length===1&&b[0]===c[0])))return c[0];
  if(id!=null)return null;return a.length===1?a[0]:b.length===1?b[0]:null;
 }'''),
 ('''  const inv=getDocs().find(x=>same(x.id,source.invoice.id));''','''  const inv=working().byInvoice.get(String(source.invoice.id));'''),
 ('''   if(!inv||!active(inv))throw Error('الفاتورة غير متاحة');
   const available=window.POS7R365.quantity(sale,inv,source.index);''','''   if(!inv||!active(inv)||inv!==source.invoice||inv.items?.[source.index]!==source.line)throw Error('تغيرت الفاتورة؛ أعد فتح المرتجع');
   const cache=working().quantities;
   if(!cache.has(inv)){try{cache.set(inv,{values:window.POS7R365.quantities(sale,inv)});}catch(e){cache.set(inv,{error:e});}}
   const q=cache.get(inv);if(q.error)throw q.error;
   const available=Math.max(0,q.values[source.index]);'''),
 (''' function searchMatch(source,term){
  const line=source.line;
  let p=null;try{p=typeof pos7R387ProductForLine==='function'?pos7R387ProductForLine(line):null}catch(e){}
  return [line.barcode,p?.barcode].some(v=>normal(v)&&barcodeKey(v)===barcodeKey(term))||
   [line.name,line.product,p?.name].some(v=>normal(v).includes(term));
 }''',''' function searchMatch(source,term,termBarcode){
  const line=source.line;
  if([line.name,line.product].some(v=>normal(v).includes(term))||(normal(line.barcode)&&barcodeKey(line.barcode)===termBarcode))return true;
  let p=null;try{p=indexedProduct(line);}catch(e){}
  return Boolean(p&&((normal(p.barcode)&&barcodeKey(p.barcode)===termBarcode)||normal(p.name).includes(term)));
 }'''),
 ('''  const found=invoiceLines().filter(z=>!currentTerm||searchMatch(z,currentTerm));
  for(const source of found){''','''  const termBarcode=barcodeKey(currentTerm);
  const found=invoiceLines().filter(z=>!currentTerm||searchMatch(z,currentTerm,termBarcode));
  for(const source of found.slice(0,resultLimit)){'''),
 ('''   button(results,label,()=>add(source)).disabled=q.available<=0;
  }
  return found;''','''   button(results,label,()=>add(source)).disabled=q.available<=0;
  }
  if(found.length>resultLimit)button(results,'عرض المزيد ('+resultLimit+' / '+found.length+')',()=>{resultLimit+=40;resetView();refreshResults();});
  return found;'''),
 (''' function add(source){
  const q=availability(source);''',''' function add(source){
  resetView();const q=availability(source);'''),
 ('''  currentTerm=term||null;
  const found=refreshResults();
  const eligible=found.filter(z=>remaining(z)>0);
  if(term&&eligible.length===1&&found.length===1){add(eligible[0]);return;}
  status.textContent=found.length?(eligible.length?''','''  currentTerm=term||null;resultLimit=40;resetView();
  const found=refreshResults();
  const eligible=found.some(z=>remaining(z)>0);
  if(term&&eligible&&found.length===1){add(found[0]);return;}
  status.textContent=found.length?(eligible?'''),
 (''' party.onchange=()=>{cart=[];settings.clear();currentTerm=null;results.replaceChildren();status.textContent='';render();};''',''' party.onchange=()=>{cart=[];settings.clear();currentTerm=null;resultLimit=40;results.replaceChildren();status.textContent='';render();};'''),
 (''' function render(){
  basket.replaceChildren();preview.replaceChildren();refreshResults();''',''' function render(){
  resetView();basket.replaceChildren();preview.replaceChildren();refreshResults();'''),
 ('''if(!next)return;const n=remaining(next,item);''','''if(!next)return;resetView();const n=remaining(next,item);'''),
 ('''button(controls,'−',()=>{item.qty=Math.max(Math.min(1,remaining(item,item)),item.qty-1);render();})''','''button(controls,'−',()=>{resetView();const max=remaining(item,item);if(max>0)item.qty=Math.min(max,Math.max(Math.min(1,max),item.qty-1));render();})'''),
 ('''button(controls,'+',()=>{const max=remaining(item,item);''','''button(controls,'+',()=>{resetView();const max=remaining(item,item);''')])
assert hashlib.sha256(h.encode()).hexdigest()=='568e6cc7de3c11603f95a8a1d5f7bfce0efae49203eacff2949ddf66e7b233e5','Unexpected return speed candidate'
p.write_bytes(h.encode());print('Return speed candidate SHA256',hashlib.sha256(p.read_bytes()).hexdigest())
