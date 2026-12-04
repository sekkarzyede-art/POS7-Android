const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const h=fs.readFileSync(process.argv[2],'utf8');
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage();
for(const [w,hh] of [[640,960],[1280,800],[390,844],[844,390]]){
await p.setViewportSize({width:w,height:hh});await p.setContent('<!doctype html><html data-r429-theme="pearlnavy"><body><div id="r427SectionNav6"></div></body></html>');
await p.evaluate(h=>{const d=new DOMParser().parseFromString(h,'text/html');for(const s of d.querySelectorAll('style'))if(s.id!=='r427-tools13-nav-height')document.head.append(s.cloneNode(true));const bar=document.querySelector('#r427SectionNav6');for(const t of ['المبيعات','المشتريات','الطباعة والتقارير','المخزون','العملاء','الموردين','الصندوق','الرئيسية','الإعدادات']){const b=document.createElement('button');b.innerHTML='<span class="r427SectionArt">★</span><span class="r427SectionLabel">'+t+'</span>';bar.append(b)}},h);
const measure=()=>p.evaluate(()=>Array.from(document.querySelectorAll('#r427SectionNav6>button')).map(e=>{const r=e.getBoundingClientRect(),a=e.querySelector('.r427SectionArt').getBoundingClientRect(),l=e.querySelector('.r427SectionLabel').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,art:a.height,label:l.height}}));
const before=await measure();
await p.addStyleTag({content:h.split('<style id="r427-tools13-nav-height">')[1].split('</style>')[0]});
const after=await measure();
for(let i=0;i<before.length;i++){const a=before[i],z=after[i];assert.equal(z.x,a.x);assert.equal(z.y,a.y);assert.equal(z.w,a.w);assert.equal(z.label,a.label);assert(Math.abs(z.h/a.h-1.3)<0.015);assert(Math.abs(z.art/a.art-1.3)<0.015)}
console.log(w,hh,'height',before[0].h,'->',after[0].h,'width unchanged',after[0].w);
}
await b.close();console.log('PASS four viewport sizes, all button heights and art +30%, widths, x/y, label box unchanged');
})().catch(e=>{console.error(e);process.exit(1)});
