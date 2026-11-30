from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]); raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='9952d351d2971c59d160844ea9aba2ec1bb4d14c33ad886ea429fd4ca82a546c'
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a));s=s.replace(a,b,1)
for a,b in [('485.7.229-r422-tab2','485.7.229-r423-tab2'),("VERSION='R422'","VERSION='R423'"),('المتقدم — R422','المتقدم — R423')]:rep(a,b)
rep("['profitPreviousMonth','الشهر الماضي'","['profitPreviousMonth','ربح الشهر الماضي'")
rep("const kinds={profitDay:'day',profitToday:'day',profitMonth:'month',profitCurrentMonth:'month',profitYear:'yearToDate',profitWholeYear:'wholeYear'};","const kinds={profitToday:'day',profitCurrentMonth:'month',profitYear:'yearToDate',profitPreviousMonth:'previous'};")
rep("const names={profitDay:'ربح اليوم',profitToday:'ربح اليوم',profitMonth:'ربح الشهر الحالي',profitCurrentMonth:'ربح الشهر الحالي',profitYear:'ربح السنة',profitWholeYear:'ربح السنة'};","const names={profitToday:'ربح اليوم',profitCurrentMonth:'ربح الشهر الحالي',profitYear:'ربح السنة',profitPreviousMonth:'ربح الشهر الماضي'};")
rep("const from=kind==='day'?new Date(y,m,d)","if(kind==='previous')return {from:new Date(y,m-1,1),to:new Date(y,m,0,23,59,59,999)};const from=kind==='day'?new Date(y,m,d)")
rep("if(id==='profitCurrentMonth'){const title", "if(id==='profitCurrentMonth'||id==='profitPreviousMonth'){const title")
rep("function profitData(a,b){","window.pos423LegacyReturnProfitUSD=returnProfitUSD;\nfunction profitData(a,b){")
# Share the corrected summary across the existing profit preview and detail.
rep('function reportTotals(r){var sales=', 'function reportTotals(r){if(window.pos423SalesStats){const v=window.pos423SalesStats(r);return {sales:v.invoices,profit:v.gross,expenses:v.expenses,total:v.expense,net:v.net};}var sales=')
rep('ربح فواتير البيع قبل المصروفات</span><b>', 'ربح المبيعات بعد الخصومات والمرتجعات وقبل المصروفات</span><b>')
# Reuse the named customer ledger renderer, without invoking a second picker.
rep("const previous=window.pos315Report;\nwindow.pos315Report=async function(type){if(type!=='statement')", """window.pos423OpenNamedStatement=function(name){
 if(!window.v250Can?.('customers'))return false;
 window.pos315OpenCustomerQueries();
 if(!document.getElementById('pos315CustomerQueries')?.classList.contains('active'))return false;
 const now=new Date(),y=now.getFullYear(),today=y+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
 for(const [id,value] of [['pos315From',y+'-01-01'],['pos315To',today]]){
  document.getElementById(id).value=value;
  if(window.pos387PeriodValues)window.pos387PeriodValues[id]=value;
 }
 renderLedger(name,'pos315From','pos315To','pos315Result',true);return true;
};
const previous=window.pos315Report;
window.pos315Report=async function(type){if(type!=='statement')""")
d=Path(__file__).parent
s+='\n<style id="pos7-r423-manager-style">\n'+(d/'manager.css').read_text()+'\n</style>\n<script id="pos7-r423-manager-kpis">\n'+(d/'manager.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r422-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r423-tab2'"))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
