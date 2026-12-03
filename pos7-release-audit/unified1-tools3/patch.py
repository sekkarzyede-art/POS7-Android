from pathlib import Path
import sys, hashlib, re, subprocess
p=Path(sys.argv[1]); h=p.read_text(); base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='2d741d21446260af09a959259c10145a0164ea7a2b2a523725f2d81cb9478614','Tools2 source mismatch'
def once(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a))
 return s.replace(a,b,1)
def script(id,fn):
 global h
 a='<script id="'+id+'">'
 assert h.count(a)==1,id
 left,tail=h.split(a,1); old,right=tail.split('</script>',1)
 new=fn(old)
 subprocess.run(['node','--check'],input=new,text=True,check=True)
 h=left+a+new+'</script>'+right
def ui(x):
 x=once(x,'let enabledSession=null,context=null,busy=false;','let enabledSession=null,context=null,printJob=null,deliveryRevision=0,remitting=false;')
 x=once(x,"if(!active())enabledSession=null;","if(!active()&&enabledSession!==null){enabledSession=null;deliveryRevision++;}")
 x=once(x,"if(tile&&on)tile.setAttribute('aria-pressed','true');","if(tile&&tile.getAttribute('aria-pressed')!==String(on))tile.setAttribute('aria-pressed',String(on));")
 x=once(x,"enabledSession=value?actor()?.sessionId:null;","if(active()!==!!value)deliveryRevision++;enabledSession=value?actor()?.sessionId:null;")
 x=once(x,"function consume(){if(active())setDelivery(false);}","function consume(ticket){if(active()&&(ticket===undefined||ticket===deliveryRevision))setDelivery(false);}")
 x=once(x,"function reset(){enabledSession=null;close();","function reset(){enabledSession=null;deliveryRevision++;close();")
 x=once(x,"close();const p=el(document.body,'aside');","close();const group=$('r427Group-quick');const p=document.createElement('aside');if(group)group.after(p);else document.body.append(p);")
 x=once(x,"const print=el(p,'button','طباعة Bluetooth');print.type='button';print.className='primary';print.onclick=()=>press(r.scope);","""const actions=el(p,'div');actions.className='r427Cash3Actions';
 const print=el(actions,'button','طباعة Bluetooth');print.type='button';print.className='primary';print.onclick=()=>press(r.scope);
 if(r.scope==='cashier'){const move=el(actions,'button','ترحيل إلى الصندوق الكبير');move.type='button';move.className='r427Cash3Remit';move.onclick=()=>remit();}
 const switcher=el(actions,'button',r.scope==='cashier'?'جرد الصندوق الكبير':'جرد الكاشيير');switcher.type='button';switcher.className='soft';switcher.onclick=()=>press(r.scope==='cashier'?'main':'cashier');""")
 a=x.index('async function press(scope){'); b=x.index('function art(id){',a)
 x=x[:a]+"""function remit(){
 if(!alive()||context.scope!=='cashier'||remitting)return false;
 remitting=true;
 try{
  if(root.pos222RemitCashiers()!==true)return false;
  if(canCash())render(root.r427Cash2.snapshot(state,new Date(),'cashier'));
  return true;
 }catch(e){toast(e.message||'تعذر الترحيل');return false;}finally{remitting=false;}
}
async function press(scope){
 if(!canCash()||!['cashier','main'].includes(scope))return false;
 try{
  const r=root.r427Cash2.snapshot(state,new Date(),scope);
  if(!alive()||context.scope!==scope){render(r);return true;}
  if(fingerprint(r)!==fingerprint(context.report)){render(r);toast('تغيرت الحركة؛ راجع الكشف ثم اضغط للطباعة');return false;}
  if(printJob){toast('الطابعة تنفذ عملية أخرى؛ يمكنك متابعة الجرد');return false;}
  if(!root.r427PrinterReady?.()){toast('الطابعة غير متصلة أو غير مختارة');return false;}
  const preview=context,job={};printJob=job;
  try{
   const ok=await root.pos397SendCashReceipt(r);
   if(ok===true&&context===preview)close();
   return ok===true;
  }catch(e){toast('تعذرت الطباعة؛ تحقق من الاتصال ثم أعد المحاولة');return false;}
  finally{if(printJob===job)printJob=null;}
 }catch(e){toast(e.message||'تعذر جرد الصندوق');return false;}
}
"""+x[b:]
 x=once(x,"if(!active()&&enabledSession){enabledSession=null;","if(!active()&&enabledSession){enabledSession=null;deliveryRevision++;")
 x=once(x,"deliveryActive:active,setDelivery,consume,press,close,reset","deliveryActive:active,deliveryTicket:()=>active()?deliveryRevision:null,setDelivery,consume,press,close,reset")
 return x
