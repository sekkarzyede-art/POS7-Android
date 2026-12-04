const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8');
const re=/<style id="r427-tools17-heading-nav">([\s\S]*?)<\/style>/;
const match=h.match(re);assert(match);
const base=[...h.replace(re,'').matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');
const palettes=[...h.matchAll(/:root\[data-r429-theme="([^"]+)"\]\{--r429-bg:/g)].map(x=>x[1]);assert.equal(new Set(palettes).size,8);
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage();
try{
await p.setContent('<html data-r429-theme="'+palettes[0]+'" dir="rtl"><body><div id="r427SectionNav6">'+Array.from({length:10},(_,i)=>'<button type="button" '+(i===0?'aria-current="location"':'')+'><span class="r427SectionArt">▧</span><span class="r427SectionLabel">المبيعات</span></button>').join('')+'</div><div id="r407Commands" data-r427-grouped="1"><section class="r427-group"><h2 class="r427-group-title">الأوامر السريعة</h2></section></div><div id="r420StaffActions" data-r427-grouped="1"><section class="r427-group"><h2 class="r427-group-title">المبيعات</h2></section></div></body></html>');
await p.addStyleTag({content:base});
const read=()=>p.evaluate(()=>{const b=document.querySelector('#r427SectionNav6>button'),a=b.querySelector('.r427SectionArt'),s=getComputedStyle(b),r=b.getBoundingClientRect();return {width:r.width,height:r.height,minHeight:parseFloat(s.minHeight),art:a.getBoundingClientRect().height,navTop:document.querySelector('#r427SectionNav6').getBoundingClientRect().top}});
const sizes=[[1280,800],[640,960],[390,844],[844,390]];
let rows=[];for(const [width,height] of sizes){await p.setViewportSize({width,height});rows.push(await read())}
await p.addStyleTag({content:match[1]});
for(let i=0;i<sizes.length;i++){const [width,height]=sizes[i];await p.setViewportSize({width,height});const a=rows[i],z=await read();assert(Math.abs(a.width-z.width)<1,JSON.stringify({a,z}));assert(Math.abs(z.minHeight/a.minHeight-1.2)<.005,JSON.stringify({a,z}));assert(Math.abs(z.height/a.height-1.2)<.03,JSON.stringify({a,z}));assert(Math.abs(z.art/a.art-1.2)<.005,JSON.stringify({a,z}));console.log(width,height,'width',z.width,'height',a.height,'=>',z.height)}
for(const theme of palettes)for(const wallpaper of [false,true]){
await p.evaluate(([theme,wallpaper])=>{document.documentElement.dataset.r429Theme=theme;if(wallpaper)document.documentElement.dataset.r427Wallpaper='custom';else delete document.documentElement.dataset.r427Wallpaper},[theme,wallpaper]);
assert(await p.evaluate(()=>{const el=document.documentElement,s=getComputedStyle(el),probe=document.createElement('span');document.body.append(probe);probe.style.color=s.getPropertyValue('--r429-on').trim();const ink=getComputedStyle(probe).color;probe.style.color=s.getPropertyValue('--r429-head').trim();const bg=getComputedStyle(probe).color;probe.remove();return [...document.querySelectorAll('.r427-group-title')].every(e=>{const c=getComputedStyle(e);return c.color===ink&&c.backgroundColor===bg})}),theme+' '+wallpaper)}
console.log('PASS Tools17: all 8 themes, manager/staff headings, with and without wallpaper, actual nav width unchanged and height +20% across 4 viewports');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
