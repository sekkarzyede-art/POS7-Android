const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright'),http=require('node:http');
const h=fs.readFileSync(process.argv[2],'utf8'),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
const styles=[...h.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g)].map(x=>x[1]).join('\n');
const payload=fs.readFileSync(process.argv[3]);
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html dir="rtl" data-r429-theme="pearl-navy"><body><section id="home" class="active" data-r415-view="commands"><div id="r407Commands"></div></section><div style="height:3000px"></div></body></html>')});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:640,height:960}});
 try{
 const url='http://127.0.0.1:'+server.address().port;
 async function init(){
  await p.goto(url);
  await p.evaluate(()=>{window.actor={userId:'USR-SUPER-1',sessionId:'A'};window.v250CurrentActor=()=>actor;window.messages=[];window.toast=x=>messages.push(x);});
  await p.addStyleTag({content:styles});
  for(const id of ['r427-tools16-wallpaper','r427-group-script','pos7-r429-themes'])await p.addScriptTag({content:get('script',id)});
  await p.locator('#r429ThemeButton').waitFor();
  assert(await p.evaluate(()=>{const w=document.getElementById('r427WallpaperButton16'),t=document.getElementById('r429ThemeButton');return w.parentElement.id==='r427Group-settings'&&w.nextElementSibling===t}));
 }
 await init();const open=()=>p.locator('#r427WallpaperButton16').click();
 const pick=k=>p.locator('#r427WallpaperPicker16 [data-wallpaper="'+k+'"]');
 await open();assert(await pick('dark').isDisabled());
 await p.locator('#r427WallpaperFile16').setInputFiles({name:'wallpapers.json',mimeType:'application/json',buffer:payload});
 await p.waitForFunction(()=>!document.querySelector('[data-wallpaper="dark"]').disabled);
 assert(await p.locator('#r427WallpaperPicker16 img').evaluateAll(async es=>{await Promise.all(es.map(e=>e.decode()));return es.every(e=>e.naturalWidth===941&&e.naturalHeight===1672)}));
 await pick('dark').click();assert.equal(await p.locator('html').getAttribute('data-r427-wallpaper'),'dark');
 for(const [width,height] of [[640,960],[1280,800],[390,844],[844,390]]){
  await p.setViewportSize({width,height});const layer=p.locator('#r427WallpaperLayer16'),before=await layer.boundingBox();
  await p.evaluate(()=>scrollTo(0,600));assert.deepEqual(await layer.boundingBox(),before);
  assert.equal(await layer.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
 }
 await init();await p.waitForFunction(()=>document.documentElement.dataset.r427Wallpaper==='dark');
 await open();await pick('light').click();assert.equal(await p.locator('html').getAttribute('data-r427-wallpaper'),'light');
 assert.equal(await p.evaluate(()=>localStorage.getItem('pos7.r427.wallpaper.v1')),'light');
 const old=await p.evaluate(()=>document.documentElement.dataset.r429Theme);
 await open();await p.locator('#r427WallpaperFile16').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});await p.waitForFunction(()=>messages.some(m=>m.includes('تعذر استيراد')));
 assert(await pick('light').isEnabled());await p.getByRole('button',{name:'استعادة الخلفية الأصلية'}).click();assert.equal(await p.locator('html').getAttribute('data-r427-wallpaper'),null);
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.r429Theme),old);
 await p.evaluate(()=>{actor={userId:'staff',sessionId:'B'};r427Groups.mount()});assert.equal(await p.locator('#r427WallpaperButton16').count(),0);
 console.log('PASS import two WebP files, actual preview, fixed viewport at four sizes, restart persistence, reset, invalid file rejection, theme adjacency and permission');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
