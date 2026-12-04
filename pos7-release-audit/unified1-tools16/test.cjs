const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright'),http=require('node:http');
const h=fs.readFileSync(process.argv[2],'utf8'),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
const styles=[...h.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g)].map(x=>x[1]).join('\n');
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html dir="rtl" data-r429-theme="pearl-navy"><body><div class="app"><main><section id="home" class="page active" data-r415-view="commands"><div id="r407Commands"></div></section><div style="height:3000px"></div></main></div></body></html>')});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:640,height:960}});p.setDefaultTimeout(10000);
 try{
 const url='http://127.0.0.1:'+server.address().port;
 async function init(){
  await p.goto(url);
  await p.evaluate(()=>{window.actor={userId:'USR-SUPER-1',sessionId:'A'};window.v250CurrentActor=()=>actor;window.messages=[];window.toast=x=>messages.push(x)});
  await p.addStyleTag({content:styles});
  for(const id of ['r427-tools16-wallpaper','r427-group-script','pos7-r429-themes'])await p.addScriptTag({content:get('script',id)});
  await p.locator('#r429ThemeButton').waitFor();
  assert(await p.evaluate(()=>{const w=document.getElementById('r427WallpaperButton16'),t=document.getElementById('r429ThemeButton');return w.parentElement.id==='r427Group-settings'&&w.nextElementSibling===t}));
 }
 const btn=p.locator('#r427WallpaperButton16'),d=p.locator('#r427WallpaperPicker16'),file=p.locator('#r427WallpaperFile16');
 const choose=async()=>{await btn.click();await d.waitFor({state:'visible'});await p.waitForFunction(()=>!document.getElementById('r427WallpaperImport16').disabled)};
 await init();await choose();
 assert(await p.locator('#r427WallpaperReset16').isDisabled());
 await file.setInputFiles(process.argv[3]);
 await p.waitForFunction(()=>document.documentElement.dataset.r427Wallpaper==='custom'&&!document.getElementById('r427WallpaperImport16').disabled);assert(await d.isVisible());await p.locator('#r427WallpaperClose16').click();await d.waitFor({state:'hidden'});
 const layer=p.locator('#r427WallpaperLayer16');
 for(const [width,height] of [[640,960],[1280,800],[390,844],[844,390]]){
  await p.setViewportSize({width,height});const before=await layer.boundingBox();assert.equal(before.width,width);assert.equal(before.height,height);
  await p.evaluate(()=>scrollTo(0,600));assert.deepEqual(await layer.boundingBox(),before);
  assert.equal(await layer.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
 }
 await init();await p.waitForFunction(()=>document.documentElement.dataset.r427Wallpaper==='custom');
 await choose();const dim=await p.locator('#r427WallpaperPreview16').evaluate(async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight]});assert.deepEqual(dim,[800,1600]);
 const theme=await p.locator('html').getAttribute('data-r429-theme');
 await file.setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('not an image')});await p.waitForFunction(()=>messages.some(m=>m.includes('تعذر اعتماد')));
 assert.equal(await p.locator('html').getAttribute('data-r427-wallpaper'),'custom');assert(await d.isVisible());
 await file.setInputFiles(process.argv[4]);await p.waitForFunction(()=>!document.getElementById('r427WallpaperImport16').disabled&&document.getElementById('r427WallpaperPreview16').naturalWidth===640);assert(await d.isVisible());assert.deepEqual(await p.locator('#r427WallpaperPreview16').evaluate(async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight]}),[640,480]);
 await p.locator('#r427WallpaperReset16').click();await p.waitForFunction(()=>!document.documentElement.dataset.r427Wallpaper&&!document.getElementById('r427WallpaperClose16').disabled);assert(await d.isVisible());assert.equal(await p.locator('html').getAttribute('data-r427-wallpaper'),null);await p.locator('#r427WallpaperClose16').click();await d.waitFor({state:'hidden'});
 assert.equal(await p.locator('html').getAttribute('data-r429-theme'),theme);
 await init();await choose();assert(await p.locator('#r427WallpaperReset16').isDisabled());await p.locator('#r427WallpaperClose16').click();
 await p.evaluate(()=>{actor={userId:'staff',sessionId:'B'};r427Groups.mount()});assert.equal(await btn.count(),0);
 console.log('PASS arbitrary PNG and JPEG, resize to 1600, persistence, replacement, invalid rejection, reset, theme adjacency, fixed viewport on four sizes, manager guard.');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
