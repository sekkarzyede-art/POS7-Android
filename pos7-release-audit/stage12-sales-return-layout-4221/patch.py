"""Restyle only sales-return creation using its original per-invoice engine.
The purchase-return UI and accounting engine are untouched.
"""
import argparse,hashlib
from pathlib import Path

STYLE=r"""
<style id="r4221-sale-return-layout">
#r364Dialog.r4221-sale-return{width:min(98vw,1200px);max-width:98vw;height:92dvh;max-height:94dvh;box-sizing:border-box;padding:10px;border-radius:15px;background:var(--r429-panel,#f7faff);color:var(--r429-text,#193b58);overflow:hidden}
#r364Dialog.r4221-sale-return[open]{display:flex;flex-direction:column;gap:7px}
#r364Dialog.r4221-sale-return [hidden]{display:none!important}
#r364Dialog.r4221-sale-return>header{flex:0 0 auto;gap:10px;min-height:38px}
#r364Dialog.r4221-sale-return>header h2{margin:0;font-size:20px;color:inherit}
#r364Dialog.r4221-sale-return .r4221-return-party{display:grid;grid-template-columns:minmax(0,2fr) minmax(130px,1fr);gap:5px 10px;align-items:end;flex:0 0 auto}
#r364Dialog.r4221-sale-return label{margin:0;min-width:0;font-size:13px;font-weight:700}
#r364Dialog.r4221-sale-return label>input:not([type=checkbox]),#r364Dialog.r4221-sale-return label>select{margin:3px 0 0;box-sizing:border-box;min-height:38px;padding:6px 8px}
#r364Dialog.r4221-sale-return #r368PartyMatches{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:5px;max-height:90px;overflow:auto}
#r364Dialog.r4221-sale-return #r368PartyMatches:empty{display:none}
#r364Dialog.r4221-sale-return #r368PartyMatches button{min-height:36px;padding:4px 10px}
#r364Dialog.r4221-sale-return #r42ReturnScopeInfo{grid-column:1/-1;margin:0;font-size:12px;color:var(--r429-muted,#496278);overflow-wrap:anywhere}
#r364Dialog.r4221-sale-return .r4221-return-status{margin:0;font-size:12px;flex:0 0 auto;max-height:36px;overflow:auto;color:#844a13}
#r364Dialog.r4221-sale-return .r4221-return-status:empty{display:none}
#r364Dialog.r4221-sale-return .r4221-return-grid{flex:1 1 0;min-height:0;height:0;display:grid;grid-template-columns:minmax(138px,30%) minmax(0,1fr);gap:8px;direction:ltr;overflow:hidden}
#r364Dialog.r4221-sale-return .r4221-return-picker,#r364Dialog.r4221-sale-return .r4221-return-invoice{direction:rtl;min-height:0;min-width:0;display:flex;flex-direction:column;gap:6px;overflow:hidden;padding:7px;box-sizing:border-box}
#r364Dialog.r4221-sale-return .r4221-return-search{display:flex;flex-direction:column;gap:4px;flex:0 0 auto;min-height:48px;margin:0}
#r364Dialog.r4221-sale-return .r4221-return-search label{display:block}
#r364Dialog.r4221-sale-return .r4221-return-search label>input:not([type=checkbox]){display:block;width:100%;max-width:100%;box-sizing:border-box;font-size:16px;min-height:44px;height:44px;margin:3px 0 0}
#r364Dialog.r4221-sale-return .r4221-return-search button{height:32px;min-height:32px;padding:3px 8px}
#r364Dialog.r4221-sale-return .r4221-return-results,#r364Dialog.r4221-sale-return .r4221-return-basket,#r364Dialog.r4221-sale-return .r4221-return-settlement{flex:1 1 0;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scroll-padding:8px;box-sizing:border-box}
#r364Dialog.r4221-sale-return .r4221-return-results{border:1px solid var(--r429-line,#dce5f0);border-radius:10px;background:var(--r429-panel,#fff)}
#r364Dialog.r4221-sale-return .r4221-return-item{display:flex;flex-direction:column;align-items:stretch;gap:3px;width:100%;min-height:60px;box-sizing:border-box;text-align:right;padding:9px 6px;border:0;border-bottom:1px solid var(--r429-line,#e3e9ee);border-radius:0;white-space:normal;color:inherit;background:transparent}
#r364Dialog.r4221-sale-return .r4221-return-item strong{font-size:16px;line-height:1.25;overflow-wrap:anywhere}
#r364Dialog.r4221-sale-return .r4221-return-item small{font-size:11px;line-height:1.35;overflow-wrap:anywhere}
#r364Dialog.r4221-sale-return .r4221-return-item b{font-size:14px;color:#b91c1c}
#r364Dialog.r4221-sale-return .r4221-return-item:disabled{opacity:.55;cursor:default}
#r364Dialog.r4221-sale-return .r4221-return-toolbar{display:flex;justify-content:space-between;align-items:center;gap:5px;flex:0 0 auto}
#r364Dialog.r4221-sale-return .r4221-return-toolbar button{min-height:36px;padding:5px 9px;font-size:12px}
#r364Dialog.r4221-sale-return .r4221-return-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;grid-template-rows:auto auto auto;align-items:center;column-gap:6px;row-gap:5px;padding:8px 6px;margin:0 0 4px;border:1px solid var(--r429-line,#e1e6ed);border-radius:10px;min-height:0}
#r364Dialog.r4221-sale-return .r4221-return-row .r4221-return-name{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;overflow:hidden}
#r364Dialog.r4221-sale-return .r4221-return-name strong{font-size:17px;font-weight:900;overflow-wrap:anywhere}
#r364Dialog.r4221-sale-return .r4221-return-name small{font-size:11px;color:var(--r429-muted,#65746b)}
#r364Dialog.r4221-sale-return .r4221-return-name b{font-size:12px;color:#b91c1c}
#r364Dialog.r4221-sale-return .r4221-return-source{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:5px}
#r364Dialog.r4221-sale-return .r4221-return-source>label:first-child{font-size:11px}
#r364Dialog.r4221-sale-return .r4221-return-source select{height:32px;min-height:32px;font-size:12px;padding:3px;min-width:0}
#r364Dialog.r4221-sale-return .r4221-return-source>label:last-child{white-space:nowrap;font-size:12px}
#r364Dialog.r4221-sale-return .r4221-return-source input[type=checkbox]{width:auto;margin:0}
#r364Dialog.r4221-sale-return .r4221-return-row .r364-qty{grid-column:1;grid-row:3;gap:3px;margin:0;min-width:0}
#r364Dialog.r4221-sale-return .r4221-return-row .r364-qty button{width:34px;min-width:34px;height:34px;min-height:34px;padding:0}
#r364Dialog.r4221-sale-return .r4221-return-row .r364-qty input{width:44px;min-width:0;min-height:34px;height:34px;margin:0;text-align:center;padding:3px;font-size:14px}
#r364Dialog.r4221-sale-return .r4221-return-row .sale-sum{grid-column:2;grid-row:3;font-size:14px;font-weight:900;white-space:nowrap}
#r364Dialog.r4221-sale-return .r4221-return-row .del{grid-column:3;grid-row:3;width:32px;min-width:32px;height:32px;min-height:32px;padding:0}
#r364Dialog.r4221-sale-return .r4221-return-summary{flex:0 0 auto;display:flex;align-items:center;gap:8px;justify-content:space-between;padding:7px 8px;border:1px solid var(--r429-line,#cddce8);border-radius:10px;background:var(--r429-panel,#eaf4ff)}
#r364Dialog.r4221-sale-return .r4221-return-summary button{min-height:44px;min-width:84px}
#r364Dialog.r4221-sale-return .r4221-return-summary b{font-size:18px;color:inherit}
#r364Dialog.r4221-sale-return .r4221-return-summary small{display:block;font-size:11px}
#r364Dialog.r4221-sale-return .r4221-return-settle-fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
#r364Dialog.r4221-sale-return .r4221-return-settlement .primary{width:100%;min-height:44px}
@media(max-width:540px){
 #r364Dialog.r4221-sale-return{padding:6px;gap:4px}
 #r364Dialog.r4221-sale-return .r4221-return-grid{grid-template-columns:minmax(112px,34%) minmax(0,1fr);gap:4px}
 #r364Dialog.r4221-sale-return .r4221-return-picker,#r364Dialog.r4221-sale-return .r4221-return-invoice{padding:4px;gap:4px}
 #r364Dialog.r4221-sale-return .r4221-return-row{column-gap:3px;padding:6px 3px}
 #r364Dialog.r4221-sale-return .r4221-return-row .r364-qty button{width:25px;min-width:25px;height:30px;min-height:30px}
 #r364Dialog.r4221-sale-return .r4221-return-row .r364-qty input{width:30px;height:30px;min-height:30px}
 #r364Dialog.r4221-sale-return .r4221-return-row .sale-sum{font-size:12px}
 #r364Dialog.r4221-sale-return .r4221-return-row .del{width:26px;min-width:26px}
}
</style>
"""

