from pathlib import Path
import hashlib,re,sys
OLD='42.34-STAGE12-SAFE-OPS-PERF-LAB'
NEW='42.35-STAGE12-HOME-SRC-PERF-LAB'
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()=='681d167af0a196f29b97c2f7beb424eec5801006a4342708bbbce274f76c7706'
s=raw.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b,1)
def script(id,fn):
 global s
 s,n=re.subn(r'(<script id="'+re.escape(id)+r'">)([\s\S]*?)(</script>)',lambda m:m[1]+fn(m[2])+m[3],s)
 assert n==1,(id,n)
def edit(t,a,b):
 assert t.count(a)==1,(a[:150],t.count(a))
 return t.replace(a,b,1)
guard="window.v250CurrentActor?.()?.userId==='USR-SUPER-1'&&!!session&&window.v250CurrentActor?.()?.sessionId===session"
# Existing supplier statement, using the same report renderer and annual period as quick icon.
def supplier(t):
 marker='window.pos406SupplierReport=async function(type)'
 return edit(t,marker,"window.pos4235SupplierStatement=function(name,session){if(!("+guard+")||!window.v250Can?.('suppliers'))return false;window.pos406OpenSupplierQueries();if(!document.getElementById('pos406SupplierQueries')?.classList.contains('active'))return false;const now=new Date(),year=now.getFullYear();for(const [id,val] of [['pos406From',year+'-01-01'],['pos406To',today()]]){document.getElementById(id).value=val;if(window.pos387PeriodValues)window.pos387PeriodValues[id]=val;}report('statement',name);return true;};\n"+marker)
script('pos7-v406-supplier-queries',supplier)
# Prefill the exact selected name in the existing quick payment dialog, not a new payment implementation.
def pay(t):
 t=edit(t,'window.pos369Inquiry=function(initialKind){','window.pos369Inquiry=function(initialKind,initialName,session){if(initialName!=null&&(!('+guard+')||!permission(initialKind)||!exists(initialKind,initialName)))return false;')
 return edit(t,'q.oninput=render;d.showModal();choose(k);};','q.oninput=render;d.showModal();choose(k);if(initialName!=null){name=initialName;q.value=name;results.replaceChildren();q.blur();show();}};')
script('pos7-r370-quick-pay',pay)
# Existing supplier balance picker; the same canonical balance callback for search and manual selection.
def suppbalance(t):
 t=edit(t,'function pick(k,inquiry=false){','function pick(k,inquiry=false,initialName=null){')
 t=edit(t,"function render(){list.replaceChildren();out.textContent='';", "function select(name){if(!can(perm(k)))return toast('لا توجد صلاحية');if(inquiry){try{out.textContent=name+' — '+POS7R369Inquiry.balanceLabel(k,POS7R369Inquiry.balance(k,name));}catch(e){toast(e.message)}}else{d.close();pos189OpenEdit(k,name);}}function render(){list.replaceChildren();out.textContent='';")
 t=edit(t,"b.onclick=()=>{if(!can(perm(k)))return toast('لا توجد صلاحية');if(inquiry){try{out.textContent=name+' — '+POS7R369Inquiry.balanceLabel(k,POS7R369Inquiry.balance(k,name));}catch(e){toast(e.message)}}else{d.close();pos189OpenEdit(k,name);}};",'b.onclick=()=>select(name);')
 return edit(t,'d.showModal();q.focus();}',"d.showModal();if(initialName!=null){q.value=initialName;select(initialName);}else q.focus();}\nwindow.pos4235SupplierBalance=function(name,session){if(!("+guard+")||!can('suppliers'))return false;return pick('supplier',true,name)};")
script('pos7-r408-commands',suppbalance)
def custbalance(t):
 t=edit(t,'function customerCard(){','function customerCard(initialName=null){')
 t=edit(t," q.oninput=()=>{reset();", """ function select(name){reset();if(!window.v250Can?.('customers'))return;try{const value=window.POS7R369Inquiry.balance('customer',name);selected=name;q.value=name;el(out,'h3',name);row(out,value>0?'لنا على العميل':value<0?'للعميل علينا':'لا ذمة',money(Math.abs(value)));out.hidden=false;details.disabled=false;}catch(e){toast(e.message);}}
 q.oninput=()=>{reset();""")
 t=edit(t,"button(results,name,()=>{reset();if(!window.v250Can?.('customers'))return;try{const value=window.POS7R369Inquiry.balance('customer',name);selected=name;q.value=name;el(out,'h3',name);row(out,value>0?'لنا على العميل':value<0?'للعميل علينا':'لا ذمة',money(Math.abs(value)));out.hidden=false;details.disabled=false;}catch(e){toast(e.message);}});","button(results,name,()=>select(name));")
 return edit(t," q.focus();\n}\nfunction mount(){"," if(initialName!=null)select(initialName);else q.focus();\n}\nwindow.pos4235CustomerBalance=function(name,session){if(!("+guard+")||!window.v250Can?.('customers'))return false;return customerCard(name)};\nfunction mount(){")
