const vm=require('vm'),fs=require('fs'),assert=require('assert/strict'),html=fs.readFileSync(process.argv[2],'utf8');
const script=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
class Node{
 constructor(tag='div'){this.tag=tag;this.children=[];this.attrs={};this.listeners={};this.className='';this.classes=new Set();this.classList={contains:c=>this.classes.has(c),add:c=>this.classes.add(c),remove:c=>this.classes.delete(c),toggle:(c,v)=>v?this.classes.add(c):this.classes.delete(c)};this.style={};this.value=''}
 setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}
 addEventListener(k,fn){this.listeners[k]=fn}
 append(...nodes){nodes.forEach(n=>{if(typeof n==='object')n.parent=this;this.children.push(n)})}
 appendChild(n){this.append(n)}
 replaceChildren(){this.children=[]}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 querySelectorAll(sel){const result=[];for(const n of this.children){if(typeof n!=='object')continue;if(sel==='button[data-basket]'&&n.tag==='button'&&n.attrs['data-basket']!=null||sel==='.pos4234-operation'&&n.className==='pos4234-operation'||sel==='h2'&&n.tag==='h2')result.push(n);result.push(...n.querySelectorAll(sel))}return result}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 closest(sel){return this.tag===sel?this:this.parent?.closest(sel)}
}
{
 let actor='USR-SUPER-1';
 const state={doubleEntryJournal:[],fxRate:90000},ctx={state,document:{createElement:t=>new Node(t)},v250CurrentActor:()=>({userId:actor}),r427DebtPolicy:{error:()=>''}};ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(script('pos7-r357-prospective-journal'),ctx);vm.runInContext(script('pos4234-operation'),ctx);
 const paper=new Node();paper.append(new Node('h2'));
 const add=(profit,{cost=8,gift=false,credit=true}={})=>{
  const inv={id:'s',currency:'USD',total:cost+profit,fxRate:90000,items:gift?[{cost:cost-2,qty:1,sell:cost+profit},{cost:2,qty:1,sell:0}]:[{qty:1,cost,sell:cost+profit}],paymentType:credit?'credit':'cash',paid:credit?0:cost+profit,debt:credit?cost+profit:0,paymentParts:credit?[]:[{account:'cashier_usd',currency:'USD',amount:cost+profit}]};
  state.doubleEntryJournal=[];const plan=ctx.POS7R357Journal.newPlan('sale',inv);const entry={...plan,sourceKey:'sale:s',posted:true,balanced:true,totalDebitUSD:plan.lines.reduce((s,l)=>s+l.debitUSD,0),totalCreditUSD:plan.lines.reduce((s,l)=>s+l.creditUSD,0)};state.doubleEntryJournal=[entry];return {inv,entry};
 };
 function visible(){const n=paper.querySelector('.pos4234-operation');return n?.children[1]?.textContent??null}
 for(const [profit,expected] of [[0,'1230'],[0.49,'1230'],[0.5,'1231'],[4.25,'1234'],[4.49,'1234'],[4.5,'1235'],[4.75,'1235'],[12.8,'12313'],[-0.49,'1230'],[-0.5,'123-1'],[-1.8,'123-2']]){
  const {inv}=add(profit,{gift:true,credit:false});const before=JSON.stringify({state,inv});ctx.pos4234Operation.mount(paper,inv);assert.equal(visible(),expected);assert.equal(paper.querySelector('.pos4234-operation').children[0],'رقم العملية: ');assert.equal(JSON.stringify({state,inv}),before);
 }
 let {inv,entry}=add(4.75);ctx.pos4234Operation.mount(paper,inv);assert.equal(visible(),'1235');
 actor='USR-STAFF-1';ctx.pos4234Operation.mount(paper,inv);assert.equal(visible(),null);actor='USR-SUPER-1';
 for(const kind of ['duplicate','unbalanced','unposted','wrong cost','missing','uncertain','missing historical cost']){
  ({inv,entry}=add(4.75));ctx.POS7_R166_RELOAD_REQUIRED=false;
  if(kind==='duplicate')state.doubleEntryJournal.push(entry);
  if(kind==='unbalanced')entry.lines[0].creditUSD=1;
  if(kind==='unposted')entry.posted=false;
  if(kind==='wrong cost')inv.items[0].cost+=1;
  if(kind==='missing')state.doubleEntryJournal=[];
  if(kind==='uncertain')ctx.POS7_R166_RELOAD_REQUIRED=true;
  if(kind==='missing historical cost')delete inv.items[0].cost;
  ctx.pos4234Operation.mount(paper,inv);assert.equal(visible(),null,kind);
 }
 ctx.POS7_R166_RELOAD_REQUIRED=false;
 ({inv,entry}=add(4.75));const old=JSON.parse(JSON.stringify(inv));inv.total+=1;inv.debt+=1;inv.items[0].sell+=1;
 const change=ctx.POS7R357Journal.adjustment('sale',old,inv,'REV1','2026-12-31');
 state.doubleEntryJournal.push({...change,sourceKey:'saleAdjustment:s:REV1',posted:true,balanced:true,totalDebitUSD:change.lines.reduce((s,l)=>s+l.debitUSD,0),totalCreditUSD:change.lines.reduce((s,l)=>s+l.creditUSD,0)});
 ctx.pos4234Operation.mount(paper,inv);assert.equal(visible(),'1236');
}
console.log('PASS private profit code: real R357 journal, discount/net revenue and gifts, cash/credit, 11 rounding cases including loss, adjustment, invalid data and staff blocked; unchanged invoice/state.');
{
 const map=new Map(),nodes={sales:new Node(),pos173Baskets:new Node(),saleCalculatorModal:new Node(),saleReportModal:new Node()},events=[],prompts=[];let t=1000,hit=null,answer=true;
 const ctx={performance:{now:()=>t},document:{getElementById:id=>nodes[id]||null,createElement:tag=>new Node(tag),elementFromPoint:()=>hit,addEventListener(){}},addEventListener(){},setInterval(){},setTimeout(){return 1},clearTimeout(){},localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},saleCart:[{id:'a',qty:2}],salePaymentType:'cash',salePayment:'cash',lastBarcodeSaleId:null,saleCartAutoFollow:false,editingSaleId:null,state:{sales:[],products:[{id:'a',stock:10}]},renderCart(){},renderProducts(){},mcRenderSale(){},mcAddPayRow(){},mcAddChangeRow(){},updateSaleCustomerMini(){},updateSaleCustomerBalance(){},saveSale(){ctx.state.sales.push({id:'s1'});ctx.saleCart.length=0;ctx.openPage('sales');return true},openPage(id){events.push(id)},editSale(){},toast(){},confirm(m){prompts.push(m);return answer},pos7AllowNegativeStock:()=>true};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(script('pos173-three-baskets'),ctx);ctx.pos173Init();
 const gate=ctx.pos4234BasketCloseGate,button=i=>nodes.pos173Baskets.children[i].children[1],down=b=>b.listeners.pointerdown({isPrimary:true,button:0,pointerId:1,clientX:2,clientY:3}),up=b=>{hit=b;b.listeners.pointerup({pointerId:1,clientX:2,clientY:3})},click=b=>b.onclick({isTrusted:true,detail:1,pointerType:'touch'}),draft=i=>JSON.parse(map.get('POS7_TABLET_THREE_SALE_BASKETS_V1')).slots[i].items;
 // Three baskets, two drafts. A non-active closure does not navigate or clear the active draft.
 ctx.pos173SwitchBasket(2);ctx.saleCart=[{id:'a',qty:1}];let b=button(1);down(b);up(b);assert.equal(click(b),false);assert.equal(prompts.length,0);
 b=button(0);down(b);up(b);answer=false;assert.equal(click(b),false);assert.equal(prompts.length,1);assert.equal(draft(0).length,1);answer=true;
 b=button(0);down(b);up(b);assert.equal(click(b),true);assert.equal(draft(0).length,0);assert.equal(draft(2).length,1);assert.notEqual(events.at(-1),'home');
 // A gesture begun before save must not run after save, even once the grace window elapsed.
 b=button(2);down(b);gate.beginSave();assert.equal(ctx.pos178CloseBasket(2),false);t+=400;gate.endSave();t+=700;up(b);assert.equal(click(b),false);assert.equal(prompts.length,2);assert.equal(ctx.saleCart.length,1);
 gate.beginSave();gate.endSave();b=button(2);down(b);up(b);t+=600;assert.equal(click(b),false);assert.equal(prompts.length,2);
 nodes.saleReportModal.classList.add('show');b=button(2);down(b);up(b);assert.equal(click(b),false);nodes.saleReportModal.classList.remove('show');
 b=button(2);assert.equal(b.onclick({isTrusted:false,detail:0}),false);
 b=button(2);down(b);up(b);assert.equal(click(b),true);assert.equal(prompts.length,3);assert.equal(draft(2).length,0);assert.equal(events.at(-1),'home');
 assert(gate.diagnostics().some(e=>e.code==='empty_ignored'));assert(gate.diagnostics().some(e=>e.code==='blocked_tap'));assert(gate.diagnostics().some(e=>e.code==='draft_closed'));assert.equal(ctx.state.sales.length,0);
}
console.log('PASS basket close: empty ignored, explicit confirm/cancel, inactive basket stays on page, save grace and stale pointer rejected, modal and synthetic clicks blocked; diagnostic reasons only.');
{
 const events=[];let success=true,mode='ok',actor={userId:'USR-SUPER-1',sessionId:'1'};
 const state={sales:[]},ctx={state,editingSaleId:null,v250CurrentActor:()=>actor,saveSale(){if(mode==='false'){state.sales.push({id:10});return false}state.sales.push({id:state.sales.length+1});return true},showSaleReport(id){events.push(id)},requestAnimationFrame:f=>f(),setTimeout:f=>ctx.pending.push(f),pending:[]};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(script('pos7-v365-open-new-sale-print-send'),ctx);
 ctx.saveSale();ctx.pending.shift()();assert.deepEqual(events,[1]);mode='false';ctx.saveSale();assert.equal(ctx.pending.length,0);mode='ok';ctx.saveSale();actor={...actor,sessionId:'2'};ctx.pending.shift()();assert.deepEqual(events,[1]);ctx.saveSale();ctx.saveSale();ctx.pending.shift()();ctx.pending.shift()();assert.deepEqual(events,[1,5]);
}
console.log('PASS new-save receipt preview: no stale modal after failed save, changed session or superseded receipt.');
