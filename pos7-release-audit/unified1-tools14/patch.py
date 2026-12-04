from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);h=p.read_text();d=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='135fbca48ea10802f4ecd27dfb8382f31a3ecb6b36ef4b48300fe982821ff0cb','Exact delivered Tools13 required'
def once(a,b):
 global h
 assert h.count(a)==1,(a[:100],h.count(a))
 h=h.replace(a,b,1)
# Read the canonical owner cash calculation only, not the expensive profit/receivable summary.
# The function is not exposed to a non-manager, and does not post or save.
once('window.pos7OwnerAccess={summary:function(){','window.r427WalletCash14=function(){if(window.v250CurrentActor?.()?.userId!=="USR-SUPER-1")throw Error("لا توجد صلاحية");return {usd:walletBalance("USD"),lbp:walletBalance("LBP")}};\nwindow.pos7OwnerAccess={summary:function(){')
once("'quickCashTotal','quickExpenses','calculator','countMain','countCashier','credit30Block'","'quickCashTotal','quickWallet','quickExpenses','calculator','countMain','countCashier','credit30Block'")
once('root.r427DebtPolicy?.mount(card);\n const buttons=', 'root.r427DebtPolicy?.mount(card);root.r427WalletQuick14?.mount(card);\n const buttons=')
once('window.r427Quick?.unmount();','window.r427Quick?.unmount();window.r427WalletQuick14?.clear();document.getElementById("r427WalletQuick14")?.remove();')
# Insert before group initialization so an already-ready document can mount the new button.
src=(d/'wallet.js').read_text()
subprocess.run(['node','--check'],input=src,text=True,check=True)
once('<script id="r427-group-script">','<script id="r427-tools14-wallet">'+src+'</script>\n<script id="r427-group-script">')
h+='\n<style id="r427-tools14-nav">'+(d/'nav.css').read_text()+'</style>\n'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9-tools10-tools11-tools12-tools13'
new=old+'-tools14'
assert h.count(old)==4
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools14.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Tools13; owner-only read-only cash shortcut and 20% additional nav height')
