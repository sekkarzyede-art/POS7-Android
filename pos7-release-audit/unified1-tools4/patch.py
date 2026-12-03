from pathlib import Path
import sys, hashlib, re, subprocess
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='df9568856e1872159d3d8e9339162d1e38326e4225a21a0f6f663577c2839cef','Tools3 source mismatch'
def once(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a))
 return s.replace(a,b,1)
def script(id,fn):
 global h
 a='<script id="'+id+'">'
 assert h.count(a)==1,id
 left,tail=h.split(a,1);old,right=tail.split('</script>',1);new=fn(old)
 subprocess.run(['node','--check'],input=new,text=True,check=True)
 h=left+a+new+'</script>'+right
def aging(x):
 x=once(x,"window.pos372IsCreditLocked=function(name){return !!info(String(name||'').trim()).locked};","window.pos372IsCreditLocked=function(name){return window.r427DebtPolicy?window.r427DebtPolicy.locked(name):!!info(String(name||'').trim()).locked};")
 a=x.index('var oldType=window.setSalePaymentType;');b=x.index('var oldRender=window.renderCustomerViability;',a)
 x=x[:a]+"""window.pos372RefreshCreditFlag=refreshFlag;
var oldType=window.setSalePaymentType;if(typeof oldType==='function')window.setSalePaymentType=setSalePaymentType=function(v){var r=oldType.apply(this,arguments);refreshFlag();return r};
var oldSave=window.saveSale;if(typeof oldSave==='function')window.saveSale=saveSale=function(){var name=String(document.getElementById('customer')?.value||'').trim(),type=typeof salePaymentType!=='undefined'?salePaymentType:window.salePaymentType;if(type==='credit'&&(!window.r427DebtPolicy||!window.r427DebtPolicy.permit(name,type)))return false;return oldSave.apply(this,arguments)};
"""+x[b:]
 x=once(x,"if(x.locked){flag.classList.add('red');flag.textContent='⛔ حظر البيع بالدين: رصيد '+usd(x.debt)+' متأخر '+x.age+' يوماً — النقدي مسموح'}","if(window.pos372IsCreditLocked(name)){flag.classList.add('red');flag.textContent='⛔ حظر حفظ الدين: فاتورة غير مسددة تجاوزت 30 يوماً — النقدي مسموح'}")
 return x
