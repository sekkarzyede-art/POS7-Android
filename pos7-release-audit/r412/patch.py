from pathlib import Path
import sys,hashlib,base64,re
p=Path(sys.argv[1]);s=p.read_text()
assert s.count('id="pos7-r411-commands"')==1 and 'id="pos7-r412-illustrated"' not in s
for old,new in [('485.7.229-r411-tab2','485.7.229-r412-tab2'),("VERSION='R411'","VERSION='R412'"),('المتقدم — R411','المتقدم — R412')]:
    assert s.count(old)==1,(old,s.count(old))
    s=s.replace(old,new,1)
# The sprite contains only graphics cropped from the five supplied reference images.
# The original R407–R411 button elements, text, order, onclick and permissions are untouched.
ids='sale purchase saleReturn purchaseReturn pay receive price quantity name cost stock editSupplier newProduct newCategory suppliers newSupplier supplierBalance supplierStatement customers newCustomer editCustomer customerStatement cashbox cashMovement cashAdjust cashRemit cashExchange cashLBP cashUSD cashCombined exchangeRate inventoryReports dailyCash expensesCard quickExpense reportsCard allExpenses profitMonth profitYear profitDay allPurchaseInvoices allSaleInvoices mostProfit leastProfit bestSelling dormantProducts productPhoto monthlySupplierProfit monthlyCustomerProfit monthlyProductProfit monthlyCategoryProfit monthlyInvoiceProfit profitToday profitCurrentMonth profitPreviousMonth profitWholeYear performanceMonitor productMovementMonth'.split()
assert len(ids)==len(set(ids))==58
source_ids=[]
for v in range(407,412):
    script=re.search(r'<script id="pos7-r'+str(v)+r'-commands">([\s\S]*?)</script>',s).group(1)
    actions=script.split('const actions=[',1)[1].split('\n];',1)[0]
    source_ids.extend(re.findall(r"^\s*\['([^']+)'",actions,re.M))
assert len(source_ids)==58 and set(source_ids)==set(ids),(source_ids,ids)
data=''.join((Path(__file__).parent/'commands.jpg.b64').read_text().split())
assert hashlib.sha256(base64.b64decode(data,validate=True)).hexdigest()=='a52a9d11bb77c7030295cc671d025d43a9136a2f71e730fb05da82e618b78c5e'
css=Path(__file__).with_name('style.css').read_text().replace('__SPRITE__',data)
for i,id in enumerate(ids):
    css+='\n#r407Commands button[data-command="'+id+'"]>.r407-circle{background-position:'+str((i%8)*100/7)+'% '+str((i//8)*100/7)+'%}'
s+='\n<style id="pos7-r412-illustrated">\n'+css+'\n</style>\n'
p.write_text(s)
if len(sys.argv)>2:
    g=p.parents[3]/'build.gradle';raw=g.read_text();old="versionName '485.7.229-r411-tab2'"
    assert raw.count(old)==1
    g.write_text(raw.replace(old,"versionName '485.7.229-r412-tab2'",1))
    Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
