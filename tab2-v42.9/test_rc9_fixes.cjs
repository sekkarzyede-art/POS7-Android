const fs=require('fs'),assert=require('assert/strict');
const code=fs.readFileSync(process.argv[2],'utf8'),cost=fs.readFileSync(process.argv[3],'utf8');
let count=0;
const f=new Function(cost+';return rc9CostDisplay;')();
for(const [v,w] of [[51/19,'2.6842'],[53/22,'2.4091'],[3.08,'3.08'],[100/32,'3.125'],[10,'10'],[0,'0'],[100,'100'],[0.000012346,'0.00001235']]){assert.equal(f(v),w);count++}
const state={returnVouchers:[],returnAccountingReversals:[]},w={},rows=[];
const get=new Function('window','state',code+';return rc9ReturnBalances;')(w,state);
for(const sale of [true,false]){
 const k=sale?'customer':'supplier',t='2026-12-15T10:00:00Z',at=Date.parse(t),x={id:1,number:'R-1',[k]:'X',date:t,r365:true,totalUSD:50,cashRefundUSD:0};
 w.POS7R365={allReturns:()=>[x]};
 w.rc9CustomerLedger=()=>({balance:300,rows:[{ts:at,type:'return',raw:x,delta:-50},...rows]});
 w.posHotfixSupplierLedger={build:()=>({opening:30000,rows:[{time:at,type:'return',id:1,delta:-5000},...rows]})};
 assert.deepEqual(get(x,sale),{before:300,after:250,reconstructed:true});count++;
 x.rc7BalanceBeforeUSD=500;x.rc7BalanceAfterUSD=450;
 assert.deepEqual(get(x,sale),{before:500,after:450,reconstructed:false});count++;
 const copy={...x};delete copy.rc7BalanceBeforeUSD;delete copy.rc7BalanceAfterUSD;
 assert.deepEqual(get(copy,sale),{before:500,after:450,reconstructed:false});count++;
 delete x.rc7BalanceBeforeUSD;delete x.rc7BalanceAfterUSD;
 state.returnAccountingReversals=[{sale,originalId:1}];assert.equal(get(x,sale),null);count++;state.returnAccountingReversals=[];
 rows.push(sale?{ts:at,type:'receipt',delta:-10,raw:{id:9}}:{time:at,type:'payment',delta:-1000,id:9});
 assert.equal(get(x,sale),null);count++;rows.length=0;
 x.cashRefundUSD=50;
 state.returnVouchers=[{id:2,returnId:1,amountUSD:50}];
 rows.push(sale?{ts:at,type:'returnPayment',delta:50,raw:{id:2}}:{time:at,type:'refund',delta:5000,id:2});
 assert.deepEqual(get(x,sale),{before:300,after:300,reconstructed:true});count++;rows.length=0;state.returnVouchers=[];
 assert.equal(get(x,sale),null);count++;
}
console.log('PASS '+count+' cost display, canonical balance and historical reconstruction tests; no financial writes');
