from pathlib import Path
import hashlib,sys,re
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='b7f86c77cce3f4ec6f5c72ba98c2b7f1e655bf43735f8b97117456770e5f38d6','Exact Themes1 source required'
s=raw.decode();d=Path(__file__).parent
def once(s,a,b):
 assert s.count(a)==1,repr(a)+' count '+str(s.count(a))
 return s.replace(a,b,1)
def script(id,fn):
 global s
 marker='<script id="'+id+'">'
 assert s.count(marker)==1,id
 a=s.index(marker)+len(marker);b=s.index('</script>',a)
 s=s[:a]+fn(s[a:b])+s[b:]
def groups(x):
 x=once(x,"['switchUser','homeCards'","['homeCards'")
 x=once(x,"['allowCredit','belowCost','editSalePrice','showSaleDate','usersPermissions','addUser','backupCard','shareBackup']","['switchUser','allowCredit','belowCost','editSalePrice','showSaleDate','usersPermissions','addUser','backupCard','shareBackup']")
 x=once(x,"'r427StockMinimum','r427StockZero','cost'","'r427StockMinimum','r427StockZero','negativeStockSale','cost'")
 return once(x,"'printExpensesDay','printExpensesMonth','dailyCashPrint'","'printExpensesDay','printExpensesMonth','printPaymentsDay','printReceiptsDay','dailyCashPrint'")
script('r427-group-script',lambda x:once(groups(x),"root.r427Switch?.mount(card);root.r427Print?.mount(card);","root.r427Switch?.mount(card);root.r427Print?.mount(card);root.r427Tools?.mount(card);"))
script('r427-staff-layout',lambda x:once(groups(x),"'switch':['quick','switchUser',null,[]]","'switch':['settings','switchUser',null,[]]"))
# Keep the exact old sale-setting implementation; allow the new key only for the authenticated manager.
s=once(s,"if(!['allowCredit','allowPriceEdit','showSaleDate'].includes(key))return false;","if(!['allowCredit','allowPriceEdit','showSaleDate','allowNegativeStock'].includes(key))return false;\n    if(key==='allowNegativeStock'&&window.v250CurrentActor?.()?.userId!=='USR-SUPER-1')return false;")
def printing(x):
 x=once(x,"const defs=[",'''function dailyVouchers(receipt,s,now=new Date()){
 const from=new Date(now.getFullYear(),now.getMonth(),now.getDate()),to=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
 const base=receipt?state.customerPayments:state.supplierPayments;
 const source=[...(base||[]),...(state.returnVouchers||[]).filter(v=>v.kind===(receipt?'return_receipt':'return_payment'))];
 function value(v){
  if(v.amountUSD!=null)return cents(v.amountUSD);
  if(v.equivalentUSD!=null)return cents(v.equivalentUSD);
  if(v.payments?.length)return v.payments.reduce((sum,p)=>sum+(p.amountUSD!=null?cents(p.amountUSD):root.POS7R365.payment({...v,payments:[p]})),0);
  return root.POS7R365.payment(v);
 }
 const rows=source.filter(v=>active(v)&&Number.isFinite(Date.parse(v.date))&&Date.parse(v.date)>=+from&&Date.parse(v.date)<+to).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)).map(v=>({name:String(v.customer||v.supplier||'—'),cents:value(v)}));
 if(rows.some(v=>!Number.isSafeInteger(v.cents)||v.cents<0))throw Error('تعذر قراءة قيمة أحد السندات');
 return {title:receipt?'سندات قبض اليوم':'سندات صرف اليوم',date:day(from),rows,totalCents:rows.reduce((n,v)=>n+v.cents,0),sessionId:s,firstHeader:'الاسم',amountHeader:'القيمة $'};
}
const defs=[
 ['printPaymentsDay','طباعة سندات صرف اليوم',s=>report(dailyVouchers(false,s),s)],
 ['printReceiptsDay','طباعة سندات قبض اليوم',s=>report(dailyVouchers(true,s),s)],''')
 return once(x,"img.src='r427-print/'+id+'.webp'","img.src=root.r427Tools?.art(id)||'r427-print/'+id+'.webp'")
script('r427-print-script',printing)
# Do not add new staff permission routes: existing staff policy excludes the new IDs.
# Remove the duplicate legacy shortcut; grouped session tile stays available in settings to all existing sessions.
script('pos7-r425-header-art',lambda x:once(x,"const back=document.getElementById('r415Back');if(back&&!document.getElementById('r425SwitchUser')){const b=document.createElement('button');b.id='r425SwitchUser';b.type='button';b.className='soft';b.textContent='تبديل المستخدم';b.onclick=()=>window.v250Switch();back.after(b);}",""))
# Theme observer only needs group structural changes, not pressed/selected class or preview changes on every tap.
script('pos7-r429-themes',lambda x:once(x,"if(records.some(r=>r.type==='attributes'||r.target.id==='r407Commands'||r.target===home||r.target.classList?.contains('r427-group')))schedule();","if(records.some(r=>{const t=r.target;return r.type==='attributes'?(t===home||t.id==='r407Commands'||t.classList?.contains('r427-group')):(t===home||t.id==='r407Commands'||t.classList?.contains('r427-group'));}))schedule();"))
# Preserve the previous grouping repair on navigation and resume; ignore tile-only attribute churn.
script('r427-group-script',lambda x:once(x,"attributeFilter:['data-r427-grouped','class','hidden','style']","attributeFilter:['data-r427-grouped','class','hidden']"))
old='485.7.229-r427-permissions-lab-unified1-themes1';new='485.7.229-r427-permissions-lab-unified1-themes1-tools1';assert s.count(old)==3
s=s.replace(old,new)
s+='\n<style id="r427-tools1-style">\n'+(d/'tools.css').read_text()+'\n</style>\n<script id="r427-tools1">\n'+(d/'tools.js').read_text()+'\n</script>\n'
p.write_bytes(s.encode())
g=p.parents[3]/'build.gradle';v=g.read_text();assert v.count(old)==1;g.write_text(v.replace(old,new))
assert 'com.sokkarzeyedeh.pos7.permissionslab427' in g.read_text()
Path('/tmp/unified1-tools.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
