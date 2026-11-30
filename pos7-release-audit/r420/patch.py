from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='93162ced7d428d59fb363a05f8a19715d4a21003803c71cc845221a46795ef59'
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:80],s.count(a))
 s=s.replace(a,b,1)
for a,b in [('485.7.229-r419-tab2','485.7.229-r420-tab2'),("VERSION='R419'","VERSION='R420'"),('المتقدم — R419','المتقدم — R420')]:rep(a,b)
# Reuse existing command permission gates and single-click dispatcher.
for a,b in [("()=>pos162Share()","()=>window.pos420ShareBackup()"),("()=>printer('pos408PrintUSD')","()=>window.pos420TogglePrintCurrency()"),("()=>saleSetting('saleCreditSetting')","()=>window.pos420ToggleSale('allowCredit')"),("()=>saleSetting('pos744AllowBelowCost')","()=>window.pos420ToggleSale('belowCost')"),("()=>saleSetting('pos486EditPrice')","()=>window.pos420ToggleSale('allowPriceEdit')"),("()=>saleSetting('pos486ShowDate')","()=>window.pos420ToggleSale('showSaleDate')")]:rep(a,b)
# In printer closure: retain the existing saved settings, changing only currency.
rep('window.pos408SelectCurrency=function(cur)', '''window.pos420SetPrintCurrency=function(cur){
 if(!['USD','LBP'].includes(cur))return false;
 try{
  var next=JSON.parse(localStorage.getItem(KEY)||'{}');
  next.currency=cur;
  localStorage.setItem(KEY,JSON.stringify(next));
  if(settings)settings.currency=cur;
  el('pos408PrintUSD').checked=cur==='USD';el('pos408PrintLBP').checked=cur==='LBP';
  return true;
 }catch(e){toast('تعذر حفظ عملة الطباعة');return false}
};
window.pos408SelectCurrency=function(cur)''')
# In sale settings closure, reuse the same enforcement and render hooks, preserving other fields.
rep('  window.editSaleItemPrice=function(id){var c=settings()', '''  window.pos420SetSaleFlag=function(key,value){
    if(!['allowCredit','allowPriceEdit','showSaleDate'].includes(key))return false;
    try{var raw=JSON.parse(localStorage.getItem(STORE)||'{}');raw[key]=!!value;localStorage.setItem(STORE,JSON.stringify(raw))}
    catch(e){toast('تعذر حفظ إعدادات البيع');return false}
    if(key==='allowCredit'&&!value&&typeof salePaymentType!=='undefined'&&salePaymentType==='credit'&&typeof setSalePaymentType==='function')setSalePaymentType('cash');
    pos7RenderSaleSettings();if(typeof renderCart==='function')renderCart();return true;
  };
  window.editSaleItemPrice=function(id){var c=settings()''')
d=Path(__file__).parent
s+='\n<style id="pos7-r420-direct-style">\n'+(d/'direct.css').read_text()+'\n</style>\n<script id="pos7-r420-direct-settings">\n'+(d/'direct.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r419-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r420-tab2'"))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
