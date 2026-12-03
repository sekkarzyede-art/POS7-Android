const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage();
 // Use a deterministic HTTP origin for localStorage; no external services.
 await page.route('http://pos7-tools4.test/**',r=>r.fulfill({contentType:'text/html',body:'<input id="customer" value="عميل"><div id="home" class="active"><div id="r407Commands"></div></div><section id="saleSettingsPage"><div id="r427Debt30Settings" hidden><span id="r427Debt30State"></span><button data-debt30="on"></button><button data-debt30="off"></button></div></section>'}));
 await page.goto('http://pos7-tools4.test/');
 await page.evaluate(()=>{
  window.actor={userId:'USR-SUPER-1'};window.v250CurrentActor=()=>actor;window.toast=m=>window.lastToast=m;window.salePaymentType='credit';window.general=true;window.pos7AllowCredit=()=>general;
  window.age=31;window.debt=100;window.remaining=100;window.invalid=false;
  window.pos372CustomerDebtInfo=()=>({debt});
  window.pos372OpenInvoiceAges=()=>{const d=new Date();d.setDate(d.getDate()-age);return [{remaining,inv:{date:invalid?'bad':d.toISOString(),dueDate:'2099-01-01'}}]};
  window.saves=0;window.saveSale=()=>{saves++;return true};
 });
 await page.addScriptTag({content:get('r427-tools4-debt')});
 await page.evaluate(()=>{
  const P=r427DebtPolicy;P.mount(document.getElementById('r407Commands'));
  if(!P.enabled())throw Error('default');
  for(let i=0;i<100;i++)if(saveSale()!==false)throw Error('repeated save bypass');
  if(saves||salePaymentType!=='credit')throw Error('mutation or payment change');
  age=30;if(saveSale()!==true||saves!==1)throw Error('boundary');
  age=31;remaining=0;if(saveSale()!==true||saves!==2)throw Error('paid invoice');
  remaining=100;debt=0;if(saveSale()!==true||saves!==3)throw Error('settled balance');
  debt=100;invalid=true;if(saveSale()!==false)throw Error('bad date fail closed');
  invalid=false;salePaymentType='cash';if(saveSale()!==true||saves!==4)throw Error('cash blocked');
  salePaymentType='credit';document.querySelector('[data-command="credit30Block"]').click();
  if(P.enabled()||document.querySelector('[data-debt30="off"]').getAttribute('aria-pressed')!=='true')throw Error('toggle sync');
  if(saveSale()!==true||saves!==5)throw Error('manager allowance');
  general=false;if(saveSale()!==false)throw Error('global policy bypass');
  general=true;document.querySelector('[data-debt30="on"]').click();
  if(!P.enabled()||document.querySelector('[data-command="credit30Block"]').getAttribute('aria-pressed')!=='true')throw Error('reverse sync');
  actor={userId:'staff'};if(P.setEnabled(false)!==false||saveSale()!==false)throw Error('staff override');
  P.mount(document.getElementById('r407Commands'));if(document.querySelector('[data-command="credit30Block"]'))throw Error('staff icon');
 });
 const src=get('pos408-printer-settings-and-receipt');
 // Exercise actual transport body with a mock bridge, including selection lost just before dispatch.
 const a=src.indexOf('function pos7SendNativeBluetooth('),b=src.indexOf('window.pos7OnBluetoothPrinterSelected',a);
 const c=src.indexOf('window.pos7BluetoothPrintResult='),d=src.indexOf('function printViaNativeBluetooth',c);
 await page.evaluate(({send,result})=>{
  window.pick=0;window.jobs=0;window.address='';window.Pos7Android={getSelectedBluetoothPrinterAddress:()=>address,chooseBluetoothPrinter:()=>pick++,printBluetoothBase64:()=>{jobs++;pos7BluetoothPrintResult(true,'sent')}};
  window.nativePrintResolver=null;window.nativePrintTimeout=null;window.settings={printerName:'test'};window.read=()=>({copies:1});window.N=Number;window.setStatus=()=>{};window.pos7BytesBase64=()=> 'test';
  window.eval(send+';'+result+';window.directSend=pos7SendNativeBluetooth');
 },{send:src.slice(a,b),result:src.slice(c,d)});
 await page.evaluate(async()=>{
  if(await directSend(new Uint8Array([1]),'balance-report:test',true,true)||pick||jobs)throw Error('offline opens chooser');
  address='test';if(!await directSend(new Uint8Array([1]),'balance-report:test',true,true)||jobs!==1||pick||nativePrintResolver||nativePrintTimeout)throw Error('direct result');
  Pos7Android.printBluetoothBase64=()=>{throw Error('disconnected')};
  if(await directSend(new Uint8Array([1]),'balance-report:test',true,true)||nativePrintResolver||nativePrintTimeout||pick)throw Error('print failure lock');
 });
 assert(get('pos7-v300-debt-save-fix').includes('r427DebtPolicy.permit(customer,type)'));
 assert(h.includes("r427DebtPolicy.permit(customer,salePaymentType)"));
 assert(get('pos7-r357-prospective-journal').includes("r427DebtPolicy?.error(inv.customer,'credit')"));
 assert(src.includes("report.title||'جرد الصندوق اليومي'),true,true"));
 assert(!get('pos7-v372-dynamic-credit-lock-and-aging').includes("oldType('cash')"));
 await browser.close();console.log('PASS 100 rejected saves with credit unchanged, 30/31 day boundary, paid, invalid dates, cash, manager toggle, staff denied, silent native transport and error unlock. Physical paper not verified.');
})().catch(e=>{console.error(e);process.exit(1)});
