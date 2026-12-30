const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');
const copy=o=>JSON.parse(JSON.stringify(o)), cents=x=>Math.round(x*100), usd=i=>i/100;
const inputs={purchaseDiscountInput:{value:'0'},purchaseDiscountMode:{value:'fixed'},purchaseCurrency:{value:'USD'},sales:{classList:{contains:()=>true}},saleDiscount:{value:0}};
const html=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):null;
const readScript=id=>html?html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1]:fs.readFileSync(__dirname+'/'+id+'.js','utf8');
const state={products:[{id:'A',barcode:'111',name:'Nescafe',stock:0,cost:4.5,sell:5},{id:'B',barcode:'222',name:'Chocolate',stock:0,cost:10,sell:14}],customers:{C1:0,C2:0},suppliers:{V1:0,V2:0},sales:[],purchases:[],salesReturns:[],purchaseReturns:[],customerPayments:[],supplierPayments:[],returnVouchers:[],doubleEntryJournal:[],mcLedger:[],fxRate:90000};
let seq=0;
const ctx={state,console,document:{getElementById:id=>inputs[id]||null,addEventListener(){},querySelectorAll:()=>[]},purchaseCart:[],saleCart:[],editingSaleId:null,renderCart(){},renderPurchaseCart(){},savePurchase(){},saveSale(){return true},toast:m=>{throw Error(m)},v250CurrentActor:()=>({userId:'USR-SUPER-1'}),v250Can:()=>true,r427DebtPolicy:{error:()=>''},r420Execution:{returnAllowed:()=>true},pos7AllowNegativeStock:()=>false,originalSaleQty:()=>0,pos744BelowCostAllowed:()=>false,pos423MovementLoss:()=>0,pos265InvoiceDebtUSD:inv=>inv.debt,pos7R387ProductForLine:l=>state.products.find(p=>p.id===(l.productId??l.id)||p.barcode===l.barcode),pos98NextRef:k=>k+'-'+ ++seq,mcBalance:a=>(a==='cashier_usd'?100:500)+state.mcLedger.filter(m=>m.account===a).reduce((s,m)=>s+m.amount,0),mcPost:(parts,sign,ref)=>state.mcLedger.push(...parts.map(p=>({...p,amount:sign*p.amount,ref}))),POS7R361Txn:{run(fn){fn();return true},id:k=>k+'-'+ ++seq},pos7PostJournalEntry(plan){assert.equal(plan.lines.reduce((s,l)=>s+cents(l.debitUSD||0)-cents(l.creditUSD||0),0),0);const entry={...copy(plan),id:'J'+ ++seq,sourceKey:plan.sourceType+':'+plan.sourceId,posted:true,balanced:true};state.doubleEntryJournal.push(entry);return entry;}};
ctx.window=ctx;vm.createContext(ctx);
for(const id of ['pos4232-cost','pos4225-helpers','r429-free-sale','pos7-r357-prospective-journal','rc10-accounting-core','pos7-r365-returns-engine'])vm.runInContext(readScript(id),ctx,{filename:id});
const E=ctx.POS7R365,H=ctx.pos4225,V=ctx.pos4227,J=ctx.POS7R357Journal,RC=ctx.RC10Accounting;
const dues=(sale,n)=>[...E.debts(sale,n).values()].reduce((a,b)=>a+b,0);
ctx.pos398CustomerStatementBalanceUSD=n=>usd(dues(true,n));ctx.pos265SupplierBalanceUSD=n=>usd(dues(false,n));ctx.posHotfixSupplierLedger={build:n=>({current:dues(false,n)})};
const line=(p,k)=>({...p,tmp:++seq,qty:1,sell:p.sell,...k}), A=state.products[0],B=state.products[1];
const meta=(count,price,gift=false,pack=1,vatMode)=>({mode:pack===1?'unit':'box',pack,count,price,discount:0,gift,extra:gift,...(vatMode?{vatMode}:{})});
const snapshots=[];
const journalBalance=code=>state.doubleEntryJournal.flatMap(e=>e.lines).filter(l=>l.account===code).reduce((a,l)=>a+cents(l.debitUSD||0)-cents(l.creditUSD||0),0);
function snapshot(label,docs){const result={label,docs,A:A.stock,B:B.stock,costA:A.cost,costB:B.cost,stockValue:usd(cents(A.stock*A.cost+B.stock*B.cost)),journalStock:usd(journalBalance('1120')),cashier:usd(cents(ctx.mcBalance('cashier_usd'))),main:usd(cents(ctx.mcBalance('main_usd'))),C1:usd(dues(true,'C1')),C2:usd(dues(true,'C2')),V1:usd(dues(false,'V1')),V2:usd(dues(false,'V2')),profit:usd(-journalBalance('4100')-journalBalance('5100'))};snapshots.push(result);return result}
function addPurchase(id,sup,paid,cart,disc){inputs.purchaseDiscountInput.value=String(disc);ctx.purchaseCart=cart;assert.equal(H.preflight(cart),true);const prior=ctx.pos4232Cost.snapshot(cart);const total=usd(cents(cart.reduce((s,l)=>s+l.cost*l.qty,0)-disc));const inv={id,number:id,supplier:sup,date:new Date().toISOString(),currency:'USD',fxRate:90000,items:copy(cart),total,totalUSD:total,discountUSD:disc,paid,debt:usd(cents(total-paid)),paymentParts:paid?[{account:'main_usd',currency:'USD',amount:paid}]:[]};
 const m=state.mcLedger.length;for(const l of inv.items){const p=ctx.pos7R387ProductForLine(l);p.stock+=l.qty;p.cost=l.cost;}
 H.finalize(inv,cart,prior);ctx.pos4232Cost.purchase(inv,null,prior);state.purchases.push(inv);J.post(J.newPlan('purchase',inv));ctx.mcPost(inv.paymentParts,-1,id);assert(RC.validatePurchaseJournal(null,inv,state.doubleEntryJournal,[]));assert(RC.cashDelta(null,inv,state.mcLedger.slice(m)));RC.syncParty(false,sup);snapshot(id,{total,paid,debt:inv.debt,vat:inv.pos4227Vat,items:inv.items.map(l=>({qty:l.qty,cost:l.cost,discounted:l.discountedUnitCost,gift:l.pos4225Line?.gift}))});return inv;}
