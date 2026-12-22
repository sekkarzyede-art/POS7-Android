const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=__dirname,html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),m=fs.readFileSync(path.join(dir,'manager_corrected.html'),'utf8');
const engine=m.match(/<script id="engine-source"[^>]*>([\s\S]*?)<\/script>/)[1],ctx={module:{exports:{}},atob,console,Intl};vm.runInNewContext(engine,ctx);const E=ctx.module.exports;
const products=[3,20,4,92,16,15].map((qty,i)=>({id:String(i),barcode:String(i),name:'p'+i,stock:0,frozen:false,now:{qty,count:1,revenue:100,profit:5,margin:i===4?.18:.0594}}));
const p=E.quantityPolicy(products);E.classifyProducts(products,p);assert.equal(p.mean,25);assert.equal(p.high,37.5);assert.equal(products[0].velocity,'slow');assert.equal(products[1].velocity,'medium');assert.equal(products[3].purchaseGroup,'priceReview');assert.notEqual(products[1].purchaseGroup,'priority');assert.notEqual(products[0].purchaseGroup,'priority');
const top=[3,3].map(qty=>({now:{qty,count:1,revenue:15,profit:.5,margin:.033},stock:0}));E.classifyProducts(top,E.quantityPolicy(top));assert.ok(top.every(x=>x.velocity!=='fast'));
const verified=[{k:'2026-12-19',stockOK:true,inv:100,manager:{v:1,working:150}},{k:'2026-12-20',stockOK:true,inv:120,manager:{v:1,working:170}}];
const data={managerDaily:Object.fromEntries(verified.map(x=>[x.k,x])),sales:[{date:'2026-12-19',revenue:70,profit:20,qty:1,doc:'a',kind:'sale'},{date:'2026-12-20',revenue:100,profit:30,qty:2,doc:'b',kind:'sale'}]};
let d=E.dailyMetrics(data,{from:'2026-12-19',to:'2026-12-20',revenue:170,profit:50,net:40});assert.equal(d.avg,110);assert.equal(d.turnover,120/110);assert.equal(d.capitalReturn,40/160);
d=E.dailyMetrics(data,{from:'2026-12-18',to:'2026-12-20',revenue:170,profit:50,net:40});assert.equal(d.avg,null);assert.equal(d.covered.average,110);assert.equal(d.count,2);
const a=html.indexOf('function stage8Totals('),b=html.indexOf('function receiptHTML(',a);const c={totalUSD:x=>x.total,deliveredTotal:(x,s)=>x.total+s.deliveryUSD,fMoney:x=>'$'+x,paidUSD:x=>x.paid,customerBalanceUSD:x=>({prev:x.prev}),rate:()=>90000,N:Number};vm.runInNewContext(html.slice(a,b),c);
const inv={total:127,paid:20,prev:50,includePrintDelivery:true};const saved=JSON.stringify(inv);const del=c.stage8Totals(inv,{deliveryUSD:10},'USD');assert.equal(del.length,1);assert.equal(del[0][1],'$137');assert.equal(JSON.stringify(inv),saved);assert.equal(c.stage8Totals({...inv,includePrintDelivery:false},{deliveryUSD:10},'USD').length,4);
const backup=path.join(dir,'../audit_old_backup/POS7_Backup_1797013458710_452744189041860213(1).json');
if(fs.existsSync(backup)){
 const old=JSON.parse(fs.readFileSync(backup));let n=E.normalize(old);assert.equal(n.excludedKeys.size,6);assert.equal(n.conflicts.filter(x=>x.type==='باركود مكرر').length,3);let result=E.evaluate(n,{});assert.equal(result.performance40.working,null);assert.ok(result.policy.high>=10);
 // Test only on generated in-memory clone, not merchant data.
 const clone=JSON.parse(JSON.stringify(old));clone.createdAt='2026-12-23T00:00:00+02:00';// Synthetic test resolves canonical barcode groups by changing duplicate barcode text in memory, never on store data.
 const seen=new Set();for(const x of clone.data.products){const b=String(x.barcode).replace(/^0+(?=\d)/,'');if(seen.has(b))x.barcode='SYNTHETIC-'+String(x.id);seen.add(b);}
 for(const x of clone.data.products){x.stock=Math.max(0,x.stock);if(x.stock>0&&!(+x.cost>0))x.cost=1;}
 n=E.normalize(clone);result=E.evaluate(n,{});assert.equal(result.performance40.stockLocalOK,true);assert.ok(Number.isFinite(result.performance40.working));assert.equal(result.performance40.stockFlagged,4477);
 const original=clone.data.products[0];clone.data.products.push({...original,name:'اختبار تعارض فقط'});
 n=E.normalize(clone);result=E.evaluate(n,{});assert.ok(n.excludedKeys.size>=2);assert.ok(result.identityConflicts.length>=1);assert.equal(result.performance40.working,null);console.log('Read-only audit of old backup + synthetic negative/duplicate/trust simulations passed');
}
console.log('PASS: delivery-only totals/non-mutation, quantities, low margin purchase routes, complete and partial history');
// Check retained manager routing in isolation. No product mutations or real UI.
const hs=fs.readFileSync(path.join(dir,'manager_host_corrected.js'),'utf8');
const start=hs.indexOf('function routeProduct(msg)'),finish=hs.indexOf('function start(){',start);assert.ok(start>=0&&finish>start);
const el={home:{classList:{contains:()=>true},dataset:{r415View:'commands'}},stock:{classList:{contains:()=>true}},productModal:{classList:{contains:()=>false}},r421QuickProduct:{open:false}};
let opened=[],refreshed=0,closed=0;
const routeCtx={state:{products:[{id:1,barcode:'123',stock:10}]},session:'mgr',productRoute:null,overlay:{style:{}},actor:()=>({sessionId:'mgr'}),active:()=>true,$:k=>el[k],window:{v250Can:()=>true,openPage:x=>opened.push(x),openProductModal:x=>opened.push('info:'+x),pos421OpenQuickProduct:(x,f)=>opened.push('quantity:'+x),pos467ToggleFreeze:x=>opened.push('freeze:'+x)},update:()=>refreshed++,close:()=>closed++,toast:()=>{},confirm:()=>true,document:{hidden:false},Date};
vm.runInNewContext(hs.slice(start,finish),routeCtx);
routeCtx.routeProduct({id:'1',barcode:'123',action:'quantity'});assert.deepEqual(opened,['quantity:1']);assert.equal(refreshed,0);routeCtx.finishProductRoute(true);assert.equal(refreshed,1);assert.equal(closed,0);
routeCtx.routeProduct({id:'1',barcode:'123',action:'info'});assert.equal(routeCtx.overlay.style.display,'none');routeCtx.finishProductRoute(true);assert.equal(routeCtx.overlay.style.display,'');assert.deepEqual(opened.slice(1),['stock','info:1','home']);assert.equal(refreshed,2);assert.equal(closed,0);
routeCtx.routeProduct({id:'1',barcode:'123',action:'freeze'});assert.equal(opened.at(-1),'freeze:1');assert.equal(refreshed,3);assert.equal(closed,0);
console.log('PASS: manager keeps report session during product actions (simulation)');
// Pricing relevance: a zero-stock dormant catalog entry never crowds pricing results.
assert.equal(E.pricingEligible({stock:0,frozen:false},false,false),false);
assert.equal(E.pricingEligible({stock:3,frozen:false},false,false),true);
assert.equal(E.pricingEligible({stock:0,frozen:false},true,false),true);
assert.equal(E.pricingEligible({stock:0,frozen:false},false,true),true);
assert.equal(E.pricingEligible({stock:5,frozen:true},true,true),false);
if(fs.existsSync(backup)){
 const old=JSON.parse(fs.readFileSync(backup)),n=E.normalize(old),r=E.evaluate(n,{});
 const inactive=r.products.filter(x=>x.stock===0&&!x.pricingActive&&!x.frozen),oldLow=r.products.filter(x=>!x.frozen&&Number.isFinite(x.markup)&&x.markup>=0&&x.markup<.1),newLow=oldLow.filter(x=>x.pricingActive);
 assert.ok(inactive.length>0);assert.ok(newLow.length<oldLow.length);
 console.log('Historical backup only: inactive catalog items',inactive.length,'low-markup before/after',oldLow.length,newLow.length);
}
console.log('PASS: dormant zero-stock pricing filter; stocked items and recent sales/purchases retained');
// Native quick commands: exercise the new route functions with isolated dialog DOM stubs.
{
 const dialogs=new Map();let child,permit=true,rerenders=0,closed=0;const buttons=[];
 class N{
  constructor(tag,t=''){this.tag=tag;this.textContent=t;this.children=[];this.style={};this.open=tag==='dialog';this.isConnected=true;this.scrollTop=120;this.handlers={};}
  append(n){this.children.push(n)} replaceChildren(){this.children=[]} contains(){return true}
  focus(){} select(){} addEventListener(k,fn){this.handlers[k]=fn}
  close(){this.open=false;this.onclose?.();this.handlers.close?.()}
  remove(){this.isConnected=false;}
 }
 const state={products:[{id:1,barcode:'A',name:'item1',stock:3,cost:5},{id:2,barcode:'B',name:'item2',stock:4,cost:2}]};
 let parent,body,footer;
 const el=(p,t,v)=>{const n=new N(t,v);p.append(n);return n};
 const button=(p,t,fn)=>{const n=el(p,'button',t);n.onclick=fn;buttons.push(n);return n};
 const win={v250CurrentActor:()=>({sessionId:permit?'mgr':'other',userId:'USR-SUPER-1'}),v250Can:()=>true,
 pos421OpenQuickProduct:(id)=>{child=new N('dialog');dialogs.set('r421QuickProduct',child);dialogs.set('r421Value',new N('input'));},
 pos42OpenStockLedger:()=>{child=new N('dialog');dialogs.set('pos42StockLedger',child);}};
 const ctx={state,window:win,can:()=>true,$:id=>dialogs.get(id),toast:()=>{},money:x=>'$'+x,date:x=>String(x),
 dormant:()=>{rerenders++;const rows=state.products.filter(x=>x.stock>0).map(x=>({...x,qty:x.stock,value:x.cost*x.stock,last:0}));return {rows,total:rows.reduce((z,x)=>z+x.value,0)}},
 dialog:()=>{parent=new N('dialog');parent.onclose=()=>{closed++;parent.remove()};body=new N('div');footer=new N('footer');return{d:parent,body,footer}},
 el,button,row:(p,l,v)=>el(p,'div',l+':'+v)};
 vm.runInNewContext(fs.readFileSync(path.join(dir,'dormant_route.js'),'utf8')+'\ndormantCard();',ctx);
 buttons.find(x=>x.textContent==='تفاصيل').onclick();
 assert.equal(rerenders,1);
 buttons.find(x=>x.textContent==='تصفير / تعديل الكمية').onclick();
 assert.equal(parent.open,true);assert.equal(dialogs.get('r421Value').value,'0');
 state.products[0].stock=0;child.close();assert.equal(parent.open,true);assert.equal(parent.scrollTop,120);assert.equal(rerenders,2);
 assert.equal(body.children[1].textContent,'عدد الأصناف:1');
 buttons.filter(x=>x.textContent==='تصفير / تعديل الكمية').at(-1).onclick();
 state.products[1].stock=7;child.close();assert.equal(parent.open,true);assert.equal(rerenders,3);
 assert.equal(body.children[0].textContent,'الإجمالي:$14');
 buttons.filter(x=>x.textContent==='تصفير / تعديل الكمية').at(-1).onclick();child.close();assert.equal(rerenders,3);assert.equal(parent.open,true);
 buttons.filter(x=>x.textContent==='كشف حساب الصنف').at(-1).onclick();child.close();assert.equal(rerenders,3);assert.equal(parent.open,true);assert.equal(closed,0);
 buttons.filter(x=>x.textContent==='كشف حساب الصنف').at(-1).onclick();permit=false;child.close();assert.equal(closed,1);
 console.log('PASS: dormant quick command route mock: preserve parent/report scroll, refresh after zero/quantity edit, cancel/ledger return, session guard');
}
// Actual evidence selector: old dataset contains revision(s) but no matching base for all 14 invoices.
{
 const ctx={};vm.runInNewContext(fs.readFileSync(path.join(dir,'journal_review.js'),'utf8'),ctx);
 const fake={purchases:[{id:1,number:'PUR-1'}],recordRevisions:[{snapshot:{id:1,number:'PUR-1'}},{snapshot:{id:1,number:'PUR-other'}}],doubleEntryJournal:[{sourceKey:'purchase:2'},{sourceKey:'purchaseAdjustment:x',sourceType:'purchaseAdjustment',r357DocumentId:1}]};
 let e=ctx.rc10PurchaseEvidence(fake,{id:'1',number:'PUR-1'});assert.equal(e.revisions.length,1);assert.equal(e.entries.length,1);
 assert.equal(ctx.rc10PurchaseEvidence(fake,{id:'1',number:'PUR-other'}),null);
 if(fs.existsSync(backup)){
  const data=JSON.parse(fs.readFileSync(backup)).data;let tested=0;
  for(const n of [54,58,67,71,76,80,84,104,112,143,172,184,187,207]){
   const number='PUR-'+String(n).padStart(6,'0'),p=data.purchases.find(x=>x.number===number);
   assert.ok(p);e=ctx.rc10PurchaseEvidence(data,{id:String(p.id),number});assert.ok(e.revisions.length>0);assert.equal(e.entries.filter(x=>x.sourceKey==='purchase:'+p.id).length,0);tested++;
  }
  console.log('Historical backup evidence check: '+tested+' invoices with saved revisions but missing base double-entry journal');
 }
 console.log('PASS: evidence selector; no accounting mutations');
}
