from pathlib import Path
import hashlib,json,re,subprocess,sys
p=Path(sys.argv[1]);raw=p.read_bytes();h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest()=='6b3c9641d83831ff8c5c8398fc937078037d15f48696cb8207ffed3ad8ad053a','V42.1 source required'
a=h.index('<script id="pos39-manager-readonly">');b=h.index('</script>',a);s=h[a:b]
start=s.index('const markup=')+len('const markup=');frame,n=json.JSONDecoder().raw_decode(s[start:])
def one(s,old,new):
 assert s.count(old)==1,(old[:100],s.count(old));return s.replace(old,new,1)
frame=one(frame,'</style></head>','.product-actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.product-actions button{font-size:13px;min-height:44px;padding:6px 10px}.product-actions button[data-product-action="quantity"]{color:#17633d;border-color:#a4cbb5}\n</style></head>')
frame=one(frame,'function productRow(p){return `<article class="row"><div class="flex spread"><h3>${esc(p.name)} <small>${esc(p.barcode)}</small></h3><span class="tag">${esc(p.category)}</span></div>', '''function productRow(p){return `<article class="row"><div class="flex spread"><h3>${esc(p.name)} <small>${esc(p.barcode)}</small></h3><div class="product-actions"><button type="button" data-product-action="info" data-product-key="${esc(p.key)}" ${p.id?'':'disabled'}>معلومات الصنف</button><button type="button" data-product-action="quantity" data-product-key="${esc(p.key)}" ${p.id?'':'disabled'}>عدل الكمية</button></div><span class="tag">${esc(p.category)}</span></div>''')
frame=one(frame,"let d=b.dataset;if(d.filter){", """let d=b.dataset;if(d.productAction){if(!['info','quantity'].includes(d.productAction))return;const p=result.products.find(x=>x.key===d.productKey);if(!p||!p.id)return;parent.postMessage({type:'POS7_MANAGER_PRODUCT_ROUTE',action:d.productAction,id:p.id,barcode:p.barcode},'*');return;}if(d.filter){""")
# The srcdoc remains sandboxed. Preserve the literal's safety inside the outer script.
encoded=json.dumps(frame,ensure_ascii=False).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
s=s[:start]+encoded+s[start+n:]
old="else if(e.data?.type==='POS7_MANAGER_REQUEST_REFRESH'){lastRequest=Date.now();update()}});"
new="""else if(e.data?.type==='POS7_MANAGER_REQUEST_REFRESH'){lastRequest=Date.now();update()}else if(e.data?.type==='POS7_MANAGER_PRODUCT_ROUTE'){routeProduct(e.data)}});
function routeProduct(msg){
 if(!active()||!window.v250Can?.('stock')||!['info','quantity'].includes(msg.action)||typeof msg.id!=='string'||!msg.id||msg.id.length>256||typeof msg.barcode!=='string'||msg.barcode.length>256)return;
 const matches=(state.products||[]).filter(p=>p&&String(p.id)===msg.id);
 if(matches.length!==1||matches[0].deleted||matches[0].isDeleted||String(matches[0].barcode??'')!==msg.barcode){toast('تعذر تحديد الصنف؛ أعد تحديث أدوات المدير');return;}
 const id=matches[0].id,expected=session;
 close();
 if(actor()?.sessionId!==expected||!window.v250Can?.('stock'))return;
 if(msg.action==='quantity')return window.pos421OpenQuickProduct(id,'mStock');
 window.openPage('stock');
 if(actor()?.sessionId!==expected||!$('stock')?.classList.contains('active')||!window.v250Can?.('stock'))return;
 return window.openProductModal(id);
}"""
s=one(s,old,new)
# Check parent and embedded browser script syntax, retaining the worker source as data.
subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True)
for script in re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',frame,re.S):
 subprocess.run(['node','--check'],input=script,text=True,check=True)
h=h[:a]+s+h[b:];p.write_bytes(h.encode('utf-8'));print('Candidate SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
