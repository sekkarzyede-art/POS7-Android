import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2],'utf8');
const src=fs.readFileSync(new URL('../lab/publisher.js',import.meta.url),'utf8');
const start=html.indexOf('<script id="pos7-r423-manager-kpis">')+'<script id="pos7-r423-manager-kpis">'.length;
const end=html.indexOf('window.POS7R423={ranges,stats,inventory,capital,dormant};',start)+'window.POS7R423={ranges,stats,inventory,capital,dormant};'.length;
const report=html.slice(start,end)+'})();';
const d0=html.indexOf('window.pos404DebtNameSnapshot=function(kind){'),d1=html.indexOf('window.pos404DebtNames=function(kind)',d0);
const debt=html.slice(d0,d1);
const g0=html.indexOf('<script id="tab2-growth10">')+'<script id="tab2-growth10">'.length,g1=html.indexOf('function snapshot(k)',g0);
const growth=html.slice(g0,g1)+'window.testGrowthActivity=activity;})();';
const nv=html.match(/function nv\(v\)\{[\s\S]*?\n\}/)[0];
let now=Date.parse('2026-12-20T10:00:00Z'),actor={userId:'USR-SUPER-1',sessionId:'owner'},can=true,calls=0;
class Clock extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}}
const state={fxRate:90000,products:[{stock:10,cost:2,sell:4},{stock:-2,cost:1,sell:2},{stock:99,cost:99,sell:99,deleted:true}],
 customers:{A:{},B:{},'زبون نقدي':{}},suppliers:{C:{},D:{}},
 sales:[{date:'2026-12-20T09:00:00Z',id:'s1',profitUSD:150,totalUSD:1000,customer:'A'}],salesReturns:[],
 purchases:[{id:'p1',date:'2026-12-02T09:00:00Z',totalUSD:200,supplier:'C'},{id:'p2',date:'2026-12-03T09:00:00Z',total:900000,currency:'LBP',fxRate:90000,supplier:'D'},{id:'p0',date:'2026-11-30T09:00:00Z',totalUSD:999},{id:'p3',date:'2026-12-05T09:00:00Z',totalUSD:999,cancelled:true}],
 purchaseReturns:[{id:'r1',date:'2026-12-10T00:00:00+02:00',amountUSD:20,supplier:'C'}],
 returnAccountingReversals:[{id:'rev1',date:'2026-12-11T00:00:00+02:00',kind:'return',sale:false,partyDeltaUSD:5}],
 expenses:[{id:'e1',date:'2026-12-20T09:00:00Z',amountUSD:10},{id:'e2',date:'2026-12-01T00:00:00+02:00',amountUSD:7},{id:'e3',date:'2026-11-30T23:59:59+02:00',amountUSD:100}],
 mcLedger:[{account:'cashier_usd',amount:100}],ownerWallet:{transactions:[{type:'owner_loan',amountUSD:40},{type:'owner_deposit',amountUSD:20}]}};
const cust={A:100,B:-30},sup={C:50,D:-10};
const samples=[],timers=[],intervals=[];
const window={POS7_SPLASH_TIMING:{uiReadyAt:1},v250CurrentActor:()=>actor,v250Can:()=>can,pos485ExpenseUSD:x=>x.amountUSD,pos381WithBalanceIndex:f=>f(),pos398CustomerStatementBalanceUSD:n=>cust[n]??0,pos265SupplierBalanceUSD:n=>sup[n]??0,posHotfixSupplierLedger:{build:n=>({current:(sup[n]??0)*100})},P7TabletTest:{cashierBusy:()=>false,isBusy:()=>false},Pos7WatchRelay:{publish(){},publishDashboard(...a){samples.push(a)}},addEventListener(){}};
const document={hidden:false,readyState:'complete',addEventListener(){}};
const c=vm.createContext({state,Date:Clock,window,document,Intl,requestIdleCallback:f=>f(),setTimeout:f=>timers.push(f),setInterval:f=>intervals.push(f)});
vm.runInContext(nv+'\n'+report+'\n'+debt+'\n'+growth,c);
const realCap=window.POS7R423.capital;window.POS7R423.capital=()=>{calls++;return realCap()};
const expectedBuy=Array.from({length:20},(_,i)=>window.testGrowthActivity('2026-12-'+String(i+1).padStart(2,'0')).buy).reduce((a,b)=>a+b,0);
assert.equal(expectedBuy,195);
vm.runInContext(src,c);const original=JSON.stringify(state);timers[0]();assert.equal(calls,1);
const summary=()=>JSON.parse(samples.at(-1)[4]);
let v=summary();assert.equal(v.stock_sale_cents,3600);assert.equal(v.customer_due_cents,10000);assert.equal(v.supplier_due_cents,5000);assert.equal(v.capital_net_cents,16800);assert.equal(v.purchases_month_cents,expectedBuy*100);assert.equal(v.expenses_month_cents,1700);
const at=v.finance_observed_at;assert.equal(at,now);assert.equal(JSON.stringify(state),original);
now+=120000;intervals[0]();assert.equal(calls,1);assert.equal(summary().finance_observed_at,at);
actor={userId:'STAFF',sessionId:'staff'};state.products[0].stock=12;now+=300000;intervals[0]();assert.equal(calls,1);assert.equal(summary().stock_sale_cents,3600);assert.equal(summary().finance_observed_at,at);
now+=300000;intervals[0]();assert.equal(calls,1);assert.ok(!('finance_observed_at' in summary()));
actor={userId:'USR-SUPER-1',sessionId:'owner2'};now+=30000;intervals[0]();assert.equal(calls,2);assert.equal(summary().stock_sale_cents,4400);assert.equal(summary().finance_observed_at,now);
console.log('PASS exact existing capital/stock/debt reports, net purchases vs growth report, expenses, owner-only sampling, 5-minute throttle, stale timestamp and no accounting writes');
