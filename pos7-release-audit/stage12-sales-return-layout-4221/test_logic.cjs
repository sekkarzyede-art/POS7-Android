const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const path=process.argv[2]||__dirname+'/candidate.html';
const src=fs.readFileSync(path,'utf8').split('<script id="pos7-r365-return-cards">')[1].split('</script>')[0];
class El{
 constructor(tag){this.tag=tag;this.kids=[];this.style={};this.attrs={};this.textContent='';this.disabled=false;this.className='';this.value='';this.hidden=false;this.open=false;this.listeners={};this.classList={add:(...n)=>this.className=[...new Set([...this.className.split(' '),...n])].filter(Boolean).join(' '),contains:n=>this.className.split(' ').includes(n)}}
 get parentElement(){return this.parent}
 append(...es){for(const e of es){e.remove();e.parent=this;this.kids.push(e);if(this.tag==='select'&&this.kids.length===1)this.value=e.value;}}
 remove(){if(this.parent){this.parent.kids=this.parent.kids.filter(e=>e!==this);this.parent=null;}}
 replaceWith(e){const p=this.parent,i=p.kids.indexOf(this);this.remove();e.remove();p.kids.splice(i,0,e);e.parent=p;}
 replaceChildren(){for(const e of this.kids)e.parent=null;this.kids=[];if(this.tag==='select')this.value=''}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this.listeners[k]=f}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 focus(){document.activeElement=this}
 select(){}
 blur(){this.onchange?.()}
 querySelectorAll(sel){
  const direct=sel.startsWith(':scope > '),q=sel.replace(':scope > ','');
  const match=e=>q==='input[type=checkbox]'?e.tag==='input'&&e.type==='checkbox':q.startsWith('.')?e.className.split(' ').includes(q.slice(1)):q.startsWith('#')?e.id===q.slice(1):e.tag===q;
  const out=[];for(const k of this.kids){if(match(k))out.push(k);if(!direct)out.push(...k.querySelectorAll(q))}return out;
 }
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 click(){if(!this.disabled)return this.onclick?.({target:this})}
}
const document={body:new El('body'),createElement:t=>new El(t),getElementById(id){return this.body.querySelector('#'+id)}};
const item=(id,name,qty,price,barcode)=>({id,productId:id,name,qty,price,barcode});
const inv=(id,date,customer,items)=>({id,number:'SAL-'+id,date,customer,items});
const a=inv('1','2026-12-27T10:00:00Z','أحمد CL',[item(1,'مترو',5,4,'111')]);
const b=inv('2','2026-12-26T10:00:00Z','أحمد CL',[item(1,'مترو',3,3,'111'),item(2,'عصير',2,5,'222')]);
const c=inv('3','2026-12-25T10:00:00Z','أحمد CL',[item(3,'شوكولا',2,7,'333')]);
const old=inv('4','2026-12-24T10:00:00Z','أحمد CL',[item(4,'قديم',4,8,'444')]);
const other=inv('5','2026-12-28T10:00:00Z','سارة CL',[item(9,'خاص',5,9,'999')]);
const purchase={id:'BUY1',date:'2026-12-27T10:00:00Z',number:'PUR-1',supplier:'مورد SP',items:[item(1,'مترو',5,1,'111')]};
const state={sales:[old,b,a,c,other],purchases:[purchase],products:[{id:1,name:'مترو',barcode:'111',stock:8}],salesReturns:[],purchaseReturns:[],fxRate:90000};
const audit=[];let timer=0,callbacks=new Map();
const remaining=(sale,invoice)=>invoice.items.map((l,i)=>invoice===a&&i===0?2:l.qty);
const snapshotCart=cart=>cart.map(z=>[z.invoice.id,z.index,z.qty,z.price,z.damaged]);
const context={document,state,console,Date,MC_ACCOUNTS:{main_usd:'الصندوق الكبير',cashier_usd:'الكاشير'},crypto:{randomUUID:()=> 'token-x'},toast:x=>audit.push(['toast',x]),confirm:()=>true,setTimeout:f=>{callbacks.set(++timer,f);return timer},clearTimeout:id=>callbacks.delete(id),
 v250Can:()=>true,POS7R365:{price:(s,i,l)=>l.price,quantities:remaining,plan:(sale,cart,settings,account,rate)=>{
  const groups=new Map();for(const z of cart){const old=groups.get(z.invoice.id)||{invoice:z.invoice,total:0,mode:settings.get(z.invoice.id)||'credit',rc7Before:0,rc7After:0,debt:0,amountOriginal:0,credit:0};old.total+=Math.round(z.qty*z.price*100);groups.set(z.invoice.id,old)}
  audit.push(['plan',JSON.stringify(snapshotCart(cart)),account,rate]);return {groups:[...groups.values()],stock:[]};
 },commit:(sale,cart,settings,account,rate,token)=>{audit.push(['commit',sale,JSON.stringify(snapshotCart(cart)),account,rate,token,JSON.stringify([...settings])]);return [{id:'ret-test',number:'RET-1',invoiceNumber:'SAL-1',totalUSD:20}]}},pos368OpenReturns:(sale,ids)=>audit.push(['preview',sale,ids.join(',')])};
