const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
 const h=fs.readFileSync(process.argv[2],'utf8');
 const s=h.match(/<style id="pos7-r412-illustrated">([\s\S]*?)<\/style>/)[1];
 const original=h.match(/<style id="pos7-r407-command-style">([\s\S]*?)<\/style>/)[1];
 const browser=await chromium.launch();const p=await browser.newPage({viewport:{width:960,height:1200}});
 const rows=[];
 for(let v=407;v<=411;v++){
  const script=h.match(new RegExp('<script id="pos7-r'+v+'-commands">([\\s\\S]*?)<\\/script>'))[1];
  const a=script.split('const actions=[')[1].split('\n];')[0];
  rows.push([...a.matchAll(/^\s*\['([^']+)','([^']+)'/gm)].map(m=>[m[1],m[2]]));
 }
 assert.deepEqual(rows.map(r=>r.length),[11,11,11,13,12]);
 await p.setContent('<html dir="rtl"><body style="margin:0"><section id="r407Commands"><h3>كل الأوامر</h3>'+rows.map((r,i)=>'<div class="r407-row" id="old'+i+'">'+r.map(([id,l])=>'<button type="button" data-command="'+id+'"><span class="r407-circle">old</span><span>'+l+'</span></button>').join('')+'</div>').join('')+'</section></body></html>');
 await p.addStyleTag({content:original});await p.evaluate(()=>{window.clicked=[];window.initial=[...document.querySelectorAll('#r407Commands button')];for(const b of initial)b.onclick=()=>clicked.push(b.dataset.command);});
 await p.addStyleTag({content:s});
 assert.equal(await p.locator('#r407Commands button').count(),58);
 const all=rows.flat().map(r=>r[0]);assert.equal(new Set(all).size,58);
 assert(await p.evaluate(()=>[...document.querySelectorAll('#r407Commands button')].every((b,i)=>b===initial[i])));
 const data=await p.locator('#r407Commands .r407-circle').first().evaluate(e=>getComputedStyle(e).backgroundImage);
 assert(data.startsWith('url("data:image/jpeg;base64,'));
 assert(await p.evaluate(async url=>{const img=new Image;img.src=url;await img.decode();return img.naturalWidth===1408&&img.naturalHeight===1056},data.slice(5,-2)));
 for(const width of [1280,960,360]){
   await p.setViewportSize({width,height:1200});
   const r=await p.locator('#r407Commands button').evaluateAll(bs=>bs.map(b=>({id:b.dataset.command,y:Math.round(b.getBoundingClientRect().top),x:b.getBoundingClientRect().left,pos:getComputedStyle(b.firstElementChild).backgroundPosition,image:getComputedStyle(b.firstElementChild).backgroundImage.startsWith('url("data:image/jpeg;base64,'),width:b.getBoundingClientRect().width})));
   const groups=Object.values(r.reduce((a,b)=>((a[b.y]??=[]).push(b),a),{}));
   assert.deepEqual(groups.map(g=>g.length),[5,5,5,5,5,5,5,5,5,5,5,3]);
   assert.equal(new Set(r.map(x=>x.pos)).size,58);
   assert(r.every(x=>x.image&&x.width>30));
   assert(groups.every(g=>g.every((x,i)=>i===0||x.x<g[i-1].x)));
   assert(await p.locator('#r407Commands').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 }
 for(const id of all)await p.locator('button[data-command="'+id+'"]').click();
 assert.deepEqual(await p.evaluate(()=>clicked),all);
 await browser.close();console.log('PASS R412: 58 exact original commands, 58 unique sprite cells, five columns, RTL, no horizontal overflow, original button handlers retained.');
})().catch(e=>{console.error(e);process.exit(1)});
