const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage();
 const path=require('node:path'),{pathToFileURL}=require('node:url');const f=path.join(path.dirname(process.argv[2]),'__tools15_test.html');fs.writeFileSync(f,'<!doctype html><section id="home" class="active"><div id="r407Commands"></div></section><div id="r420StaffActions"></div>');await p.goto(pathToFileURL(f).href);fs.unlinkSync(f);
 await p.evaluate(()=>{
  window.actor={userId:'USR-SUPER-1',sessionId:'A'};window.v250CurrentActor=()=>actor;
  window.state={sales:[{id:'laterCancelled',number:'SAL-000009',date:'2026-12-04T11:00:00Z',cancelled:true},{id:'a',number:'SAL-000006',date:'2026-12-04T10:00:00Z',customer:'A'},{id:'b',number:'SAL-000007',date:'2026-12-04T10:00:00Z',customer:'B'},{id:'older',number:'SAL-000008',date:'2026-12-03T10:00:00Z'}],purchases:[],customerPayments:[]};
  window.edits=[];window.messages=[];window.rejects=0;window.editSale=id=>edits.push(id);window.toast=m=>messages.push(m);window.r420Reject=()=>rejects++;
  window.draft=false;window.pos187LeaveGuard={hasDraft:()=>draft};window.r427ShortcutPolicy={allowed:()=>true};
 });
 await p.addScriptTag({content:get('pos7-v293-edit-invoice-menu')});
 await p.addScriptTag({content:get('r427-print-script')});
 await p.addScriptTag({content:get('r427-group-script')});
 const btn=p.locator('#r427Group-sales button[data-command="editLatestSale"]');
 await btn.waitFor();assert.equal(await btn.count(),1);assert.equal(await btn.getAttribute('aria-label'),'تعديل آخر فاتورة بيع');
 assert.equal(await btn.locator('img').evaluate(async e=>{await e.decode();return e.naturalWidth>0&&e.getAttribute('src')==='r427-print/editLatestCustomerSale.webp'}),true);
 const before=await p.evaluate(()=>JSON.stringify(state));
 await btn.click();assert.deepEqual(await p.evaluate(()=>edits),['b']);assert.equal(await p.evaluate(()=>JSON.stringify(state)),before);
 await p.evaluate(()=>draft=true);await btn.click();assert.deepEqual(await p.evaluate(()=>edits),['b']);assert.match(await p.evaluate(()=>messages.at(-1)),/مسودة/);
 await p.evaluate(()=>{draft=false;state.customerPayments=[{id:'receipt',ref:'REC-1',invoiceId:'b'}]});await btn.click();assert.deepEqual(await p.evaluate(()=>edits),['b']);assert.match(await p.evaluate(()=>messages.at(-1)),/سند فعّال/);
 await p.evaluate(()=>{state.customerPayments[0].cancelled=true});await btn.click();assert.deepEqual(await p.evaluate(()=>edits),['b','b']);
 await p.evaluate(()=>{state.sales=[]});await btn.click();assert.match(await p.evaluate(()=>messages.at(-1)),/لا توجد فاتورة/);
 await p.evaluate(()=>{actor={userId:'staff',sessionId:'B'};r427Print.mount(document.getElementById('r420StaffActions'))});assert.equal(await p.locator('#r420StaffActions [data-command="editLatestSale"]').count(),0);
 await btn.click();assert.equal(await p.evaluate(()=>rejects),1);assert.deepEqual(await p.evaluate(()=>edits),['b','b']);
 await b.close();console.log('PASS new icon in Sales; exact latest noncancelled selection, serial tie, no write on open, draft and receipt guards, no invoices, staff and stale session denied. Final editSale entry stubbed; existing persistence untouched.');
})().catch(e=>{console.error(e);process.exit(1)});
