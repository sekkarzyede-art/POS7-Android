import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2],'utf8');
const src=fs.readFileSync(new URL('../lab/publisher.js',import.meta.url),'utf8');
const a=html.indexOf('<script id="pos7-r423-manager-kpis">'),b=html.indexOf('window.pos423SalesStats=stats;',a);
const report=html.slice(a+'<script id="pos7-r423-manager-kpis">'.length,b+'window.pos423SalesStats=stats;'.length)+'})();';
const nv=html.match(/function nv\(v\)\{[\s\S]*?\n\}/)[0], mc=html.match(/function mcBalance\(account\)\{[^\n]+?\}/)[0];
let now=Date.parse('2026-12-20T10:00:00Z');
class Clock extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}}
const state={fxRate:90000,products:[{}],sales:[{date:'2026-12-20T09:00:00Z',profitUSD:150,totalUSD:1000},{date:'2026-12-20T09:00:00Z',profitUSD:999,totalUSD:3000,cancelled:true},{date:'2026-12-01T00:00:00+02:00',profitUSD:200,totalUSD:2000},{date:'2026-11-30T23:59:59+02:00',profitUSD:999,totalUSD:9999},{date:'2026-12-21T00:00:00+02:00',profitUSD:999,totalUSD:9999}],salesReturns:[{date:'2026-12-20T09:00:00Z',totalUSD:70,profitLossUSD:20}],expenses:[{date:'2026-12-20T09:00:00Z',amountUSD:10},{date:'2026-12-05T00:00:00+02:00',amountUSD:40}],returnAccountingReversals:[{date:'2026-12-20T09:00:00Z',kind:'return',sale:true,profitDeltaUSD:5,partyDeltaUSD:30}],
 mcLedger:[{account:'cashier_usd',amount:'100'},{account:'cashier_lbp',amount:'900,000'},{account:'main_usd',amount:500},{account:'main_lbp',amount:1800000},{account:'wish_usd',amount:'60'},{account:'wish_lbp',amount:90000},{account:'owner_wallet',amount:999999999}]};
const samples=[],timeouts=[],intervals=[],listeners={};let busy=false;
const window={POS7_SPLASH_TIMING:{uiReadyAt:1},pos485ExpenseUSD:x=>x.amountUSD,P7TabletTest:{cashierBusy:()=>busy,isBusy:()=>false},Pos7WatchRelay:{publish:(...a)=>samples.push(a),publishMonth:(...a)=>samples.push(a),publishDashboard:(...a)=>samples.push(a)},addEventListener:(event,callback)=>listeners[event]=callback};
const document={hidden:false,readyState:'complete',addEventListener:(event,callback)=>listeners[event]=callback};
const c=vm.createContext({state,Date:Clock,window,document,Intl,requestIdleCallback:f=>f(),setTimeout:(f,ms)=>timeouts.push({f,ms}),setInterval:(f,ms)=>intervals.push({f,ms})});
vm.runInContext(nv+'\n'+mc,c);vm.runInContext(report,c);vm.runInContext(src,c);
const original=JSON.stringify(state);
assert.equal(timeouts[0].ms,10000);assert.equal(intervals[0].ms,30000);assert.equal(samples.length,0);
timeouts[0].f();
assert.deepEqual(samples[0].slice(0,4),['2026-12-20','12500','28500',String(now)]);
const v=JSON.parse(samples[0][4]);
assert.deepEqual(v,{sales_today_cents:96000,invoice_count:1,sales_month_cents:296000,margin_bps:1132,cashier_cents:11000,main_cents:52000,cash_total_cents:69100});
assert.equal(v.cash_total_cents, vm.runInContext("['cashier_usd','cashier_lbp','main_usd','main_lbp','wish_usd','wish_lbp'].reduce((s,k)=>s+mcBalance(k)/(k.endsWith('_lbp')?state.fxRate:1),0)*100",c));
assert.equal(JSON.stringify(state),original);
function tick(ms=30000){now+=ms;intervals[0].f();}
tick();assert.equal(samples.length,1); // unchanged no upload
busy=true;state.sales[0].profitUSD=0;tick();assert.equal(samples.length,1);
busy=false;document.hidden=true;tick();assert.equal(samples.length,1);
document.hidden=false;tick();assert.equal(samples.length,2);assert.equal(samples[1][1],'-2500');assert.equal(samples[1][2],'13500');
tick();assert.equal(samples.length,2);tick(90000);assert.equal(samples.length,3); // heartbeat
state.mcLedger.push({account:'main_usd',amount:'INVALID'});tick();assert.equal(samples.length,4);assert.ok(!('cash_total_cents' in JSON.parse(samples[3][4])));assert.equal(samples[3][1],'-2500');
state.mcLedger.pop();now=Date.parse('2027-01-01T00:01:00+02:00');state.sales.push({date:'2027-01-01T00:00:30+02:00',profitUSD:-5,totalUSD:10});intervals[0].f();
assert.deepEqual(samples[4].slice(0,4),['2027-01-01','-500','-500',String(now)]);
assert.equal(JSON.parse(samples[4][4]).margin_bps,-5000);assert.equal(JSON.parse(samples[4][4]).sales_month_cents,1000);
now=Date.parse('2027-02-01T10:00:00+02:00');intervals[0].f();const noSales=JSON.parse(samples[5][4]);assert.equal(noSales.invoice_count,0);assert.equal(noSales.sales_month_cents,0);assert.ok(!('margin_bps' in noSales));
console.log('PASS daily/month boundaries, net sales, invoice count, weighted gross margin, exact cash six-account totals, invalid cash isolation, 30s change updates/120s heartbeat, no state writes.');
