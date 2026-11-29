from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);s=p.read_text()
assert s.count('id="pos7-r409-commands"')==1 and 'id="pos7-r410-commands"' not in s
def replace(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b,1)
for a,b in [('485.7.229-r409-tab2','485.7.229-r410-tab2'),("VERSION='R409'","VERSION='R410'"),('المتقدم — R409','المتقدم — R410')]:replace(a,b)
# Reuse original USD net profit summary, including the existing treatment of returns and expenses.
replace('function renderExpenseReport(){','window.pos410NetSummary=netSummary;\nfunction renderExpenseReport(){')
replace("var m={'store-items':","var m={'profit-period-day':'صافي الربح اليومي','profit-period-month':'صافي الربح الشهري','profit-period-year':'صافي الربح السنوي','store-items':")
replace("var x=custom.type;if(x.indexOf('cmp-')","var x=custom.type;if(x.indexOf('profit-period-')===0)return window.pos410NetSummary(range());if(x.indexOf('cmp-')")
# Two additional comparison routes use the existing sales aggregate and stock data.
replace("'cmp-product-active':'الأصناف النشطة'","'cmp-product-active':'الأصناف النشطة','cmp-product-best-sold':'الأصناف الأكثر بيعاً','cmp-product-dormant':'الأصناف الجامدة'")
replace("||type==='cmp-product-active'){","||type==='cmp-product-active'||type==='cmp-product-best-sold'||type==='cmp-product-dormant'){")
replace("if(type==='cmp-product-active')rows=rows.filter","if(type==='cmp-product-dormant')rows=rows.filter(function(x){return x.stock>0&&x.qty===0}).sort(function(a,b){return b.stock-a.stock});if(type==='cmp-product-active'||type==='cmp-product-best-sold')rows=rows.filter")
# Ensure the selected profit report is printed even if an older product-movement preview remains populated.
replace('if(current&&box&&box.innerHTML.trim()){var w=window.open','if(current&&box&&box.innerHTML.trim()&&!String(window._pos712CurrentReport?.type||"").startsWith("profit-period-")){var w=window.open')
for token in ['pos751OpenQuickExpense','pos751-quick-expenses','function reportTotals(r)','function netSummary(r)','window.pos712Run=function','window.pos712Print=function','window.pos713CompareRender=function','id="reportFrom"','id="reportTo"']:
    assert token in s,token
s+='\n<style>#r410Row{border-top:1px solid #dce4ec;margin-top:8px;padding-top:12px!important}</style>\n<script id="pos7-r410-commands">\n'+(Path(__file__).parent/'row.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
    g=p.parents[3]/'build.gradle';raw=g.read_text()
    old="versionName '485.7.229-r409-tab2'"
    assert raw.count(old)==1
    g.write_text(raw.replace(old,"versionName '485.7.229-r410-tab2'",1))
    Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
