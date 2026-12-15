from pathlib import Path
import hashlib,re,subprocess,sys,tempfile
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='b90eba6b1071e031df24e338e1a5c5d2c41bbb3412153ee03765ba34925ab2ef','Exact verified RC7 required'
h=raw.decode('utf-8')
def rep(a,b,n=1):
    global h
    assert h.count(a)==n,(a[:150],h.count(a),n)
    h=h.replace(a,b)
# Quick supplier statement: both the historical combined invoice/payment ledger
# and the newer split ledger retain their original calculations.
rep('function renderStatement(name){var shared=window.posHotfixSupplierLedger;', '''function renderStatement(name){var shared=window.posHotfixSupplierLedger;
 const rc8=window.rc8StatementActions.create(false,name);
 const rc8Wire=()=>window.rc8StatementActions.wire(rc8,'pos406Result','pos406From','pos406To','pos406SupplierQueries',()=>renderStatement(name),()=>currentType==='statement'&&currentName===name);''')
rep('rc3LedgerActions(x.type,x.id)','rc8.html(x.type,x.id)',2)
rep("usd(l.current)+'</span></div>');return;","usd(l.current)+'</span></div>');rc8Wire();return;")
rep("U(currentBalance(name))+'</span></div>')}\nfunction supplierReprintCurrency","U(currentBalance(name))+'</span></div>');rc8Wire()}\nfunction supplierReprintCurrency")
# Existing customer ledger serves both traditional and quick statements.
rep(" let data=buildRows(name,from,to),running=data.balance,body='';"," const rc8=window.rc8StatementActions.create(true,name);\n let data=buildRows(name,from,to),running=data.balance,body='';")
a=h.index(" data.rows.forEach((r,i)=>{running=running+r.delta;let detail='—';")
b=h.index("  body+='<tr class=",a)
h=h[:a]+''' data.rows.forEach((r,i)=>{running=running+r.delta;let detail=r.raw?rc8.html(r.type,r.raw.id):'—';
'''+h[b:]
rep(" window.__pos398StatementContext={name:name,fromId:fromId,toId:toId,boxId:boxId,withHeader:withHeader};",""" window.__pos398StatementContext={name:name,fromId:fromId,toId:toId,boxId:boxId,withHeader:withHeader};
 const rc8Context=window.__pos398StatementContext;
 window.rc8StatementActions.wire(rc8,boxId,fromId,toId,withHeader?'pos315CustomerQueries':'customerDetails',()=>renderLedger(name,fromId,toId,boxId,withHeader),()=>window.__pos398StatementContext===rc8Context&&(withHeader||customerName()===name));""")
# Keep last column for actions; move the serial number before it.
rep("'<td>'+detail+'</td>'+(withHeader?'<td>'+String(i+1)+'</td>':'')","'<td>'+detail+'</td>'+(withHeader?'<td>'+String(i+1)+'</td>':'')") if False else None
# Move the actual rendered column once (no row-text-to-document matching).
rep(" box.querySelectorAll('[data-pos398-opening-customer]').forEach"," window.rc8LastActionColumn(box);\n box.querySelectorAll('[data-pos398-opening-customer]').forEach")
# Traditional supplier, modern ledger (returns or dated cancellations).
rep(" const ledger=supplierLedger(name,from,to);let balance=ledger.opening/100;"," const rc8=window.rc8StatementActions.create(false,name);\n const ledger=supplierLedger(name,from,to);let balance=ledger.opening/100;")
a=h.index("(r.title==='مرتجع مشتريات'?'<button class=\"soft\" data-r368-return=")
b=h.index("+'</td></tr>';",a)
h=h[:a]+"rc8.html(r.type,r.id)"+h[b:]
rep(" const e=document.getElementById('supplierDetailsBalance');if(e)e.textContent=fmt(supplierBalance(name));\n}",""" window.rc8StatementActions.wire(rc8,'supplierStatement','supplierFrom','supplierTo','supplierDetails',()=>renderSupplier(),()=>selectedSupplier===name);
 const e=document.getElementById('supplierDetailsBalance');if(e)e.textContent=fmt(supplierBalance(name));
}""")
# Traditional supplier fallback: exact typed records in the original R232 renderer,
# even when the supplier has never had a return.
rep("window.pos232RenderSupplierStatement=function(){\n var name=supplierName(),box=document.getElementById('supplierStatement');if(!box)return;","window.pos232RenderSupplierStatement=function(){\n var name=supplierName(),box=document.getElementById('supplierStatement');if(!box)return;\n const rc8=window.rc8StatementActions.create(false,name);")
rep("+supplierActions(r)+"," +rc8.html(r.type,r.raw?.id)+")
rep(" var bal=document.getElementById('supplierDetailsBalance');if(bal)bal.textContent=USD(running);",""" window.rc8StatementActions.wire(rc8,'supplierStatement','supplierFrom','supplierTo','supplierDetails',()=>window.renderSupplierStatement(),()=>supplierName()===name);
 var bal=document.getElementById('supplierDetailsBalance');if(bal)bal.textContent=USD(running);""")