LAYOUT=r"""
 // Sales-return visual layout only: retain the original nodes and their handlers.
 let saleUI=null;
 if(sale){
  dialog.classList.add('r4221-sale-return');
  const parties=node(dialog,'div');parties.className='r4221-return-party';
  parties.append(partyLabel);
  if(scopeSelect)parties.append(scopeSelect.parentElement);
  parties.append(partyMatches);if(scopeInfo)parties.append(scopeInfo);
  status.className='r4221-return-status';dialog.append(status);
  const grid=node(dialog,'div');grid.className='r4221-return-grid';
  const picker=node(grid,'aside');picker.className='sale-picker-pane r4221-return-picker';
  form.className='r4221-return-search';picker.append(form);
  results.className='r4221-return-results';picker.append(results);
  const invoice=node(grid,'section');invoice.className='sale-invoice-pane r4221-return-invoice';
  const toolbar=node(invoice,'div');toolbar.className='r4221-return-toolbar';
  node(toolbar,'b','أصناف المرتجع');
  const clear=button(toolbar,'مسح الجميع',()=>{if(cart.length&&confirm('مسح جميع أصناف المرتجع؟')){cart=[];settings.clear();render();}});clear.className='danger';clear.disabled=true;
  basket.className='r4221-return-basket';invoice.append(basket);
  const settlement=node(invoice,'div');settlement.className='r4221-return-settlement';settlement.hidden=true;
  const fields=node(settlement,'div');fields.className='r4221-return-settle-fields';fields.append(account.parentElement,rate.parentElement);
  settlement.append(preview,history);
  const summary=node(invoice,'div');summary.className='r4221-return-summary';
  const metrics=node(summary,'div');const count=node(metrics,'small','عدد الأصناف: 0');const total=node(metrics,'b',money(0));
  const calc=button(summary,'حاسب',()=>{if(cart.length)setSettlement(settlement.hidden);});calc.className='primary calc-btn';calc.disabled=true;
  saleUI={basket,settlement,calc,count,total,clear};
 }
 function setSettlement(open){
  if(!saleUI)return;
  saleUI.settlement.hidden=!open;saleUI.basket.hidden=open;
  saleUI.calc.textContent=open?'عودة للسلة':'حاسب';
 }
"""

