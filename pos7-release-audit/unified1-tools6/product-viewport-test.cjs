const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8'),get=id=>h.split('<script id="'+id+'">')[1].split('</script>')[0];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:640,height:960}});
await page.setContent('<div id="fixture"></div>');
// Parse the full delivered HTML in an inert document. Copy actual styles and product markup, not synthetic rows.
await page.evaluate(html=>{const src=new DOMParser().parseFromString(html,'text/html');for(const style of src.querySelectorAll('style'))document.head.append(style.cloneNode(true));for(const id of ['productModal','purchaseNewProductModal']){const n=src.getElementById(id).cloneNode(true);document.body.append(n);}window.v250CurrentActor=()=>({userId:'USR-SUPER-1',sessionId:'test'});window.toast=()=>{};},h);
await page.addScriptTag({content:get('r427-product-viewport6')});await page.addScriptTag({content:get('r427-tools5-ui')});
for(const id of ['productModal','purchaseNewProductModal']){
 const modal=page.locator('#'+id),shell=modal.locator('.r427Product5Shell'),box=shell.locator('.modalbox'),footer=shell.locator('.pos182-left-actions');
 await modal.evaluate(n=>n.classList.add('show'));
 for(const [w,hh] of [[640,960],[960,640],[1280,800],[800,1280],[390,844],[844,390],[390,300],[640,260]]){
  await page.setViewportSize({width:w,height:hh});
  // Wait for the fit to use the new viewport, not merely an old smaller rectangle that happens to fit.
  await page.waitForFunction(({id,w,hh})=>{const m=document.getElementById(id),v=visualViewport,r=m.querySelector('.r427Product5Shell').getBoundingClientRect();return parseFloat(m.style.getPropertyValue('--r427-prod-w'))===w&&parseFloat(m.style.getPropertyValue('--r427-prod-h'))===hh&&r.width>0&&r.left>=v.offsetLeft+7&&r.right<=v.offsetLeft+v.width-7&&r.top>=v.offsetTop+7&&r.bottom<=v.offsetTop+v.height-7;},{id,w,hh});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const metrics=await modal.evaluate(n=>{
   const shell=n.querySelector('.r427Product5Shell'),box=shell.querySelector('.modalbox'),footer=shell.querySelector('.pos182-left-actions');
   const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
   box.scrollTop=box.scrollHeight;
   return {shell:rect(shell),body:rect(box),footer:rect(footer),clientWidth:box.clientWidth,clientHeight:box.clientHeight,scrollWidth:box.scrollWidth,scrollHeight:box.scrollHeight,scrollTop:box.scrollTop,fields:[...box.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>({id:e.id,...rect(e)}))};
  });
  const {shell:r,body:br,footer:f}=metrics;
  assert(r.x>=7&&r.y>=7&&r.right<=w-7&&r.bottom<=hh-7,JSON.stringify({id,w,hh,r}));
  assert(f.y>=r.y&&f.bottom<=r.bottom+1,JSON.stringify({id,w,hh,r,f}));
  assert(metrics.clientWidth>0&&metrics.clientHeight>0&&metrics.scrollWidth<=metrics.clientWidth+2,JSON.stringify({id,w,hh,metrics}));
  assert(metrics.scrollTop+metrics.clientHeight>=metrics.scrollHeight-2);
  for(const field of metrics.fields)assert(field.x>=br.x-1&&field.right<=br.right+1,JSON.stringify({id,w,hh,field,br}));

 }
 await modal.evaluate(n=>n.classList.remove('show'));assert(!await modal.isVisible());
}
await browser.close();console.log('PASS actual product editor markup and all delivered CSS: two shared editors, eight viewport sizes including keyboard-height simulation, no horizontal clipping, scroll to end, footer contained.');
})().catch(e=>{console.error(e);process.exit(1)});
