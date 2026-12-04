const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright'),http=require('node:http');
const h=fs.readFileSync(process.argv[2],'utf8'),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
const styles=[...h.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g)].map(x=>x[1]).join('\n');
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html dir="rtl" data-r429-theme="pearlnavy"><body><div class="app"><main><section id="home" class="page active" data-r415-view="commands"><div id="r407Commands"></div></section><div style="height:3000px"></div></main></div></body></html>')});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:640,height:960}});p.setDefaultTimeout(10000);
 try{
 const url='http://127.0.0.1:'+server.address().port,btn=p.locator('#r427WallpaperButton16'),reset=p.locator('#r427WallpaperReset16'),layer=p.locator('#r427WallpaperLayer16');
 async function init(){
  await p.goto(url);await p.evaluate(()=>{window.actor={userId:'USR-SUPER-1',sessionId:'A'};window.v250CurrentActor=()=>actor;window.messages=[];window.toast=x=>messages.push(x)});
  await p.addStyleTag({content:styles});
  for(const id of ['r427-tools16-wallpaper','r427-group-script','pos7-r429-themes'])await p.addScriptTag({content:get('script',id)});
  await p.waitForFunction(()=>document.getElementById('r429ThemeButton')&&!document.getElementById('r427WallpaperButton16')?.disabled);
  assert(await p.evaluate(()=>{const w=document.getElementById('r427WallpaperButton16'),t=document.getElementById('r429ThemeButton');return w.parentElement.id==='r427Group-settings'&&w.nextElementSibling===t}));
 }
 async function pick(file){const event=p.waitForEvent('filechooser');await btn.click();const chooser=await event;await chooser.setFiles(file);await p.waitForFunction(()=>!document.getElementById('r427WallpaperButton16').disabled);}
 const dimensions=()=>layer.evaluate(async e=>{const im=new Image();im.src=e.style.backgroundImage.slice(5,-2);await im.decode();return [im.naturalWidth,im.naturalHeight]});
 await init();assert(await reset.isDisabled());await pick(process.argv[3]);await p.waitForFunction(()=>document.documentElement.dataset.r427Wallpaper==='custom');assert.deepEqual(await dimensions(),[800,1600]);assert(await reset.isEnabled());
 for(const [width,height] of [[640,960],[1280,800],[390,844],[844,390]]){await p.setViewportSize({width,height});const before=await layer.boundingBox();assert.equal(before.width,width);assert.equal(before.height,height);await p.evaluate(()=>scrollTo(0,600));assert.deepEqual(await layer.boundingBox(),before);assert.equal(await layer.evaluate(e=>getComputedStyle(e).pointerEvents),'none');}
 await init();await p.waitForFunction(()=>document.documentElement.dataset.r427Wallpaper==='custom');assert.deepEqual(await dimensions(),[800,1600]);
 const theme=await p.locator('html').getAttribute('data-r429-theme');
 await pick({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('not an image')});await p.waitForFunction(()=>messages.some(m=>m.includes('تعذر اعتماد')));assert.deepEqual(await dimensions(),[800,1600]);
 await pick(process.argv[4]);assert.deepEqual(await dimensions(),[640,480]);
 await reset.click();await p.waitForFunction(()=>!document.documentElement.dataset.r427Wallpaper&&!document.getElementById('r427WallpaperButton16').disabled);assert(await reset.isDisabled());
 assert.equal(await p.locator('html').getAttribute('data-r429-theme'),theme);
 await init();assert(await reset.isDisabled());await p.evaluate(()=>{actor={userId:'staff',sessionId:'B'};r427Groups.mount()});assert.equal(await btn.count(),0);assert.equal(await reset.count(),0);
 console.log('PASS direct file chooser on real command button, PNG/JPEG, compression, persistence, invalid file rejection, direct reset, four viewport sizes, theme adjacency, manager guard. No intermediate modal.');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