function addSale(id,cust,paid,cart,gift){ctx.saleCart=cart;if(gift)assert(ctx.r429Gift.addIndependent(gift));assert(ctx.saveSale());const total=usd(cents(ctx.saleCart.reduce((s,l)=>s+l.sell*l.qty,0)));const inv={id,number:id,customer:cust,date:new Date().toISOString(),currency:'USD',fxRate:90000,items:copy(ctx.saleCart),total,totalUSD:total,discount:0,paid,debt:usd(cents(total-paid)),paymentParts:paid?[{account:'cashier_usd',currency:'USD',amount:paid}]:[]};for(const l of inv.items){const p=ctx.pos7R387ProductForLine(l);p.stock-=l.qty;assert(p.stock>=0);}state.sales.push(inv);J.post(J.newPlan('sale',inv));ctx.mcPost(inv.paymentParts,1,id);RC.syncParty(true,cust);snapshot(id,{total,paid,debt:inv.debt,cost:inv.items.reduce((s,l)=>s+l.cost*l.qty,0),items:inv.items.map(l=>({id:l.id,qty:l.qty,sell:l.sell,cost:l.cost,gift:l.r429Free}))});return inv;}
function ret(id,sale,inv,index,qty,mode){const item={invoice:inv,index,qty};const settle=new Map([[inv.id,mode]]);const r=E.commit(sale,[item],settle,sale?'cashier_usd':'main_usd',90000,id)[0];snapshot(id,{total:r.total,debt:r.debtReduction,cash:r.cashRefund,profitLoss:r.profitLossUSD,voucher:r.voucherNumber});return r}
snapshot('OPEN');
const p1=addPurchase('P1','V1',45,[H.apply(line(A),meta(1,45,false,10)),H.apply(line(A),meta(1,0,true,10))],0);
const p2=addPurchase('P2','V2',30,[H.apply(line(B),meta(10,10,false,1,'invoice'))],10);
const s1=addSale('S1','C1',58,[line(A,{qty:6}),line(B,{qty:2})]);
const s2=addSale('S2','C2',20,[line(A,{qty:5}),line(B,{qty:3})],A);
const pr1=ret('PR1',false,p1,0,2,'cash');
const pr2=ret('PR2',false,p2,0,2,'credit');
const sr1=ret('SR1',true,s1,0,1,'cash');
const sr2=ret('SR2',true,s2,1,1,'credit');
const failures=[];
function rejects(name,fn){try{fn();failures.push({name,unexpectedPass:true})}catch(e){failures.push({name,reason:e.message})}}


