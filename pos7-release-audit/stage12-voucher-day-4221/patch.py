"""Read-only date navigation & voucher preview in the two existing daily printing shortcuts.
Applied to the exact verified 42.20 HTML. No accounting, permission, sync or Android changes.
"""
import argparse
import hashlib
from pathlib import Path

BASE_SHA = '1440e44022817809f87558a976b95c677c97757b27967150478d31708e42da74'
NEW_ACTIONS = r"""
// Daily voucher shortcuts: keep the exact source, record and selected local day.
function dailyPaymentRoute(entry){return [entry.kind,entry.key];}
function dailyDate(value){
 const d=new Date(String(value)+'T12:00:00');
 return /^\d{4}-\d{2}-\d{2}$/.test(String(value))&&!isNaN(+d)&&day(d)===value?d:null;
}
async function dailyPaymentAction(row,s,action,r){
 if(!alive(s)||!admin())return;
 const entry=dailyPaymentRows.get(row),v=entry?.v;
 if(!entry||!v||v.id==null||String(v.id)==='')return toast('تعذر تحديد السند');
 const [kind,key]=dailyPaymentRoute(entry),matches=(state[key]||[]).filter(x=>String(x.id)===String(v.id));
 if(matches.length!==1||matches[0]!==v||!active(v)||day(new Date(v.date))!==r.date)return toast('تغير السند؛ حدّث القائمة ثم أعد المحاولة');
 if(action==='edit'){if(kind!=='supplier')return toast('لا يوجد مسار تعديل لهذا النوع من السندات');close();return root.pos732VoucherAction('payment',encodeURIComponent(String(v.id)),'edit');}
 if(action!=='view'&&action!=='print')return;
 const back=()=>{const m=$('pos418VoucherView');m?.remove();if(alive(s)&&admin())try{report(dailyVouchers(r.receipt,s,dailyDate(r.date)),s)}catch(e){toast(e.message||'تعذر تحديث القائمة');}};
 close();$('pos418VoucherView')?.remove();
 try{
  if(kind==='supplier'||kind==='customer')root.pos732VoucherAction(kind==='customer'?'receipt':'payment',encodeURIComponent(String(v.id)),'view');
  else if(kind==='partner')root.pos418ShowVoucher('partner',v.id);
  else await root.pos366VoucherAction(v.id,'view');
 }catch(e){back();throw e;}
 if(!alive(s)||!admin())return;
 const m=$('pos418VoucherView');if(!m?.classList.contains('show')){back();return;}
 const bar=m.querySelector('.pos418-bar'),exit=bar?.querySelector('button');
 if(exit){exit.textContent='↩ عودة إلى القائمة';exit.onclick=back;}
 m.onclick=e=>{if(e.target===m)back();};
 if(action==='print')$('pos418Bluetooth')?.click();
}
function dailyDateControls(area,r,s,ctx){
 const controls=add(area,'div');controls.className='r4221-voucher-date';
 const prev=add(controls,'button','◀ اليوم السابق');prev.type='button';prev.className='soft';
 const input=add(controls,'input');input.type='date';input.value=r.date;input.setAttribute('aria-label','تاريخ السندات');
 const next=add(controls,'button','اليوم التالي ▶');next.type='button';next.className='soft';
 const today=add(controls,'button','اليوم');today.type='button';today.className='soft';
 const change=d=>{
  if(!alive(s)||!admin()||!ctx.d.isConnected)return;
  if(!d||!Number.isFinite(+d)){input.value=r.date;return toast('اختر تاريخًا صالحًا');}
  try{report(dailyVouchers(r.receipt,s,d),s,ctx);}catch(e){input.value=r.date;toast(e.message||'تعذر فتح سندات التاريخ المختار');}
 };
 const step=n=>{const d=dailyDate(r.date);if(!d)return;d.setDate(d.getDate()+n);change(d);};
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);today.onclick=()=>change(new Date());
 input.onchange=()=>change(dailyDate(input.value));
 return controls;
}
function report(r,s,existing=null){
 if(!alive(s))return;
 if(!admin())reports.set(r,s);
 const ctx=existing&&existing.d.isConnected?existing:dialog(r.title,s);
 if(!ctx)return;
 const {area}=ctx;
 if(existing===ctx){area.replaceChildren();const title=$('r427PrintTitle');if(title)title.textContent=r.title;}
 const daily=r.kind==='daily-vouchers',canView=daily&&admin(),canEdit=canView&&!r.receipt;
 const controls=canView?dailyDateControls(area,r,s,ctx):null;
 if(!controls)add(area,'p',r.date);
 add(area,'strong','المجموع: '+money(r.totalCents)+(daily?' — عدد السندات: '+r.rows.length:''));
 const table=add(area,'table'),head=add(table,'tr');
 add(head,'th',r.firstHeader||'الاسم');add(head,'th',r.amountHeader||'الرصيد $');
 if(canView)add(head,'th','الإجراء');
 for(const row of r.rows){
  const tr=add(table,'tr');add(tr,'td',row.name);add(tr,'td',money(row.cents)).dir='ltr';
  if(canView){
   const td=add(tr,'td'),group=add(td,'div'),entry=dailyPaymentRows.get(row),v=entry?.v;
   group.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
   const buttons=canEdit?[['view','عرض'],['edit','تعديل'],['print','طباعة']]:[['view','عرض']];
   for(const [action,label] of buttons){
    const b=add(group,'button',label);b.type='button';b.className='soft';
    b.disabled=!v||v.id==null||String(v.id)===''||(action==='edit'&&entry.kind!=='supplier');
    if(b.disabled&&action==='edit')b.title='لا يوجد مسار تعديل أصلي لهذا السند';
    b.onclick=()=>{if(!b.disabled)return dailyPaymentAction(row,s,action,r).catch(e=>toast(e.message||'تعذر تنفيذ الأمر'));};
   }
  }
 }
 if(!r.rows.length)add(area,'p','لا توجد عمليات في هذه الفترة.');
 const p=add(area,'button','طباعة Bluetooth');p.type='button';p.className='primary';p.disabled=!r.rows.length;
 p.onclick=async()=>{
  if(!alive(s)||p.disabled)return;
  p.disabled=true;
  const dateFields=controls?[...controls.querySelectorAll('button,input')]:[];
  dateFields.forEach(e=>e.disabled=true);
  try{await root.pos404PrintNames(r);}finally{
   if(p.isConnected)p.disabled=false;
   dateFields.forEach(e=>{if(e.isConnected)e.disabled=false;});
  }
 };
}
"""
NEW_VOUCHERS = r"""
function dailyVouchers(receipt,s,now=new Date()){
 const from=new Date(now.getFullYear(),now.getMonth(),now.getDate()),to=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
 const key=receipt?'customerPayments':'supplierPayments';
 const source=[
  ...(state[key]||[]).map(v=>({v,key,kind:receipt?'customer':'supplier'})),
  ...(state.returnVouchers||[]).filter(v=>v.kind===(receipt?'return_receipt':'return_payment')).map(v=>({v,key:'returnVouchers',kind:'return'})),
  ...(admin()?(state.pos43PartnerVouchers||[]).filter(v=>v.status==='posted'&&(v.kind==='capital_add')===receipt).map(v=>({v,key:'pos43PartnerVouchers',kind:'partner'})):[])
 ];
 function value(v){
  if(v.amountUSD!=null)return cents(v.amountUSD);
  if(v.equivalentUSD!=null)return cents(v.equivalentUSD);
  if(v.payments?.length)return v.payments.reduce((sum,p)=>sum+(p.amountUSD!=null?cents(p.amountUSD):root.POS7R365.payment({...v,payments:[p]})),0);
  return root.POS7R365.payment(v);
 }
 const rows=source.filter(({v})=>active(v)&&Number.isFinite(Date.parse(v.date))&&Date.parse(v.date)>=+from&&Date.parse(v.date)<+to).sort((a,b)=>Date.parse(a.v.date)-Date.parse(b.v.date)).map(entry=>{
  const v=entry.v,row={name:String(v.customer||v.supplier||(v.partnerName?(v.partnerName+' — '+v.ref):'—')),cents:value(v)};
  if(admin())dailyPaymentRows.set(row,entry);
  return row;
 });
 if(rows.some(v=>!Number.isSafeInteger(v.cents)||v.cents<0))throw Error('تعذر قراءة قيمة أحد السندات');
 const today=day(from)===day(new Date());
 return {kind:'daily-vouchers',receipt,title:(receipt?'سندات قبض':'سندات صرف')+(today?' اليوم':''),date:day(from),rows,totalCents:rows.reduce((n,v)=>n+v.cents,0),sessionId:s,firstHeader:'الاسم',amountHeader:'القيمة $'};
}
"""
CSS = r"""
#r427PrintDialog .r4221-voucher-date{display:grid;grid-template-columns:1fr minmax(110px,1.25fr) 1fr auto;align-items:center;gap:6px}
#r427PrintDialog .r4221-voucher-date button,#r427PrintDialog .r4221-voucher-date input{min-height:42px;margin:0;min-width:0}
#r427PrintDialog .r4221-voucher-date input{width:100%;box-sizing:border-box;text-align:center}
@media(max-width:480px){#r427PrintDialog .r4221-voucher-date{grid-template-columns:1fr 1fr}#r427PrintDialog .r4221-voucher-date input{grid-column:1/-1;grid-row:1}}
"""

def apply(source):
    assert hashlib.sha256(source).hexdigest() == BASE_SHA, 'Unverified 42.20 base'
    s=source.decode('utf-8')
    a=s.index('<script id="r427-print-script">')
    b=s.index('</script>',a)
    script=s[a:b]
    i=script.index('// Daily disbursement row shortcuts:')
    j=script.index('function supplierProductsData(',i)
    script=script[:i]+NEW_ACTIONS+NEW_VOUCHERS+script[j:]
    s=s[:a]+script+s[b:]
    a=s.index('<style id="r427-print-style">')
    b=s.index('</style>',a)
    s=s[:b]+CSS+s[b:]
    return s.encode('utf-8')

if __name__ == '__main__':
    p=argparse.ArgumentParser()
    p.add_argument('html',type=Path)
    p.add_argument('--output',type=Path)
    args=p.parse_args()
    result=apply(args.html.read_bytes())
    (args.output or args.html).write_bytes(result)
    print('Patched only voucher shortcut & CSS:',hashlib.sha256(result).hexdigest())
