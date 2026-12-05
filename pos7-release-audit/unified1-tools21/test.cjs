const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),{performance}=require('node:perf_hooks'),{chromium}=require('playwright');
const [before,after,out]=process.argv.slice(2),a=fs.readFileSync(before,'utf8'),b=fs.readFileSync(after,'utf8');
const get=(h,id)=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
const functionPart=(h,start,end)=>{const x=h.indexOf(start),y=h.indexOf(end,x);assert(x>=0&&y>x);return h.slice(x,y)};
const round=x=>Math.round(x*100)/100;
const result={type:'isolated component comparison, mock native durable file (not physical tablet)',startup:{beforeMinimumMs:5000,afterMinimumMs:0},storage:[],navigation:{}};
function run(h,initial,steps){
 let raw=JSON.stringify(initial),writes=0,fail=false,parses=0;
 class S{getItem(){return null}setItem(){}removeItem(){}clear(){}}
 const c=vm.createContext({Storage:S,localStorage:new S(),performance,console,document:{readyState:'loading',addEventListener(){}},Pos7Android:{pos322ReadState:()=>raw,pos322WriteState:s=>{writes++;if(fail)return false;raw=s;return true}},pos7R354Restoring:false,pos7R353CreatedProducts:undefined,pos7R354Allocator:null,KEY:'POS7_TRIAL188_CLEAN',pos7R353BarcodeKey:s=>String(s??''),state:JSON.parse(raw)});
 c.window=c;vm.runInContext('const nativeParse=JSON.parse; JSON.parse=function(s){if(typeof s==="string"&&s.includes("\\"products\\""))parseTick();return nativeParse.apply(this,arguments)};',Object.assign(c,{parseTick:()=>parses++}));
 vm.runInContext(get(h,'pos7-r322-native-state-storage'),c);
 vm.runInContext(functionPart(h,'function pos7R100PrepareStockRevisions(){','/* R343 candidate:')+functionPart(h,'function pos7R102SaveStateDirect(){','function persist(){'),c);
 const beforeParses=parses,start=performance.now(),snapshots=[];
 for(const step of steps){step(c);fail=!!c.forceFail;let error=false;try{vm.runInContext('pos7R102SaveStateDirect()',c)}catch(e){error=true}snapshots.push({raw,error});}
 return {snapshots,ms:round(performance.now()-start),parses:parses-beforeParses,writes,perf:c.POS7_R322_NATIVE_STORE?.perf?.()};
}
for(const n of [2000,10000,25000]){
 const initial={products:[{id:1,barcode:'1',stock:10,stock_revision:3,stock_revision_untrusted:false},{id:2,barcode:'2',stock:5,stock_revision:2},{id:3,barcode:'3',stock:1,stock_revision:null,stock_revision_untrusted:true}],sales:Array.from({length:n},(_,i)=>({id:i,date:'2026-01-01',items:[{id:1,qty:2,sell:3}],total:6})),purchases:[]};
 const steps=[c=>{c.state.products[0].stock=9},c=>{c.state.products[0].stock=8;c.forceFail=true},c=>{c.forceFail=false;c.state.products[0].stock=7},c=>{c.state.products[1].stock=4;c.state.products.push({id:2,barcode:'dup',stock:2})},c=>{c.state.products.push({id:4,barcode:'4',stock:2});c.pos7R353CreatedProducts=new WeakSet([c.state.products.at(-1)])},c=>{c.pos7R354Restoring=true;c.state.products[0].stock_revision=null}];
 const x=run(a,initial,steps),y=run(b,initial,steps);
 assert.deepEqual(y.snapshots,x.snapshots,'durable JSON and errors must match including failed writes, duplicate ID, creation and restore');assert.equal(y.writes,x.writes);assert(y.parses<x.parses);assert.equal(y.perf.successfulWrites,5);
 result.storage.push({invoices:n,baselineMs:x.ms,candidateMs:y.ms,baselineFullParses:x.parses,candidateFullParses:y.parses,attemptedWrites:y.writes,successfulWrites:y.perf.successfulWrites,identicalDurableBytes:true});
}
const nav=get(b,'r427-section-nav6'),helper=functionPart(nav,'function findSectionIndex(','function syncPosition(');
let baselineReads=0,stats={headingReads:0},index=0;
const fn=new Function('stats',helper+'return findSectionIndex')(stats);
for(let pos=0;pos<4000;pos+=8){const entries=Array.from({length:10},(_,i)=>({id:String(i),heading:{getBoundingClientRect:()=>({top:i*400-pos})}}));let expected=0;for(let i=0;i<entries.length;i++){baselineReads++;if(entries[i].heading.getBoundingClientRect().top<=200)expected=i;else break;}index=fn(entries,String(index),200);assert.equal(index,expected)}
for(let pos=4000;pos>=0;pos-=8){const entries=Array.from({length:10},(_,i)=>({id:String(i),heading:{getBoundingClientRect:()=>({top:i*400-pos})}}));let expected=0;for(let i=0;i<entries.length;i++){baselineReads++;if(entries[i].heading.getBoundingClientRect().top<=200)expected=i;else break;}index=fn(entries,String(index),200);assert.equal(index,expected)}
result.navigation={baselineHeadingReads:baselineReads,candidateHeadingReads:stats.headingReads,identicalSelections:true};assert(stats.headingReads<baselineReads);
async function browser(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await browser.newPage({viewport:{width:640,height:960}});
 try{
  await p.setContent('<!doctype html><html class="pos168-starting pos7-booting" data-r429-theme="creamcoffee" data-r427-wallpaper="custom"><body><div id="pos7StartupSplash"></div><div id="r407Commands" data-r427-grouped="1"><section class="r427-group" style="height:200px"><button>Test</button></section></div></body></html>');
  await p.evaluate(()=>{window.POS7_BOOT_DIAG_R314={mark(){}}});
  await p.addScriptTag({content:get(b,'pos168-parallel-splash')});
  await p.waitForFunction(()=>!document.getElementById('pos7StartupSplash'),{},{timeout:2000});assert.equal(await p.evaluate(()=>POS7_SPLASH_TIMING.minimumMs),0);
  const css=b.split('<style id="r427-tools21-style">')[1].split('</style>')[0];await p.addStyleTag({content:css});await p.addScriptTag({content:get(b,'r427-tools21-perf')});
  await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=800;c.height=1600;const x=c.getContext('2d');x.fillStyle='#557799';x.fillRect(0,0,800,1600);r427Perf21Wallpaper.set(await new Promise(r=>c.toBlob(r,'image/png')))});
  await p.waitForFunction(()=>document.documentElement.dataset.r427BlurReady==='1',{},{timeout:10000});
  const s=await p.evaluate(()=>({stats:r427Perf21Wallpaper.stats(),filter:getComputedStyle(document.querySelector('.r427-group')).backdropFilter,attachment:getComputedStyle(document.querySelector('.r427-group')).backgroundAttachment,button:getComputedStyle(document.querySelector('button')).filter}));assert.equal(s.stats.width,320);assert.equal(s.stats.height,640);assert.equal(s.filter,'none');assert.equal(s.attachment,'fixed, fixed');assert.equal(s.button,'none');result.wallpaper=s.stats;
  await p.evaluate(()=>r427Perf21Wallpaper.set(null));assert.equal(await p.evaluate(()=>document.documentElement.dataset.r427BlurReady),undefined);
  result.startup.candidateMockHiddenMs=await p.evaluate(()=>POS7_SPLASH_TIMING.hiddenAt);
 }finally{await browser.close()}
}
browser().then(()=>{fs.writeFileSync(out,JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));console.log('PASS Tools21: exact durable state/error equivalence, no extra writes, fewer full parses and geometry reads, readiness-only splash, wallpaper cleanup')}).catch(e=>{console.error(e);process.exit(1)});