rejects('over-return original qty',()=>E.plan(true,[{invoice:s1,index:0,qty:6}],new Map([[s1.id,'cash']]),'cashier_usd',90000,true));
rejects('insufficient stock purchase return',()=>E.plan(false,[{invoice:p1,index:1,qty:10}],new Map([[p1.id,'cash']]),'main_usd',90000,true));
const count=state.doubleEntryJournal.length;assert.equal(E.commit(true,[{invoice:s2,index:1,qty:1}],new Map([[s2.id,'credit']]),'cashier_usd',90000,'SR2')[0].id,sr2.id);assert.equal(count,state.doubleEntryJournal.length);
const f=snapshots.at(-1);assert.equal(f.A,7);assert.equal(f.B,4);assert.equal(f.profit,41.29);assert.equal(f.stockValue,51.21);assert.equal(f.journalStock,51.21);assert.equal(f.cashier,173);assert.equal(f.main,434);assert.equal(f.C2,33);assert.equal(f.V2,49.92);
for(const s of snapshots)assert.equal(s.stockValue,s.journalStock,s.label);
const g1=ret('PRG',false,p1,1,1,'cash');assert.equal(g1.total,0);assert.equal(g1.pos4232NoJournal,true);assert.equal(g1.voucherNumber,undefined);
const g2=ret('SRG',true,s2,2,1,'cash');assert.equal(g2.total,0);assert.equal(g2.profitLossUSD,-2.25);assert.equal(g2.voucherNumber,undefined);
assert.equal(snapshots.at(-1).stockValue,53.46);assert.equal(snapshots.at(-1).journalStock,53.46);assert.equal(snapshots.at(-1).profit,43.54);
assert.equal(state.returnVouchers.length,2);
console.log('PASS purchases, sales including gifts, cash/credit returns, two stock-only gift returns, cost and journal balance; no extra vouchers');
console.log(JSON.stringify({snapshots,failures},null,2));
for(const k of ['purchases','sales','purchaseReturns','salesReturns','returnVouchers','doubleEntryJournal','mcLedger'])state[k]=[];
Object.assign(state.customers,{C1:0,C2:0});Object.assign(state.suppliers,{V1:0,V2:0});A.stock=0;A.cost=4.5;B.stock=0;B.cost=10;snapshots.length=0;
addPurchase('X1','V1',45,[H.apply(line(A),meta(1,45,false,10)),H.apply(line(A),meta(1,0,true,10))],0);
addPurchase('X2','V2',30,[H.apply(line(A),meta(10,3))],0);
assert.equal(A.stock,30);assert.equal(A.cost,2.5);assert.equal(snapshots.at(-1).stockValue,75);assert.equal(snapshots.at(-1).journalStock,75);
console.log('PASS second purchase with previous stock 30 units at weighted 2.50');
const prev=state.purchases.at(-1),beforeCost=ctx.pos4232Cost.snapshot(prev.items,prev.items),changed=copy(prev);changed.items[0].qty=5;changed.total=changed.totalUSD=15;A.stock-=5;ctx.pos4232Cost.purchase(changed,prev,beforeCost);assert.equal(A.cost,2.4);assert.equal(A.stock,25);
console.log('PASS purchase edit 25 units, stock value 60');
assert.throws(()=>ctx.pos4232Cost.next({stock:1,cost:2},-1,-450,'Nescafe'));
assert.throws(()=>ctx.pos4232Cost.next({stock:3,cost:2},-1,-700,'Nescafe'));
console.log('PASS protective valuation checks');