script('pos7-v372-dynamic-credit-lock-and-aging',aging)
# Preserve the user's selected credit type, even when general credit is prohibited.
script('pos7-sale-settings-v125',lambda x:once(once(x,"if(v==='credit'&&!pos7AllowCredit()){toast('البيع الآجل غير مسموح من إعدادات البيع');return baseSet('cash')}","if(v==='credit'&&!pos7AllowCredit())toast('البيع الآجل غير مسموح من إعدادات البيع؛ لن تُحفظ فاتورة الدين');"),"if(!c.allowCredit&&typeof salePaymentType!=='undefined'&&salePaymentType==='credit'&&typeof setSalePaymentType==='function')setSalePaymentType('cash');",""))
script('pos486-sale-display-and-stock-alert-settings',lambda x:once(once(x,"if(!c.allowCredit&&typeof salePaymentType!=='undefined'&&salePaymentType==='credit'&&typeof setSalePaymentType==='function')setSalePaymentType('cash');",""),"if(key==='allowCredit'&&!value&&typeof salePaymentType!=='undefined'&&salePaymentType==='credit'&&typeof setSalePaymentType==='function')setSalePaymentType('cash');",""))
# Final new-sale commit and edited-sale commit: validate before stock, numbering or accounting changes.
script('pos7-v300-debt-save-fix',lambda x:once(x,'const type=String(salePaymentType||"cash");','const type=String(salePaymentType||"cash");\n    if(type==="credit"&&(!window.r427DebtPolicy||!window.r427DebtPolicy.permit(customer,type)))return false;'))
anchor="function saveEditedSale108(){"
assert h.count(anchor)==1
i=h.index(anchor);j=h.index('</script>',i)
part=h[i:j]
part=once(part,"let customer=(document.getElementById('customer')?.value||'').trim()||'زبون نقدي';","let customer=(document.getElementById('customer')?.value||'').trim()||'زبون نقدي';\n    if(salePaymentType==='credit'&&(!window.r427DebtPolicy||!window.r427DebtPolicy.permit(customer,salePaymentType)))return false;")
h=h[:i]+part+h[j:]
script('pos7-r357-prospective-journal',lambda x:once(x,"function newPlan(kind,inv){","function newPlan(kind,inv){if(kind==='sale'&&(inv.paymentType==='credit'||inv.payment==='credit'||Number(inv.debt||inv.debtUSD)>0)){const msg=window.r427DebtPolicy?.error(inv.customer,'credit')??'تعذر التحقق من صلاحية الدين';if(msg)throw Error(msg);}"))
h=once(h,'عند التعطيل لا يمكن اختيار «دين» في فاتورة البيع.','عند التعطيل لا يمكن حفظ فاتورة بيع بالدين.')
h=once(h,'<select id="saleCreditSetting" onchange="pos7SaveSaleSettings()"><option value="1">تفعيل</option><option value="0">إلغاء</option></select>\n</div>','''<select id="saleCreditSetting" onchange="pos7SaveSaleSettings()"><option value="1">تفعيل</option><option value="0">إلغاء</option></select>
</div>
<div class="panel" id="r427Debt30Settings" hidden><div class="summary"><b>منع الدين بعد 30 يومًا</b><span id="r427Debt30State" class="badge"></span></div><p class="muted">منع حفظ فاتورة الدين إذا بقيت فاتورة غير مسددة تجاوز تاريخها 30 يومًا. النقدي مسموح.</p><div class="row2"><button type="button" data-debt30="on" aria-pressed="true">✓ تفعيل المنع</button><button type="button" data-debt30="off" aria-pressed="false">✕ إلغاء المنع</button></div></div>''')
script('r427-group-script',lambda x:once(once(x,"'calculator','countMain','countCashier']","'calculator','countMain','countCashier','credit30Block']"),"root.r427Next?.mount(card);","root.r427Next?.mount(card);root.r427DebtPolicy?.mount(card);"))
def printer(x):
 # Explicitly silent direct native transport for cash reports, never the system print dialog/chooser.
 x=once(x,'function pos7SendNativeBluetooth(bytes,jobName,singleCopy){','function pos7SendNativeBluetooth(bytes,jobName,singleCopy,silent){')
 x=once(x,"window.Pos7Android.chooseBluetoothPrinter();return Promise.resolve(false)","if(!silent)window.Pos7Android.chooseBluetoothPrinter();return Promise.resolve(false)")
 # Timer is installed before invoking bridge (also safe for synchronous callback).
 x=once(x,"window.Pos7Android.printBluetoothBase64(pos7BytesBase64(all),String(jobName||'POS7'));nativePrintTimeout=setTimeout(function(){","nativePrintTimeout=setTimeout(function(){")
 x=once(x,"},Math.max(60000,30000+Math.ceil(all.length/128)*45))}catch(e){nativePrintResolver=null;","},Math.max(60000,30000+Math.ceil(all.length/128)*45));window.Pos7Android.printBluetoothBase64(pos7BytesBase64(all),String(jobName||'POS7'))}catch(e){if(nativePrintTimeout){clearTimeout(nativePrintTimeout);nativePrintTimeout=null}nativePrintResolver=null;")
 x=once(x,"if(!r427PrinterReady()){toast('الطابعة غير متصلة أو غير مختارة');return false;}\n if(btBusy)","if(typeof bridge?.printBluetoothBase64!=='function'||!r427PrinterReady()){toast('طابعة Bluetooth غير جاهزة؛ اخترها من إعدادات الطباعة');return false;}\n if(btBusy)")
 # For short cash reports use the exact invoice encoder directly, avoid sliced fragments.
 # Long reports retain tested banded raster assembly and one initialization/cut.
 x=once(x,"const bytes=escPosBytes(canvas);\n   // Strip per-band initialization and cut commands when continuing the same receipt.\n   parts.push(bytes.subarray(first?0:2,last?bytes.length:bytes.length-6));","const bytes=escPosBytes(canvas);\n   // One complete raster receipt for normal reports; concatenate only long reports.\n   parts.push(first&&last?bytes:bytes.subarray(first?0:2,last?bytes.length:bytes.length-6));")
 x=once(x,"const ok=await pos7SendNativeBluetooth(bytes,'balance-report:'+(report.title||'جرد الصندوق اليومي'),true);\n  toast(ok?'أُرسل جرد اليوم إلى الطابعة':'تعذرت الطباعة؛ تحقّق من الطابعة قبل المحاولة مجددًا');","if(!r427PrinterReady()){toast('طابعة Bluetooth غير جاهزة');return false;}\n  const ok=await pos7SendNativeBluetooth(bytes,'balance-report:'+(report.title||'جرد الصندوق اليومي'),true,true);\n  toast(ok?'اكتمل إرسال بيانات الجرد عبر Bluetooth؛ تحقق من خروج الورقة':'تعذرت طباعة الجرد؛ تحقق من الاتصال والورقة قبل إعادة المحاولة');")
 return x
script('pos408-printer-settings-and-receipt',printer)
# Prevent the preview action from triggering form submit and keep report accessible after failure.
script('r427-tools2-ui',lambda x:once(x,"print.onclick=()=>press(r.scope);","print.onclick=e=>{e.preventDefault();e.stopPropagation();return press(r.scope);};"))
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3';new=old+'-tools4'
assert h.count(old)==3
h=h.replace(old,new)
h+='\n<style id="r427-tools4-style">'+(base/'tools4.css').read_text()+'</style>\n<script id="r427-tools4-debt">'+(base/'debt.js').read_text()+'</script>\n'
p.write_bytes(h.encode());g=p.parents[3]/'build.gradle';g.write_text(once(g.read_text(),old,new))
Path('/tmp/unified1-tools4.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Tools3 source; protected new and edited credit commits; direct silent cash report transport')
