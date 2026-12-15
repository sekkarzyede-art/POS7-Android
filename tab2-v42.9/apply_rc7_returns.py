from pathlib import Path
import hashlib,json,re,subprocess,sys,tempfile
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='447efef66f24da103c19e0a8f3c4a6f03c6e3f449cad957522c337e9cc8372b5','Exact RC6 signed candidate required'
h=raw.decode('utf-8')
def rep(a,b,n=1):
    global h
    assert h.count(a)==n,(a[:130],h.count(a),n)
    h=h.replace(a,b)
def block(a,b,body):
    global h
    i=h.index(a);j=h.index(b,i)
    assert h.count(a)==1
    h=h[:i]+body+h[j:]
# Reuse existing report dispatcher, period, export, audit and permission.
# Close old book before drawing the new report; clear the old result even on failure.
rep(" pending=null;window.pos411ReportTarget='report';\n const result=run.apply(this,arguments);\n if(visible()){\n  const input=document.activeElement;\n  if(input?.matches('input,select,textarea')&&$('queries').contains(input))input.blur();\n  jump($('reportsHub'));\n }\n return result;"," pending=null;++seq;window.pos411ReportTarget='report';\n const hub=$('reportsHub');window.pos443CloseVoucherBooks?.();\n const movement=$('pos742ProductMovementResult');if(movement)movement.replaceChildren();\n try{const result=run.apply(this,arguments);if(result!==true){hub?.replaceChildren();return result;}if(hub)hub.style.display='';if(visible()){const input=document.activeElement;if(input?.matches('input,select,textarea')&&$('queries').contains(input))input.blur();jump(hub)}return result;}catch(error){hub?.replaceChildren();console.error('Report render failed:',type,error);toast('تعذر عرض التقرير المطلوب؛ أعد المحاولة');return false;}")
rep("  pending=null;window.pos411ReportTarget='movement';\n  if(visible())","  pending=null;++seq;window.pos443CloseVoucherBooks?.();window.pos411ReportTarget='movement';$('reportsHub')?.replaceChildren();\n  if(visible())")
# Clear stale regular report when switching into voucher books, not when closing a book.
rep('if(!ids[kind])return;activeBook=kind;render();','if(!ids[kind])return;document.getElementById("reportsHub")?.replaceChildren();document.getElementById("pos742ProductMovementResult")?.replaceChildren();activeBook=kind;render();')
# Two new buttons use the existing report command routes.
rep(" ['allSaleInvoices','عرض فواتير بيع اليوم','🧾','reports',()=>report('today','sale-all')],"," ['allSaleInvoices','عرض فواتير بيع اليوم','🧾','reports',()=>report('today','sale-all')],\n ['allSaleReturnsToday','عرض مرتجعات بيع اليوم','↩','reports',()=>report('today','sale-returns')],\n ['allPurchaseReturnsToday','عرض مرتجعات شراء اليوم','↪','reports',()=>report('today','purchase-returns')],")
rep("'sale','saleReturn','allSaleInvoices','editSaleInvoice'","'sale','saleReturn','allSaleInvoices','allSaleReturnsToday','editSaleInvoice'",2)
rep("'purchase','purchaseReturn','allPurchaseInvoices','editPurchaseInvoice'","'purchase','purchaseReturn','allPurchaseInvoices','allPurchaseReturnsToday','editPurchaseInvoice'",2)
rep("'allSaleInvoices','allPurchaseInvoices','printLatestSale'","'allSaleInvoices','allSaleReturnsToday','allPurchaseInvoices','allPurchaseReturnsToday','printLatestSale'")
# Preserve saved favorite customizations. Make the icons available in the existing favorite picker; new installations have both by default.
rep(' <div id="reportsHub" class="list" style="margin-top:10px"></div>',' <div id="reportsHub" class="list" style="margin-top:10px"></div>') if False else None
anchor=' </div>\n</div>\n<div id="reportsHub" class="list" style="margin-top:10px"></div>'
rep(anchor,'  <div class="pos712-report-card pos712-vouchers" id="rc7ReturnRegister"><h3>↩ دفتر المرتجعات</h3><p>مرتجعات البيع والشراء ضمن الفترة مع التفاصيل والطباعة والإلغاء</p><div class="pos712-actions"><button type="button" onclick="pos712Run(\'sale-returns\')">تقرير مرتجعات البيع</button><button type="button" onclick="pos712Run(\'purchase-returns\')">تقرير مرتجعات الشراء</button></div></div>\n'+anchor)
# Reuse the engine's deduplicated list, including cancelled originals for audit.
rep('window.POS7R365={active,returns,effectiveReturns,','window.POS7R365={active,allReturns,returns,effectiveReturns,')
# Record signed balances from the existing ledgers in the existing plan/commit, not a new financial engine.
rep('let out=0;const balances=new Map(),dues=new Map();','let out=0;const balances=new Map(),dues=new Map(),rc7Snapshots=new Map();')
rep('   balances.set(name,Math.max(0,balance));','   balances.set(name,Math.max(0,balance));\n   const signed=!sale&&window.posHotfixSupplierLedger?.build?window.posHotfixSupplierLedger.build(name).current:balance;\n   if(!Number.isSafeInteger(signed))throw Error("تعذر توثيق الرصيد قبل المرتجع");\n   rc7Snapshots.set(name,signed);')
rep('  group.credit=excess-group.cash;','  group.credit=excess-group.cash;\n  group.rc7Before=rc7Snapshots.get(name);group.rc7After=group.rc7Before-group.total+group.cash;rc7Snapshots.set(name,group.rc7After);')
rep('    currency:\'USD\',fxRate:rate,refundParts:g.cash?','    rc7BalanceBeforeUSD:g.rc7Before/100,rc7BalanceAfterUSD:g.rc7After/100,rc7SettlementMode:g.mode,\n    currency:\'USD\',fxRate:rate,refundParts:g.cash?')
rep("   row(card,'تخفيض الدين',money(g.debt));","   row(card,'الرصيد قبل المرتجع',money(g.rc7Before));\n   row(card,'تخفيض الدين',money(g.debt));\n   row(card,'الرصيد بعد المرتجع',money(g.rc7After));")
rep("const prior={debtReduction:r.debtReduction,debtAllocations:r.debtAllocations,openingDebtReduction:r.openingDebtReduction,creditAmountUSD:r.creditAmountUSD,cashRefund:r.cashRefund,cashRefundUSD:r.cashRefundUSD,refundParts:r.refundParts};","const prior={debtReduction:r.debtReduction,debtAllocations:r.debtAllocations,openingDebtReduction:r.openingDebtReduction,creditAmountUSD:r.creditAmountUSD,cashRefund:r.cashRefund,cashRefundUSD:r.cashRefundUSD,refundParts:r.refundParts,rc7BalanceBeforeUSD:r.rc7BalanceBeforeUSD,rc7BalanceAfterUSD:r.rc7BalanceAfterUSD,rc7SettlementMode:r.rc7SettlementMode};")
rep("  postReturnCash(sale,inv,r,{cash:total,amountOriginal},account,rate,r.date);","  postReturnCash(sale,inv,r,{cash:total,amountOriginal},account,rate,r.date);\n  r.rc7SettlementMode='cash';if(typeof r.rc7BalanceBeforeUSD==='number'&&Number.isFinite(r.rc7BalanceBeforeUSD))r.rc7BalanceAfterUSD=r.rc7BalanceBeforeUSD;")
# Existing unified paper/canvas/BT engine: same summary is used by every output.
block('function returnSummary368(inv,sale){','window.POS7R368Receipt=',"""function returnSummary368(inv,sale){
 var money=v=>fMoney(N(v),'USD',inv),documented=v=>typeof v==='number'&&Number.isFinite(v);
 var fmtBalance=v=>!documented(v)?'غير موثق':money(Math.abs(v))+(v<0?(sale?' لصالح العميل':' لنا لدى المورد'):(v>0?(sale?' على العميل':' علينا للمورد'):''));
 var cash=N(inv.cashRefundUSD??inv.cashRefund),debt=N(inv.debtReduction),credit=N(inv.creditAmountUSD);
 var rows=[['إجمالي المرتجع',money(inv.totalUSD??inv.total)],['الرصيد السابق',fmtBalance(inv.rc7BalanceBeforeUSD)],['تخفيض الدين',money(debt)],[sale?'رد النقد للعميل':'قبض النقد من المورد',money(cash)],[sale?'رصيد لصالح العميل':'رصيد لنا لدى المورد',money(credit)],['الرصيد بعد المرتجع',fmtBalance(inv.rc7BalanceAfterUSD)]];
 if(inv.voucherNumber)rows.push([sale?'سند الصرف':'سند القبض',String(inv.voucherNumber)]);
 for(const p of inv.refundParts||[])if(p.currency==='LBP')rows.push(['النقد بالليرة',Number(p.amount).toLocaleString('en-US')+' ل.ل']);
 const rev=(state.returnAccountingReversals||[]).find(e=>e.kind==='return'&&e.sale===sale&&String(e.originalId)===String(inv.id));
 if(rev)rows.push(['ملغى بقيد عكسي',String(rev.number)]);else if(inv.cancelled||inv.status==='cancelled')rows.push(['الحالة','ملغى']);
 return rows;
}
function rc7ReturnSettlementLabel(inv){const cash=N(inv.cashRefundUSD??inv.cashRefund),credit=N(inv.debtReduction)+N(inv.creditAmountUSD);return cash>0&&credit>0?'تسوية مختلطة':cash>0?'مرتجع نقدي':credit>0?'مرتجع — تخفيض الذمة':'مرتجع محفوظ';}
""")
rep("(isReturn?'مرتجع محفوظ':paymentName)","(isReturn?rc7ReturnSettlementLabel(inv):paymentName)")
rep("draw(isReturn?'مرتجع محفوظ':payment,true","draw(isReturn?rc7ReturnSettlementLabel(inv):payment,true")
rep("+'<div>رقم الفاتورة: '+E(inv.number||'—')","+'<div>رقم الفاتورة: '+E(inv.number||'—')") if False else None
rep("draw('رقم الفاتورة: '+(inv.number||'—'),false","draw((isReturn?'رقم المرتجع: ':'رقم الفاتورة: ')+(inv.number||'—'),false")
rep('رقم الفاتورة: \'+E(inv.number||\'—\')+\'</div>\'+(isReturn?', "رقم '+(isReturn?'المرتجع':'الفاتورة')+': '+E(inv.number||'—')+'</div>'+(isReturn?")
# Prevent a stale cancellation/view action after a period or account switch.
# Report entries: original and dated reversal are separate rows. Legacy voided rows without dated reversal are not counted.
block(' function returnsReport(kind){',' function profitReport(kind){',""" function rc7ReturnRows(sale,r){
 const engine=window.POS7R365,docs=engine.allReturns(sale),revs=(state.returnAccountingReversals||[]).filter(e=>e.kind==='return'&&e.sale===sale);
 const byId=new Map(revs.map(e=>[String(e.originalId),e])),byDoc=new Map(docs.map(x=>[String(x.id),x])),rows=[];
 const inPeriod=x=>{const t=Date.parse(x.date);return Number.isFinite(t)&&t>=+r.from&&t<=+r.to};
 const amount=x=>{const v=x.totalUSD!=null?Number(x.totalUSD):usd(x,x.total||0);if(!Number.isFinite(v)||v<0)throw Error('قيمة مرتجع غير موثقة');return Math.round(v*100)};
 for(const x of docs){
  if(!inPeriod(x))continue;
  const rev=byId.get(String(x.id)),active=engine.active(x);
  const dated=rev&&Number.isFinite(Date.parse(rev.date))&&Date.parse(rev.date)>=Date.parse(x.date);
  const v=amount(x),status=dated?(Date.parse(rev.date)<=+r.to?'ملغى ضمن الفترة':'عُكس لاحقاً'):active?'فعال':'ملغى سابقاً';
  rows.push({x,id:x.id,ref:docNo(x),date:x.date,amount:v,delta:active||dated?v:0,status,canCancel:active&&!rev&&x.r365===true,rev:false});
 }
 for(const e of revs){
  if(!inPeriod(e))continue;const x=byDoc.get(String(e.originalId)),v=Number(e.partyDeltaUSD);
  if(!Number.isFinite(v)||v<0)throw Error('قيمة قيد عكسي غير موثقة');
  rows.push({x:x||e,id:e.originalId,ref:e.number,date:e.date,amount:Math.round(v*100),delta:-Math.round(v*100),status:'قيد عكسي — '+String(e.originalNumber||e.returnNumber||''),canCancel:false,rev:true});
 }
 return rows.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||Number(b.rev)-Number(a.rev));
 }
 function returnsReport(kind){
 const sale=kind==='sale-returns',data=rc7ReturnRows(sale,range());
 const admin=window.r420Reports.admin(),btn=(id,action,label)=>'<button type="button" class="soft" data-rc7-return-action="'+action+'" data-rc7-return-id="'+esc(encodeURIComponent(String(id)))+'">'+label+'</button>';
 const rows=data.map(z=>{const x=z.x,cash=Number(x.cashRefundUSD??x.cashRefund??0),debt=Number(x.debtReduction||0)+Number(x.creditAmountUSD||0),mode=z.rev?'عكس':cash>0&&debt>0?'مختلط':cash>0?'نقدي':debt>0?'تخفيض الذمة':'غير موثق';
 const actions=!admin||z.rev||z.id==null?'—':btn(z.id,'view','تفاصيل')+btn(z.id,'print','طباعة')+(z.canCancel&&window.rc3ReturnUI?.canWrite(sale)?btn(z.id,'cancel','إلغاء'):'');
 return '<tr><td>'+esc(z.ref)+'</td><td>'+esc(new Date(z.date).toLocaleString('ar-LB'))+'</td><td>'+esc(x.customer||x.supplier||'—')+'</td><td>'+esc(x.invoiceNumber||x.purchaseNumber||x.originalInvoiceNumber||'—')+'</td><td>'+esc(mode)+'</td><td>'+money((z.rev?-z.amount:z.amount)/100)+'</td><td>'+esc(z.status)+'</td><td class="rc7-return-actions">'+actions+'</td></tr>';}).join('');
 const originals=data.filter(z=>!z.rev&&z.delta>0),reverse=data.filter(z=>z.rev),gross=originals.reduce((n,z)=>n+z.delta,0),reversed=reverse.reduce((n,z)=>n-z.delta,0);
 return table(['رقم المرتجع / القيد','التاريخ','العميل / المورد','الفاتورة الأصلية','التسوية','القيمة $','الحالة','التفاصيل'],rows,'لا توجد مرتجعات ضمن الفترة')+summaryCard([['عدد المرتجعات',originals.length],['إجمالي المرتجعات',money(gross/100)],['القيود العكسية',money(reversed/100)],['صافي حركة المرتجعات',money((gross-reversed)/100)]]);
 }
""")
rep(" window.pos411RefreshReportSelectors=refreshSelectorsIfNeeded;",""" document.getElementById('reportsHub').addEventListener('click',function(e){
 const b=e.target.closest('button[data-rc7-return-action]');if(!b)return;
 if(!custom||!['sale-returns','purchase-returns'].includes(custom.type)||!window.r420Reports.admin()||window.v250CurrentActor?.()?.sessionId!==r420RenderedSession||!window.r420Reports.permit(custom.type,range(),true))return toast('التقرير غير متاح؛ افتحه مجدداً');
 const type=custom.type,sale=type==='sale-returns',r=range();
 if(!r420RenderedRange||+r.from!==+r420RenderedRange.from||+r.to!==+r420RenderedRange.to)return toast('تغيرت الفترة؛ أعد عرض التقرير');
 const id=decodeURIComponent(b.dataset.rc7ReturnId),z=rc7ReturnRows(sale,r).find(z=>!z.rev&&String(z.id)===id);if(!z)return toast('المستند غير متاح');
 const action=b.dataset.rc7ReturnAction,session=r420RenderedSession;
 if(action==='view')return window.pos368OpenReturns(sale,[z.id]);
 if(action==='print')return window.POS7R368Receipt.print(sale,z.x,false);
 if(action==='cancel'&&z.canCancel&&window.rc3ReturnUI?.canWrite(sale))return window.rc3ReturnUI.reverse(sale,'return',z.id,()=>{if(window.v250CurrentActor?.()?.sessionId===session&&custom?.type===type)window.pos712Run(type)});
 return toast('الإجراء غير متاح؛ راجع السندات المرتبطة');
 });
 window.pos411RefreshReportSelectors=refreshSelectorsIfNeeded;""")
