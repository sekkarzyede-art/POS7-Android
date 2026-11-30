const fs=require('fs'),assert=require('assert'),vm=require('vm'),path=require('path'),{chromium}=require('playwright');
(async()=>{
 const file=process.argv[2],h=fs.readFileSync(file,'utf8'),extract=(tag,id)=>h.match(new RegExp('<'+tag+' id="'+id+'">([\\s\\S]*?)<\\/'+tag+'>'))[1];
 process.env.TZ='Asia/Beirut';
 const fields={pos416QuickDate:{value:'',max:'',dataset:{}}};
 const sandbox={Date,Intl,console,document:{getElementById:id=>fields[id]},toast:()=>{}};
 vm.createContext(sandbox);vm.runInContext(extract('script','pos7-r416-date-helpers'),sandbox);
 const now=new Date(2026,10,30,0,15,12),previous='2026-11-29';
 assert.equal(sandbox.pos416Today(now),'2026-11-30');assert.equal(sandbox.pos416VoucherDate('2026-11-30',now),now.toISOString());
 assert.equal(sandbox.pos416Today(new Date(sandbox.pos416VoucherDate(previous,now))),previous);
 assert.throws(()=>sandbox.pos416VoucherDate('2026-12-01',now));assert.throws(()=>sandbox.pos416VoucherDate('2026-02-30',now));assert.throws(()=>sandbox.pos416VoucherDate('',now));
 sandbox.pos416RefreshDate('pos416QuickDate');assert.equal(fields.pos416QuickDate.value,sandbox.pos416Today());
 fields.pos416QuickDate.dataset.pos416Manual='1';fields.pos416QuickDate.value=previous;sandbox.pos416RefreshDate('pos416QuickDate');assert.equal(fields.pos416QuickDate.value,previous);
 sandbox.pos416RefreshDate('pos416QuickDate',true);assert.equal(fields.pos416QuickDate.value,sandbox.pos416Today());
 assert(h.includes("al=allocate(p,date)")&&h.includes("pos7AllocateCustomerReceipt(selectedCustomer,amountUSD,date)")&&h.includes("al=allocate(t,date)")&&h.includes("ref,date,createdAt,customer:who"));
 assert(h.includes("pos416ReadDate('pos416CustomerDate')")&&h.includes("pos416ReadDate('pos416SupplierDate')")&&h.includes("pos416SelectedDay('pos416QuickDate')"));
 assert(h.includes('var fixedBrandText=\'المتجر\';')&&!h.includes('متجر المتجر الثاني'));
 const state={fxRate:90000,customers:{'علي':20,'صفر':0,'زبون نقدي':50},suppliers:{'مورد':35},customerPayments:[{ref:'RCV-1',customer:'علي',date:now.toISOString(),fxRate:90000}],supplierPayments:[{ref:'PAY-1',supplier:'مورد',date:now.toISOString()}],mcLedger:[
 {account:'cashier_usd',amount:20,date:now.toISOString(),ref:'RCV-1',title:'سند قبض من الزبون',party:'علي'},
 {account:'cashier_lbp',amount:900000,date:now.toISOString(),ref:'RCV-1',title:'سند قبض من الزبون',party:'علي'},
 {account:'main_usd',amount:-12,date:now.toISOString(),ref:'PAY-1',title:'سند صرف للمورد',party:'مورد'},
 {account:'cashier_usd',amount:100,date:new Date(2026,10,29,23,59).toISOString(),ref:'RCV-0',title:'سند قبض من الزبون'}]};
 const vm2={window:{v250Can:()=>true,pos398CustomerStatementBalanceUSD:n=>state.customers[n],pos265SupplierBalanceUSD:n=>state.suppliers[n]},state,Date,Intl,console};
 vm.createContext(vm2);vm.runInContext(extract('script','pos7-r416-daily-cash'),vm2);vm.runInContext(extract('script','pos404-debt-names'),vm2);
 const cash=vm2.window.pos397DailyCashSnapshot(state,now);assert.equal(cash.rows.length,2);assert.equal(cash.incoming,3000);assert.equal(cash.outgoing,1200);assert.equal(cash.balance,1800);
 assert.equal(vm2.window.pos404DebtNameSnapshot('customer').totalCents,2000);assert.equal(vm2.window.pos404DebtNameSnapshot('supplier').totalCents,3500);
 const ids=[];for(const v of [407,408,409,410,411,414])ids.push(...[...extract('script','pos7-r'+v+'-commands').split('const actions=[')[1].split('\n];')[0].matchAll(/^\s*\['([^']+)','([^']+)'/gm)].map(m=>[m[1],m[2]]));
 const names=['dailyCashPrint','supplierBalancesPrint','customerBalancesPrint'],all=['homeCards',...ids.map(x=>x[0]),...names];
 const iconDir=path.join(path.dirname(file),'r413-icons');assert.equal(fs.readdirSync(iconDir).filter(x=>x.endsWith('.webp')).length,82);
 for(const id of all)assert(fs.statSync(path.join(iconDir,id+'.webp')).size>0,id);
 const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:960,height:800},hasTouch:true});
 const body='<section id="home" class="page active home-page" data-r415-view="commands"><button id="r415Back">عودة</button><section id="r407Commands" dir="rtl"><div class="r407-row">'+ids.map(([id,label])=>'<button type="button" data-command="'+id+'"><span class="r407-circle"></span><span>'+label+'</span></button>').join('')+'</div></section></section>';
 await p.route('https://test.local/r413-icons/**',r=>r.fulfill({contentType:'image/webp',path:path.join(iconDir,path.basename(r.request().url()))}));
 await p.route('https://test.local/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html dir="rtl"><head><style>body{margin:0}.page{display:none}.page.active{display:block}</style></head><body>'+body+'</body></html>'}));
 await p.goto('https://test.local/');
 for(const id of ['pos7-r407-command-style','pos7-r412-illustrated','pos7-r413-command-performance','pos7-r415-home-style','pos7-r416-blue'])await p.addStyleTag({content:extract('style',id)});
 await p.evaluate(()=>{window.pos414MountCommands=()=>{};window.calls=[];window.permission=true;window.v250Can=()=>permission;window.toast=x=>calls.push('denied');window.pos397PrintDailyCash=()=>calls.push('cash');window.pos404DebtNames=k=>calls.push(k);});
 for(const id of ['pos7-r415-command-home','pos7-r416-reports','pos7-r413-command-interaction'])await p.addScriptTag({content:extract('script',id)});
 const card=p.locator('#r407Commands');assert.equal(await card.locator('button').count(),82);assert.equal(await card.locator('img').count(),82);
 assert.deepEqual(await card.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.command)),all);
 for(const width of [960,360]){
  await p.setViewportSize({width,height:800});await p.evaluate(()=>scrollTo(0,0));const rows=await card.locator('button').evaluateAll(bs=>{const m=new Map;for(const b of bs){const r=b.getBoundingClientRect(),y=Math.round(r.top);m.set(y,(m.get(y)||0)+1);}return [...m.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1]);});
  assert.deepEqual(rows,[...Array(16).fill(5),2]);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 for(const id of names)await card.locator('[data-command="'+id+'"]').click();
 assert.deepEqual(await p.evaluate(()=>calls),['cash','supplier','customer']);
 await p.evaluate(()=>permission=false);await card.locator('[data-command="dailyCashPrint"]').click();assert.equal(await p.evaluate(()=>calls.at(-1)),'denied');
 await browser.close();console.log('PASS R416: local dates at midnight, validation, manual dates, daily cash and USD balance snapshots, 82 icons, permission and 5 columns.');
})().catch(e=>{console.error(e);process.exit(1)});
