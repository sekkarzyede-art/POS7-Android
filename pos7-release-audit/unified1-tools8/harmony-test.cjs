const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const filename=process.argv[2],h=fs.readFileSync(filename,'utf8'),assetDir=path.resolve(path.dirname(filename)),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
const art=['homeCards','sale','purchase','supplierStatement','customerStatement','stock','cashbox','reportsCard','printerCard'];
const print=['editLatestCustomerSale','editLatestPurchase','editLatestSupplierPurchase','printCustomerBalance','printExpensesDay','printExpensesMonth','printLatestCustomerReceipt','printLatestCustomerSale','printLatestSale','printLatestSupplierPayment','printLatestSupplierPurchase','printSupplierBalance'];
const style=get('style','r427-tools8-harmony-style');
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:1280,height:800}});
await p.route('http://pos7.local/**',r=>{const url=new URL(r.request().url());if(url.pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><html data-r429-theme="pearl-navy"><head><meta charset="utf-8"></head><body></body></html>'});const file=path.resolve(assetDir,'.'+url.pathname);if(file.startsWith(assetDir+path.sep)&&fs.existsSync(file))return r.fulfill({path:file});return r.abort()});
await p.goto('http://pos7.local/');
await p.evaluate(({h,art,print})=>{
 const src=new DOMParser().parseFromString(h,'text/html');for(const s of src.querySelectorAll('style'))if(s.id!=='r427-tools8-harmony-style')document.head.append(s.cloneNode(true));
 document.body.innerHTML='<main id="home" class="home-page page active" data-r415-view="commands"><div id="r407Commands" data-r427-grouped="1"></div></main><div id="r427SectionNav6"><button><span class="r427SectionArt"><img src="r427-large-icons/sale.webp"></span><span class="r427SectionLabel">عنوان طويل جدا لاختبار الحد الأقصى لسطرين من النص العربي في شريط التنقل</span></button></div>';
 const host=document.getElementById('r407Commands');
 function button(id,folder){const b=document.createElement('button');b.dataset.command=id;b.type='button';b.innerHTML='<span class="r407-circle"><img src="'+folder+'/'+id+'.webp"></span><span>اسم الأمر '+id+'</span>';return b;}
 for(const id of art){const section=document.createElement('section');section.className='r427-group r407-row';section.append(button(id,'r427-large-icons'),button('printLatestSale','r427-print'),button('printCustomerBalance','r427-print'));host.append(section);}
 const section=document.createElement('section');section.className='r427-group r407-row';for(const id of print)section.append(button(id,'r427-print'));host.append(section);
},{h,art,print});
const before=await p.evaluate(()=>[...document.querySelectorAll('#r407Commands .r427-group>button')].filter(b=>getComputedStyle(b).gridColumnStart==='span 3').map(b=>({id:b.dataset.command,w:b.getBoundingClientRect().width,artw:b.firstElementChild.getBoundingClientRect().width,span:getComputedStyle(b).gridColumnStart})));
assert.equal(before.length,9);
await p.addStyleTag({content:style});
for(const [width,height] of [[1280,800],[800,600],[390,844],[844,390]]){
 await p.setViewportSize({width,height});
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const result=await p.evaluate(()=>{
 const big=[...document.querySelectorAll('#r407Commands .r427-group>button')].filter(b=>getComputedStyle(b).gridColumnStart==='span 3').map(b=>({id:b.dataset.command,w:b.getBoundingClientRect().width,artw:b.firstElementChild.getBoundingClientRect().width,span:getComputedStyle(b).gridColumnStart}));
 const ordinary=[...document.querySelectorAll('#r407Commands .r427-group>button')].filter(b=>getComputedStyle(b).gridColumnStart!=='span 3').map(b=>({width:b.getBoundingClientRect().width,art:b.firstElementChild.getBoundingClientRect().width,border:getComputedStyle(b.lastElementChild).borderTopWidth,shadow:getComputedStyle(b.lastElementChild).boxShadow}));
 const label=document.querySelector('.r427SectionLabel'),ls=getComputedStyle(label),bs=getComputedStyle(document.querySelector('#r427SectionNav6 button'));
 return {big,ordinary,label:{clamp:ls.webkitLineClamp,h:label.getBoundingClientRect().height,line:parseFloat(ls.lineHeight)},min:bs.minHeight};
 });
 assert.equal(result.big.length,9);for(const card of result.big)assert(card.span==='span 3'&&Math.abs(card.artw-(card.w-8))<2,JSON.stringify(card));
 if(width===1280)for(const [i,card] of result.big.entries()){assert(Math.abs(card.w-before[i].w)<1);assert(Math.abs(card.artw-before[i].artw)<1);}
 assert(result.ordinary.every(x=>x.border==='0px'&&x.shadow==='none'));
 assert.equal(result.label.clamp,'2');assert(result.label.h<=result.label.line*2+1);assert.equal(result.min,height<=420?'40px':'48px');
}
await p.waitForFunction(()=>[...document.querySelectorAll('#r407Commands img')].every(i=>i.complete&&i.naturalWidth>0));
assert(h.includes("img.loading='eager';img.draggable=false;img.addEventListener('error'"));
assert(get('script','r427-section-nav6').includes("'r427-large-icons/'+imageButton.dataset.command"));
assert(get('script','r427-tools6-favorites').includes("'r427-large-icons/'+b.dataset.command"));
await b.close();console.log('PASS harmony: nine unchanged 3-column illustrations, twelve real packaged printing images decoded, unified single-card labels, two-line navigation and original minimum button heights at four viewports.');
})().catch(e=>{console.error(e);process.exit(1)});
