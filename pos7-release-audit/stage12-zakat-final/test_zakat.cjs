const assert=require('node:assert/strict');
const q=require('./zakat.js');
const b={stock:4000000,cash:700000,receivable:2000000,liabilities:1600000},f={exclude:300000,liabilities:null,share:100,nisab:100000,stockOverride:null};
const x=q.compute(b,f);assert.equal(x.base,4800000);assert.equal(x.owed,120000);assert.equal(q.compute(b,{...f,share:50}).owed,60000);assert.equal(q.compute(b,{...f,nisab:5000000}).owed,0);assert.throws(()=>q.compute(b,{...f,exclude:2000001}));
for(const start of ['2026-12-23','2025-01-01','2026-02-20','2024-02-29']){const end=q.lunarEnd(start);assert.ok([354,355].includes((Date.parse(end)-Date.parse(start))/86400000));}
const data={fxRate:90000,mcLedger:[{id:'opening',account:'main_usd',amount:2000},{id:'opening2',account:'main_lbp',amount:9000000}],doubleEntryJournal:[],accountingJournal:[],cashClosings:[],accountingJournalSeq:0};
const c={id:'cycle',approved:x,payments:[]},date='2026-12-23T12:00:00Z';let i=0;
const ids=()=>({id:'ZP'+(++i),cashId:'C'+i,ref:'ZAK'+i});
const post=p=>{const j={...p,id:'J'+i,sourceKey:'zakat:'+p.sourceId,totalDebitUSD:p.lines.reduce((s,l)=>s+l.debitUSD,0),totalCreditUSD:p.lines.reduce((s,l)=>s+l.creditUSD,0)};data.doubleEntryJournal.push(j);return j;};
function take(r){return q.applyPlan(data,c,q.payPlan(data,c,r,date,'USR-SUPER-1',ids()),post)}
const p=take({account:'main_usd',amount:300,name:'test',note:'test'});assert.equal(q.paid(c),30000);assert.equal(q.balance(c),90000);assert.equal(data.mcLedger.at(-1).amount,-300);assert.ok(q.paymentMatches(data,p));
take({account:'main_lbp',amount:9000000,name:'test',note:'test'});assert.equal(q.balance(c),80000);assert.equal(data.mcLedger.at(-1).amount,-9000000);
assert.throws(()=>take({account:'main_usd',amount:801,name:'test',note:'test'}));
take({reverse:p.id,name:p.name,note:'reverse'});assert.equal(q.balance(c),110000);assert.equal(data.mcLedger.at(-1).amount,300);assert.throws(()=>take({reverse:p.id,name:p.name,note:'again'}));
data.cashClosings.push({date});assert.throws(()=>take({account:'main_usd',amount:1,name:'test',note:'test'}));data.cashClosings=[];
assert.throws(()=>take({account:'main_lbp',amount:900000,name:'test',note:'test'}));
take({account:'main_usd',amount:1100,name:'test',note:'test'});assert.equal(q.balance(c),0);
assert.equal(data.doubleEntryJournal.length,4);assert.equal(data.accountingJournal.length,4);assert.equal(data.mcLedger.length,6);
assert.ok(data.doubleEntryJournal.every(j=>j.totalDebitUSD===j.totalCreditUSD&&j.lines.some(l=>l.account==='3220')));
assert.throws(()=>take({account:'main_usd',amount:1,name:'test',note:'test'}));
q.validateDates({cycles:[{id:'a',start:'2025-01-01',end:'2025-12-21'}]},null,'2025-12-21','2026-12-11');
assert.throws(()=>q.validateDates({cycles:[{id:'a',start:'2025-01-01',end:'2025-12-21'}]},null,'2025-12-20','2026-12-11'));
console.log('PASS zakat stock/cash/receivable/liability/exclusion/share/nisab, lunar date, partial USD and LBP, reversal, balance, insufficient cash, closed day, overlap, balanced journal');
