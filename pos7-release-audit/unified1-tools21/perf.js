(function(root){'use strict';
let generation=0,objectURL='',timer=0,idle=0,stats={builds:0,failures:0,ms:0,width:0,height:0,bytes:0};
const html=document.documentElement;
function clear(){delete html.dataset.r427BlurReady;html.style.removeProperty('--r427-blurred-wallpaper');if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}}
async function make(blob,g){
 if(g!==generation||!blob)return;
 let bitmap,canvas;const started=performance.now();
 try{
  if(typeof createImageBitmap!=='function'||!CSS.supports('background-attachment','fixed'))return;
  bitmap=await createImageBitmap(blob);if(g!==generation)return;
  const ratio=Math.min(1,640/Math.max(bitmap.width,bitmap.height));
  canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
  const ctx=canvas.getContext('2d');if(!ctx||!('filter' in ctx))return;
  const w=canvas.width,h=canvas.height;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
  ctx.filter='blur(5px)';ctx.drawImage(bitmap,-12,-12,w+24,h+24);
  const blurred=await new Promise(r=>canvas.toBlob(r,'image/webp',.8));
  if(g!==generation||!blurred)return;
  const next=URL.createObjectURL(blurred);clear();objectURL=next;
  html.style.setProperty('--r427-blurred-wallpaper','url("'+next+'")');html.dataset.r427BlurReady='1';
  stats.builds++;stats.ms+=performance.now()-started;stats.width=w;stats.height=h;stats.bytes=blurred.size;
 }catch(e){if(g===generation)stats.failures++}
 finally{bitmap?.close?.();if(canvas){canvas.width=1;canvas.height=1}}
}
function set(blob){const g=++generation;clearTimeout(timer);if(idle&&root.cancelIdleCallback)root.cancelIdleCallback(idle);idle=0;clear();
 if(!(blob instanceof Blob)||!blob.type.startsWith('image/'))return;
 timer=setTimeout(()=>{if(g!==generation)return;const run=()=>{idle=0;void make(blob,g)};if(root.requestIdleCallback)idle=root.requestIdleCallback(run,{timeout:1500});else run()},350)
}
root.r427Perf21Wallpaper=Object.freeze({set,stats:()=>({...stats,ready:html.dataset.r427BlurReady==='1'})});
root.r427Perf21Summary=()=>{const timing=root.POS7_SPLASH_TIMING||{},d=root.POS7_BOOT_DIAG_R314||{},n=performance.getEntriesByType('navigation')[0]||{};
 return {minimumMs:timing.minimumMs??null,readyMs:timing.uiReadyAt??null,hiddenMs:timing.hiddenAt??null,domContentLoadedMs:n.domContentLoadedEventEnd||null,windowLoadMs:n.loadEventEnd||null,stateLoadMs:d.state?.loadAndParseMs??null,scriptErrors:d.startup?.scriptErrors||0,promiseRejections:d.startup?.promiseRejections||0,products:d.state?.products??null,sales:d.state?.sales??null,purchases:d.state?.purchases??null,storage:{...d.storage},compression:{...d.compression}}};
})(window);