# Disable obsolete decorator which prepends a second, inconsistent invoice action column.
rep("function decorate(){\n var box=document.getElementById('supplierStatement'),table=box&&box.querySelector('table');","function decorate(){\n if(window.rc8StatementActions)return;\n var box=document.getElementById('supplierStatement'),table=box&&box.querySelector('table');")
rep("let th=document.createElement(\"th\");th.textContent=\"#\";head.appendChild(th);\n   let n=0;[...table.tBodies[0].rows].forEach(r=>{let td=document.createElement(\"td\");td.textContent=(r.classList.contains(\"opening\")||r.classList.contains(\"closing\"))?\"—\":String(++n);r.appendChild(td)});","let th=document.createElement(\"th\");th.textContent=\"#\";const di=[...head.cells].findIndex(x=>x.textContent.trim()==='التفاصيل');head.insertBefore(th,di>=0?head.cells[di]:null);\n   let n=0;[...table.tBodies[0].rows].forEach(r=>{let td=document.createElement(\"td\");td.textContent=(r.classList.contains(\"opening\")||r.classList.contains(\"closing\"))?\"—\":String(++n);r.insertBefore(td,di>=0?r.cells[di]:null)});")
# Existing dated reversal viewer, not another cancellation engine.
rep('window.rc3ReturnUI={canWrite:rc3LabWrite,edit:rc3Edit,reverse:rc3Reverse};','window.rc3ReturnUI={canWrite:rc3LabWrite,edit:rc3Edit,reverse:rc3Reverse,showEvent:rc3ShowEvent};')
# Old rc3 supplier dispatcher is now unreachable from statement buttons;
# other report paths remain unchanged.
js=Path('tab2-v42.9/rc8-unified-statement-actions.js').read_text()
# Avoid repeated journal lookups for active vouchers.
js=js.replace("if(type==='voucher'&&root.rc6CancellationUI?.record(","if(type==='voucher'&&x.cancelled&&root.rc6CancellationUI?.record(")
js+="""
window.rc8LastActionColumn=function(box){
 const table=box?.querySelector('table'),head=table?.tHead?.rows?.[0];if(!head)return;
 const i=[...head.cells].findIndex(c=>c.textContent.trim()==='التفاصيل');
 if(i<0||i===head.cells.length-1)return;
 head.appendChild(head.cells[i]);for(const body of table.tBodies)for(const row of body.rows)if(row.cells.length===head.cells.length)row.appendChild(row.cells[i]);
};
"""
h+='\n<style id="rc8-statement-actions-style">.rc8-statement-actions{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;min-width:140px}.rc8-statement-actions button{padding:5px 8px!important;white-space:nowrap;font-size:12px}.rc8-statement-actions button[data-rc8-act="cancel"]{color:#a61b1b!important;border-color:#d8a0a0!important}.rc8-statement-actions button[data-rc8-act="print"]{color:#23519b!important}@media print{.rc8-statement-actions{display:none!important}}</style>\n<script id="rc8-unified-statement-actions">\n'+js+'\n</script>\n'
assert h.count('42.9-RC7-RETURNS-LAB')==2
h=h.replace('42.9-RC7-RETURNS-LAB','42.9-RC8-STATEMENTS-LAB')
# Both quick pages and both traditional pages must have explicit typed bindings.
for s in ["rc8Wire()","wire(rc8,boxId,fromId,toId,","wire(rc8,'supplierStatement'","rc8.html(r.type,r.raw?.id)","rc8.html(r.type,r.id)"]:
    assert s in h,s
with tempfile.TemporaryDirectory() as d:
    q=Path(d)/'check.js';count=0
    for script in re.findall(r'<script\b[^>]*>(.*?)</script\s*>',h,flags=re.S|re.I):
        if script.strip():
            q.write_text(script)
            subprocess.run(['node','--check',str(q)],check=True)
            count+=1
    print('Inline scripts checked:',count)
    q.write_text(js)
    subprocess.run(['node','tab2-v42.9/test_rc8_statements.cjs',str(q)],check=True)
p.write_bytes(h.encode('utf-8'))
print('RC8 exact merged candidate SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
