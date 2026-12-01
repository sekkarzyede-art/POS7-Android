from pathlib import Path
import sys,hashlib,re
p=Path(sys.argv[1]);raw=p.read_bytes();assert hashlib.sha256(raw).hexdigest()=='b1074136238d47eda63efc2f0465aa1f1170cd69385b6b7a01a4cb51b285bc0d'
s=raw.decode();d=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
for a,b in [('485.7.229-r426-tab2','485.7.229-r427-tab2'),("VERSION='R426'","VERSION='R427'"),('المتقدم — R426','المتقدم — R427'),("badge.textContent='R426'","badge.textContent='R427'"),('إصدار البرنامج R426','إصدار البرنامج R427')]:one(a,b)
# Only report popup sites; leave three invoice fallbacks and obsolete overridden function unchanged.
idx=0
def popup(m):
 global idx
 i=idx;idx+=1
 return m.group() if i in (0,3,4,8) else 'window.pos427OpenReportPreview()'
s=re.sub(r'window\.open\(([\'\"])\1,([\'\"])_blank\2\)',popup,s);assert idx==24
one("function scrollToOptions(){var panel=document.querySelector('#queries>.panel');if(panel)panel.scrollIntoView({behavior:'smooth',block:'start'});else window.scrollTo({top:0,behavior:'smooth'})}","function scrollToOptions(){window.pos427Home()}")
one('function goBack(){var page=activePage();if(!page)return;if(page.id==="queries"&&typeof window.pos486BackToReportChoices==="function"){window.pos486BackToReportChoices();return}var back=page.querySelector(".topbar .back,button.back");if(back){back.click();return}if(typeof window.openPage==="function")window.openPage("home")}','function goBack(){window.pos427Home()}')
one('var reportPages={queries:1,','var reportPages={customerDetails:1,supplierDetails:1,pos315CustomerQueries:1,queries:1,')
one('function printReport(){var page=activePage();if(!page)return;', 'function printReport(){var page=activePage();if(!page)return;if(page.id==="customerDetails")return printCustomerStatement();if(page.id==="supplierDetails")return printSupplierStatement();if(page.id==="cashStatementPage")return printCashStatement();')
one('"cash286Paper","reportsHub","pos406Result"','"cash286Paper","reportsHub","pos315Result","pos406Result"')
# Existing page-navigation buttons, not local transaction/cancel operations.
s,n=re.subn(r'(<button[^>]*class="back"[^>]*onclick=")(?:openPage\(\'(?:stock|customers|suppliers|cashbox)\'\)|renderQueries\(\))(">)[^<]*(</button>)',r'\1pos427Home()\2← الرئيسية\3',s);assert n==7,n
one("window.Pos7Android.printHtml(html,'كشف مصاريف الفترة');return","window.pos427ShowPrintPreview(html);return")
s+='\n<style id="pos7-r427-nav-style">\n'+(d/'nav.css').read_text()+'\n</style>\n<script id="pos7-r427-nav">\n'+(d/'nav.js').read_text()+'\n</script>\n'
p.write_text(s)
assert hashlib.sha256(p.read_bytes()).hexdigest()=='a8b21d16d543d2c84ff31bdfc529867053064b2e495c8a975c418cfe4ee3bea7'
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r426-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r427-tab2'"));Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('R427 sha256',hashlib.sha256(p.read_bytes()).hexdigest())
