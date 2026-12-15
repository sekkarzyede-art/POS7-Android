const fs=require('fs'),assert=require('assert/strict');
const code=fs.readFileSync(process.argv[2],'utf8'),cancel=fs.readFileSync(process.argv[3],'utf8');
const make=new Function('ctx','const input=ctx.input,select=ctx.select,window=ctx.window,d=ctx.d,accounts=ctx.accounts,quote=ctx.quote,commit=ctx.commit,confirm=ctx.confirm,toast=ctx.toast,permission=ctx.permission,pos416SelectedDay=ctx.pos416SelectedDay,money=ctx.money;let k=ctx.kind,name="X",busy=false;'+code+';return save;');
let count=0;
function fixture(kind,currency='USD',entered='60'){
 const input={value:entered},select={value:currency==='USD'?'main_usd':'main_lbp'},session={sessionId:'1'},records=[],flags={accept:false,fail:false,change:false,permission:true,reenter:false},ctx={input,select,kind,window:{v250CurrentActor:()=>session,pos418ShowVoucher(){}},d:{close(){}},accounts:{main_usd:'USD',main_lbp:'LBP'},money:x=>'$'+x,pos416SelectedDay:()=> '2026-12-15',permission:()=>flags.permission,quote:(k,n,a,v,full)=>({k,name:n,account:a,amount:full?(currency==='USD'?300:27000000):Number(v),currency,amountUSD:full?300:Number(v)/(currency==='USD'?1:90000),after:full?0:240,note:full?'full':'part'}),commit:p=>{if(flags.fail)return null;records.push(p);return {id:1,voucherType:kind}},confirm:()=>{if(flags.change)session.sessionId='2';if(flags.reenter)save(true);return flags.accept},toast:()=>{}};const save=make(ctx);return {input,save,records,flags};
}
for(const kind of ['customer','supplier']){
 for(const c of ['USD','LBP']){let q=fixture(kind,c,c==='USD'?'60':'5400000');const before=q.input.value;q.save(true);assert.equal(q.input.value,before);assert.equal(q.records.length,0);q.flags.accept=true;q.save(false);assert.equal(q.records.length,1);assert.equal(q.records[0].amountUSD,60);count++}
 let q=fixture(kind,'USD','');q.save(true);assert.equal(q.input.value,'');q.input.value='60';q.flags.accept=true;q.save(false);assert.equal(q.records[0].amountUSD,60);count++;
 q=fixture(kind);q.flags.accept=true;q.flags.reenter=true;q.save(true);q.save(true);assert.equal(q.records.length,1);assert.equal(q.records[0].amountUSD,300);assert.equal(q.input.value,'60');count++;
 q=fixture(kind);q.flags.accept=true;q.flags.change=true;q.save(true);assert.equal(q.records.length,0);assert.equal(q.input.value,'60');count++;
 q=fixture(kind);q.flags.accept=true;q.flags.fail=true;q.save(true);assert.equal(q.records.length,0);assert.equal(q.input.value,'60');q.flags.fail=false;q.save(false);assert.equal(q.records[0].amountUSD,60);count++;
}
const state={customerPayments:[],supplierPayments:[],returnVouchers:[],returnAccountingReversals:[],doubleEntryJournal:[]},w={rc6VoucherData:(k,v)=>({party:v.customer||v.supplier,amountParts:[{display:'$60',words:'60'}]}),v250CurrentActor:()=>({sessionId:'1',userId:'USR-SUPER-1'})};
new Function('window','state','document','toast',cancel)(w,state,{},()=>{});
for(const kind of ['customer','supplier']){
 const v={id:kind,ref:kind==='customer'?'RCV-1':'PAY-1',date:'2026-12-13T10:00:00Z',cancelledAt:'2026-12-15T10:00:00Z',amountUSD:60,cancelled:true,rc3DatedCancellation:true,reversalRef:'REV-'+kind,cancelReason:'test',payments:[{account:'main_usd',currency:'USD',amount:40},{account:'main_lbp',currency:'LBP',amount:1800000}],[kind]:'X'};
 state[kind==='customer'?'customerPayments':'supplierPayments'].push(v);
 state.doubleEntryJournal.push({sourceType:kind==='customer'?'customerPaymentCancellation':'supplierPaymentCancellation',sourceId:v.id,reference:v.reversalRef});
 const before=JSON.stringify(state),d=w.rc6CancellationUI.model(kind,v.id);
 assert.equal(d.ref,v.reversalRef);assert(d.reason.includes(v.ref));assert(d.reason.includes('$60.00'));assert(d.methods.includes(kind==='customer'?'خروج من':'دخول إلى'));assert(d.methods.includes('LBP'));assert.equal(JSON.stringify(state),before);count++;
 state.doubleEntryJournal.pop();assert.throws(()=>w.rc6CancellationUI.model(kind,v.id));count++;
}
console.log('PASS '+count+' quick payment and cancellation receipt model tests; physical Bluetooth not exercised');