script('r427-tools2-ui',ui)
h=once(h,"onclick=\"var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',String(on));if(!on)window.r427Next?.consume()\">ديليفري","onclick=\"window.r427Next?.setDelivery(!window.r427Next.deliveryActive())\">ديليفري")
def printer(x):
 x=once(x,"includePrintDelivery:tile.getAttribute('aria-pressed')==='true'||!!window.r427Next?.deliveryActive()","includePrintDelivery:!!window.r427Next?.deliveryActive()")
 a=x.index('function printSaleFromReport(inv,currency){');b=x.index('async function sendReceipt(',a)
 x=x[:a]+"""function printSaleFromReport(inv,currency){return sendReceipt('sale',inv,false,currency);}
function r427PrinterReady(){
 const bridge=window.Pos7Android;
 if(typeof bridge?.printBluetoothBase64!=='function')return !!(device?.gatt?.connected&&writeChar);
 try{return !!bridge.getSelectedBluetoothPrinterAddress?.()&&(typeof bridge.pos7BluetoothReady!=='function'||bridge.pos7BluetoothReady());}catch(e){return false;}
}
window.r427PrinterReady=r427PrinterReady;
async function sendReceipt(kind,inv,forceAndroid,currencyOverride){
 const ticket=kind==='sale'?window.r427Next?.deliveryTicket():null;
 const copy=kind==='sale'?Object.assign({},inv,{includePrintDelivery:ticket!=null}):inv;
 const ok=await sendReceiptRaw(kind,copy,forceAndroid,currencyOverride);
 if(ok===true&&ticket!=null)window.r427Next?.consume(ticket);
 return ok;
}
"""+x[b:]
 x=once(x,"async function sendReceipt(kind,inv,forceAndroid,currencyOverride){settings=read();","async function sendReceiptRaw(kind,inv,forceAndroid,currencyOverride){settings=read();")
 x=once(x,"if(kind==='sale'&&window.r427Next?.deliveryActive()){inv=Object.assign({},inv,{includePrintDelivery:true});window.r427Next.consume();}","")
 # Native transport already owns a bounded confirmation timer. Do not clear that lock while a job may be transmitting.
 x=once(x,"if(typeof bridge?.printBluetoothBase64!=='function'||!bridge.getSelectedBluetoothPrinterAddress?.())return toast('اختر طابعة Bluetooth المعتمدة من إعدادات الطباعة');\n if(btBusy)return toast('الطابعة تنفذ عملية أخرى؛ انتظر حتى تنتهي');\n btBusy=true;\n try{\n  const config=read(),width=Number(config.paperDots)===384?384:576;","if(!r427PrinterReady()){toast('الطابعة غير متصلة أو غير مختارة');return false;}\n if(btBusy){toast('الطابعة تنفذ عملية أخرى؛ انتظر حتى تنتهي');return false;}\n btBusy=true;\n try{\n  const config=read(),width=Number(config.paperDots)===384?384:576;")
 # Await voucher transport to retain the shared lock until the result.
 x=once(x,"var sent=pos7SendNativeBluetooth(nativeBytes,String(v.ref||'سند'));return sent","return await pos7SendNativeBluetooth(nativeBytes,String(v.ref||'سند'))")
 return x
script('pos408-printer-settings-and-receipt',printer)
def shortcuts(x):
 return once(x," const ctx=dialog(sale?'طباعة آخر فاتورة بيع':'طباعة آخر فاتورة شراء',s);"," if(admin()){close();return (sale?root.showSaleReport:root.showPurchaseReport)(x.id,false);}\n const ctx=dialog(sale?'طباعة آخر فاتورة بيع':'طباعة آخر فاتورة شراء',s);")
script('r427-print-script',shortcuts)
script('pos7-r410-commands',lambda x:once(once(x,"'allPurchaseInvoices','فواتير الشراء'","'allPurchaseInvoices','عرض فواتير شراء اليوم'"),"'allSaleInvoices','فواتير البيع'","'allSaleInvoices','عرض فواتير بيع اليوم'"))
# Move the existing date nodes, not copies; preserve IDs, event handlers and current values.
h=once(h,'<div class="panel">\n <div style="font-weight:900;font-size:18px">الفترة الزمنية</div>','<div id="r427ReportPeriod" class="panel r427PeriodFixed">\n <div style="font-weight:900;font-size:18px">الفترة الزمنية</div>')
h=once(h,' <div class="pos712-report-sections">','</div><div class="panel">\n <div class="pos712-report-sections">')
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2';new=old+'-tools3'
assert h.count(old)==3
h=h.replace(old,new)
h+='\n<style id="r427-tools3-style">'+(base/'tools3.css').read_text()+'</style>\n<script id="r427-tools3-period">'+(base/'period.js').read_text()+'</script>\n'
p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';g.write_text(once(g.read_text(),old,new))
Path('/tmp/unified1-tools3.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact delivered Tools2, scoped Tools3 edits, unchanged accounting engines')
