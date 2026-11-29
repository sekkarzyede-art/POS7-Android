from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def put(a,b):
 global s
 assert s.count(a)==1,(a[:70],s.count(a))
 s=s.replace(a,b,1)
put("pos7SendNativeBluetooth(bytes,report.title,true)","pos7SendNativeBluetooth(bytes,'balance-report:'+report.title,true)")
put("(singleCopy?'جارٍ إرسال جرد الصندوق إلى ':'جارٍ إرسال الفاتورة إلى ')","(String(jobName||'').startsWith('balance-report:')?'جارٍ إرسال كشف الأرصدة إلى ':singleCopy?'جارٍ إرسال جرد الصندوق إلى ':'جارٍ إرسال الفاتورة إلى ')")
put("},60000)}catch(e){nativePrintResolver=null;", "},String(jobName||'').startsWith('balance-report:')?Math.max(60000,25000+Math.ceil(all.length/256)*12):60000)}catch(e){nativePrintResolver=null;")
s=s.replace('485.7.229-r405-tab1','485.7.229-r406-tab1').replace("VERSION='R405', MAX=250","VERSION='R406', MAX=250").replace('تشخيص الأداء المتقدم — R405','تشخيص الأداء المتقدم — R406')
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();assert '485.7.229-r405-tab1' in v;g.write_text(v.replace('485.7.229-r405-tab1','485.7.229-r406-tab1'))
 java=p.parent.parent/'java/com/sokkarzeyedeh/pos7/MainActivity.java';j=java.read_text()
 start=j.index('                // امنح اتصال SPP')
 end=j.index('                // لا توجد إشارة اكتمال ورقي',start)
 original=j[start:end]
 replacement='''                if (jobName != null && jobName.startsWith("balance-report:")) {
                    Pos7ReportTransport.send(socket.getOutputStream(), bytes, Thread::sleep);
                } else {
'''+original+'''                }
'''
 j=j[:start]+replacement+j[end:];java.write_text(j)
 (java.parent/'Pos7ReportTransport.java').write_text((Path(__file__).parent/'Pos7ReportTransport.java').read_text())