// Exercise the real R310 transaction wrapper; durable write only once,
// containing the weighted cost after original purchase logic.
const prevState=copy(state);
for(const k of ['sales','purchases','purchaseReturns','salesReturns','returnVouchers','doubleEntryJournal','mcLedger'])state[k]=[];
A.stock=20;A.cost=2.25;let writes=0,durable;
ctx.purchasePayment='cash';ctx.purchaseSource='main_usd';ctx.editingPurchaseId=null;
ctx.pos99WarnDuplicateRecordNos=()=>{};
ctx.pos7R102SaveStateDirect=()=>{writes++;durable=copy(state)};
ctx.purchaseCart=[H.apply(line(A),meta(10,3))];
ctx.savePurchase=()=>{const rows=copy(ctx.purchaseCart),id='R310-new';const inv={id,number:id,supplier:'V1',date:new Date().toISOString(),currency:'USD',fxRate:90000,total:30,totalUSD:30,discountUSD:0,paid:30,debt:0,paymentParts:[{account:'main_usd',currency:'USD',amount:30}],items:rows};A.stock+=10;A.cost=3;state.purchases.push(inv);const e=J.post(J.newPlan('purchase',inv));e.totalDebitUSD=e.totalCreditUSD=30;ctx.mcPost(inv.paymentParts,-1,id);assert(ctx.pos310DeferSave());assert(ctx.pos310DeferSave());ctx.purchaseCart=[];return true};
vm.runInContext(readScript('pos7-r310-purchase-single-commit'),ctx);
assert(ctx.savePurchase());assert.equal(writes,1);assert.equal(durable.products[0].cost,2.5);assert.equal(durable.products[0].stock,30);assert.equal(ctx.pos310Last.durableWrites,1);assert.equal(ctx.pos310Last.deferred,2);
console.log('PASS actual R310 commit wrapper, one durable write with final weighted cost');
A.stock=3;A.cost=10/3;const fresh=[line(A,{qty:1,cost:99}),line(A,{qty:1,cost:99,r429Free:true,sell:0})];ctx.pos4232Cost.saleCartCost(fresh);assert.equal(cents(fresh[0].cost+fresh[1].cost),667);
console.log('PASS stale cart refreshed at current cost, exact cent allocation across paid and gifted units');
// Benchmark only the new touched-product valuation, not entire save latency.
for(let i=0;i<4500;i++)state.products.push({id:'bench'+i,barcode:'bench'+i,name:'synthetic '+i,stock:100,cost:2,sell:3});
const benchRows=Array.from({length:30},(_,i)=>({id:'bench'+i,barcode:'bench'+i,qty:2,price:3,cost:2}));
const fakeDoc={currency:'USD',total:120,totalUSD:120,items:benchRows};
const durations=[];for(let i=0;i<50;i++){const t=performance.now(),before=ctx.pos4232Cost.snapshot(benchRows);for(let j=0;j<30;j++)state.products[2+j].stock+=2;ctx.pos4232Cost.purchase(fakeDoc,null,before);durations.push(performance.now()-t);for(let j=0;j<30;j++)state.products[2+j].stock-=2;}
durations.sort((a,b)=>a-b);console.log('Scoped weighted-cost benchmark, 4502 products, 30 invoice lines: median '+durations[25].toFixed(2)+' ms, p95 '+durations[47].toFixed(2)+' ms; NOT full Android save time');
