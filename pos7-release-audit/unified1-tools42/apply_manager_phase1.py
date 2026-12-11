from pathlib import Path
import hashlib,json,re,subprocess,sys
p=Path(sys.argv[1]);raw=p.read_bytes();h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest()=='170ea835050ffec40a6891f644bbcd2e5904d107b1db6930553d6ffe52c08662','Expected exact V42.2'
a=h.index('<script id="pos39-manager-readonly">');b=h.index('</script>',a);s=h[a:b];k=s.index('const markup=')+len('const markup=');frame,n=json.JSONDecoder().raw_decode(s[k:])
def rep(old,new):
 global frame
 assert frame.count(old)==1,(old[:90],frame.count(old))
 frame=frame.replace(old,new,1)
# Keep original full-period totals and accounting untouched; add comparison on equal recorded days only.
rep('const evaluate40=(d,o)=>{const r=evaluate(d,o);r.performance40=perfMetrics(d,r);r.history40=historyMetrics(d,r);return r};', '''const evaluate40=(d,o)=>{const r=evaluate(d,o);r.performance40=perfMetrics(d,r);r.history40=historyMetrics(d,r);
 const comparison=r.old.coverage?{days:30,old:r.old,now:r.now}:r.matched;
 r.customerComparison=comparison?{days:comparison.days,oldFrom:comparison.old.from,oldTo:comparison.old.to,nowFrom:comparison.now.from,nowTo:comparison.now.to}:null;
 const by=grouping(d.sales,x=>x.customer);
 for(const c of r.customers){const ls=by.get(c.name)||[],value=p=>sum(ls.filter(x=>x.date>=p.from&&x.date<=p.to),x=>x.revenue);c.compareOld=comparison?value(comparison.old):null;c.compareNow=comparison?value(comparison.now):null;c.compareGrowth=diff(c.compareNow,c.compareOld);c.compareRatio=ratio(c.compareNow,c.compareOld);}
 const parts=[r.unknown.now.profit,r.excluded.now.profit,...r.suppliers.map(x=>x.now.profit)];const known=r.suppliers.every(x=>F(x.now.profit))?sum(r.suppliers,x=>x.now.profit):null;
 r.supplierProfitBreakdown={known,unknown:r.unknown.now.profit,excluded:r.excluded.now.profit,total:r.now.profit,difference:parts.every(F)&&F(r.now.profit)?r.now.profit-sum(parts):null};return r;};''')
