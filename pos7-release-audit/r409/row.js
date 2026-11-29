(function(){'use strict';
const $=id=>document.getElementById(id);
const can=p=>typeof window.v250Can==='function'&&window.v250Can(p);
const denied=()=>toast('لا توجد صلاحية لهذا الأمر');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dates(ids){const d=today();for(const id of ids){const e=$(id);if(e)e.value=d;if(window.pos387PeriodValues)window.pos387PeriodValues[id]=d;}}
function page(id){openPage(id);return $(id)?.classList.contains('active')===true;}
function focus(id){const e=$(id);if(!e)return;requestAnimationFrame(()=>{e.closest('.panel')?.scrollIntoView({block:'start'});e.focus({preventScroll:true});});}
function cashFocus(id){if(page('cashbox'))focus(id);}
function movement(){dates(['cash286From','cash286To']);const a=$('cash286Account'),u=$('cash286User');if(a)a.value='cashier_usd';if(u)u.value='';if(page('cashMovement286'))pos286InitCashReport();}
function remit(){if(page('cashbox'))pos222RemitCashiers();}
function fx(){if(page('saleSettingsPage')){pos7RenderSaleSettings();focus('pos385NewRate');}}
function inventory(){if(page('pos7CashInventoryReports'))pos7InvReportInit();}
const modes={
 r409_lbp:{label:'الصناديق النقدية بالليرة اللبنانية',accounts:['cashier_lbp','main_lbp'],currency:'LBP'},
 r409_usd:{label:'الصناديق النقدية بالدولار',accounts:['cashier_usd','main_usd'],currency:'USD'},
 r409_combined:{label:'الصندوقان — الإجمالي بالدولار',accounts:['cashier_lbp','main_lbp','cashier_usd','main_usd'],currency:'USD',combined:true}
};
const originalStatement=window.renderCashStatement;
const e=v=>esc(String(v??''));
function renderGrouped(mode){
 if(!can('cash'))return denied();
 const box=$('cashStatement'),f=$('cashStmtFrom')?.value,t=$('cashStmtTo')?.value;
 if(!box)return;
 box.replaceChildren();
 if(!f||!t||f>t)return toast('حدد فترة صحيحة: تاريخ البداية قبل النهاية');
 const rate=Number(state.fxRate);
 if(mode.combined&&(!Number.isFinite(rate)||rate<=0))return toast('سعر الصرف غير صالح');
 const d=cashStmtData(mode.accounts);
 const conv=(value,currency)=>mode.combined?mcEqUSD(value,currency,rate):nv(value||0);
 const money=value=>mcFmt(value,mode.currency);
 const opening=mode.combined?conv(d.openUSD,'USD')+conv(d.openLBP,'LBP'):mode.currency==='USD'?d.openUSD:d.openLBP;
 let running=opening,inAmt=0,outAmt=0;
 const rows=d.rows.map(x=>{
   const currency=mcCur(x.account),a=conv(x.amount,currency),inc=Math.max(0,a),out=Math.max(0,-a);
   inAmt+=inc;outAmt+=out;running+=a;
   return '<tr><td>'+e(new Date(x.date).toLocaleString('ar-LB'))+'</td><td>'+e(MC_ACCOUNTS[x.account]||x.account)+'</td><td class="desc">'+e(x.title||'حركة صندوق')+(x.ref?' • '+e(x.ref):'')+(x.party?'<br><small>'+e(x.party)+'</small>':'')+'</td><td>'+(inc?money(inc):'—')+'</td><td>'+(out?money(out):'—')+'</td><td>'+money(running)+'</td></tr>';
 }).join('');
 const fields=[['opening','رصيد أول الفترة',opening],['in','إجمالي الداخل',inAmt],['out','إجمالي الخارج',outAmt],['end','رصيد نهاية الفترة',running]];
 const summary=fields.map(([k,label,value])=>'<div>'+label+'<b data-r409-field="'+k+'">'+money(value)+'</b></div>').join('');
 const note=mode.combined?'<div class="muted">جميع القيم بالدولار. سعر الصرف المعتمد للعرض: 1 USD = '+e(mcFmt(rate,'LBP'))+'؛ مبلغ الدولار لا يُحوّل.</div>':'';
 box.innerHTML='<div id="cashStatementPaper" style="background:#fff;padding:8px"><h3>'+e(mode.label)+'</h3><div class="muted">من '+e(f)+' إلى '+e(t)+' • الكاشير والصندوق الكبير (دون الكرت)</div>'+note+'<div class="cash-stmt-summary">'+summary+'</div><div class="cash-stmt-wrap"><table class="cash-stmt"><thead><tr><th>التاريخ</th><th>الصندوق</th><th>البيان / المرجع</th><th>داخل</th><th>خارج</th><th>الرصيد</th></tr></thead><tbody><tr><td colspan="5">رصيد أول الفترة</td><td>'+money(opening)+'</td></tr>'+(rows||'<tr><td colspan="6">لا توجد حركات في هذه الفترة</td></tr>')+'</tbody><tfoot><tr><th colspan="3">الإجماليات</th><th>'+money(inAmt)+'</th><th>'+money(outAmt)+'</th><th>'+money(running)+'</th></tr></tfoot></table></div></div>';
}
function statementRender(){const mode=modes[$('cashStmtBox')?.value];if(mode)return renderGrouped(mode);return originalStatement.apply(this,arguments);}
function installStatement(){
 const select=$('cashStmtBox');if(!select||select.dataset.r409Ready)return;
 for(const [id,mode] of Object.entries(modes)){const option=document.createElement('option');option.value=id;option.textContent=mode.label;select.append(option);}
 select.dataset.r409Ready='1';
 window.renderCashStatement=renderCashStatement=statementRender;
 for(const id of ['cashStmtBox','cashStmtFrom','cashStmtTo'])$(id)?.addEventListener('change',()=>{if($('cashStatementPage')?.classList.contains('active')&&can('cash'))renderCashStatement();});
}
function statement(mode){installStatement();dates(['cashStmtFrom','cashStmtTo']);if(!page('cashStatementPage'))return;const sel=$('cashStmtBox');if(!sel)return;sel.value=mode;renderCashStatement();}
const actions=[
 ['cashbox','الصندوق','🏦','cash',()=>page('cashbox')],
 ['cashMovement','حركة الصندوق','≡','cash',movement],
 ['cashAdjust','تعديل الصندوق','✎','cash',()=>cashFocus('cashAdjustAccount')],
 ['cashRemit','ترحيل الكاشير','⇥','cash',remit],
 ['cashExchange','تصريف الصناديق','⇄','cash',()=>cashFocus('mcFrom')],
 ['cashLBP','تقرير الصندوق اللبناني','ل.ل','cash',()=>statement('r409_lbp')],
 ['cashUSD','تقرير صندوق الدولار','$','cash',()=>statement('r409_usd')],
 ['cashCombined','الصندوقان بالدولار','Σ','cash',()=>statement('r409_combined')],
 ['exchangeRate','سعر الصرف','↻','cash',fx],
 ['inventoryReports','تقارير وجرد المخزون','📦','stock',inventory],
 ['dailyCash','النقدي اليومي والطباعة','▤','cash',()=>statement('cashier')]
];
function mount(){
 pos408MountCommands();installStatement();
 const card=$('r407Commands');if(!card||$('r409Row'))return;
 const row=document.createElement('div');row.id='r409Row';row.className='r407-row';row.setAttribute('aria-label','كل الأوامر — الصف الثالث');
 for(const [id,label,icon,permission,run] of actions){
   const b=document.createElement('button');b.type='button';b.dataset.command=id;b.title=label;b.setAttribute('aria-label',label);
   const c=document.createElement('span');c.className='r407-circle';c.setAttribute('aria-hidden','true');c.textContent=icon;
   const text=document.createElement('span');text.textContent=label;b.append(c,text);
   b.onclick=()=>{if(!can(permission))return denied();run();};row.append(b);
 }
 card.append(row);
}
window.pos409MountCommands=mount;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
