from pathlib import Path
import hashlib,re,sys
OLD='42.33-STAGE12-SAFE-CMT-PERF-LAB'
NEW='42.34-STAGE12-SAFE-OPS-PERF-LAB'
assert len(OLD)==len(NEW)
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()=='83630ba3eba5bb2f2cb26d16a6a1fae304ddc2afb32067a01227c4b083a6d8dd'
s=raw.decode()
def once(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a));return s.replace(a,b,1)
def script(id,fn):
 global s
 s,n=re.subn(r'(<script id="'+re.escape(id)+r'">)([\s\S]*?)(</script>)',lambda m:m[1]+fn(m[2])+m[3],s)
 assert n==1,(id,n)
# Keep accounting unchanged. Only the private on-screen preview gets a number.
s=once(s,"document.getElementById('saleReportPaper').innerHTML=saleInvoicePaperHtml(inv);document.getElementById('saleReportModal').classList.add('show')",
"""const paper=document.getElementById('saleReportPaper');paper.innerHTML=saleInvoicePaperHtml(inv);try{window.pos4234Operation?.mount(paper,inv)}catch(e){}document.getElementById('saleReportModal').classList.add('show')""")
s=once(s,"function closeSaleReport(){document.getElementById('saleReportModal')?.classList.remove('show');","function closeSaleReport(){document.getElementById('saleReportPaper')?.querySelector('.pos4234-operation')?.remove();document.getElementById('saleReportModal')?.classList.remove('show');")
# The receipt generator is not changed. The DOM marker is created only after receipt HTML has been inserted.
style='''<style id="pos4234-operation-style">
#saleReportPaper h2 .pos4234-operation{display:inline-block;white-space:nowrap;margin-inline-start:.65em;color:#5b6777;font-size:.64em;font-weight:600;vertical-align:middle;line-height:1.4}
html.r420-staff-restricted #saleReportPaper .pos4234-operation{display:none!important}
@media print{.pos4234-operation{display:none!important}}
</style>'''
marker='''<script id="pos4234-operation">
(function(root){'use strict';
const cents=v=>{if(v==null||v===''||!Number.isFinite(Number(v)))throw Error('invalid amount');const n=Math.round((Number(v)+Number.EPSILON)*100);if(!Number.isSafeInteger(n))throw Error('amount limit');return n};
const safe=n=>{if(!Number.isSafeInteger(n))throw Error('amount limit');return n};
function totals(e){
 if(!e||e.posted!==true||e.balanced!==true||e.reversed||!Array.isArray(e.lines)||e.lines.length<2)throw Error('invalid entry');
 let debit=0,credit=0,revenue=0,cost=0;
 for(const l of e.lines){const d=cents(l.debitUSD),c=cents(l.creditUSD);if(d<0||c<0||(d&&c))throw Error('invalid side');debit=safe(debit+d);credit=safe(credit+c);
 if(String(l.account)==='4100')revenue=safe(revenue+c-d);if(String(l.account)==='5100')cost=safe(cost+d-c);}
 if(debit<=0||debit!==credit||cents(e.totalDebitUSD)!==debit||cents(e.totalCreditUSD)!==credit)throw Error('unbalanced entry');
 return {revenue,cost};
}
function code(inv){
 try{
  if(!inv||inv.id==null||inv.cancelled||inv.canceled||inv.reversed||inv.voided||/cancel|void|revers/i.test(String(inv.status||''))||String(inv.currency||'USD').toUpperCase()!=='USD'||!Array.isArray(inv.items)||!inv.items.length)return null;
  const id=String(inv.id),key='sale:'+id,book=state.doubleEntryJournal||[],base=book.filter(x=>x.sourceKey===key&&!x.reversed);
  if(base.length!==1)return null;
  const changes=book.filter(x=>x.sourceType==='saleAdjustment'&&String(x.r357DocumentId)===id&&!x.reversed);
  const entries=[base[0],...changes];if(new Set(entries.map(e=>e.sourceKey)).size!==entries.length||changes.some(e=>!e.sourceKey||e.r357HistoricalBaseReview))return null;
  let revenue=0,cost=0;
  for(const e of entries){const v=totals(e);revenue=safe(revenue+v.revenue);cost=safe(cost+v.cost);}
  const expectedRevenue=cents(inv.total),expectedCost=cents(inv.items.reduce((a,l)=>{if(l.cost==null||l.cost===''||l.qty==null||l.qty===''||!Number.isFinite(Number(l.cost))||!Number.isFinite(Number(l.qty))||Number(l.cost)<0||Number(l.qty)<=0)throw Error('invalid historical cost');return a+Number(l.qty)*Number(l.cost)},0));
  if(expectedRevenue<=0||cost<0||revenue!==expectedRevenue||cost!==expectedCost)return null;
  const p=safe(revenue-cost),round=Math.floor((Math.abs(p)+50)/100);
  return '123'+(p<0&&round>0?'-':'')+String(round);
 }catch(e){return null}
}
function mount(paper,inv){
 // Never add this to the printable receipt HTML, canvas, WhatsApp message or stored invoice.
 paper?.querySelector('.pos4234-operation')?.remove();
 if(root.POS7_R166_RELOAD_REQUIRED||root.v250CurrentActor?.()?.userId!=='USR-SUPER-1')return;
 const title=paper?.querySelector('h2'),v=code(inv);if(!title||v===null)return;
 const span=document.createElement('span');span.className='pos4234-operation';span.append('رقم العملية: ');
 const bdi=document.createElement('bdi');bdi.dir='ltr';bdi.textContent=v;span.append(bdi);title.append(span);
}
root.pos4234Operation=Object.freeze({mount});
})(window);
</script>'''
s=once(s,'<script id="pos4225-helpers">',style+'\n'+marker+'\n<script id="pos4225-helpers">')
def report(js):
 js=once(js,'var prior=window.saveSale;','var prior=window.saveSale, generation=0;')
 js=once(js,'  var wasEdit=','  var gen=++generation,actor=window.v250CurrentActor?.();\n  var wasEdit=')
 js=once(js,'  if(wasEdit)return result;','  if(wasEdit||result===false||window.POS7_R166_RELOAD_REQUIRED)return result;')
 js=once(js,'  if(!created.length)return result;','  if(created.length!==1)return result;')
 a=js.index('    var modal=');b=js.index('\n  };',a)
 js=js[:a]+'''    const now=window.v250CurrentActor?.();
    if(gen!==generation||window.POS7_R166_RELOAD_REQUIRED||now?.userId!==actor?.userId||now?.sessionId!==actor?.sessionId||!(state.sales||[]).includes(inv))return;
    try{if(typeof window.showSaleReport==="function")window.showSaleReport(inv.id,false)}catch(e){console.error("Could not render saved sales invoice",e)}
    // Do not expose a stale receipt as a successful save if rendering failed.'''+js[b:]
 return js