rep('m(\'حصة الشراء/المبيعات\',pct(share))','m(sup?\'حصة المورد من مشتريات المتجر\':\'حصة الزبون من مبيعات المتجر\',pct(share))')
rep("m('حصة الربح من الإجمالي',pct(x.profitShare),'green')","m('حصة الربح من إجمالي ربح البيع',pct(x.profitShare),'green')")
rep("m('نسبة السحب للفترة السابقة',pct(x.withdrawal),'blue')+m('نمو السحب',pct(x.growth),tone(x.growth))", "m('مشتريات الفترة المقارنة السابقة',money(x.compareOld))+m('مشتريات الفترة المقارنة الحالية',money(x.compareNow))+m('السحب الحالي ÷ السابق',pct(x.compareRatio),'blue')+m('نمو السحب (قيمة الشراء)',pct(x.compareGrowth),tone(x.compareGrowth))")
rep('<small>تصنيفات لم يشتر منها في الفترة:', '<small>${r.customerComparison?esc(`المقارنة: ${r.customerComparison.days} يومًا | ${r.customerComparison.oldFrom} — ${r.customerComparison.oldTo} مقابل ${r.customerComparison.nowFrom} — ${r.customerComparison.nowTo}. النمو = (الحالي − السابق) ÷ السابق. إذا كان السابق صفرًا أو سالبًا، لا تحسب نسبة النمو. `):\'لا توجد فترة مقارنة صالحة. \'}تصنيفات لم يشتر منها في الفترة:')
rep('up=r.old.coverage?rows.filter(x=>x.growth>.1):[],down=r.old.coverage?rows.filter(x=>x.growth<-.1):[]','up=r.customerComparison?rows.filter(x=>F(x.compareGrowth)&&x.compareGrowth>.1):[],down=r.customerComparison?rows.filter(x=>F(x.compareGrowth)&&x.compareGrowth<-.1):[]')
rep("tile('up','ارتفاع الشراء',r.old.coverage?num(up.length):'غير متاح','مقارنة مكتملة','green'),tile('down','تراجع الشراء',r.old.coverage?num(down.length):'غير متاح','مقارنة مكتملة','red')", "tile('up','ارتفاع قيمة الشراء',r.customerComparison?num(up.length):'غير متاح',r.customerComparison?'أكثر من 10% · '+r.customerComparison.days+' يومًا متساوية':'لا مقارنة صالحة','green'),tile('down','تراجع قيمة الشراء',r.customerComparison?num(down.length):'غير متاح',r.customerComparison?'أكثر من 10% · '+r.customerComparison.days+' يومًا متساوية':'لا مقارنة صالحة','red')")
rep('ترتيب الأهمية تجريبي، ويظهر مقام كل نسبة بوضوح.', 'ترتيب الأهمية تجريبي. حصة المبيعات = صافي مبيعات الزبون ÷ صافي مبيعات المتجر. حصة الربح = ربح الزبون ÷ إجمالي ربح البيع قبل المصروفات. نمو السحب يقارن قيمة الشراء، وليس عدد القطع أو الطلب الحقيقي.')
rep('ترتيب الأهمية الجزئي يستخدم المعايير التجارية الأربعة فقط؛ متوسط مخزون المورد التاريخي غير متاح.', 'ترتيب الأهمية الجزئي يستخدم المعايير التجارية الأربعة فقط؛ متوسط مخزون المورد التاريخي غير متاح. حصة الشراء = صافي الشراء من المورد ÷ صافي مشتريات المتجر. حصة الربح = الربح المنسوب للمورد ÷ إجمالي ربح البيع قبل المصروفات.')
rep("panel('تحليل فرق إجمالي الأرباح'", "panel('تفسير تغير الربح وإسناده للأصناف'")
rep("metric('مورد غير معروف — أرباح متفرقات',money(r.unknown.now.profit),'gray'),metric('مستبعد من تحليل الأصناف والموردين',money(r.excluded.now.profit),'gray')", "metric('ربح منسوب للموردين المعروفين',money(r.supplierProfitBreakdown.known),'green','يشمل الربح الموثق والتقديري، وليس صافي الربح بعد المصروفات.'),metric('مورد غير معروف — أرباح متفرقات',money(r.unknown.now.profit),'gray'),metric('مستبعد من تحليل الأصناف والموردين',money(r.excluded.now.profit),'gray'),metric('فرق مطابقة إسناد الربح',money(r.supplierProfitBreakdown.difference),F(r.supplierProfitBreakdown.difference)&&Math.abs(r.supplierProfitBreakdown.difference)<.01?'green':'amber','فرق إجمالي الربح عن مجموع الربح المنسوب والمتفرقات والمستبعد؛ ليس ربحًا إضافيًا.')")
rep("tile('out','أصناف نافدة كانت مربحة'", "tile('out','تأثير فقدان الصنف أو توفره'")
rep("'مراجعة حاجة الشراء','amber'),tile('slow'", "'ربح تاريخي لأصناف نافدة؛ ليس خسارة مؤكدة','amber'),tile('slow'")
rep('هذه تواريخ بداية السجل الموجود، وليست إثباتًا لتاريخ تأسيس المتجر.', 'التاريخ المرجعي الإداري المعتمد: 05/10/2026. هذه تواريخ أول الحركات الموجودة، وليست إثباتًا لتاريخ تأسيس المتجر. لا تُعد الأيام قبل أول حركة أيامًا مكتملة بلا نشاط.')
encoded=json.dumps(frame,ensure_ascii=False).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029');s=s[:k]+encoded+s[k+n:]
subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True)
for code in re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',frame,re.S):subprocess.run(['node','--check'],input=code,text=True,check=True)
h=h[:a]+s+h[b:];p.write_bytes(h.encode());print(hashlib.sha256(p.read_bytes()).hexdigest())
