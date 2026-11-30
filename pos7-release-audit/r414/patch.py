from pathlib import Path
import sys,re
p=Path(sys.argv[1]);s=p.read_text();base=Path(__file__).parent
assert 'pos7-r414-ui' not in s
s=s.replace('485.7.229-r412-tab1','485.7.229-r414-tab1').replace("VERSION='R412'","VERSION='R414'").replace('المتقدم — R412','المتقدم — R414')
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a));s=s.replace(a,b)
replace('window.pos443OpenVoucherBook=function(kind){if(!ids[kind])return;activeBook=kind;',"window.pos443ActiveVoucherBook=()=>activeBook;window.pos443RefreshVoucherBook=render;\nwindow.pos443OpenVoucherBook=function(kind){if(!ids[kind])return;window.pos396ResetProductPrint?.();activeBook=kind;")
replace('custom={type:type};window._pos712CurrentReport=custom;', 'window.pos443CloseVoucherBooks?.();custom={type:type};window._pos712CurrentReport=custom;')
replace("window.setReportMode=setReportMode=function(mode){window.pos396ResetProductPrint?.();", "window.setReportMode=setReportMode=function(mode){window.pos443CloseVoucherBooks?.();window.pos396ResetProductPrint?.();")
replace("if(!forCustomer)return renderMovement(p);var rows=salesRows(p,customer);", "window.pos443CloseVoucherBooks?.();if(!forCustomer)return renderMovement(p);var rows=salesRows(p,customer);")
# Expose raw document preview through the same dialog, keeping the close control outside the report iframe.
a="""  if(!dialog)mount();
  printButton.disabled=true;titleNode.textContent=title||'التقرير';frame.srcdoc=reportDocument;
  if(!dialog.open){origin=document.activeElement;dialog.showModal();}
 };"""
b="""  present(reportDocument,title);
 };
 function present(html,title){
  if(!dialog)mount();reportDocument=html;
  printButton.disabled=true;titleNode.textContent=title||'التقرير';frame.srcdoc=reportDocument;
  if(!dialog.open){origin=document.activeElement;dialog.showModal();}
 }
 window.pos396PreviewDocument=function(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('script,iframe,object,embed,button,.actions,.inv-actions').forEach(e=>e.remove());
  doc.querySelectorAll('*').forEach(e=>{for(const a of Array.from(e.attributes))if(/^on/i.test(a.name))e.removeAttribute(a.name);});
  doc.body.setAttribute('data-pos396-paper','');
  const style=doc.createElement('style');style.textContent='*{box-sizing:border-box}body{margin:0;overflow-wrap:anywhere}table{max-width:100%}thead{display:table-header-group}@media print{button,.actions,.inv-actions{display:none!important}}';doc.head.appendChild(style);
  present('<!doctype html>'+doc.documentElement.outerHTML,doc.querySelector('h1,h2,h3')?.textContent||doc.title||'التقرير');
 };"""
replace(a,b)
# Replace the popup creation only inside known report functions, preserving invoice/Bluetooth paths.
starts=['window.printCustomerViability=function', 'window.pos234PrintCurrent=function', 'window.pos323PrintStatement=function', 'function printWindow(title,body)', 'function printCustomerViability()', 'function printStatement(', 'function printCashStatement()', 'function printAccountantReport()', 'function pos100PrintCurrentReport()', 'window.pos237PrintProducts=function', 'window.pos383PrintAccuracy=function', 'window.pos443PrintVoucherBook=function', 'window.pos7InvReportPrint=function', 'window.pos783PrintMenuReport=function', 'window.pos324Print=function', 'window.pos171PrintExpenses=function']
for start in starts:
 i=s.index(start);m=re.search(r'window\.open\(([\'\"])\1,\s*([\'\"])_blank\2\)',s[i:]);assert m and m.start()<6000,start
 x=i+m.start();y=i+m.end();s=s[:x]+'window.pos414ReportWindow()'+s[y:]
s+='\n<style id="pos7-r414-ui-style">\n'+(base/'ui.css').read_text()+'\n</style>\n<script id="pos7-r414-ui">\n'+(base/'ui.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';g.write_text(g.read_text().replace('485.7.229-r412-tab1','485.7.229-r414-tab1'))