# Reuse source's active return and voucher guards; prevent stale actions on reversed original.
rep("if(window.rc3ReturnUI?.canWrite(sale)){button('تعديل التسوية'","if(window.rc3ReturnUI?.canWrite(sale)&&window.POS7R365.effectiveReturns(sale).some(x=>String(x.id)===String(r.id))){button('تعديل التسوية'")
rep("button('إرجاع المرتجع',()=>window.rc3ReturnUI.reverse(sale,'return',r.id,()=>{d.close()}));","button('إلغاء المرتجع',()=>window.rc3ReturnUI.reverse(sale,'return',r.id,()=>{d.close();if(['sale-returns','purchase-returns'].includes(window._pos712CurrentReport?.type))window.pos712Run(window._pos712CurrentReport.type)}));")
# Do not create a second cancellation path for cash vouchers.
# Mark the new buttons with the original art via CSS; no new observers.
h+='\n<style id="rc7-return-register-style">#reportsHub .rc7-return-actions{min-width:120px}#reportsHub .rc7-return-actions button{display:inline-block;margin:2px;padding:5px 8px;white-space:nowrap}#reportsHub [data-rc7-return-action="cancel"]{color:#a61b1b!important;border-color:#d8a0a0!important}#r407Commands button[data-command="allSaleReturnsToday"]>.r407-circle,#r407Commands button[data-command="allPurchaseReturnsToday"]>.r407-circle{background-image:none!important;color:#176390!important;font-size:38px!important;text-indent:0!important}</style>\n'
assert h.count('42.9-RC6-PAYMENT-LAB')==2
h=h.replace('42.9-RC6-PAYMENT-LAB','42.9-RC7-RETURNS-LAB')
with tempfile.TemporaryDirectory() as d:
    q=Path(d)/'check.js';count=0
    for script in re.findall(r'<script\b[^>]*>(.*?)</script\s*>',h,flags=re.S|re.I):
        if script.strip():
            q.write_text(script)
            subprocess.run(['node','--check',str(q)],check=True)
            count+=1
    print('Inline scripts checked:',count)
    # Run tests against actual merged functions, with synthetic read-only fixtures.
    i=h.index(' function rc7ReturnRows(sale,r){');j=h.index(' function returnsReport(kind){',i)
    (Path(d)/'rows.js').write_text(h[i:j])
    i=h.index('function returnSummary368(inv,sale){');j=h.index('window.POS7R368Receipt=',i)
    (Path(d)/'summary.js').write_text(h[i:j])
    subprocess.run(['node','tab2-v42.9/test_rc7_return_register.cjs',str(Path(d)/'rows.js'),str(Path(d)/'summary.js')],check=True)
p.write_bytes(h.encode('utf-8'))
print('RC7 exact merged candidate SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
