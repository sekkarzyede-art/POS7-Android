const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8');
const re=/<style id="r427-tools17-heading-nav">([\s\S]*?)<\/style>/;
const match=h.match(re);assert(match);
const base=[...h.replace(re,'').matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');
const palettes=[...h.matchAll(/:root\[data-r429-theme="([^"]+)"\]\{--r429-bg:/g)].map(x=>x[1]);assert.equal(new Set(palettes).size,8);
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage();
try{
async function base(markup){await p.setContent('<!doctype html><html data-r429-theme="pearlnavy"><body>'+markup+'</body></html>');await p.evaluate(h=>{const d=new DOMParser().parseFromString(h,'text/html');for(const s of d.querySelectorAll('style'))if(s.id!=='r427-tools17-heading-nav')document.head.append(s.cloneNode(true))},h)}
for(const [width,height] of [[640,960],[1280,800],[390,844],[844,390]]){
 await p.setViewportSize({width,height});await base('<div id="r427SectionNav6"></div>');
 await p.evaluate(()=>{const bar=document.querySelector('#r427SectionNav6');for(const t of ['المبيعات','المشتريات','الطباعة والتقارير','المخزون','العملاء','الموردين','الصندوق','الرئيسية','الإعدادات']){const b=document.createElement('button');b.innerHTML='<span class="r427SectionArt">★</span><span class="r427SectionLabel">'+t+'</span>';bar.append(b)}});
 const measure=()=>p.evaluate(()=>Array.from(document.querySelectorAll('#r427SectionNav6>button')).map(e=>{const r=e.getBoundingClientRect(),a=e.querySelector('.r427SectionArt').getBoundingClientRect(),l=e.querySelector('.r427SectionLabel').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,art:a.height,label:l.height}}));
 const pre=await measure();assert(pre.every(x=>x.w>0&&x.h>0&&x.art>0),'Navigation fixture must actually be visible');
 await p.addStyleTag({content:match[1]});const post=await measure();
 for(let i=0;i<pre.length;i++){const x=pre[i],y=post[i];assert.equal(y.w,x.w);assert.equal(y.x,x.x);assert.equal(y.y,x.y);assert.equal(y.label,x.label);assert(Math.abs(y.h/x.h-1.2)<.015,JSON.stringify({x,y}));assert(Math.abs(y.art/x.art-1.2)<.015,JSON.stringify({x,y}));}
 console.log(width,height,'height',pre[0].h,'=>',post[0].h,'width unchanged',post[0].w);
}
await base('<div id="r407Commands" data-r427-grouped="1"><section class="r427-group"><h2 class="r427-group-title">الأوامر السريعة</h2></section></div><div id="r420StaffActions" data-r427-grouped="1"><section class="r427-group"><h2 class="r427-group-title">المبيعات</h2></section></div>');await p.addStyleTag({content:match[1]});
for(const theme of palettes)for(const wallpaper of [false,true]){
await p.evaluate(([theme,wallpaper])=>{document.documentElement.dataset.r429Theme=theme;if(wallpaper)document.documentElement.dataset.r427Wallpaper='custom';else delete document.documentElement.dataset.r427Wallpaper},[theme,wallpaper]);
assert(await p.evaluate(()=>{const el=document.documentElement,s=getComputedStyle(el),probe=document.createElement('span');document.body.append(probe);probe.style.color=s.getPropertyValue('--r429-on').trim();const ink=getComputedStyle(probe).color;probe.style.color=s.getPropertyValue('--r429-head').trim();const bg=getComputedStyle(probe).color;probe.remove();return [...document.querySelectorAll('.r427-group-title')].every(e=>{const c=getComputedStyle(e);return c.color===ink&&c.backgroundColor===bg})}),theme+' '+wallpaper)}
console.log('PASS Tools17: all 8 themes, manager/staff headings, with and without wallpaper, actual nav width unchanged and height +20% across 4 viewports');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
