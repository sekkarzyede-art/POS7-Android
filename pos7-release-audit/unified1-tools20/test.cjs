const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),id='r427-tools20-compact-invoice-rows',css=h.split('<style id="'+id+'">')[1].split('</style>')[0];
const report=h.split('<script id="pos712-report-engine">')[1].split('</script>')[0];
const invoiceRows=report.match(/ function invoiceRows\(kind\)\{[^\n]+/)[0];
const table=report.match(/ function table\(headers,rows,empty\)\{[^\n]+/)[0];
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage();
try{
for(const [width,height] of [[640,960],[1280,800],[390,844],[844,390]]) for(const kind of ['sale-all','purchase-all']){
 await p.setViewportSize({width,height});await p.setContent('<!doctype html><html dir="rtl" data-r429-theme="cream-coffee"><body><div id="fixture"></div><table id="control" class="statement-table"><tbody><tr><td>كشف حساب عادي</td></tr></tbody></table></body></html>');
 await p.evaluate(({h,id,invoiceRows,table,kind})=>{
 const d=new DOMParser().parseFromString(h,'text/html');for(const s of d.querySelectorAll('style'))if(s.id!==id)document.head.append(s.cloneNode(true));
 const source=invoiceRows+'\n'+table+'\nreturn invoiceRows(kind)';
 const data=[{id:'a',customer:'عميل تجريبي',supplier:'مورد تجريبي',date:'2026-12-04T08:00:00',total:236.06},{id:'b',customer:'عميل آخر',supplier:'مورد آخر',date:'2026-12-04T09:00:00',total:200.20}];
 const render=new Function('kind','activeRows','paymentIsCredit','paidUSDValue','esc','docNo','money','usd','debtUSDValue','summaryCard','titleFor','custom','currentChoice',source);
 document.querySelector('#fixture').innerHTML=render(kind,()=>data,()=>true,()=>0,String,x=>x.id==='a'?'INV-000001':'INV-000002',v=>'$'+Number(v).toFixed(2),(x,v)=>v,x=>x.total,()=>'',()=>kind,{type:kind},()=> '');
 },{h,id,invoiceRows,table,kind});
 const measure=()=>p.evaluate(()=>({rows:[...document.querySelectorAll('#fixture tbody tr')].map(r=>({height:r.getBoundingClientRect().height,widths:[...r.cells].map(c=>c.getBoundingClientRect().width),text:r.textContent,actions:[...r.querySelectorAll('button')].map(x=>({w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height,key:x.dataset.action,kind:x.dataset.pos732Invoice,id:x.dataset.id,font:getComputedStyle(x).fontSize}))})),control:document.querySelector('#control tr').getBoundingClientRect().height}));
 const before=await measure();assert.equal(before.rows.length,2);assert(before.rows.every(r=>r.height>0&&r.actions.length===4));
 await p.addStyleTag({content:css});const after=await measure();
 assert.equal(after.control,before.control);
 for(let i=0;i<before.rows.length;i++){const x=before.rows[i],z=after.rows[i];assert(z.height<x.height-8,JSON.stringify({width,height,x,z}));assert.equal(z.text,x.text);assert.deepEqual(z.widths,x.widths);for(let j=0;j<4;j++){const a=x.actions[j],c=z.actions[j];assert(c.h>=27.9);assert.equal(c.w,a.w);assert.equal(c.font,a.font);assert.equal(c.id,a.id);assert.equal(c.kind,a.kind);assert.equal(c.key,a.key);}}
 console.log(kind,width,height,'row height',before.rows[0].height,'=>',after.rows[0].height);
 await p.emulateMedia({media:'print'});assert(await p.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('#fixture tbody td')).paddingTop)!==3));await p.emulateMedia({media:'screen'});
}
console.log('PASS Tools20: actual sales/purchases report renderer, compact rows, unchanged columns/font/actions and unrelated ledger, screen only');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
