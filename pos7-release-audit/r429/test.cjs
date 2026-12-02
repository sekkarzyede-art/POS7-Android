const fs=require('fs'),path=require('path'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const html=process.argv[2],root=path.dirname(html),raw=fs.readFileSync(html,'utf8'),map={};
 for(const dir of ['r413-icons','r425-art'])for(const name of fs.readdirSync(path.join(root,dir)))if(name.endsWith('.webp'))map[dir+'/'+name]='data:image/webp;base64,'+fs.readFileSync(path.join(root,dir,name)).toString('base64');
 const startup='<script>for(const k of ["localStorage","sessionStorage"]){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})};const artMap='+JSON.stringify(map)+';const artSrc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:artSrc.get,set:function(v){artSrc.set.call(this,artMap[v]||v)}})</script>';
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
 await p.route('**/*',r=>r.abort());await p.setContent(raw.replace('<head>','<head>'+startup),{waitUntil:'load',timeout:30000});await p.evaluate(()=>{v250Login();openPage('home')});
 await p.locator('#pos7StartupSplash').waitFor({state:'hidden',timeout:15000});
 assert.equal(await p.locator('#pos7HeaderVersion').innerText(),'R429');
 const btn=p.locator('#r429ThemeButton'),preview=p.locator('#r429ThemePreview');
 assert.equal(await p.locator('#r407Commands button[data-command]').count(),86);
 assert.equal(await p.locator('#r407Commands .r407-row>button').last().getAttribute('id'),'r429ThemeButton');
 const before=await p.evaluate(()=>JSON.stringify(state));
 const active=()=>p.evaluate(()=>document.documentElement.dataset.r429Theme||null);
 await btn.click();assert((await preview.innerText()).includes('أسود وبرتقالي'));assert.equal(await active(),null);
 await p.waitForTimeout(500);await btn.click();assert((await preview.innerText()).includes('أبيض وكحلي'));
 await p.waitForTimeout(2600);assert.equal(await active(),null);
 await p.waitForTimeout(600);assert.equal(await active(),'navy');assert.equal(await p.evaluate(()=>localStorage.getItem('POS7_TAB2_R429_THEME_V1')),'navy');
 for(const [name,id] of [['أبيض وأزرق','blue'],['ذهبي وأسود','gold'],['فضي وأسود','silver'],['أسود وبرتقالي','orange']]){
  await btn.click();assert((await preview.innerText()).includes(name));await p.waitForTimeout(3100);assert.equal(await active(),id);
 }
 assert.equal(await p.evaluate(()=>JSON.stringify(state)),before);
 await p.evaluate(()=>pos427ShowPrintPreview('<html><body>test</body></html>'));
 assert.equal(await p.frameLocator('#r427Preview iframe').locator('body').innerText(),'test');
 await b.close();console.log('PASS R429: 5 themes, order, timer reset, persisted preference, original state, preview preserved.');
})().catch(e=>{console.error(e);process.exit(1)});
