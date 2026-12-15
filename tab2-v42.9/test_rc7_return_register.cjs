const fs=require('fs'),assert=require('assert/strict');
const rowsCode=fs.readFileSync(process.argv[2],'utf8'),summaryCode=fs.readFileSync(process.argv[3],'utf8');
let count=0;
const state={returnAccountingReversals:[]},docs={true:[],false:[]},window={POS7R365:{allReturns:s=>docs[s],active:x=>!x.cancelled}};
const rows=new Function('window','state','usd','docNo',rowsCode+';return rc7ReturnRows;')(window,state,(x,v)=>Number(v),x=>x.number);
const receipt=new Function('state','N','fMoney',summaryCode+';return {returnSummary368,rc7ReturnSettlementLabel};')(state,v=>Number(v||0),v=>'$'+v.toFixed(2));
const period=(a,b)=>({from:new Date(a+'T00:00:00Z'),to:new Date(b+'T23:59:59.999Z')});
for(const sale of [true,false]){
 const kind=sale?'SRT':'PRT',x={id:1,number:kind+'-1',date:'2026-12-14T09:00:00Z',totalUSD:50,debtReduction:50,r365:true,rc7BalanceBeforeUSD:300,rc7BalanceAfterUSD:250},y={id:2,number:kind+'-2',date:'2026-12-15T10:00:00Z',totalUSD:20,cashRefundUSD:20,r365:true,rc7BalanceBeforeUSD:300,rc7BalanceAfterUSD:300},legacy={id:3,number:kind+'-3',date:'2026-12-15T11:00:00Z',totalUSD:40,cancelled:true};
 docs[sale]=[x,y,legacy];state.returnAccountingReversals=[{kind:'return',sale,originalId:1,originalNumber:x.number,number:'RVR-1',date:'2026-12-15T12:00:00Z',partyDeltaUSD:50}];
 const before=JSON.stringify({docs,state});
 let a=rows(sale,period('2026-12-14','2026-12-14'));assert.equal(a.length,1);assert.equal(a[0].delta,5000);assert.equal(a[0].status,'عُكس لاحقاً');assert.equal(a[0].canCancel,false);count++;
 a=rows(sale,period('2026-12-15','2026-12-15'));assert.equal(a.length,3);assert.equal(a.reduce((n,z)=>n+z.delta,0),-3000);assert.equal(a.find(z=>z.id===3).delta,0);assert.equal(a.find(z=>z.id===2).canCancel,true);count++;
 a=rows(sale,period('2026-12-14','2026-12-15'));assert.equal(a.reduce((n,z)=>n+z.delta,0),2000);assert.equal(a.filter(z=>z.rev).length,1);count++;
 assert.equal(rows(sale,period('2026-12-12','2026-12-13')).length,0);count++;
 let map=new Map(receipt.returnSummary368(x,sale));assert.match(map.get('الرصيد السابق'),/300\.00/);assert.match(map.get('الرصيد بعد المرتجع'),/250\.00/);assert.equal(map.get('ملغى بقيد عكسي'),'RVR-1');count++;
 map=new Map(receipt.returnSummary368(y,sale));assert.equal(map.get('الرصيد السابق'),map.get('الرصيد بعد المرتجع'));assert.equal(receipt.rc7ReturnSettlementLabel(y),'مرتجع نقدي');count++;
 map=new Map(receipt.returnSummary368(legacy,sale));assert.equal(map.get('الرصيد السابق'),'غير موثق');assert.equal(map.get('الرصيد بعد المرتجع'),'غير موثق');count++;
 assert.equal(JSON.stringify({docs,state}),before);count++;
}
console.log('PASS '+count+' return register, dated reversal, read-only and historical receipt tests');