RESULT=r"""
   if(sale){
    const pick=button(results,'',()=>add(source));pick.className='r4221-return-item';pick.disabled=q.available<=0;
    node(pick,'strong',source.line.name??source.line.product??source.line.barcode??'صنف');
    node(pick,'small','فاتورة '+no(source.invoice));
    node(pick,'small','مباع: '+displayQty(q.bought)+' · مرتجع: '+displayQty(q.returned)+' · متاح: '+displayQty(q.available));
    node(pick,'b',Number.isFinite(source.price)?money(cents(source.price))+' / سعر البيع الأصلي':'سعر غير متاح');
    if(q.error)node(pick,'small',q.error);
   }else button(results,label,()=>add(source)).disabled=q.available<=0;
"""

LINE=r"""
   // Use the same source selection, quantity limits, original price and damaged flag.
   if(sale){
    const cardTitle=card.querySelector('strong'),sourceLabel=select.parentElement;
    const nameRow=node(card,'div');nameRow.className='r4221-return-name';nameRow.append(cardTitle);
    node(nameRow,'small','مباع: '+displayQty(q.bought)+' · مرتجع: '+displayQty(q.returned)+' · متاح: '+displayQty(q.available));
    node(nameRow,'b',Number.isFinite(item.price)?money(cents(item.price))+' / وحدة':'سعر غير متاح');
    if(q.error)node(nameRow,'small',q.error);
    for(const oldRow of [...card.querySelectorAll(':scope > .r364-row')])oldRow.remove();
    const damage=card.querySelector('input[type=checkbox]').parentElement;
    const sourceRow=node(card,'div');sourceRow.className='r4221-return-source';sourceRow.append(sourceLabel,damage);
    const qtyLabel=controls.querySelector('b'),qtyInput=document.createElement('input');qtyInput.type='text';qtyInput.inputMode='decimal';qtyInput.value=displayQty(item.qty);
    qtyInput.setAttribute('aria-label','كمية المرتجع');qtyInput.onfocus=()=>qtyInput.select();
    qtyInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();qtyInput.blur();}};
    qtyInput.onchange=()=>{
     resetView();const max=remaining(item,item),value=Number(normal(qtyInput.value).replace('٫','.'));
     if(!Number.isFinite(value)||value<=0||max<=0){qtyInput.value=displayQty(item.qty);return;}
     item.qty=Math.min(max,Math.max(Math.min(1,max),value));render();
    };
    qtyLabel.replaceWith(qtyInput);
    const remove=[...controls.querySelectorAll('button')].at(-1);remove.textContent='×';remove.className='danger del';remove.setAttribute('aria-label','إزالة الصنف من المرتجع');
    const sum=node(card,'b',money(cents(item.qty*item.price)));sum.className='sale-sum';
    card.append(nameRow,sourceRow,controls,sum,remove);card.classList.add('sale-row','r4221-return-row');
   }
"""