context.window=context;vm.runInNewContext(src,context);
const flush=()=>{for(const [id,f] of [...callbacks]){callbacks.delete(id);f();}};
const dlg=()=>document.getElementById('r364Dialog');
const q=sel=>dlg().querySelector(sel);
const text=e=>e.textContent+' '+e.kids.map(text).join(' ');
const buttons=(root)=>root.querySelectorAll('button');
const exact=(label,root=dlg())=>buttons(root).find(b=>b.textContent===label);
const result=(needle)=>q('.r4221-return-results').querySelectorAll('button').find(x=>text(x).includes(needle));
const rows=()=>q('.r4221-return-basket').querySelectorAll('.r4221-return-row');
const input=(e,v)=>{e.value=v;e.listeners.input?.();e.oninput?.();flush()};
const initial=JSON.stringify(state);
context.pos7R364OpenReturns(true);
assert(dlg().classList.contains('r4221-sale-return'));
assert(q('.r4221-return-picker')&&q('.r4221-return-invoice'));
assert(q('.r4221-return-settlement').hidden);
const party=q('#r368PartySearch');input(party,'أح');
exact('أحمد CL',q('#r368PartyMatches')).click();
assert.equal(q('#r42ReturnInvoiceScope').value,'1');
assert(result('SAL-1'));assert(!result('SAL-2'));assert(!result('SAL-5'));
assert(text(result('SAL-1')).includes('$4.00'));assert(text(result('SAL-1')).includes('متاح: 2'));
const scope=q('#r42ReturnInvoiceScope');scope.value='2';scope.onchange();
assert(result('SAL-2'));assert(!result('SAL-3'));assert(!result('SAL-4'));
scope.value='3';scope.onchange();assert(result('SAL-3'));assert(!result('SAL-4'));
const search=q('.r4221-return-search').querySelector('input');input(search,'مت');
assert.equal(q('.r4221-return-results').querySelectorAll('button').length,2);
assert(text(result('SAL-2')).includes('$3.00'));
result('SAL-1').click();assert.equal(rows().length,1);
assert(text(rows()[0]).includes('$4.00'));assert(text(rows()[0]).includes('متاح: 2'));
const qty=rows()[0].querySelector('.r364-qty').querySelector('input');qty.value='99';qty.onchange();assert.equal(rows()[0].querySelector('.r364-qty').querySelector('input').value,'2');
assert(exact('+',rows()[0]).disabled);
input(search,'مت');result('SAL-2').click();assert.equal(rows().length,2);assert(text(rows()[1]).includes('$3.00'));
const damage=rows()[1].querySelector('input[type=checkbox]');damage.checked=true;damage.onchange();
input(search,'شوك');result('SAL-3').click();assert.equal(rows().length,3);
assert(text(q('.r4221-return-summary')).includes('$18.00'));
assert.equal(JSON.stringify(state),initial);
exact('حاسب').click();assert(!q('.r4221-return-settlement').hidden);assert(q('.r4221-return-basket').hidden);
exact('عودة للسلة').click();assert(q('.r4221-return-settlement').hidden);assert(!q('.r4221-return-basket').hidden);
exact('حاسب').click();
const selects=q('.r4221-return-settlement').querySelectorAll('select');selects[1].value='cash';selects[1].onchange();
exact('اعتماد المرتجع').click();
const commit=audit.find(x=>x[0]==='commit');assert.deepEqual(commit.slice(1,6),[true,JSON.stringify([['1',0,2,4,false],['2',0,1,3,true],['3',0,1,7,false]]),'main_usd',90000,'token-x']);assert.equal(commit[6],JSON.stringify([['1','cash']]));
assert(audit.some(x=>x[0]==='preview'&&x[2]==='ret-test'));
context.pos7R364OpenReturns(true,'2');
assert(q('#r368PartySearch').disabled);assert.equal(q('#r42ReturnInvoiceScope'),null);assert(result('SAL-2'));assert(!result('SAL-1'));dlg().close();
context.pos7R364OpenReturns(false,'BUY1');assert(!dlg().classList.contains('r4221-sale-return'));assert(!q('.r4221-return-grid'));assert(q('#r368PartySearch').disabled);dlg().close();
console.log('PASS: same return engine calls, sale layout, customer and exact last 1/2/3 invoices, original prices, limits, damage, settlement and save routing, original invoice and unchanged purchase layout');
