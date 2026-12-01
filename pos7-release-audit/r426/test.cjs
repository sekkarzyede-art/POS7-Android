const fs=require('fs'),path=require('path'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const html=process.argv[2],root=path.dirname(html),raw=fs.readFileSync(html,'utf8'),map={};
 for(const dir of ['r413-icons','r425-art'])for(const name of fs.readdirSync(path.join(root,dir)))if(name.endsWith('.webp'))map[dir+'/'+name]='data:image/webp;base64,'+fs.readFileSync(path.join(root,dir,name)).toString('base64');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})};const r425AssetMap='+JSON.stringify(map)+';const r425ImageSrc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:r425ImageSrc.get,set:function(v){r425ImageSrc.set.call(this,r425AssetMap[v]||v)}})</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
 await p.route('**/*',r=>r.abort());await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});await p.evaluate(()=>{v250Login();openPage('home')});
 await p.locator('#pos7StartupSplash').waitFor({state:'hidden',timeout:15000});
 const header=p.locator('header.homeTop'),card=p.locator('#r407Commands'),buttons=card.locator('button[data-command]');
 assert.equal(await card.getAttribute('data-r426-ready'),'1');assert.equal(await p.locator('#pos7HeaderVersion').innerText(),'R426');
 const expected=fs.readFileSync(path.join(__dirname,'layout.js'),'utf8').match(/const groups=(\[[\s\S]*?\]);/)[1];const order=JSON.parse(expected.replaceAll("'",'"')).flat();
 assert.deepEqual(await buttons.evaluateAll(bs=>bs.map(b=>b.dataset.command)),order);assert.equal(new Set(order).size,86);
 assert(await p.locator('#r425HeaderArtwork').isVisible());assert(!await p.locator('#v250Bar').isVisible());assert(!await p.locator('#pos151CalcToggle').isVisible());
 for(const [width,height] of [[1280,800],[1280,720],[800,480],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(200);
  const r=await header.boundingBox(),img=await p.locator('#r425HeaderArtwork').boundingBox(),first=await buttons.first().boundingBox();
  const colors=await p.evaluate(()=>[document.documentElement,document.body,document.querySelector('.app'),document.querySelector('#home')].map(x=>getComputedStyle(x).backgroundColor));
  assert(colors.every(c=>c==='rgb(255, 255, 255)'),JSON.stringify(colors));
  assert(Math.abs(r.x)<2&&Math.abs(r.width-width)<2&&Math.abs(img.width-width)<2&&r.y+r.height<=first.y+1,JSON.stringify({width,height,r,img,first}));
  assert.equal((await card.evaluate(e=>getComputedStyle(e).gridTemplateColumns)).split(' ').length,5);
  const boxes=await buttons.evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return {x:r.x,right:r.right,width:r.width}}));assert(boxes.every(r=>r.x>=-1&&r.right<=width+1&&r.width>0));
 }
 await p.setViewportSize({width:1280,height:800});
 await card.locator('[data-command="r423SalesDay"]').click();assert(await p.locator('#r423Dialog').isVisible());await p.locator('#r423Dialog').getByRole('button',{name:'عودة',exact:true}).click();
 await card.locator('[data-command="calculator"]').click();assert(await p.locator('#pos151Calc').isVisible());await p.locator('#pos151CalcClose').click();
 await b.close();console.log('PASS R426: 86 original commands grouped in exact order, five columns, full-width banner and white outer surfaces at four sizes, existing comparison and calculator actions.');
})().catch(e=>{console.error(e);process.exit(1)});
