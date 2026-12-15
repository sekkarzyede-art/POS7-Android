const fs=require('fs'),assert=require('assert/strict');
const code=fs.readFileSync(process.argv[2],'utf8');
const st={sales:[],purchases:[],customerPayments:[],supplierPayments:[],salesReturns:[],purchaseReturns:[],returnVouchers:[],returnAccountingReversals:[],cashClosings:[],cashClosingsV286:[]};
let allowed=true,write=true,session='s',count=0;
const w={v250CurrentActor:()=>({userId:'USR-SUPER-1',sessionId:session}),v250Can:()=>allowed,rc3ReturnUI:{canWrite:()=>write},POS7R365:{allReturns:s=>s?st.salesReturns:st.purchaseReturns},rc6CancellationUI:{record:(k,id)=>[...st.customerPayments,...st.supplierPayments].find(x=>String(x.id)===String(id)&&x.cancelled)}};
new Function('window','state','toast',code)(w,st,()=>{});
const now=new Date('2026-12-15T16:00:00Z');
const check=b=>{assert(b);count++};
for(const sale of [true,false]){
 const key=sale?'customer':'supplier',inv={id:1,number:'INV-1',date:'2026-12-15T10:00:00Z',[key]:'X'},v={id:2,ref:'V-2',date:inv.date,[key]:'X'},r={id:3,number:'RET-3',date:inv.date,[key]:'X',r365:true,totalUSD:20,debtReduction:20,debtReductionAppliedToInvoice:false},cash={id:4,number:'V-4',date:inv.date,[key]:'X',kind:sale?'return_payment':'return_receipt',returnId:99};
 st[sale?'sales':'purchases']=[inv,{...inv,id:8,[key]:'Y'}];st[sale?'customerPayments':'supplierPayments']=[v];st[sale?'salesReturns':'purchaseReturns']=[r];st.returnVouchers=[cash];st.returnAccountingReversals=[];st.cashClosings=[];st.cashClosingsV286=[];
 const actions=(type,id)=>w.rc8StatementActions.create(sale,'X',now).html(type,id);
 const has=(type,id,act)=>actions(type,id).includes('data-rc8-act="'+act+'"');
 check(['view','print','edit','return','cancel'].every(a=>has(sale?'sale':'purchase',1,a)));
 check(['view','print','cancel'].every(a=>has(sale?'receipt':'payment',2,a)));
 check(['view','print','edit','cancel'].every(a=>has('return',3,a)));
 check(['view','print','cancel'].every(a=>has(sale?'returnPayment':'refund',4,a)));
 check(actions('invoicePayment',1)==='—'&&actions('opening',1)==='—');
 check(actions(sale?'sale':'purchase',8)==='—');
 v.allocations=[{invoiceId:1}];check(!has('invoice',1,'edit')&&!has('invoice',1,'cancel')&&!has('invoice',1,'return'));delete v.allocations;
 r.date='2026-12-14T10:00:00Z';inv.date=r.date;st.cashClosings=[{date:'2026-12-14T20:00:00Z'}];check(!has('return',3,'edit')&&has('return',3,'cancel')&&!has('invoice',1,'edit')&&!has('invoice',1,'cancel')&&has('invoice',1,'return'));
 st.cashClosingsV286=[{date:'2026-12-15T15:00:00Z'}];check(!has('return',3,'cancel')&&!has('voucher',2,'cancel'));st.cashClosings=[];st.cashClosingsV286=[];
 st.returnAccountingReversals=[{kind:'return',sale,originalId:3,id:5,[key]:'X'}];check(!has('return',3,'cancel')&&has('return',3,'view')&&has('returnReversal',5,'event'));
 v.cancelled=true;check(!has('voucher',2,'cancel')&&has('voucher',2,'slip')&&has(sale?'receiptReversal':'paymentReversal',2,'slip'));
 write=false;check(has('invoice',1,'view')&&!has('invoice',1,'return'));write=true;
 allowed=false;check(actions('invoice',1)==='—');allowed=true;
}
console.log('PASS '+count+' typed document action policy tests; no financial writes');
