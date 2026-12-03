from pathlib import Path
import sys,hashlib,subprocess
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='0240ffb6b00ca281495e33a1b3a376df28a58bd08814b54a24bfaa85ad47487a','exact delivered Purchase1 required'
def once(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a))
 return s.replace(a,b,1)
def script(id,fn):
 global h
 a='<script id="'+id+'">'
 assert h.count(a)==1,id
 left,tail=h.split(a,1);old,right=tail.split('</script>',1);new=fn(old)
 subprocess.run(['node','--check'],input=new,text=True,check=True)
 h=left+a+new+'</script>'+right
def cash(x):
 x=once(x,'function snapshot(book,now,scope){','function snapshot(book,now,scope,selected){')
 x=once(x,'const start=+new Date(now.getFullYear(),now.getMonth(),now.getDate()),end=+now,fx=rate(book.fxRate);','''const today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),d=selected?new Date(selected+'T12:00:00'):now;
 if(!Number.isFinite(+d)||d.getFullYear()>9999||(selected&&localDay(d)!==selected)||+new Date(d.getFullYear(),d.getMonth(),d.getDate())>+today)throw Error('تاريخ الجرد غير صالح');
 const start=+new Date(d.getFullYear(),d.getMonth(),d.getDate()),historic=start<+today,end=historic?+new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-1:+now,fx=rate(book.fxRate);''')
 x=once(x,'function snapshot(book,now,scope,selected){','function localDay(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}\nfunction snapshot(book,now,scope,selected){')
 x=once(x,'const refs=new Map(),rates=[];','const refs=new Map(),rates=[];let closingRate=null,closingStamp=-Infinity;')
 x=once(x,'if(Number.isFinite(t)&&t<start)rates.push({r,t});','if(Number.isFinite(t)&&t<start)rates.push({r,t});if(Number.isFinite(t)&&t<=end&&t>=closingStamp){closingRate=r;closingStamp=t;}')
 x=once(x,'const priorRate=rates[0]?.r||fx,opening=','const priorRate=rates[0]?.r||fx,endRate=historic?(closingRate||fx):fx,opening=')
 x=once(x,'balance=cents(closing.USD+closing.LBP/fx)','balance=cents(closing.USD+closing.LBP/endRate)')
 x=once(x,'if(opening.LBP&&!rates.length)estimated=true;','if((opening.LBP&&!rates.length)||(historic&&closing.LBP&&!closingRate))estimated=true;')
 x=once(x,"return {scope,title:","return {scope,day:localDay(d),historic,title:")
 x=once(x,".format(now),displayTime:",".format(d),displayTime:")
 x=once(x,".format(now),rows,incoming"," .format(new Date(end)),rows,incoming")
 x=once(x,'const r=rate(row.fxRate,row.exchangeRate,row.rate,refs.get(ref),','const r=rate(row.fxRate,row.exchangeRate,row.rate,refs.get(ref),')
 return x
script('r427-tools2-core',cash)
def ui(x):
 x=once(x,'let enabledSession=null,context=null,printJob=null,deliveryRevision=0,remitting=false;','let enabledSession=null,context=null,printJob=null,deliveryRevision=0,remitting=false,day=null,position=null;')
 x=once(x,"function close(){context=null;$('r427Cash2Preview')?.remove();}","function close(){context=null;day=null;position=null;$('r427Cash2Preview')?.remove();}\nfunction localDay(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}\nfunction getReport(scope){return root.r427Cash2.snapshot(state,new Date(),scope,day||localDay())}")
 x=once(x,"close();const group=$('r427Group-quick');const p=document.createElement('aside');if(group)group.after(p);else document.body.append(p);","$('r427Cash2Preview')?.remove();day=r.day;const p=document.createElement('aside');document.body.append(p);")
 x=once(x,"const head=el(p,'header');el(head,'strong',r.title);const x=el(head,'button','×');x.type='button';x.onclick=close;","""const head=el(p,'header');el(head,'strong',r.title);const x=el(head,'button','×');x.type='button';x.onclick=close;
 const dates=el(p,'div');dates.className='r427Cash5Dates';
 function choose(value){if(!alive()||!value||value>localDay())return;const old=day;try{day=value;render(getReport(r.scope));}catch(e){day=old;toast(e.message||'تعذر عرض التاريخ');}}
 function shift(n){const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+n);choose(localDay(d));}
 const prev=el(dates,'button','‹');prev.type='button';prev.title='اليوم السابق';prev.onclick=()=>shift(-1);
 const date=el(dates,'input');date.type='date';date.max=localDay();date.value=day;date.setAttribute('aria-label','تاريخ الجرد');date.onchange=()=>choose(date.value);
 const next=el(dates,'button','›');next.type='button';next.title='اليوم التالي';next.disabled=day===localDay();next.onclick=()=>shift(1);
 const today=el(dates,'button','اليوم');today.type='button';today.onclick=()=>choose(localDay());
 root.r427Float5?.bind(p,head,()=>position,v=>position=v);""")
 x=once(x,"if(r.scope==='cashier'){const move=","if(r.scope==='cashier'&&r.day===localDay()){const move=")
 x=once(x,"'لا توجد حركة نقدية اليوم.'","'لا توجد حركة نقدية في التاريخ المحدد.'")
 x=once(x,"if(!alive()||context.scope!=='cashier'||remitting)return false;","if(!alive()||context.scope!=='cashier'||day!==localDay()||remitting)return false;")
 x=once(x,"render(root.r427Cash2.snapshot(state,new Date(),'cashier'))","render(getReport('cashier'))")
 x=once(x,"const r=root.r427Cash2.snapshot(state,new Date(),scope);","const r=getReport(scope);")
 return x
