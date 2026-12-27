const assert=require('node:assert/strict');
const { chromium }=require('playwright');
const fs=require('node:fs');
const path=process.argv[2]||__dirname+'/candidate.html';
const html=fs.readFileSync(path,'utf8');
const source=html.split('<script id="r427-print-script">')[1].split('</script>')[0];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const page=await browser.newPage({timezoneId:'Asia/Beirut'});
 await page.setContent('<!doctype html><html dir="rtl"><body><div id="r407Commands"></div><div id="r420StaffActions"></div></body></html>');
 await page.evaluate(()=>{
  const now=new Date(),date=(offset,hour=12,min=0)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset,hour,min).toISOString();
  const day=offset=>date(offset).slice(0,10);
  window.dates={today:day(0),prev:day(-1),prev2:day(-2),future:day(1)};
  window.state={
   customerPayments:[
    {id:'same',customer:'أحمد',amountUSD:100,date:date(0)},
    {id:'c2',customer:'أحمد',amountUSD:22,date:date(-1)},
    {id:'c3',customer:'علي',amountUSD:15,date:date(-2,23,59)},
    {id:'c4',customer:'ملغى',amountUSD:800,date:date(-2),cancelled:true},
    {id:'c5',customer:'بداية اليوم',amountUSD:5,date:date(0,0,0)}],
   supplierPayments:[
    {id:'same',supplier:'مورد ألف',amountUSD:50,date:date(0)},
    {id:'s2',supplier:'مورد باء',amountUSD:60,date:date(-1)}],
   returnVouchers:[{id:'r1',kind:'return_receipt',supplier:'مرتجع مورد',amountUSD:3,date:date(0)},{id:'r2',kind:'return_payment',customer:'مرتجع زبون',amountUSD:8,date:date(-1)}],
   pos43PartnerVouchers:[{id:'p1',kind:'capital_add',status:'posted',partnerName:'شريك',ref:'P1',amountUSD:9,date:date(0)},{id:'p2',kind:'withdrawal',status:'posted',partnerName:'شريك',ref:'P2',amountUSD:7,date:date(-1)}]
  };
  window.actorValue={userId:'USR-SUPER-1',sessionId:'manager'};
  window.v250CurrentActor=()=>actorValue;
  window.r427ShortcutPolicy={allowed:()=>false};
  window.POS7R365={payment:v=>Math.round(Number(v.amountUSD||0)*100)};
  window.logs=[];window.toast=t=>logs.push(['toast',t]);
  const show=(kind,id)=>{
   logs.push(['open',kind,id]);
   document.getElementById('pos418VoucherView')?.remove();
   const m=document.createElement('div');m.id='pos418VoucherView';m.className='show';
   m.innerHTML='<div class="pos418-bar"><button>إغلاق</button></div><button id="pos418Bluetooth">طباعة</button>';
   m.querySelector('#pos418Bluetooth').onclick=()=>logs.push(['single-print',kind,id]);
   document.body.append(m);
  };
  window.pos732VoucherAction=(kind,id,action)=>{if(action==='view')show(kind,decodeURIComponent(id));else logs.push(['edit',kind,id]);};
  window.pos418ShowVoucher=show;
  window.pos366VoucherAction=async id=>show('return',id);
  window.pos404PrintNames=async r=>logs.push(['print',r.date,r.rows.length,r.totalCents,r.title]);
 });
 await page.addScriptTag({content:source});
 await page.evaluate(()=>r427Print.mount(document.getElementById('r407Commands')));
 const click=async sel=>page.locator(sel).click();
 const diag=()=>page.locator('#r427PrintDialog');
 const checkRows=async(names,total)=>{
  const text=await diag().innerText();
  for(const n of names)assert(text.includes(n),n+' missing');
  assert(text.includes(total),'total '+total+' missing: '+text);
  assert.equal(await diag().locator('tr').count(),names.length+1);
 };
 const dateField=()=>diag().locator('input[type=date]');
 const dates=await page.evaluate(()=>window.dates);
 const result=()=>page.evaluate(()=>logs.at(-1));
 const original=await page.evaluate(()=>JSON.stringify(state));
 await click('[data-command=printReceiptsDay]');
 assert.equal(await dateField().inputValue(),dates.today);
 await checkRows(['أحمد','بداية اليوم','مرتجع مورد','شريك'],'117.00');
 assert.equal(await diag().getByText('عرض',{exact:true}).count(),4);
 await diag().locator('tr').filter({hasText:'أحمد'}).getByText('عرض',{exact:true}).click();
 assert.deepEqual(await result(),['open','receipt','same']);
 await click('#pos418VoucherView .pos418-bar button');
 assert.equal(await dateField().inputValue(),dates.today);
 await diag().getByText('اليوم السابق',{exact:false}).click();
 assert.equal(await dateField().inputValue(),dates.prev);
 await checkRows(['أحمد'],'22.00');
 await diag().getByText('عرض',{exact:true}).click();
 assert.deepEqual(await result(),['open','receipt','c2']);
 await click('#pos418VoucherView .pos418-bar button');
 assert.equal(await dateField().inputValue(),dates.prev);
 await diag().getByText('اليوم السابق',{exact:false}).click();
 assert.equal(await dateField().inputValue(),dates.prev2);
 await checkRows(['علي'],'15.00');
 assert(!(await diag().innerText()).includes('ملغى'));
 await diag().getByText('طباعة Bluetooth',{exact:true}).click();
 assert.deepEqual(await result(),['print',dates.prev2,1,1500,'سندات قبض']);
 await diag().getByText('اليوم التالي',{exact:false}).click();
 assert.equal(await dateField().inputValue(),dates.prev);
 await dateField().fill(dates.future);
 assert.equal(await dateField().inputValue(),dates.future);
 assert(await diag().getByText('لا توجد عمليات في هذه الفترة.').isVisible());
 assert(await diag().getByText('طباعة Bluetooth',{exact:true}).isDisabled());
 await diag().getByText('اليوم',{exact:true}).click();
 await diag().locator('tr').filter({hasText:'مرتجع مورد'}).getByText('عرض',{exact:true}).click();
 assert.deepEqual(await result(),['open','return','r1']);
 await click('#pos418VoucherView .pos418-bar button');
 await diag().locator('tr').filter({hasText:'شريك'}).getByText('عرض',{exact:true}).click();
 assert.deepEqual(await result(),['open','partner','p1']);
 await click('#pos418VoucherView .pos418-bar button');
 await diag().getByText('إغلاق ×',{exact:true}).click();
 await click('[data-command=printPaymentsDay]');
 await checkRows(['مورد ألف'],'50.00');
 await diag().getByText('عرض',{exact:true}).click();
 assert.deepEqual(await result(),['open','payment','same']);
 await click('#pos418VoucherView .pos418-bar button');
 await diag().getByText('اليوم السابق',{exact:false}).click();
 await checkRows(['مورد باء','مرتجع زبون','شريك'],'75.00');
 await diag().locator('tr').filter({hasText:'مورد باء'}).getByText('طباعة',{exact:true}).click();
 assert.deepEqual(await result(),['single-print','payment','s2']);
 await click('#pos418VoucherView .pos418-bar button');
 assert.equal(await dateField().inputValue(),dates.prev);
 assert(await diag().locator('tr').filter({hasText:'مرتجع زبون'}).getByText('تعديل',{exact:true}).isDisabled());
 await diag().locator('tr').filter({hasText:'مورد باء'}).getByText('تعديل',{exact:true}).click();
 assert.deepEqual(await result(),['edit','payment','s2']);
 assert.equal(await page.evaluate(()=>JSON.stringify(state)),original);
 await page.evaluate(()=>{actorValue={userId:'staff',sessionId:'staff'};r427Print.unmount();r427Print.mount(document.getElementById('r420StaffActions'));});
 assert.equal(await page.locator('#r420StaffActions [data-command=printReceiptsDay],#r420StaffActions [data-command=printPaymentsDay]').count(),0);
 console.log('PASS: same shortcuts, receipt and payment exact ID routing, returns, partner, both date arrows, picker, today, historical print totals, return to selected day, cancel exclusion, staff policy, and unchanged data');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