def replace_once(s,a,b):
    assert s.count(a)==1,(a[:100],s.count(a))
    return s.replace(a,b,1)

def apply(raw):
    s=raw.decode()
    marker='<script id="pos7-r365-return-cards">'
    a=s.index(marker)+len(marker);b=s.index('</script>',a)
    js=s[a:b]
    # Markup and presentation only. The original operation and save calls are retained verbatim.
    js=replace_once(js, ' let cart=[],settings=new Map();',LAYOUT+'\n let cart=[],settings=new Map();')
    js=replace_once(js,'   button(results,label,()=>add(source)).disabled=q.available<=0;',RESULT)
    js=replace_once(js,"  clearTimeout(searchTimer);query.value='';currentTerm=null;resultLimit=40;status.textContent='';render();","  clearTimeout(searchTimer);query.value='';currentTerm=null;resultLimit=40;status.textContent='';if(saleUI)setSettlement(false);render();")
    js=replace_once(js,"   }\n  }\n  if(!cart.length)return;\n  node(preview,'h3','تسوية المرتجع');","   }\n"+LINE+"""  }
  if(saleUI){
   saleUI.count.textContent='عدد الأصناف: '+cart.length;
   saleUI.total.textContent=money(0);saleUI.calc.disabled=!cart.length;saleUI.clear.disabled=!cart.length;
   if(!cart.length){setSettlement(false);node(basket,'div','لم تتم إضافة أصناف').className='empty';}
  }
  if(!cart.length)return;
  node(preview,'h3','تسوية المرتجع');""")
    js=replace_once(js,"  catch(error){node(preview,'p',error.message);return;}","  catch(error){if(saleUI)saleUI.total.textContent='غير متاح';node(preview,'p',error.message);return;}")
    js=replace_once(js,"  row(preview,'إجمالي المرتجع',money(plan.groups.reduce((n,g)=>n+g.total,0)));","  if(saleUI)saleUI.total.textContent=money(plan.groups.reduce((n,g)=>n+g.total,0));\n  row(preview,'إجمالي المرتجع',money(plan.groups.reduce((n,g)=>n+g.total,0)));")
    js=replace_once(js,"  });\n }\n\n if(original)","  });\n  if(sale)save.className='primary';\n }\n\n if(original)")
    js=replace_once(js," if(original){partySearch.disabled=true;party.disabled=true;refreshResults();}\n dialog.showModal();"," if(original){partySearch.disabled=true;party.disabled=true;refreshResults();}\n if(sale)render();\n dialog.showModal();")
    assert 'window.POS7R365.commit(sale,cart,settings,account.value,Number(rate.value),token)' in js
    assert "let invoiceScope=!original?'1':'all'" in js
    assert 'return original||scope===\'all\'?all:all.slice(0,Number(scope));' in js
    return (s[:a]+js+s[b:]+STYLE).encode()

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('html',type=Path);p.add_argument('--output',type=Path);args=p.parse_args()
    data=apply(args.html.read_bytes());(args.output or args.html).write_bytes(data)
    print('Sales return layout patch:',hashlib.sha256(data).hexdigest())
