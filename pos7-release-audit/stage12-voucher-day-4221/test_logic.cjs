const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(process.argv[2]||__dirname+'/candidate.html','utf8').split('<script id="r427-print-script">')[1].split('</script>')[0];
class E{
 constructor(tag){this.tag=tag;this.kids=[];this.style={};this.dataset={};this.attrs={};this.textContent='';this.disabled=false;this.className='';this.value='';this.open=false;this.listeners={};this.classList={contains:n=>this.className.split(' ').includes(n),remove:n=>{this.className=this.className.split(' ').filter(x=>x!==n).join(' ')}}}
 append(e){e.parent=this;this.kids.push(e)}
 appendChild(e){this.append(e);return e}
 remove(){if(this.parent){this.parent.kids=this.parent.kids.filter(e=>e!==this);this.parent=null;}}
 replaceChildren(){for(const e of this.kids)e.parent=null;this.kids=[];}
 get isConnected(){return this===document.body||!!this.parent?.isConnected}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this.listeners[k]=f}
 showModal(){this.open=true}
 close(){this.open=false;this.listeners.close?.()}
 querySelectorAll(sel){const match=e=>sel.split(',').some(x=>x.trim()==='button'?e.tag==='button':x.trim()==='input'?e.tag==='input':x.trim().startsWith('.')?e.className.split(' ').includes(x.trim().slice(1)):x.trim()==='tr'?e.tag==='tr':x.trim()==='button[data-command]'?e.tag==='button'&&!!e.dataset.command:false);const out=[];for(const k of this.kids){if(match(k))out.push(k);out.push(...k.querySelectorAll(sel))}return out;}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 click(){if(!this.disabled)return this.onclick?.({target:this})}
}
const document={body:new E('body'),createElement:tag=>new E(tag),getElementById(id){function f(e){if(e.id===id)return e;for(const k of e.kids){const a=f(k);if(a)return a}return null}return f(this.body);},querySelectorAll(){return []}};
const date=(offset,hour=12,min=0)=>new Date(2026,11,28+offset,hour,min).toISOString();
const state={
 customerPayments:[{id:'same',customer:'أحمد',amountUSD:100,date:date(0)},{id:'c2',customer:'أحمد',amountUSD:22,date:date(-1)},{id:'c3',customer:'علي',amountUSD:15,date:date(-2,23,59)},{id:'c4',customer:'ملغى',amountUSD:800,date:date(-2),cancelled:true},{id:'c5',customer:'بداية اليوم',amountUSD:5,date:date(0,0,0)}],
 supplierPayments:[{id:'same',supplier:'مورد ألف',amountUSD:50,date:date(0)},{id:'s2',supplier:'مورد باء',amountUSD:60,date:date(-1)}],
 returnVouchers:[{id:'r1',kind:'return_receipt',supplier:'مرتجع مورد',amountUSD:3,date:date(0)},{id:'r2',kind:'return_payment',customer:'مرتجع زبون',amountUSD:8,date:date(-1)}],
 pos43PartnerVouchers:[{id:'p1',kind:'capital_add',status:'posted',partnerName:'شريك',ref:'P1',amountUSD:9,date:date(0)},{id:'p2',kind:'withdrawal',status:'posted',partnerName:'شريك',ref:'P2',amountUSD:7,date:date(-1)}]
};
const log=[];let actor={userId:'USR-SUPER-1',sessionId:'m'};
const make=(p,t,id,cls)=>{const e=new E(t);e.id=id||'';e.className=cls||'';p.append(e);return e};
function show(kind,id){log.push(['view',kind,id]);document.getElementById('pos418VoucherView')?.remove();const m=make(document.body,'div','pos418VoucherView','show');const bar=make(m,'div','','pos418-bar');make(bar,'button');const b=make(m,'button','pos418Bluetooth');b.onclick=()=>log.push(['single-print',kind,id]);}
const RealDate=Date;
class FixedDate extends RealDate{constructor(...args){super(...(args.length?args:[2026,11,28,15]));}static now(){return +new FixedDate();}}
const ctx={document,state,Date:FixedDate,console,toast:t=>log.push(['toast',t]),v250CurrentActor:()=>actor,r427ShortcutPolicy:{allowed:()=>false},POS7R365:{payment:v=>Math.round(Number(v.amountUSD||0)*100)},pos732VoucherAction:(kind,id,a)=>a==='view'?show(kind,decodeURIComponent(id)):log.push(['edit',kind,id]),pos418ShowVoucher:show,pos366VoucherAction:async id=>show('return',id),pos404PrintNames:async r=>log.push(['print',r.date,r.rows.length,r.totalCents,r.title])};
ctx.window=ctx;
vm.runInNewContext(src,ctx);
const card=make(document.body,'div','r407Commands');
ctx.r427Print.mount(card);
const command=id=>card.querySelectorAll('button').find(x=>x.dataset.command===id);
const d=()=>document.getElementById('r427PrintDialog');
const button=(n,root=d())=>root.querySelectorAll('button').find(b=>b.textContent===n);
const input=()=>d().querySelector('input');
const text=e=>e.textContent+' '+e.kids.map(text).join(' ');
const row=n=>d().querySelectorAll('tr').find(r=>text(r).includes(n));
const back=()=>document.getElementById('pos418VoucherView').querySelector('.pos418-bar').querySelector('button').click();
const last=()=>log.at(-1);
const previous=()=>button('◀ اليوم السابق').click();
(async()=>{
const original=JSON.stringify(state);
command('printReceiptsDay').click();
assert.equal(input().value,'2026-12-28');assert(text(d()).includes('117.00'));assert.equal(d().querySelectorAll('tr').length,5);
await button('عرض',row('أحمد')).click();assert.deepEqual(last(),['view','receipt','same']);back();
previous();assert.equal(input().value,'2026-12-27');assert(text(d()).includes('22.00'));
await button('عرض').click();assert.deepEqual(last(),['view','receipt','c2']);back();assert.equal(input().value,'2026-12-27');
previous();assert.equal(input().value,'2026-12-26');assert(text(d()).includes('15.00'));assert(!text(d()).includes('ملغى'));
await button('طباعة Bluetooth').click();assert.deepEqual(last(),['print','2026-12-26',1,1500,'سندات قبض']);
button('اليوم التالي ▶').click();assert.equal(input().value,'2026-12-27');
input().value='2026-12-29';input().onchange();assert(button('طباعة Bluetooth').disabled);assert(text(d()).includes('لا توجد عمليات'));
button('اليوم').click();assert.equal(input().value,'2026-12-28');
await button('عرض',row('مرتجع مورد')).click();assert.deepEqual(last(),['view','return','r1']);back();
await button('عرض',row('شريك')).click();assert.deepEqual(last(),['view','partner','p1']);back();
button('إغلاق ×').click();command('printPaymentsDay').click();
await button('عرض').click();assert.deepEqual(last(),['view','payment','same']);back();previous();
assert(text(d()).includes('75.00'));assert(button('تعديل',row('مرتجع زبون')).disabled);
await button('طباعة',row('مورد باء')).click();assert.deepEqual(last(),['single-print','payment','s2']);back();assert.equal(input().value,'2026-12-27');
await button('تعديل',row('مورد باء')).click();assert.deepEqual(last(),['edit','payment','s2']);
assert.equal(JSON.stringify(state),original);
// Manager session expires while list is open; no preview, print, or date change.
command('printReceiptsDay').click();actor={userId:'staff',sessionId:'x'};const n=log.length;
await button('عرض',row('أحمد')).click();await button('طباعة Bluetooth').click();previous();assert.equal(log.length,n);assert.equal(input().value,'2026-12-28');
const staff=make(document.body,'div','r420StaffActions');ctx.r427Print.mount(staff);assert.equal(staff.querySelectorAll('button').length,0);
console.log('PASS: actual shortcut logic, both dates, today reset, historical print, exact record routing, return/partner, previous view/print/edit, session and original data');
})().catch(e=>{console.error(e);process.exitCode=1});
