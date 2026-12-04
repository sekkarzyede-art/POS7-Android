const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8');
const extract=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i);assert(i>=0&&j>i);return h.slice(i,j)};
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage();
await p.setContent('<main></main>');
await p.evaluate(h=>{
 const src=new DOMParser().parseFromString(h,'text/html');const page=src.getElementById('cashbox').cloneNode(true);page.classList.add('active');document.querySelector('main').append(page);
 window.MC_ACCOUNTS={cashier_usd:'كاشير دولار',cashier_lbp:'كاشير ليرة',main_usd:'الصندوق الكبير دولار',main_lbp:'الصندوق الكبير ليرة',wish_usd:'Whish / كرت دولار',wish_lbp:'Whish / كرت ليرة'};
 for(const id of ['mcFrom','mcTo'])for(const [v,n] of Object.entries(MC_ACCOUNTS))document.getElementById(id).add(new Option(n,v));
 window.mcCur=a=>a.endsWith('_usd')?'USD':'LBP';window.mcFmt=(a,c)=>String(a)+' '+c;window.nv=Number;
 window.actor={userId:'USR-SUPER-1',sessionId:'A'};window.v250CurrentActor=()=>actor;window.perms=[];window.r420CanCommand=c=>perms.includes(c);
 window.r420Reject=()=>false;window.state={fxRate:90000,mcLedger:Object.keys(MC_ACCOUNTS).map(account=>({account,amount:account.endsWith('_usd')?500:9000000})),doubleEntryJournal:[]};
 window.mcTransfer=()=>false;window.renderCashboxPage=()=>{};window.renderHome=()=>{};window.toast=()=>{};window.confirm=()=>true;
 window.saves=0;window.failSave=false;window.pos7R102SaveStateDirect=()=>{if(failSave)throw Error('test disk error');saves++};
 // Journal boundary double checks the real generated accounting lines and simulates storage.
 window.pos7PostJournalEntry=e=>{if(Math.round(e.lines.reduce((s,x)=>s+x.debitUSD-x.creditUSD,0)*100)!==0)throw Error('unbalanced');state.doubleEntryJournal.push(e)};
},h);
await p.addScriptTag({content:extract('function mcBalance(account){','function mcValidateOut(parts)')});
await p.addScriptTag({content:'(function(){'+extract("const accounts={cashier_usd:'1111',cashier_lbp:'1112',main_usd:'1113',main_lbp:'1114',wish_usd:'1115',wish_lbp:'1116'};","window.pos222RemitCashiers=function(){try{const rate=Number(state.fxRate),plan=")+'})();'});
// Run the original permission predicate and transfer rule on the existing execution route.
await p.addScriptTag({content:'(function(root){'+extract('const actor=()=>root.v250CurrentActor?.(), admin=()=>actor()?.userId===','const opening=()=>')+'const old=root.pos222Exchange;root.pos222Exchange=function(){if(admin())return old();const codes=transfer();return !!codes&&requireCodes(codes,"transfer")&&old()};})(window);'});
await p.addScriptTag({content:extract('<script id="r427-tools12-card-transfer">','</script>').replace('<script id="r427-tools12-card-transfer">','')});
const field=id=>p.locator('#'+id),value=id=>field(id).inputValue();
for(const c of ['usd','lbp'])for(const box of ['main','cashier'])for(const out of [true,false]){
 await field('r427CardCurrency12').selectOption(c);await field('r427CardBox12').selectOption(box);
 const before=await p.evaluate(()=>({saves,rows:state.mcLedger.length}));
 await field(out?'r427CardOut12':'r427CardIn12').click();
 const f=(out?'wish':box)+'_'+c,t=(out?box:'wish')+'_'+c,a=c==='usd'?25:90000;
 assert.equal(await value('mcFrom'),f);assert.equal(await value('mcTo'),t);
 assert.equal(await value('mcFromAmount'),'');assert.equal(await value('mcToAmount'),'');
 assert.deepEqual(await p.evaluate(()=>({saves,rows:state.mcLedger.length})),before);
 const old=await p.evaluate(({f,t})=>[mcBalance(f),mcBalance(t)],{f,t});
 await field('mcFromAmount').fill(String(a));assert.equal(await p.evaluate(()=>pos222Exchange()),true);
 const result=await p.evaluate(({f,t})=>({f:mcBalance(f),t:mcBalance(t),rows:state.mcLedger.slice(-2),journal:state.doubleEntryJournal.at(-1),saves}),{f,t});
 assert.equal(result.f,old[0]-a);assert.equal(result.t,old[1]+a);assert.equal(result.saves,before.saves+1);assert.equal(result.rows[0].ref,result.rows[1].ref);assert.equal(result.journal.reference,result.rows[0].ref);assert.equal(result.journal.lines.length,2);
}
// Insufficient balance, user cancellation, persistence failure: no changes.
await field('r427CardCurrency12').selectOption('usd');await field('r427CardBox12').selectOption('main');await field('r427CardOut12').click();
const before=await p.evaluate(()=>JSON.stringify(state));
await field('mcFromAmount').fill('999999999');assert.equal(await p.evaluate(()=>pos222Exchange()),false);assert.equal(await p.evaluate(()=>JSON.stringify(state)),before);
await field('mcFromAmount').fill('5');await p.evaluate(()=>window.confirm=()=>false);assert.equal(await p.evaluate(()=>pos222Exchange()),false);assert.equal(await p.evaluate(()=>JSON.stringify(state)),before);
await p.evaluate(()=>{window.confirm=()=>true;failSave=true});assert.equal(await p.evaluate(()=>pos222Exchange()),false);assert.equal(await p.evaluate(()=>JSON.stringify(state)),before);
await p.evaluate(()=>{failSave=false;actor={userId:'staff',sessionId:'B'};perms=[300];renderCashboxPage()});assert(await field('r427CardTransfer12').isHidden());
await p.evaluate(()=>document.getElementById('r427CardIn12').click());assert.equal(await value('mcFrom'),'wish_usd');assert.equal(await p.evaluate(()=>pos222Exchange()),false);
await p.evaluate(()=>{perms=[300,308];renderCashboxPage()});assert(await field('r427CardTransfer12').isVisible());await field('r427CardIn12').click();await field('mcFromAmount').fill('5');assert.equal(await p.evaluate(()=>pos222Exchange()),true);
await b.close();console.log('PASS eight currency/box/direction paths through actual R361 exchange/run/postTransfer; same reference, balanced legs, no posting on shortcut, insufficient funds, cancel, rollback, permissions. Journal/persistence boundary simulated.');
})().catch(e=>{console.error(e);process.exit(1)});
