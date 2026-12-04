const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage();
 await p.setContent('<!doctype html><html data-r429-theme="pearlnavy"><body><section id="home" class="page active" data-r415-view="commands"><div id="r407Commands"></div></section></body></html>');
 await p.evaluate(()=>{
 window.actor={userId:'USR-SUPER-1',sessionId:'A'};window.v250CurrentActor=()=>actor;window.state={fxRate:90000,ownerWallet:{transactions:[{type:'owner_loan',currency:'USD',amount:100},{type:'personal_expense',currency:'USD',amount:20},{type:'owner_deposit',currency:'USD',source:'outside',amount:900},{type:'profit_transfer',currency:'LBP',amount:1800000},{type:'loan_repayment',currency:'LBP',source:'wallet',amount:450000}]}};window.wallet=()=>state.ownerWallet;window.N=Number;window.opens=0;window.openPage=id=>{if(id==='ownerWalletPage')opens++;document.getElementById('home').classList.remove('active')};
 });
 const owner=get('script','pos746-owner-wallet');
 const bal=owner.slice(owner.indexOf('function walletBalance('),owner.indexOf('function totals()'));
 const api=owner.slice(owner.indexOf('window.r427WalletCash14='),owner.indexOf('window.pos7OwnerAccess='));
 assert(bal&&api);await p.addScriptTag({content:bal+api});
 await p.addScriptTag({content:get('script','r427-tools14-wallet')});
 // Real grouping mount includes the wallet in quick commands, not in an extra group.
 await p.addScriptTag({content:get('script','r427-group-script')});
 const btn=p.locator('#r427WalletQuick14'),v=btn.locator('.r427WalletValue14');
 await btn.waitFor();assert.equal(await btn.evaluate(e=>e.parentElement.id),'r427Group-quick');
 const before=await p.evaluate(()=>JSON.stringify(state));
 await btn.click();assert.equal(await v.textContent(),'$95.00');assert.equal(await p.evaluate(()=>opens),0);
 await p.waitForTimeout(3100);assert.equal(await v.textContent(),'');
 await btn.click();assert.equal(await p.evaluate(()=>opens),0);await btn.click();assert.equal(await p.evaluate(()=>opens),1);assert.equal(await v.textContent(),'');
 assert.equal(await p.evaluate(()=>JSON.stringify(state)),before);
 await p.evaluate(()=>{document.getElementById('home').classList.add('active');actor={userId:'staff',sessionId:'B'};document.getElementById('r427WalletQuick14').click()});
 assert.equal(await p.evaluate(()=>opens),1);assert.equal(await v.textContent(),'');assert.equal(await p.evaluate(()=>{try{r427WalletCash14();return false}catch(e){return true}}),true);
 await p.evaluate(()=>r427Groups.mount());assert.equal(await btn.count(),0);
 for(const [w,hh] of [[640,960],[1280,800],[390,844],[844,390]]){
  await p.setViewportSize({width:w,height:hh});await p.setContent('<!doctype html><html data-r429-theme="pearlnavy"><body><div id="r427SectionNav6"></div></body></html>');
  await p.evaluate(h=>{const d=new DOMParser().parseFromString(h,'text/html');for(const s of d.querySelectorAll('style'))if(s.id!=='r427-tools14-nav')document.head.append(s.cloneNode(true));const bar=document.querySelector('#r427SectionNav6');for(const t of ['المبيعات','المشتريات','الطباعة والتقارير','المخزون','العملاء','الموردين','الصندوق','الرئيسية','الإعدادات']){const b=document.createElement('button');b.innerHTML='<span class="r427SectionArt">★</span><span class="r427SectionLabel">'+t+'</span>';bar.append(b)}},h);
  const measure=()=>p.evaluate(()=>Array.from(document.querySelectorAll('#r427SectionNav6>button')).map(e=>{const r=e.getBoundingClientRect(),a=e.querySelector('.r427SectionArt').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,art:a.height}}));
  const pre=await measure();await p.addStyleTag({content:get('style','r427-tools14-nav')});const post=await measure();
  for(let i=0;i<pre.length;i++){const x=pre[i],y=post[i];assert.equal(y.w,x.w);assert.equal(y.x,x.x);assert.equal(y.y,x.y);assert(Math.abs(y.h/x.h-1.2)<0.015);assert(Math.abs(y.art/x.art-1.2)<0.015);}
 }
 await b.close();console.log('PASS canonical owner cash excluding outside deposit and due profit, first tap 3s, second opens, no writes, staff denied, nav +20% width unchanged.');
})().catch(e=>{console.error(e);process.exit(1)});
