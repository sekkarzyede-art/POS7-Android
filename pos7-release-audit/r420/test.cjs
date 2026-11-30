const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const raw=fs.readFileSync(process.argv[2],'utf8');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})}</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
 await p.route('**/*',r=>r.abort());await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});
 await p.evaluate(()=>{window.v250Login();window.openPage('home')});
 const btn=id=>p.locator('#r407Commands [data-command="'+id+'"]');
 for(const id of ['showSaleDate','editSalePrice','belowCost','allowCredit']){
  const el=btn(id);await el.waitFor({state:'visible'});const before=await el.getAttribute('data-r420-state');assert(['yes','no'].includes(before),id);
  await el.click();assert.notEqual(await el.getAttribute('data-r420-state'),before,id);
  assert(await p.locator('#home.active').isVisible());
  await p.waitForTimeout(470);await el.click();assert.equal(await el.getAttribute('data-r420-state'),before,id);
 }
 const print=btn('printCurrency'),old=await print.getAttribute('data-r420-state');
 const otherBefore=await p.evaluate(()=>{const s=pos408GetSettings();delete s.currency;return s});
 await print.click();assert.notEqual(await print.getAttribute('data-r420-state'),old);
 assert.deepEqual(await p.evaluate(()=>{const s=pos408GetSettings();delete s.currency;return s}),otherBefore);
 await p.waitForTimeout(470);await print.click();assert.equal(await print.getAttribute('data-r420-state'),old);
 assert(await p.locator('#home.active').isVisible());
 // Simulate native file sink; verify complete, valid JSON and bounded chunks, including Arabic and astral chars.
 const result=await p.evaluate(async()=>{
  const previous=state;state=JSON.parse(JSON.stringify(previous));state.r420Test='عصير🍊'.repeat(40000);
  const expected=state.r420Test;const parts=[];let finished=false;let cancelled=false;
  window.Pos7Android={pos420BeginBackup:n=>/^POS7_Backup_/.test(n)?'test':'',pos420AppendBackup:(t,s)=>{if(t!=='test'||s.length>65536||/[\uD800-\uDBFF]$/.test(s))return false;parts.push(s);return true},pos420FinishBackup:t=>{finished=t==='test';return finished},pos420CancelBackup:()=>{cancelled=true}};
  const ok=await pos420ShareBackup();const out=JSON.parse(parts.join(''));state=previous;
  return {ok,finished,cancelled,parts:parts.length,valid:validBackup(out),exact:out.data.r420Test===expected};
 });
 assert(result.ok&&result.finished&&!result.cancelled&&result.parts>2&&result.valid&&result.exact,JSON.stringify(result));
 const failed=await p.evaluate(async()=>{let cancel=false;window.Pos7Android={pos420BeginBackup:()=> 'fail',pos420AppendBackup:()=>false,pos420FinishBackup:()=>{throw Error('must not finish')},pos420CancelBackup:()=>{cancel=true}};return {ok:await pos420ShareBackup(),cancel};});
 assert(!failed.ok&&failed.cancel);
 await b.close();console.log('PASS R420: five direct icon state changes, preserved printer options, complete chunked backup and failed-write cancellation.');
})().catch(e=>{console.error(e);process.exit(1)});
