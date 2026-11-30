from pathlib import Path
import sys, hashlib, base64, io, re
from PIL import Image
p=Path(sys.argv[1]);raw=p.read_bytes();s=raw.decode();src=Path(__file__).parent
assert hashlib.sha256(raw).hexdigest()=='dd4556a194386a81b60a343e21d5b00ef69a2c50de1cc5b16263d9ec0382bfff'
def put(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a))
 s=s.replace(a,b,1)
def block(a,b,fn):
 global s
 i=s.index(a);j=s.index(b,i+len(a));s=s[:i]+fn(s[i:j])+s[j:]
for a,b in [('485.7.229-r415-tab2','485.7.229-r416-tab2'),("VERSION='R415'","VERSION='R416'"),('المتقدم — R415','المتقدم — R416')]:put(a,b)
# Display branding only, never change cloud store identifiers, printer settings or existing data.
s=s.replace('متجر المتجر الثاني','المتجر')
s=s.replace('المتجر <small style="font-size:11px">مبيع جملة ومفرق</small>','المتجر')
put("var fixedBrandText='المتجر مبيع جملة ومفرق';","var fixedBrandText='المتجر';")
put("var fixedTitle='المتجر — مبيع جملة ومفرق';","var fixedTitle='المتجر';")
put('<title>المتجر — v485.7.197</title>','<title>المتجر</title>')
put("document.title='المتجر — v'+window.POS7_APP_VERSION;","document.title='المتجر';")
# Local calendar date is the transaction date; true creation time remains separate.
put('<head><script id="pos7-r314-boot-profiler">','<head><script id="pos7-r416-date-helpers">\n'+(src/'dates.js').read_text()+'</script><script id="pos7-r314-boot-profiler">')
for rows,id in [('pos163PayRows','pos416CustomerDate'),('pos168SupplierPayRows','pos416SupplierDate')]:
 tag='<div id="'+rows+'"></div>'
 put(tag,'<label for="'+id+'">تاريخ السند</label><input type="date" id="'+id+'" value="\'+pos416Today()+\'" max="\'+pos416Today()+\'" required>'+tag)
put('window.pos7AllocateCustomerReceipt=function(customer,amountUSD){','window.pos7AllocateCustomerReceipt=function(customer,amountUSD,date){')
put('.filter(x=>x.customer===customer&&invoiceDebtUSD(x)>0).sort','.filter(x=>x.customer===customer&&invoiceDebtUSD(x)>0&&(!date||Date.parse(x.date)<=Date.parse(date))).sort')
def cust(h):
 h=h.replace('function commit(ps){','function commit(ps,date){',1).replace('let date=new Date().toISOString(),ref=','let createdAt=new Date().toISOString(),ref=',1)
 h=h.replace('pos7AllocateCustomerReceipt(selectedCustomer,amountUSD)','pos7AllocateCustomerReceipt(selectedCustomer,amountUSD,date)',1)
 h=h.replace('ref,date,allocations:','ref,date,createdAt,allocations:',1)
 h=h.replace("showConfirm('تأكيد","const date=pos416ReadDate('pos416CustomerDate');if(!date)return;showConfirm('تأكيد").replace('()=>commit(ps)','()=>commit(ps,date)')
 assert h.count("pos416ReadDate('pos416CustomerDate')")==2 and h.count('()=>commit(ps,date)')==2
 return h
block('  function commit(ps){\n    if(!selectedCustomer)','  window.cancelCustomerReceipt=',cust)
put('function allocate(amountUSD){let left=amountUSD,out=[];(state.purchases||[]).filter(x=>x.supplier===selectedSupplier)', 'function allocate(amountUSD,date){let left=amountUSD,out=[];(state.purchases||[]).filter(x=>x.supplier===selectedSupplier&&(!date||Date.parse(x.date)<=Date.parse(date)))')
def supplier(h):
 h=h.replace('function commit(ps){','function commit(ps,date){',1).replace('let date=new Date().toISOString(),ref=','let createdAt=new Date().toISOString(),ref=',1)
 h=h.replace('al=allocate(t);','al=allocate(t,date);',1).replace("date,ref,voucherType:","date,createdAt,ref,voucherType:",1)
 h=h.replace('if(!confirm(confirmText',"const date=pos416ReadDate('pos416SupplierDate');if(!date)return;if(!confirm(confirmText").replace('commit(ps)}','commit(ps,date)}')
 assert h.count("pos416ReadDate('pos416SupplierDate')")==2 and h.count('commit(ps,date)}')==2
 return h
block('  function commit(ps){let balance=balanceUSD()','  window.cancelSupplierPayment=',supplier)
def quick(h):
 h=h.replace('function allocate(p){','function allocate(p,date){',1).replace('if(!inv||take<=0)continue;','if(!inv||take<=0||(date&&!(Date.parse(inv.date)<=Date.parse(date))))continue;',1)
 h=h.replace('function commit(p){','function commit(p,day){',1).replace(' const ok=T.run(',' const date=pos416VoucherDate(day),createdAt=new Date().toISOString();\n const ok=T.run(',1)
 h=h.replace('const date=new Date().toISOString(),part=','const part=',1).replace('al=allocate(p);','al=allocate(p,date);',1).replace('[key(p.k)]:p.name,date,amount:','[key(p.k)]:p.name,date,createdAt,amount:',1)
 assert 'pos416VoucherDate(day)' in h and 'al=allocate(p,date)' in h
 return h
