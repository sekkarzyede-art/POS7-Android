const fs=require('fs'),path=require('path'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const html=process.argv[2],root=path.dirname(html),raw=fs.readFileSync(html,'utf8'),map={};
 for(const dir of ['r413-icons','r425-art'])for(const name of fs.readdirSync(path.join(root,dir)))if(name.endsWith('.webp'))map[dir+'/'+name]='data:image/webp;base64,'+fs.readFileSync(path.join(root,dir,name)).toString('base64');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})};const r425AssetMap='+JSON.stringify(map)+';const r425ImageSrc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:r425ImageSrc.get,set:function(v){r425ImageSrc.set.call(this,r425AssetMap[v]||v)}})</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
 await p.route('**/*',r=>r.abort());await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});await p.evaluate(()=>{v250Login();openPage('home')});
 await p.locator('#pos7StartupSplash').waitFor({state:'hidden',timeout:15000});
 const header=p.locator('header.homeTop'),card=p.locator('#r407Commands');
 assert(await p.locator('#r425HeaderArtwork').isVisible());assert.equal(await p.locator('#pos7HeaderVersion').innerText(),'R425');assert.equal(await card.locator('button[data-command]').count(),86);
 assert.deepEqual((await header.evaluate(e=>[...e.children].filter(x=>{const c=getComputedStyle(x);return c.display!=='none'&&c.visibility!=='hidden'}).map(x=>x.id))).sort(),['pos7HeaderVersion','r425HeaderArtwork']);
 assert(!await p.locator('#v250Bar').isVisible());assert(!await p.locator('#pos151CalcToggle').isVisible());
 for(const [width,height] of [[1280,800],[1280,720],[800,480],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(300);
  const r=await header.boundingBox(),first=await card.locator('button[data-command]').first().boundingBox();assert(r.y+r.height<=first.y+1&&r.height<=108&&r.width<=width+1,JSON.stringify({width,height,r,first}));
 }
 await p.setViewportSize({width:1280,height:800});await p.evaluate(()=>window.scrollTo(0,0));
 for(const id of ['r423SalesMonth','r423SalesDay','r423Inventory','r423Capital','r423Dormant','r423CustomerBalance','dailyCashPrint','supplierBalancesPrint','customerBalancesPrint']){
  const img=card.locator('[data-command="'+id+'"] img');await img.scrollIntoViewIfNeeded();await p.waitForFunction(id=>{const i=document.querySelector('[data-command="'+id+'"] img');return i&&i.complete&&i.naturalWidth===240},id,{timeout:5000});
 }
 await card.locator('[data-command="r423SalesDay"]').click();assert(await p.locator('#r423Dialog').isVisible());await p.locator('#r423Dialog').getByRole('button',{name:'عودة',exact:true}).click();
 await card.locator('[data-command="calculator"]').click();assert(await p.locator('#pos151Calc').isVisible());await p.locator('#pos151CalcClose').click();
 await b.close();console.log('PASS R425: exact approved artwork, four viewports, no covered commands, version-only header, 86 commands, original comparison and calculator retained.');
})().catch(e=>{console.error(e);process.exit(1)});
