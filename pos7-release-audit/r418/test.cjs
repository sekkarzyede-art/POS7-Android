const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
const raw=fs.readFileSync(process.argv[2],'utf8');
const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})}</script>';
const delayed='<script>window.r418Delayed=[];for(const q of ["#pos192Toggle","button[aria-controls=\\"search\\"]","#pos440CustomerPriceButton"]){const e=document.querySelector(q);if(e){r418Delayed.push([e,e.parentNode,e.nextSibling]);e.remove()}}</script>';
const marker='<script id="pos7-r417-sale-circles">';
assert(raw.includes(marker));
const browser=await chromium.launch();
for(const late of [false,true]){
 const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
 await p.route('**/*',r=>r.abort());
 const html=raw.replace('<head>','<head>'+startup).replace(marker,()=>late?delayed+marker:marker);
 await p.setContent(html,{waitUntil:'load',timeout:30000});
 await p.evaluate(()=>{window.v250Login();if(document.documentElement.classList.contains('v250locked'))throw Error('Fixture login failed');window.openPage('sales');});
 const bar=p.locator('#r417Tools'),buttons=bar.locator('button');
 assert.equal(await buttons.count(),10,'actual APK markup must show ten circles even with late controls');
 assert.equal(await p.locator('#sales').evaluate(e=>e.classList.contains('r417-ready')),true);
 assert(await bar.isVisible());
 assert.deepEqual(await buttons.evaluateAll(bs=>bs.map(b=>b.dataset.tool)),['inquiry','price','stock','print','home','audit','expiry','keyboard','quick','add']);
 await p.waitForFunction(()=>{const rs=[...document.querySelectorAll('#r417Tools button')].map(b=>b.getBoundingClientRect());return rs.length===10&&rs.every(r=>Math.abs(r.width-44)<.5&&Math.abs(r.height-44)<.5&&Math.abs(r.top-rs[0].top)<1)},{},{timeout:5000});
 const dimensions=await buttons.evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return [r.width,r.height,r.top]}));
 assert(dimensions.every(x=>Math.abs(x[0]-44)<.5&&Math.abs(x[1]-44)<.5&&Math.abs(x[2]-dimensions[0][2])<1),JSON.stringify(dimensions));
 if(late)await p.evaluate(()=>{for(const [e,parent,next] of window.r418Delayed)if(!document.contains(e))parent.insertBefore(e,next?.parentNode===parent?next:null)});
 // Test actual original keyboard and quick group handlers, not stand-in clicks.
 const keyboard=bar.locator('[data-tool="keyboard"]');
 const before=await p.locator('#search').getAttribute('inputmode');
 await keyboard.evaluate(e=>e.click());assert(await p.locator('#r417Name').isVisible());assert.equal(await p.locator('#search').getAttribute('inputmode'),before);
 await keyboard.evaluate(e=>e.click());assert.equal(await p.locator('#search').getAttribute('inputmode'),'none');assert(!(await p.locator('#r417Name').isVisible()));
 const quick=bar.locator('[data-tool="quick"]'),rail=p.locator('#pos192Rail');assert.equal(await rail.count(),1);
 const collapsed=await rail.evaluate(e=>e.classList.contains('pos192-collapsed'));
 await quick.evaluate(e=>e.click());assert.equal(await rail.evaluate(e=>e.classList.contains('pos192-collapsed')),collapsed);
 await quick.evaluate(e=>e.click());assert.equal(await rail.evaluate(e=>e.classList.contains('pos192-collapsed')),!collapsed);
 assert.equal(await p.locator('#sales #pos297BackSaleInvoice').evaluate(e=>getComputedStyle(e).display),'none');
 // Reopening a sale does not duplicate the toolbar.
 await p.evaluate(()=>document.querySelector('#sales').classList.remove('active'));await p.evaluate(()=>document.querySelector('#sales').classList.add('active'));
 assert.equal(await buttons.count(),10);
 await p.close();
}
await browser.close();console.log('PASS R418: complete application HTML, ten circles with missing source controls, late recovery, original keyboard and quick-sale actions, no duplicate mount.');
})().catch(e=>{console.error(e);process.exit(1)});