script('pos7-r423-manager-kpis',custbalance)
# Reuse existing latest invoice route, including draft, permissions, cancelled invoice and voucher guards.
script('r427-print-script',lambda t: edit(t,'function voucher(kind,name,s){','root.pos4235EditNamed=function(kind,name,session){if(!alive(session)||typeof session!==\'string\'||![\'customer\',\'supplier\'].includes(kind)||!root.v250Can?.(kind===\'customer\'?\'customers\':\'suppliers\'))return false;return invoice(session,kind===\'customer\',\'edit\',kind,name);};\nfunction voucher(kind,name,s){'))
# Replace only the search controller.
script('r427-tools28-command-search',lambda t:'\n'+Path(__file__).with_name('search.js').read_text()+'\n')
once('#r427SearchDialog28[open] #r427SearchResults28{max-height:14dvh}', '''#r427SearchDialog28[open] #r427SearchResults28{max-height:20dvh}
#r427SearchDialog28[open]{max-height:45dvh}
#r427SearchDialog28[open][data-party-mode="1"]{max-height:75dvh}
#r427SearchDialog28[open][data-party-mode="1"] #r427SearchResults28{max-height:55dvh}
#r427SearchResults28 .r4235SearchGroup{padding:5px 5px 2px;border-bottom:1px solid var(--r429-line,#ccd9e6);font-size:13px}''')
# Detailed purchase validation, same predicates/order; no updates or writes.
once("if((purchaseCart||[]).some(function(x){return !(numValue(x.sell)>0)}))return toast('كل صنف يجب أن يحتوي على سعر البيع الأول أكبر من صفر');if((purchaseCart||[]).some(function(x){return numValue(x.sell)+0.000001<numValue(x.cost)}))return toast('لا يمكن أن يقل سعر البيع الأول عن التكلفة في بيانات الصنف');", """var invalidPrice4235=(purchaseCart||[]).filter(function(x){return !(numValue(x.sell)>0)||numValue(x.sell)+0.000001<numValue(x.cost)});if(invalidPrice4235.length){window.pos4235PurchasePriceErrors(invalidPrice4235);return false;}""")
# Reuse a read-only dialog for error detail; keep cart and checkout untouched.
marker="""function canParty(a,k)"""
# Insert function in script search, callable by purchase guard (not a transaction).
once(marker, """root.pos4235PurchasePriceErrors=function(rows){const old=$('pos4235PriceErrors');if(old)old.remove();const d=el(document.body,'dialog');d.id='pos4235PriceErrors';d.dir='rtl';d.style.cssText='width:min(94vw,640px);max-height:82dvh;overflow:auto;padding:16px;border:1px solid #abb8c6;border-radius:12px;background:var(--r429-panel,#fff);color:var(--r429-text,#172b40)';el(d,'h3','أصناف تحتاج إلى تصحيح سعر البيع الأول ('+rows.length+')');for(const row of rows){const box=el(d,'div');box.style.cssText='padding:8px;border-bottom:1px solid #ccd9e6';el(box,'strong',String(row.name||row.productName||row.barcode||'صنف دون اسم'));if(row.barcode)el(box,'div','الباركود: '+String(row.barcode));const sell=numValue(row.sell),cost=numValue(row.cost);el(box,'div','سعر البيع الأول: '+sell.toFixed(2)+' $ — التكلفة: '+cost.toFixed(2)+' $');el(box,'div',!(sell>0)?'سعر البيع الأول يجب أن يكون أكبر من صفر':'البيع أقل من التكلفة بفارق '+(cost-sell).toFixed(2)+' $');}const b=el(d,'button','إغلاق والعودة إلى الفاتورة');b.type='button';b.onclick=()=>d.close();d.onclose=()=>d.remove();try{d.showModal()}catch(e){d.remove();alert('أصناف تحتاج إلى تصحيح: '+rows.map(r=>String(r.name||r.productName||r.barcode||'صنف دون اسم')).join('، '))}};
"""+marker)
s=s.replace(OLD,NEW).replace('42.34','42.35')
assert OLD not in s and NEW in s
Path(sys.argv[2]).write_text(s)
print(hashlib.sha256(s.encode()).hexdigest())