script('pos7-v365-open-new-sale-print-send',report)
def basket(js):
 js=once(js,'const el=id=>document.getElementById(id),clone=x=>JSON.parse(JSON.stringify(x));','''const el=id=>document.getElementById(id),clone=x=>JSON.parse(JSON.stringify(x));
const closeEvents=[];let saveDepth=0,protectedUntil=0;const now=()=>performance.now();
function note(i,source,code){closeEvents.push({atMs:Math.round(now()),basket:i+1,source,code});if(closeEvents.length>30)closeEvents.shift();}
function closeBlocked(){return saveDepth>0||busy||window.pos22SaveProbe?.isBusy?.()||now()<protectedUntil||window.POS7_R166_RELOAD_REQUIRED||el('saleCalculatorModal')?.classList.contains('show')||el('saleReportModal')?.classList.contains('show')}
window.pos4234BasketCloseGate=Object.freeze({
 beginSave(){saveDepth++},endSave(){saveDepth=Math.max(0,saveDepth-1);protectedUntil=Math.max(protectedUntil,now()+500)},
 diagnostics:()=>closeEvents.map(x=>({...x}))
});
function bindClose(btn,i){
 let g=null;
 btn.addEventListener('pointerdown',e=>{g=e.isPrimary!==false&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY,at:now(),valid:!closeBlocked(),ended:false}:null},{passive:true});
 btn.addEventListener('pointerup',e=>{if(!g||g.id!==e.pointerId)return;g.ended=true;g.valid=g.valid&&!closeBlocked()&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<=24&&document.elementFromPoint(e.clientX,e.clientY)?.closest('button')===btn},{passive:true});
 btn.addEventListener('pointercancel',()=>{g=null},{passive:true});
 btn.onclick=e=>{
  const gesture=g;g=null;
  const pointer=e.detail>0||!!e.pointerType;
  if(!e.isTrusted||closeBlocked()||(pointer&&(!gesture?.valid||!gesture.ended||gesture.at<protectedUntil))){note(i,'button','blocked_tap');return false;}
  return closeBasket(i,'button');
 };
}
''')
 js=once(js,'close.onclick=()=>closeBasket(i);','bindClose(close,i);')
 a=js.index('function closeBasket(i)');b=js.index('\nwindow.pos187DiscardCurrentSaleBasket',a)
 js=js[:a]+'''function closeBasket(i,source='direct'){
 if(!Number.isInteger(i)||i<0||i>=slots.length)return false;
 if(!ready||closeBlocked()){note(i,source,'blocked_busy_or_modal');return false}
 if(editingSaleId!=null){note(i,source,'blocked_edit');toast('أنهِ تعديل الفاتورة المحفوظة أولاً');return false}
 const candidate=i===active?capture():slots[i];
 if(!hasWork(candidate)){note(i,source,'empty_ignored');return false}
 note(i,source,'confirm_shown');
 if(!confirm('إغلاق السلة '+(i+1)+' ومسح مسودتها دون تسجيل فاتورة؟')){note(i,source,'cancelled');return false;}
 clearTimeout(timer);const next=clone(slots);next[active]=capture();next[i]=blank();
 if(!write(next,active)){note(i,source,'draft_write_failed');return false;}
 slots=next;if(i===active)apply(slots[i]);else paint();note(i,source,'draft_closed');
 if(i===active){window.closeSaleCalculator?.();window.openPage('home');window.pos485SaveSession?.();setTimeout(()=>window.pos789AutomaticSync?.(false),300);}
 return true;
}'''+js[b:]
 # Never allow an uncertain save to be followed by draft-discard through leave confirmation.
 js=once(js,' if(!ready||busy)return false;\n if(editingSaleId!=null){try{cancelSaleEdit()}',' if(!ready||busy||window.pos22SaveProbe?.isBusy?.()||window.POS7_R166_RELOAD_REQUIRED)return false;\n if(editingSaleId!=null){try{cancelSaleEdit()}')
 return js
script('pos173-three-baskets',basket)
def guard(js):
 js=once(js,'   active=e;\n   try{','   active=e;if(kind===\'sale\')root.pos4234BasketCloseGate?.beginSave();\n   try{')
 js=once(js,'e.elapsedMs=now()-e.t;active=null;finishReceipts(e);','e.elapsedMs=now()-e.t;active=null;if(kind===\'sale\')root.pos4234BasketCloseGate?.endSave();finishReceipts(e);')
 return js
script('r427-tools22-save-guard-perf',guard)
script('pos7-r380-perf-diagnostics',lambda js:once(js,"saleCommitDecisions:window.POS7Stage5Sale?.diagnostics?.()||[],device:","saleCommitDecisions:window.POS7Stage5Sale?.diagnostics?.()||[],basketCloseEvents:window.pos4234BasketCloseGate?.diagnostics?.()||[],device:"))
s=s.replace(OLD,NEW).replace('42.33','42.34')
Path(sys.argv[2]).write_text(s)
print(hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest())
