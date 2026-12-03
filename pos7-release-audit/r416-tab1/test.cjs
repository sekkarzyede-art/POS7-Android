const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const h=fs.readFileSync(process.argv[2],'utf8'),script=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
const c={window:{}};vm.runInNewContext(script('pos397-daily-cash'),c);
const snapshot=c.window.pos397DailyCashSnapshot,now=new Date(2026,11,3,16,30);
const day='2026-12-03T09:00:00',past='2026-12-02T09:00:00';
const row=(account,amount,ref,date=day,extra={})=>({account,amount,ref,date,title:'حركة',party:'TEST',...extra});
const state={fxRate:90000,sales:[{number:'SAL-1',fxRate:80000}],customerPayments:[{ref:'REC-1',fxRate:100000}],purchases:[{number:'PUR-1',fxRate:75000}],expenses:[{ref:'EXP-1',fxRate:90000}],returnVouchers:[],salesReturns:[],purchaseReturns:[{number:'RET-1',fxRate:80000}],mcLedger:[
 row('cashier_usd',10,'SAL-1'),row('cashier_lbp',800000,'SAL-1'),
 row('cashier_lbp',500000,'REC-1'),row('cashier_usd',-2,'CHANGE'),
 row('main_usd',-20,'PUR-1'),row('main_lbp',-750000,'PUR-1'),
 row('main_lbp',-450000,'EXP-1'),row('cashier_lbp',80000,'RET-1'),
 row('cashier_usd',-7,'TRANSFER'),row('main_usd',7,'TRANSFER'),
 row('wish_usd',999,'CARD'),row('main_usd',500,'OLD',past),
 row('cashier_usd',999,'FUTURE','2026-12-03T23:00:00')
]};
const before=JSON.stringify(state);
const a=snapshot(state,now,'cashier'),b=snapshot(state,now,'main'),all=snapshot(state,now);
assert.equal(a.incoming,2600);assert.equal(a.outgoing,900);assert.equal(a.balance,1700);
assert.equal(b.incoming,700);assert.equal(b.outgoing,3500);assert.equal(b.balance,-2800);
assert.equal(all.incoming,a.incoming+b.incoming);assert.equal(all.outgoing,a.outgoing+b.outgoing);assert.equal(all.balance,-1100);
assert.equal(a.estimated,false);assert.equal(b.estimated,false);
assert(a.title.includes('الكاشير'));assert(b.title.includes('الصندوق الكبير'));assert(!a.rows.some(r=>r.ref==='EXP-1'));assert(!b.rows.some(r=>r.ref==='REC-1'));assert.equal(JSON.stringify(state),before);
const missing={fxRate:90000,mcLedger:[row('main_lbp',-90000,'UNKNOWN')]};assert.equal(snapshot(missing,now,'main').outgoing,100);assert.equal(snapshot(missing,now,'main').estimated,true);assert.equal(snapshot(missing,now,'cashier').estimated,false);
assert.equal(snapshot({mcLedger:[]},now,'main').balance,0);
assert.throws(()=>snapshot(state,now,'bad'));
const print=script('pos408-printer-settings-and-receipt');assert(print.includes("text(report.title||'جرد الصندوق اليومي'"));assert(print.includes("pos7SendNativeBluetooth(bytes,report.title||'جرد الصندوق اليومي'"));
assert(h.includes("pos397PrintDailyCash('cashier')"));assert(h.includes("pos397PrintDailyCash('main')"));
const supplier=script('pos7-v168-supplier-multipay');assert(supplier.includes("function row(account='main_usd'"));assert(supplier.includes("pos168AddSupplierPayRow=function(account='main_lbp'"));assert.equal(supplier.match(/row\('main_usd',''\)/g).length,2);assert(supplier.includes("r.account||r.source||'cashier_lbp'")); // historical reversal unchanged
const expense=script('pos7-v485-expense-accounting-and-reports');const sync=expense.slice(expense.indexOf('window.pos485SyncExpenseAccounts='),expense.indexOf(';',expense.indexOf('window.pos485SyncExpenseAccounts='))); // extract full line instead
const expenseLine=expense.split('\n').find(l=>l.startsWith('window.pos485SyncExpenseAccounts='));
const maps=expense.split('\n').filter(l=>/^var (usdAccounts|lbpAccounts)=/.test(l)).join('\n');
const select={value:'',innerHTML:''},cur={value:'USD'};const ctx={window:{},document:{getElementById:id=>id==='expenseCurrency'?cur:select}};
vm.runInNewContext(maps+'\n'+expenseLine,ctx);ctx.window.pos485SyncExpenseAccounts();assert.equal(select.value,'main_usd');cur.value='LBP';ctx.window.pos485SyncExpenseAccounts();assert.equal(select.value,'main_lbp');select.value='cashier_lbp';cur.value='USD';ctx.window.pos485SyncExpenseAccounts();assert.equal(select.value,'cashier_usd'); // intentional override preserved by currency switch
assert(expense.includes('mcBalance(key)+0.000001<amount'));assert(expense.includes('nextAccount.value=currency==="USD"?"main_usd":"main_lbp"'));
assert(script('pos7-v48571-quick-expense').includes("pick.value='main_usd'"));
assert(h.includes("mcAddPayRow('purchase',{account:'main_usd',currency:'USD',amount:0})"));assert(h.includes("mcAddPayRow('purchase',{account:r.account,currency:r.currency,amount:nv(r.amount)})"));assert(h.includes("mcAddChangeRow('purchase',{account:'cashier_lbp'})"));
assert(script('pos7-r365-return-cards').includes("account.value=sale?'main_usd':'cashier_usd'"));assert(script('pos7-r370-quick-pay').includes("select.value=k==='customer'?'cashier_usd':'main_usd'"));
assert(h.includes("rowHtml('cashier_usd','')"));assert(h.includes('pos7-r415-report-lifecycle'));
console.log('PASS R416: split cash ledgers, mixed currency, transfer, historical FX, fallback disclosure, time range, no mutation, receipt labels, defaults, preserved historical edit and reversal paths. Physical printer/Android tests remain.');
