const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
const h=fs.readFileSync(process.argv[2],'utf8'),js=h.match(/<script id="pos7-r411-commands">([\s\S]*?)<\/script>/)[1],css=h.match(/<style id="pos7-r407-command-style">([\s\S]*?)<\/style>/)[1];
const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:960,height:1200}});
await p.clock.install({time:new Date(2026,0,15,14)});
const fields=['pos712ProfitSupplier','pos712ProfitCustomer','pos712ProfitProduct','pos712ProfitCategory','pos712InvoiceNumber','pos742Product'];
await p.setContent('<section class="page active" id="home"><section id="r407Commands">'+[11,11,11,13].map((n,i)=>'<div class="r407-row" id="oldRow'+i+'">'+('<button>old</button>'.repeat(n))+'</div>').join('')+'</section></section><section class="page" id="queries"><input id="reportFrom" type="date"><input id="reportTo" type="date">'+fields.map(id=>'<div style="margin-top:200px"><input type="search" id="'+id+'" list="'+id+'List"><datalist id="'+id+'List"><option value="Choice"></option></datalist></div>').join('')+'<input id="pos742Customer"><div class="pos713-comparisons">comparisons</div><div id="pos742ProductMovementResult"></div><div id="reportsHub"></div></section>');
await p.addStyleTag({content:css});
await p.evaluate(()=>{
 window.calls=[];window.permissions={stock:true,reports:true};window.v250Can=k=>permissions[k];window.toast=t=>calls.push(['toast']);window.pos410MountCommands=()=>{};window.pos387PeriodValues={};
 window.openPage=id=>{document.querySelectorAll('.page').forEach(e=>e.classList.toggle('active',e.id===id));calls.push(['page',id]);};
 window.pos411OpenPhotoSearch=()=>calls.push(['photo']);
 window.pos411RefreshReportSelectors=()=>calls.push(['refresh']);
 window.pos712FillInvoiceNumbers=()=>calls.push(['invoiceList']);
 window.pos712Run=t=>{const from=document.getElementById('reportFrom').value,to=document.getElementById('reportTo').value;calls.push(['report',t,from,to]);document.getElementById('reportsHub').innerHTML='<p>result</p>'};
 window.pos742RunProductMovement=c=>{calls.push(['movement',c,document.getElementById('reportFrom').value,document.getElementById('reportTo').value]);document.getElementById('pos742ProductMovementResult').innerHTML='<p>movement result</p>'};
 const native=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(){window.lastJump=this.id||this.className;return native.apply(this,arguments)};
});
await p.addScriptTag({content:js});await p.evaluate(()=>pos411MountCommands());
assert.equal(await p.locator('#r411Row').count(),1);assert.equal(await p.locator('#r411Row button').count(),12);assert.equal(await p.locator('#r407Commands button').count(),58);
const click=async id=>{await p.evaluate(()=>openPage('home'));await p.locator('#r411Row [data-command="'+id+'"]').click();};
const last=()=>p.evaluate(()=>calls.at(-1));
await click('productPhoto');assert.deepEqual(await last(),['photo']);
for(const [cmd,id,type] of [['monthlySupplierProfit','pos712ProfitSupplier','profit-supplier-one'],['monthlyCustomerProfit','pos712ProfitCustomer','profit-customer-one'],['monthlyProductProfit','pos712ProfitProduct','profit-product-one'],['monthlyCategoryProfit','pos712ProfitCategory','profit-category-one'],['monthlyInvoiceProfit','pos712InvoiceNumber','profit-invoice-one']]){
 await click(cmd);await p.waitForFunction(x=>document.activeElement.id===x,id);assert.equal(await p.locator('#'+id).inputValue(),'');
 await p.locator('#'+id).fill('Choice');await p.locator('#'+id).dispatchEvent('change');
 assert.deepEqual(await last(),['report',type,'2026-01-01','2026-01-15']);await p.waitForFunction(()=>lastJump==='reportsHub');
}
for(const [cmd,type,from,to] of [['profitToday','profit-period-day','2026-01-15','2026-01-15'],['profitCurrentMonth','profit-period-month','2026-01-01','2026-01-15'],['profitPreviousMonth','profit-period-month','2025-12-01','2025-12-31'],['profitWholeYear','profit-period-year','2026-01-01','2026-12-31']]){
 await click(cmd);assert.deepEqual(await last(),['report',type,from,to]);await p.waitForFunction(()=>lastJump==='reportsHub');
}
await click('performanceMonitor');await p.waitForFunction(()=>lastJump==='pos713-comparisons');
await click('productMovementMonth');await p.waitForFunction(()=>document.activeElement.id==='pos742Product');await p.locator('#pos742Product').fill('Choice');await p.locator('#pos742Product').dispatchEvent('change');
assert.deepEqual(await last(),['movement',false,'2026-01-01','2026-01-15']);await p.waitForFunction(()=>lastJump==='pos742ProductMovementResult');
assert.equal(await p.evaluate(()=>pos411ReportTarget),'movement');await click('profitToday');assert.equal(await p.evaluate(()=>pos411ReportTarget),'report');
await p.evaluate(()=>{permissions.stock=false;permissions.reports=false});await click('productPhoto');assert.deepEqual(await last(),['toast']);await click('profitToday');assert.deepEqual(await last(),['toast']);
for(const width of [960,360]){await p.setViewportSize({width,height:1200});const tops=await p.locator('#r411Row button').evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().top));assert.equal(new Set(tops).size,1);assert(await p.locator('#r411Row').evaluate(x=>x.getBoundingClientRect().top>document.getElementById('oldRow3').getBoundingClientRect().top));}
assert(h.includes("search('pos205-file','اختيار صنف لإضافة صورة')")&&h.includes('window.pos411RefreshReportSelectors=refreshSelectorsIfNeeded')&&h.includes('window.pos411ReportTarget==="movement"'));
await browser.close();console.log('PASS R411: 58 shortcuts, 12 new routes, selector and result focus, January rollover, annual period, photo search, permissions, layout.');
})().catch(e=>{console.error(e);process.exit(1)});
