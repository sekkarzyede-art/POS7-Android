// Real-time Chromium CDP test: no virtual timer shortcuts or installed npm packages.
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const [chrome,fixture,...sizes]=process.argv.slice(2);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function poll(fn,ms=15000){const t=Date.now();while(Date.now()-t<ms){try{const r=await fn();if(r)return r}catch{}await wait(150)}throw Error('timed out');}
async function test(size){
 const [width,height]=size.split(',').map(Number),dir=fs.mkdtempSync(path.join(os.tmpdir(),'pos7-nav-'));
 const child=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:['ignore','ignore','pipe']});
 let stderr='',socket;child.stderr.on('data',b=>stderr=(stderr+b).slice(-4000));
 try {
  const port=await poll(()=>fs.existsSync(path.join(dir,'DevToolsActivePort'))&&fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);
  const target=await poll(async()=>{const r=await fetch('http://127.0.0.1:'+port+'/json/list');return (await r.json()).find(x=>x.type==='page')});
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',()=>reject(Error('CDP open failed')),{once:true});});
  const pending=new Map(),errors=[];let id=0;
  socket.addEventListener('message',e=>{const m=JSON.parse(e.data.toString());if(m.id&&pending.has(m.id)){const [res,rej]=pending.get(m.id);pending.delete(m.id);m.error?rej(Error(JSON.stringify(m.error))):res(m.result);}
   if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const call=(method,params={})=>new Promise((res,rej)=>{const n=++id;pending.set(n,[res,rej]);socket.send(JSON.stringify({id:n,method,params}));});
  await call('Runtime.enable');await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1.5,mobile:false});
  await call('Page.navigate',{url:pathToFileURL(path.resolve(fixture)).href});
  let last={};const begin=Date.now();
  while(Date.now()-begin<25000){
   const r=await call('Runtime.evaluate',{expression:'document.body ? {...document.body.dataset} : {}',returnByValue:true});last=r.result?.value||{};
   if(last.testResult==='pass'||last.testResult==='fail')break;
   await wait(200);
  }
  if(last.testResult!=='pass'){
   const r=await call('Runtime.evaluate',{expression:`({ready:document.readyState,nav:document.querySelector('#r427SectionNav6')?.outerHTML.slice(0,200),rail:document.querySelector('#r427Favorites6')?.outerHTML.slice(0,200),stage:document.body?.dataset.stage})`,returnByValue:true});
   throw Error(JSON.stringify({size,result:last,page:r.result?.value,errors:errors.slice(0,8),stderr}));
  }
  console.log('PASS Chromium pack, paid/free split, VAT/discount returns and permissions',size,last.widths);
 }finally{socket?.close();child.kill();await Promise.race([new Promise(r=>child.once('exit',r)),wait(1500)]);try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:150});}catch(e){console.warn('Temporary Chromium profile cleanup deferred to CI runner:',e.code);}}
}
(async()=>{for(const size of sizes)await test(size)})().catch(e=>{console.error(e);process.exit(1)});