block('function allocate(p){const remaining=E.debts','window.POS7R370Quick=',quick)
put("select.value=k==='customer'?'cashier_usd':'main_usd';el(pay,'label','مبلغ الدفعة بعملة الصندوق');","select.value=k==='customer'?'cashier_usd':'main_usd';const dl=el(pay,'label','تاريخ السند');dl.htmlFor='pos416QuickDate';const day=el(pay,'input');day.type='date';day.id='pos416QuickDate';day.required=true;pos416RefreshDate(day.id,true);el(pay,'label','مبلغ الدفعة بعملة الصندوق');")
put('const p=quote(k,name,select.value,input.value,full);if(full)',"const selectedDay=pos416SelectedDay('pos416QuickDate');const p=quote(k,name,select.value,input.value,full);if(full)")
put("+p.currency+'\\nالرصيد بعد العملية:", "+p.currency+'\\nتاريخ السند: '+selectedDay+'\\nالرصيد بعد العملية:")
put('const v=commit(p);if(!v){done=false;return}d.close();','const v=commit(p,selectedDay);if(!v){done=false;return}d.close();')
# Existing debts-payment modal also receives the local-date field.
put('<label>المبلغ<input id="pos318Amt"','<label>تاريخ السند<input id="pos416DebtDate" type="date" required></label><label>المبلغ<input id="pos318Amt"')
block('window.pos318Save=function(){','const prev=window.pos315Report;',lambda h:h.replace('let ref="RCV-"+String(Date.now()).slice(-6),date=new Date().toISOString();','const date=pos416ReadDate("pos416DebtDate");if(!date)return;let ref="RCV-"+String(Date.now()).slice(-6),createdAt=new Date().toISOString();',1))
put('let rec={id:Date.now(),ref,date,customer:who,','let rec={id:Date.now(),ref,date,createdAt,customer:who,')
# Reuse the proven printer code from Tab1, with one copy and paced report transport.
put('function pos7SendNativeBluetooth(bytes,jobName){','function pos7SendNativeBluetooth(bytes,jobName,singleCopy){')
put('var copies=Math.min(5,Math.max(1,Math.round(N(read().copies)||1))),all=','var copies=singleCopy?1:Math.min(5,Math.max(1,Math.round(N(read().copies)||1))),all=')
put("setStatus('جارٍ إرسال الفاتورة إلى '+","setStatus((String(jobName||'').startsWith('balance-report:')?'جارٍ إرسال التقرير إلى ':'جارٍ إرسال الفاتورة إلى ')+")
put('},60000)}catch(e){nativePrintResolver=null;',"},String(jobName||'').startsWith('balance-report:')?Math.max(60000,25000+Math.ceil(all.length/256)*12):60000)}catch(e){nativePrintResolver=null;")
put('window.pos408GetSettings=read;', (src/'thermal.js').read_text()+'\nwindow.pos408GetSettings=read;')
# New shortcut icons from the supplied artwork. All labels remain actual Arabic text.
folder=p.parent/'r413-icons';assert len(list(folder.glob('*.webp')))==79
raw=base64.b64decode((src/'icons.webp.b64').read_text().strip(),validate=True);assert len(raw)==4274
im=Image.open(io.BytesIO(raw));im.load();assert im.size==(360,90)
for i,id in enumerate(['dailyCashPrint','supplierBalancesPrint','customerBalancesPrint']):
 f=folder/(id+'.webp');assert not f.exists()
 im.crop((i*120,0,(i+1)*120,90)).resize((176,132),Image.Resampling.LANCZOS).save(f,'WEBP',quality=86,method=6)
assert len(list(folder.glob('*.webp')))==82
put('<script id="pos7-r413-command-interaction">',(src/'reports.html').read_text()+'\n<style id="pos7-r416-blue">\n'+(src/'blue.css').read_text()+'</style>\n<script id="pos7-r416-dates">\n'+(src/'dates-init.js').read_text()+'</script>\n<script id="pos7-r416-reports">\n'+(src/'row.js').read_text()+'</script>\n<script id="pos7-r413-command-interaction">')
put('if(buttons.length!==79)return;','if(buttons.length!==82)return;')
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r415-tab2'";assert v.count(a)==1
 g.write_text(v.replace(a,"versionName '485.7.229-r416-tab2'",1))
 java=p.parent.parent/'java/com/sokkarzeyedeh/pos7/MainActivity.java';j=java.read_text()
 start=j.index('                // امنح اتصال SPP')
 end=j.index('                // لا توجد إشارة اكتمال ورقي',start)
 original=j[start:end]
 j=j[:start]+'''                if (jobName != null && jobName.startsWith("balance-report:")) {
                    Pos7ReportTransport.send(socket.getOutputStream(), bytes, Thread::sleep);
                } else {
'''+original+'''                }
'''+j[end:]
 java.write_text(j)
 (java.parent/'Pos7ReportTransport.java').write_text((src/'Pos7ReportTransport.java').read_text())
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
