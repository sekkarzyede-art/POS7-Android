const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:600}});
 await page.setContent('<div class="top" style="height:80px"></div><div id="home" class="active"><div id="r407Commands"><section id="r427Group-quick"></section></div></div><button id="saleDeliveryTile"></button><div id="toast"></div>');
 await page.evaluate(()=>{
  window.state={};window.actor={userId:'USR-SUPER-1',sessionId:'one'};window.v250CurrentActor=()=>actor;window.v250Can=()=>true;window.toast=t=>window.lastToast=t;
  window.r427Cash2={snapshot:(s,d,scope)=>({scope,title:scope,displayDay:'day',displayTime:'now',opening:0,incoming:100,outgoing:0,balance:100,valuation:0,rows:[]}),summary:r=>[['رصيد',r.balance]]};
  window.ready=false;window.r427PrinterReady=()=>ready;window.calls=0;window.pos397SendCashReceipt=()=>{calls++;return new Promise(r=>window.finishPrint=r)};
  window.remits=0;window.pos222RemitCashiers=()=>{remits++;return true};
 });
 await page.addScriptTag({content:get('r427-tools2-ui')});
 await page.evaluate(()=>r427Next.mount(document.getElementById('r407Commands')));
 await page.evaluate(async()=>{
  for(let i=0;i<100;i++){if(!await r427Next.press(i%2?'main':'cashier'))throw Error('switch '+i)}
  if(calls!==0)throw Error('switch caused print');
  await r427Next.press('main');if(calls!==0)throw Error('offline printed');
  ready=true;window.pending=r427Next.press('main');
  await r427Next.press('cashier');
  if(document.getElementById('r427Cash2Preview').getAttribute('aria-label')!=='cashier')throw Error('blocked switch');
  await r427Next.press('cashier');if(calls!==1)throw Error('duplicate print');
  finishPrint(true);await pending;if(!document.getElementById('r427Cash2Preview'))throw Error('late success removed other preview');
  document.querySelector('.r427Cash3Remit').click();if(remits!==1)throw Error('remit path');
  window.pending=r427Next.press('cashier');finishPrint(false);await pending;
  window.pending=r427Next.press('cashier');finishPrint(true);await pending;if(calls!==3)throw Error('retry failed');
  r427Next.setDelivery(true);let ticket=r427Next.deliveryTicket();if(document.getElementById('saleDeliveryTile').getAttribute('aria-pressed')!=='true')throw Error('toggle mismatch');
  r427Next.setDelivery(false);r427Next.setDelivery(true);r427Next.consume(ticket);if(!r427Next.deliveryActive())throw Error('old print consumed new flag');
  r427Next.consume(r427Next.deliveryTicket());if(r427Next.deliveryActive())throw Error('success did not clear');
  r427Next.setDelivery(true);actor={userId:'staff',sessionId:'two'};r427Next.reset();if(await r427Next.press('main')||r427Next.deliveryActive())throw Error('staff access');
 });
 assert(get('r427-print-script').includes('root.showSaleReport:root.showPurchaseReport'));
 assert(get('pos7-r410-commands').includes('عرض فواتير بيع اليوم'));
 assert(get('pos7-r410-commands').includes('عرض فواتير شراء اليوم'));
 assert(h.includes('id="r427ReportPeriod"'));
 assert(get('pos408-printer-settings-and-receipt').includes('await sendReceiptRaw(kind,copy'));
 assert(get('pos408-printer-settings-and-receipt').includes('return await pos7SendNativeBluetooth(nativeBytes'));
 await browser.close();console.log('PASS 100 switches, offline, pending printer switch, duplicate protection, late result, retry, remit routing, delivery revision and permissions; source anchors for report routing.');
})().catch(e=>{console.error(e);process.exit(1)});
