const vm=require('vm'), fs=require('fs'),assert=require('assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const script=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
const key='POS7_TRIAL188_CLEAN', clone=x=>JSON.parse(JSON.stringify(x));
function setup(){
 class Storage{constructor(){this.map=new Map()}getItem(k){return this.map.get(k)??null}setItem(k,v){this.map.set(k,String(v))}removeItem(k){this.map.delete(k)}clear(){this.map.clear()}}
 const state={products:[{id:'a',barcode:'1',stock:20,cost:2.25}],sales:[],purchases:[],doubleEntryJournal:[]};
 let native=JSON.stringify(state),n=0,fail=false;
 const ctx={console,performance,Storage,localStorage:new Storage(),state,KEY:key,editingSaleId:null,salePaymentType:'cash',saveSale(){},document:{readyState:'loading',addEventListener(){},getElementById(){return null}},Pos7Android:{pos322ReadState:()=>native,pos322WriteState:s=>{n++;if(fail)return false;native=s;return true}}};ctx.window=ctx;vm.createContext(ctx);
 for(const id of ['pos7-r322-native-state-storage','pos7-v300-debt-save-fix'])vm.runInContext(script(id),ctx);
 const stage=ctx.POS7Stage5Sale,store=ctx.POS7_R322_NATIVE_STORE;
 const inv={id:'s1',totalUSD:10,items:[{id:'a',qty:2,cost:2.25,sell:5}]};
 const entry={sourceKey:'sale:s1',posted:true,balanced:true,totalDebitUSD:14.5,totalCreditUSD:14.5};
 const begin=()=>stage.scope('due',{date:''},()=>stage.scope('expiry',{},()=>stage.scope('receipt',{},()=>stage.begin(inv))));
 const write=()=>ctx.localStorage.setItem(key,JSON.stringify(state));
 const add=()=>{state.sales.push(inv);state.doubleEntryJournal.push(entry);state.products[0].stock-=2};
 return {ctx,state,inv,entry,stage,store,begin,write,add,n:()=>n,fail:()=>{fail=true},native:()=>native};
}
{
 const x=setup(),tx=x.begin();x.add();x.write();x.stage.confirm(tx);assert(x.stage.committed(x.inv));assert.equal(x.n(),1);assert.equal(x.store.perf().saleProofHits,1);assert.equal(x.store.perf().successfulWrites,1);assert.equal(x.store.saleProofTake(tx.proof,x.inv.id,1),null);
}
for(const kind of ['duplicate invoice','duplicate journal','wrong invoice','unbalanced','nonfinite','unposted','reversed','missing journal']){
 const x=setup(),tx=x.begin();x.add();
 switch(kind){case 'duplicate invoice':x.state.sales.push(clone(x.inv));break;case 'duplicate journal':x.state.doubleEntryJournal.push(clone(x.entry));break;case 'wrong invoice':x.state.sales[0]={...x.inv,totalUSD:9};break;case 'unbalanced':x.entry.totalCreditUSD=14;break;case 'nonfinite':x.entry.totalCreditUSD='NaN';break;case 'unposted':x.entry.posted=false;break;case 'reversed':x.entry.reversed=true;break;case 'missing journal':x.state.doubleEntryJournal=[];break}
 x.write();assert.throws(()=>x.stage.confirm(tx),/not confirmed/);assert.equal(x.stage.committed(x.inv),false);assert.equal(x.stage.rollback(tx),false);assert.equal(x.n(),1);
}
{
 const x=setup(),tx=x.begin(),before=x.native();x.add();x.fail();assert.throws(x.write);assert.equal(x.store.perf().successfulWrites,0);assert.equal(x.native(),before);assert(x.stage.rollback(tx));assert.equal(JSON.stringify(x.state),before);assert.equal(x.store.saleProofTake(tx.proof,x.inv.id,0),null);
}
{
 const x=setup(),tx=x.begin();x.add();x.write();x.write();assert.throws(()=>x.stage.confirm(tx),/unexpected write count/);assert.equal(x.store.saleProofTake(tx.proof,x.inv.id,2),null);
}
{
 const x=setup();x.ctx.POS7_R322_NATIVE_STORE.saleProofStart=undefined;const tx=x.begin();x.add();x.write();x.stage.confirm(tx);assert(x.stage.committed(x.inv));assert.equal(x.store.perf().saleProofHits,0);
}
{
 const x=setup();x.ctx.POS7_R322_NATIVE_STORE.saleProofStart=undefined;const tx=x.begin();x.add();x.entry.totalCreditUSD='NaN';x.write();assert.throws(()=>x.stage.confirm(tx),/not confirmed/);
}
console.log('PASS actual Stage5/native code: one returned write, exact invoice and balanced finite journal; rejection, rollback, stale/missing proof fallback');
{
 let active=false, renders=0;
 const ctx={document:{getElementById:()=>({classList:{contains:()=>active}})},renderHome(){renders++},saveSale(){ctx.renderHome();ctx.renderHome();return 7},savePurchase(){ctx.renderHome();return 8}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(script('pos7-r307-invoice-home-coalesce'),ctx);
 assert.equal(ctx.pos22HomeBatch(ctx.saveSale,ctx,[]),7);assert.equal(renders,0);assert.equal(ctx.savePurchase(),8);assert.equal(renders,0);active=true;ctx.renderHome();assert.equal(renders,1);assert.equal(ctx.saveSale(),7);assert.equal(renders,2);assert.equal(ctx.savePurchase(),8);assert.equal(renders,3);
}
console.log('PASS dashboard coalescing: hidden refresh deferred, actual Home entry current, visible invoice flush once');
{
 const map=new Map(), logs=[];
 const ctx={document:{getElementById:()=>null,addEventListener(){}},addEventListener(){},setInterval(){},setTimeout(){return 1},clearTimeout(){},localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},saleCart:[{id:'a',qty:2}],salePaymentType:'cash',salePayment:'cash',lastBarcodeSaleId:null,saleCartAutoFollow:false,editingSaleId:null,state:{sales:[],products:[{id:'a',stock:20}]},renderCart(){logs.push(ctx.saleCart.map(x=>x.id).join(','))},renderProducts(){},mcRenderSale(){},mcAddPayRow(){},mcAddChangeRow(){},updateSaleCustomerMini(){},updateSaleCustomerBalance(){},saveSale(){ctx.state.sales.push({id:'s1'});ctx.saleCart.length=0;ctx.openPage('sales');assert.equal(ctx.saleCart.length,0);return true},openPage(){},editSale(){},toast(m){throw Error(m)},pos7AllowNegativeStock:()=>true};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(script('pos173-three-baskets'),ctx);
 ctx.pos173Init();ctx.pos173SwitchBasket(1);ctx.saleCart=[{id:'b',qty:1}];ctx.pos173SwitchBasket(0);assert.equal(ctx.saleCart[0].id,'a');logs.length=0;assert.equal(ctx.saveSale(),true);assert.deepEqual(logs,['']);assert.equal(ctx.saleCart.length,0);ctx.pos173SwitchBasket(1);assert.equal(ctx.saleCart[0].id,'b');ctx.pos173SwitchBasket(0);assert.equal(ctx.saleCart.length,0);assert.equal(ctx.state.sales.length,1);
}
console.log('PASS three baskets: successful save does not restore saved draft, other basket unchanged');
