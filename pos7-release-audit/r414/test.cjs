const fs=require('fs'),assert=require('assert'),vm=require('vm');const {chromium}=require('playwright');
const html=fs.readFileSync(process.argv[2],'utf8');
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
for(const [,attrs,body] of scripts)if(!/type=["']application\//.test(attrs))new vm.Script(body);
function script(id){const x=scripts.find(x=>x[1].includes('id="'+id+'"'));assert(x,id);return x[2];}
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
const page=await browser.newPage({viewport:{width:960,height:1536}});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.abort());
await page.setContent(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,''));
await page.evaluate(()=>{
window.state={sales:[{id:'s',number:'SAL-TEST',date:'2026-11-30T10:00:00',customer:'عميل اختبار',total:50,items:[]}],purchases:[{id:'p',number:'PUR-TEST',date:'2026-11-30T10:00:00',supplier:'مورد اختبار',total:20,items:[]}],products:[{id:'product',name:'صنف اختبار'}],customers:{},categories:[],customerPayments:[{id:'c',ref:'RCV-TEST',date:'2026-11-30T10:00:00',customer:'عميل اختبار',amount:10}],supplierPayments:[{id:'v',ref:'PAY-TEST',date:'2026-11-30T10:00:00',supplier:'مورد اختبار',amount:20}]};
window.pos391Private=false;window.pos391AllowsReport=()=>true;window.toast=()=>{};window.pos391Blocked=()=>{throw Error('blocked')};window.esc=x=>String(x);window.renderReportsHub=()=>{document.getElementById('reportsHub').innerHTML='<p>base report</p>'};window.setReportMode=()=>window.renderReportsHub();window.openPage=id=>{document.querySelectorAll('.page').forEach(e=>e.classList.toggle('active',e.id===id));};window.closeSaleCalculator=()=>document.getElementById('saleCalculatorModal').classList.remove('show');window.pos486BackToReportChoices=()=>{};window.pos100ReportRange=()=>({from:new Date('2026-11-30T00:00:00'),to:new Date('2026-11-30T23:59:59'),fromText:'30/11/2026',toText:'30/11/2026'});
document.getElementById('reportFrom').value='2026-11-30';document.getElementById('reportTo').value='2026-11-30';
window.pos100InitReportDates=()=>{};
});
for(const id of ['pos7-v443-receipt-payment-voucher-books','pos712-report-engine','pos396-report-preview','pos742-product-movement-report','pos7-r414-ui'])await page.evaluate(script(id));
await page.evaluate(()=>openPage('queries'));
// Actual report engines and voucher-book lifecycle: repeated switches without restarting.
for(let i=0;i<4;i++){
 await page.evaluate(()=>pos443OpenVoucherBook('payment'));assert(await page.locator('#pos443PaymentBook').isVisible());
 await page.evaluate(()=>pos712Run('sale-all'));assert(await page.locator('#reportsHub').isVisible());assert(!(await page.locator('#pos443PaymentBook').isVisible()));assert((await page.locator('#reportsHub').innerText()).includes('SAL-TEST'));
 await page.evaluate(()=>pos443OpenVoucherBook('receipt'));await page.evaluate(()=>renderReportsHub());assert(await page.locator('#pos443ReceiptBook').isVisible());
 await page.evaluate(()=>pos712Print());await page.waitForFunction(()=>!document.getElementById('pos396Print').disabled);assert((await page.locator('#pos396ReportTitle').innerText()).includes('القبض'));await page.locator('#pos396Close').click();
 await page.evaluate(()=>pos712Run('purchase-all'));assert(await page.locator('#reportsHub').isVisible());assert((await page.locator('#reportsHub').innerText()).includes('PUR-TEST'));
}
await page.evaluate(()=>{pos443OpenVoucherBook('payment');document.getElementById('pos742Product').value='صنف اختبار';pos742RunProductMovement(false)});assert(!(await page.locator('#pos443PaymentBook').isVisible()));
await page.evaluate(()=>{pos443OpenVoucherBook('payment');pos486BackToReportChoices()});assert(await page.locator('#reportsHub').isVisible());assert.strictEqual(await page.evaluate(()=>pos443ActiveVoucherBook()),'');
// Native print receives clean document; close restores underlying screen, even repeated close calls from old generators.
const statement=html.slice(html.indexOf('function printStatement('),html.indexOf('async function shareStatementWhatsApp('));await page.addScriptTag({content:statement});
await page.evaluate(()=>{document.getElementById('supplierStatement').innerHTML='<table><tr><td>supplier test 42</td><td><button>تسجيل دفعة</button></td></tr></table>';window.Pos7Android={printReportHtml:(doc,title)=>window.sentReport={doc,title}};printStatement('مورد','اختبار','supplierFrom','supplierTo','supplierStatement')});
await page.waitForFunction(()=>!document.getElementById('pos396Print').disabled);assert.strictEqual(await page.locator('#pos396ReportPreview[open]').count(),1);assert(await page.locator('#pos396Close').isVisible());
await page.locator('#pos396Print').click();const sent=await page.evaluate(()=>sentReport);assert(sent.doc.includes('supplier test 42'));assert(!/<script|<button/i.test(sent.doc));await page.locator('#pos396Close').click();assert.strictEqual(await page.locator('#pos396ReportPreview[open]').count(),0);
// Purchase layout with real shipped CSS at tablet widths; resizing/focusing must not pan the shell.
for(const [width,height] of [[960,1536],[960,800],[1536,960],[800,1280],[600,960]]){
 await page.setViewportSize({width,height});await page.evaluate(()=>{openPage('purchase');document.body.classList.add('p132-purchase');document.documentElement.style.setProperty('--p132-main-height','900px');});
 const bounds=await page.evaluate(()=>{const pane=document.querySelector('#purchase .sale-invoice-pane'),r=pane.getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,children:[...pane.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>({id:e.id||e.className,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right}))}});
 assert(bounds.left>=-1&&bounds.right<=width+1,JSON.stringify(bounds));for(const e of bounds.children)assert(e.left>=bounds.left-1&&e.right<=bounds.right+1,JSON.stringify({width,e,bounds}));
 await page.evaluate(()=>{const pane=document.querySelector('#purchase .sale-invoice-pane');pane.scrollLeft=-150;window.dispatchEvent(new Event('resize'))});await page.waitForTimeout(40);assert.strictEqual(await page.evaluate(()=>document.querySelector('#purchase .sale-invoice-pane').scrollLeft),0);
}
await page.setViewportSize({width:960,height:1536});await page.evaluate(()=>{document.body.classList.remove('p132-purchase');openPage('sales');document.getElementById('saleCalculatorModal').classList.add('show');window.saleCart=[{id:'preserved',qty:2}];document.getElementById('customer').value='عميل محفوظ';});
const positions=await page.evaluate(()=>{const a=document.getElementById('saveSaleBtn').getBoundingClientRect(),b=document.getElementById('pos414SaleBack').getBoundingClientRect();return [a.top,b.top,a.height,b.height]});assert(Math.abs(positions[0]-positions[1])<5,JSON.stringify(positions));
await page.locator('#pos414SaleBack').click({force:true});assert(!(await page.evaluate(()=>document.getElementById('saleCalculatorModal').classList.contains('show'))));assert.strictEqual(await page.evaluate(()=>saleCart[0].qty),2);assert.strictEqual(await page.locator('#customer').inputValue(),'عميل محفوظ');
assert.deepStrictEqual(errors,[]);console.log('PASS: report switching, voucher refresh/print/back, statement preview close/native PDF, purchase layout resizing, sale back preserves draft; all inline syntax.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