script('r427-tools2-ui',ui)
# Keep the existing manager/session and double-tap profit preview gate.
def profit(x):
 x=once(x,'let grant=null;','let grant=null,replay=null,asking=false;')
 x=once(x,"grant=null;if(!a||root.prompt('أدخل كلمة سر عرض الأرباح')!=='1212'||actor()?.sessionId!==a.sessionId){e.preventDefault();e.stopImmediatePropagation();return;}\n grant={button:b,session:a.sessionId,until:performance.now()+2200};","""if(a&&replay?.button===b&&replay.session===a.sessionId){replay=null;grant={button:b,session:a.sessionId,until:performance.now()+2200};return;}
 grant=null;e.preventDefault();e.stopImmediatePropagation();if(!a||asking)return;
 asking=true;const session=a.sessionId;Promise.resolve(root.r427Profit5?.ask(session)).then(ok=>{if(ok&&actor()?.sessionId===session&&home.classList.contains('active')&&b.isConnected&&!b.disabled){replay={button:b,session};try{b.click()}finally{replay=null;}}}).catch(()=>toast('تعذر التحقق من كلمة سر الأرباح')).finally(()=>{asking=false;});
""")
 return x
script('r427-tools1',profit)
# Separate actual invoice drafts from empty customer/payment metadata. Preserve other baskets.
script('r427-print-script',lambda x:once(x,"root.pos187LeaveGuard?.hasDraft('sales')||root.pos187LeaveGuard?.hasDraft('purchase')","root.pos187LeaveGuard?.hasDraft(sale?'sales':'purchase')"))
script('pos173-three-baskets',lambda x:once(x,"if(saleCart.length||String(el('customer')?.value||'').trim())","if(saleCart.length)"))
script('pos7-v304-sales-exit-guard',lambda x:once(x,"return !!c || d>0 || pays.length>1 ||\n      [...pays].some(r=>(Number(r.querySelector(\".mc-amount\")?.value||0)||0)>0);","return false;"))
script('pos7-v4852-purchase-exit-and-remove',lambda x:once(x,"return rows.length>1||Array.prototype.some.call(rows,function(r){var e=r.querySelector('.mc-amount');return num(e&&e.value)>0});","return false;"))
# Preserve normal exit protection when a saved invoice is actually under edit.
# Add direct validation on the original product creation functions and at existing outer validation wrappers.
h=once(h,"function saveProduct(){let piecesPerBox=","function saveProduct(){if(!editingProductId&&!window.r427Product5?.validate('m'))return false;let piecesPerBox=")
h=once(h,"function addPurchaseLine(){let piecesPerBox=","function addPurchaseLine(){if(!window.r427Product5?.validate('p'))return false;let piecesPerBox=")
script('pos423-product-required-expiry-optional-and-movement-price-exception',lambda x:once(once(x,'var saveProduct423=function(){var cost=','var saveProduct423=function(){if(!editingProductId&&!window.r427Product5?.validate("m"))return false;var cost='),'var addPurchase423=function(){var cost=','var addPurchase423=function(){if(!window.r427Product5?.validate("p"))return false;var cost='))
h=once(h,'sell.value=Math.round(cost*(1+margin/100))','sell.value=window.r427Product5?window.r427Product5.price(cost,margin):Math.round(cost*(1+margin/100))')
h=once(h,"document.getElementById('mSell').value=cost>=0?Math.round(cost*(1+margin/100)):0","document.getElementById('mSell').value=cost>=0?(window.r427Product5&&!editingProductId?window.r427Product5.price(cost,margin):Math.round(cost*(1+margin/100))):0")
# Only new product rows are required to carry the 10% floor at purchase commit; existing stock purchases unaffected.
script('pos423-product-required-expiry-optional-and-movement-price-exception',lambda x:once(x,'var savePurchase423=function(){if((purchaseCart||[]).some','var savePurchase423=function(){if(!window.r427Product5?.checkNewRows(purchaseCart,state.products))return false;if((purchaseCart||[]).some'))
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1';new=old+'-tools5'
assert h.count(old)==3
h=h.replace(old,new)
h+='\n<style id="r427-tools5-style">'+(base/'tools5.css').read_text()+'</style>\n<script id="r427-tools5-ui">'+(base/'ui.js').read_text()+'</script>\n'
subprocess.run(['node','--check',str(base/'ui.js')],check=True)
p.write_bytes(h.encode());g=p.parents[3]/'build.gradle';g.write_text(once(g.read_text(),old,new))
Path('/tmp/unified1-tools5.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Purchase1 source; Tools5 scoped edits')
