const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const script=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
class N{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.classes=new Set();this.classList={contains:x=>this.classes.has(x),add:x=>this.classes.add(x),remove:x=>this.classes.delete(x)};this.listeners={};this.style={};this.value='';this.scrollTop=0;this.isConnected=true}
 append(...nodes){for(const n of nodes){if(n.tag==='fragment'){this.append(...n.children);continue}n.parentElement=this;this.children.push(n)}}
 get lastElementChild(){return this.children.at(-1)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}
 addEventListener(k,fn){this.listeners[k]=fn}
 querySelectorAll(sel){let out=[];for(const n of this.children){if(n.matches(sel))out.push(n);out.push(...n.querySelectorAll(sel))}return out}
 matches(sel){if(sel==='button')return this.tag==='button';if(sel==='button[data-command]')return this.tag==='button'&&this.dataset.command!==undefined;if(sel==='button[data-search-command]')return this.tag==='button'&&this.dataset.searchCommand!==undefined;if(sel==='[data-located-result29]')return this.dataset.locatedResult29!==undefined;return false}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 closest(sel){if(this.matches(sel))return this;return this.parentElement?.closest(sel)||null}
 contains(n){return n===this||this.children.some(c=>c.contains(n))}
 getClientRects(){return [{}]}
 getBoundingClientRect(){return {top:10,bottom:50,left:10,right:50}}
 scrollIntoView(){this.scrolled=true}
 show(){this.open=true}showModal(){this.open=true}close(){this.open=false;this.onclose?.();this.listeners.close?.()}
 blur(){}focus(){}remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(n=>n!==this)}
}
const body=new N('body'),docEl=new N('html'),nodes={};function element(id,tag='div'){const n=new N(tag);n.id=id;nodes[id]=n;body.append(n);return n}
const home=element('home'),commands=element('r407Commands'),staff=element('r420StaffActions');element('r425Header');home.classes.add('active');home.dataset.r415View='commands';
const b=new N('button');b.dataset.command='statement';b.title='كشف حساب عميل';commands.append(b);let executed=0;b.onclick=()=>executed++;
const staffB=new N('button');staffB.dataset.command='safe';staffB.title='أمر مسموح';staffB._r427StaffRoute=[0,0,0,[113]];staff.append(staffB);
let a={userId:'USR-SUPER-1',sessionId:'x'},permission=true,events=[],jobs=[];
const state={customers:{'أحمد عبد الكريم':4,'احمد المشترك':5},suppliers:{'احمد المشترك':8,'أمين':7},sales:[{customer:'احمد قديم'}],purchases:[],customerPayments:[],supplierPayments:[]};
for(let i=0;i<80;i++)state.customers['أحمد '+i]=i;
const before=JSON.stringify(state);
const document={body,documentElement:docEl,scrollingElement:body,readyState:'complete',getElementById(id){return nodes[id]||find(body,id)},createElement:t=>new N(t),createElementNS:(ns,t)=>new N(t),createDocumentFragment:()=>new N('fragment'),addEventListener(){}};
function find(n,id){if(n.id===id)return n;for(const c of n.children){const f=find(c,id);if(f)return f}}
const ctx={document,state,v250CurrentActor:()=>a,v250Can:()=>permission,r420CanCommand:()=>true,getComputedStyle:()=>({visibility:'visible',overflowY:'auto'}),MutationObserver:class{observe(){}disconnect(){}},setTimeout:f=>{jobs.push(f);return jobs.length},clearTimeout(){},addEventListener(){},toast:x=>events.push(['toast',x]),alert:x=>events.push(['alert',x]),pos423OpenNamedStatement:n=>events.push(['statement','customer',n]),pos4235SupplierStatement:(n,s)=>events.push(['statement','supplier',n,s]),pos369Inquiry:(k,n,s)=>events.push(['payment',k,n,s]),pos4235CustomerBalance:(n,s)=>events.push(['balance','customer',n,s]),pos4235SupplierBalance:(n,s)=>events.push(['balance','supplier',n,s]),pos4235EditNamed:(k,n,s)=>events.push(['edit',k,n,s])};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(script('r427-tools28-command-search'),ctx);
const trigger=document.getElementById('r427CommandSearch28');function open(){trigger.onclick();return document.getElementById('r427SearchDialog28')}
const dialog=open(),input=dialog.children[1],results=document.getElementById('r427SearchResults28');
function query(q){input.value=q;input.listeners.input()}
function buttons(){return results.querySelectorAll('button')}
function click(b){assert(b);results.listeners.click({target:b})}
function party(k,n){return buttons().find(b=>b.dataset.searchParty===k&&b.dataset.partyName===n)}
function action(k){click(buttons().find(b=>b.dataset.partyAction===k))}
query('كش');click(buttons().find(b=>b.dataset.searchCommand==='statement'));assert(b.scrolled);assert(b.classes.has('r427SearchLocated29'));assert.equal(executed,0);
query('ا');assert(buttons().some(b=>b.dataset.searchParty==='customer'));assert(buttons().some(b=>b.dataset.searchParty==='supplier'));assert(buttons().some(b=>b.dataset.moreSearch==='customer'));click(buttons().find(b=>b.dataset.moreSearch==='customer'));assert(buttons().filter(b=>b.dataset.searchParty==='customer').length>36);
query('أحمد المشترك');click(party('customer','احمد المشترك'));action('payment');assert.deepEqual(events.pop(),['payment','customer','احمد المشترك','x']);
open();query('احمد المشترك');click(party('supplier','احمد المشترك'));action('statement');assert.deepEqual(events.pop(),['statement','supplier','احمد المشترك','x']);
open();query('عبد الكريم');click(party('customer','أحمد عبد الكريم'));action('balance');assert.deepEqual(events.pop(),['balance','customer','أحمد عبد الكريم','x']);
open();query('احمد المشترك');click(party('supplier','احمد المشترك'));action('edit');assert.deepEqual(events.pop(),['edit','supplier','احمد المشترك','x']);
open();query('احمد قديم');click(party('customer','احمد قديم'));a={...a,sessionId:'changed'};action('edit');assert.equal(events.length,0);assert(!dialog.open);
a={userId:'staff',sessionId:'staff'};open();query('احمد');assert(!buttons().some(b=>b.dataset.searchParty));query('مسموح');click(buttons().find(b=>b.dataset.searchCommand==='safe'));assert(staffB.scrolled);trigger.onclick();
assert.equal(JSON.stringify(state),before);
ctx.pos4235PurchasePriceErrors([{name:'منتج أ',barcode:'12345',sell:2,cost:3},{name:'منتج ب',barcode:'99999',sell:0,cost:4}]);
const error=document.getElementById('pos4235PriceErrors');assert(error.open);const content=n=>[n.textContent||'',...n.children.map(content)].join(' ');assert(content(error).includes('منتج أ'));assert(content(error).includes('منتج ب'));assert(content(error).includes('12345'));assert(content(error).includes('1.00'));
assert(script('pos7-r370-quick-pay').includes('name=initialName;q.value=name;results.replaceChildren();q.blur();show();'));
assert(script('r427-print-script').includes("return invoice(session,kind==='customer','edit',kind,name)"));
assert(script('r427-print-script').includes("pos187LeaveGuard?.hasDraft"));
assert(script('pos7-v406-supplier-queries').includes("report('statement',name);return true"));
assert(html.includes('window.pos4235PurchasePriceErrors(errors4236)'));
assert.equal(vm.runInContext('typeof numValue',ctx),'undefined');
console.log('PASS search, Arabic matching, pagination, exact party & role, original command blink/no execution, stale session, staff gating, unchanged data, purchase errors');
{
 const inv=script('r427-print-script'),part=inv.slice(0,inv.indexOf('function voucher(kind,name,s)'))+'})(window);';
 let draft=false,actor={userId:'USR-SUPER-1',sessionId:'session'},called=[];
 const state={sales:[{id:'1',number:'SAL-1',customer:'احمد',date:'2026-12-01'},{id:'2',number:'SAL-2',customer:'احمد',date:'2026-12-02'},{id:'3',number:'SAL-3',customer:'احمد',date:'2026-12-03',cancelled:true},{id:'4',number:'SAL-4',customer:'غيره',date:'2026-12-04'}],purchases:[{id:'p1',number:'PUR-1',supplier:'احمد',date:'2026-12-01'},{id:'p2',number:'PUR-2',supplier:'احمد',date:'2026-12-01'}]};
 const c={document:{},state,v250CurrentActor:()=>actor,v250Can:()=>true,pos187LeaveGuard:{hasDraft:()=>draft},r427EditLastById:(...args)=>called.push(args),toast:t=>called.push(t)};c.window=c;vm.createContext(c);vm.runInContext(part,c);
 c.pos4235EditNamed('customer','احمد','session');assert.deepEqual(called.pop(),[true,'2','session']);
 c.pos4235EditNamed('supplier','احمد','session');assert.deepEqual(called.pop(),[false,'p2','session']);
 draft=true;c.pos4235EditNamed('customer','احمد','session');assert.match(called.pop(),/مسودة/);
 c.pos4235EditNamed('customer','احمد','stale');assert.equal(called.length,0);
 c.pos4235EditNamed('customer','مفقود','session');assert.match(called.pop(),/لا توجد فاتورة/);
 console.log('PASS actual existing latest invoice selector, party exactness, status/date, tie by serial, draft prevention');
}
{
 // Regression: run the ACTUAL price guard and dialog with separate private scopes,
 // not a globally mocked numValue. Only the lower-layer save/persist are test doubles.
 document.head=new N('head');document.head.appendChild=n=>document.head.append(n);ctx.state.products=[];
 let saves=0,writes=0,stockChecks=0;
 ctx.savePurchase=()=>{saves++;return true};
 ctx.persist=()=>writes++;
 ctx.r427Product5={checkNewRows:()=>{stockChecks++;return true}};
 ctx.pos4225={gift:r=>r.gift===true,valid:r=>r.valid===true};
 ctx.purchaseCart=[
   {name:'نسكافيه',barcode:'111',sell:'3.25',cost:'4.50'},
   {name:'منتج ثانٍ',barcode:'222',sell:'0',cost:'1.99'},
   {name:'منتج صالح',barcode:'333',sell:'5',cost:'4.5'}
 ];
 vm.runInContext(script('pos423-product-required-expiry-optional-and-movement-price-exception'),ctx);
 assert.equal(vm.runInContext('typeof numValue',ctx),'undefined');
 const oldCart=JSON.stringify(ctx.purchaseCart),oldState=JSON.stringify(ctx.state);
 assert.equal(ctx.savePurchase(),false);assert.equal(saves,0);assert.equal(writes,0);
 const d=document.getElementById('pos4235PriceErrors');assert(d.open);
 const t=content(d);for(const v of ['نسكافيه','111','4.50','3.25','1.25','منتج ثانٍ','222','1.99','0.00'])assert(t.includes(v),v);
 assert(!t.includes('منتج صالح'));assert.equal(JSON.stringify(ctx.purchaseCart),oldCart);assert.equal(JSON.stringify(ctx.state),oldState);
 d.close();
 // The dialog is a guard, not a save path, even if rendering fails.
 const actual=ctx.pos4235PurchasePriceErrors;ctx.pos4235PurchasePriceErrors=()=>{throw Error('simulated dialog failure')};
 assert.equal(ctx.savePurchase(),false);assert.equal(saves,0);assert.equal(writes,0);const alert=events.pop();assert.equal(alert[0],'alert');assert(alert[1].includes('نسكافيه')&&alert[1].includes('منتج ثانٍ'));
 ctx.pos4235PurchasePriceErrors=actual;
 // Correcting prices lets the original save run; no extra persistence.
 ctx.purchaseCart[0].sell='4.50';ctx.purchaseCart[1].sell='2';
 assert.equal(ctx.savePurchase(),true);assert.equal(saves,1);assert.equal(writes,0);
 // Paid/free rows: same preexisting rule, no exemption for regular zero-cost rows.
 ctx.purchaseCart=[{name:'هدية',barcode:'gift',cost:0,sell:3,gift:true,valid:true}];
 assert.equal(ctx.savePurchase(),true);assert.equal(saves,2);
 ctx.purchaseCart=[{name:'صفري غير مجاني',barcode:'u',cost:0,sell:3}];ctx.savePurchase();assert.equal(saves,2);
 assert.equal(writes,0);assert.equal(stockChecks,5);
 console.log('PASS real save validation + separate-scope named dialog: global numValue absent, all exact invalid prices shown, cart/accounting unchanged, safe error fallback, correct price reaches original save, gift rule unchanged');
}
