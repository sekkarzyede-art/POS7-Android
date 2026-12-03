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
  await page.waitForFunction(id=>{const n=document.querySelector('#'+id+' .r427Product5Shell'),r=n.getBoundingClientRect(),v=visualViewport;return r.width>0&&r.left>=v.offsetLeft+7&&r.right<=v.offsetLeft+v.width-7&&r.top>=v.offsetTop+7&&r.bottom<=v.offsetTop+v.height-7;},id);
  const r=await shell.boundingBox(),f=await footer.boundingBox();
  assert(f&&f.y>=r.y&&f.y+f.height<=r.y+r.height+1,JSON.stringify({id,w,hh,r,f}));
  assert(await box.evaluate(n=>n.clientWidth>0&&n.clientHeight>0&&n.scrollWidth<=n.clientWidth+2),JSON.stringify({id,w,hh}));
  await box.evaluate(n=>n.scrollTop=n.scrollHeight);
  assert(await box.evaluate(n=>n.scrollTop+n.clientHeight>=n.scrollHeight-2));
  const fields=box.locator('input:not([type=hidden]),select,textarea');for(let i=0;i<await fields.count();i++){const e=fields.nth(i);if(!await e.isVisible())continue;const a=await e.boundingBox(),b=await box.boundingBox();assert(a.x>=b.x-1&&a.x+a.width<=b.x+b.width+1,JSON.stringify({id,w,hh,a,b}));}
 }
 await modal.evaluate(n=>n.classList.remove('show'));assert(!await modal.isVisible());
}
await browser.close();console.log('PASS actual product editor markup and all delivered CSS: two shared editors, eight viewport sizes including keyboard-height simulation, no horizontal clipping, scroll to end, footer contained.');
})().catch(e=>{console.error(e);process.exit(1)});
