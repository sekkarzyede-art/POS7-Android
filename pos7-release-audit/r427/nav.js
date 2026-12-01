(function(){'use strict';
window.pos427Home=function(){const e=document.activeElement;if(e?.matches('input,textarea,select'))e.blur();const d=document.getElementById('r427Preview');if(d?.open)d.close();window.openPage('home');window.scrollTo(0,0);};
window.pos427ShowPrintPreview=function(raw){
 const parsed=new DOMParser().parseFromString(String(raw),'text/html');
 parsed.querySelectorAll('script,iframe,object,embed,base,meta[http-equiv],form,button,input,select,textarea').forEach(e=>e.remove());
 for(const e of parsed.querySelectorAll('*'))for(const a of [...e.attributes])if(/^on/i.test(a.name)||(/^(href|src|action|formaction)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value)))e.removeAttribute(a.name);
 const css=parsed.createElement('style');css.textContent='html,body{background:white!important;overflow:visible!important;max-height:none!important} .statement-wrap,.cash-stmt-wrap{overflow:visible!important;max-height:none!important} @media print{button,.actions{display:none!important}}';parsed.head.append(css);
 const html='<!doctype html>'+parsed.documentElement.outerHTML,title=parsed.title||'معاينة التقرير';
 const old=document.getElementById('r427Preview');if(old){if(old.open)old.close();old.remove();}
 const d=document.createElement('dialog');d.id='r427Preview';d.dir='rtl';d.setAttribute('aria-label',title);
 const bar=document.createElement('div');bar.className='r427-preview-bar';d.append(bar);
 const label=document.createElement('strong');label.textContent=title;bar.append(label);
 const add=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bar.append(b);return b;};
 add('عودة إلى الرئيسية',()=>window.pos427Home());
 const print=add('طباعة / حفظ PDF',()=>{try{if(window.Pos7Android&&typeof window.Pos7Android.printHtml==='function')window.Pos7Android.printHtml(html,title);else{frame.contentWindow.focus();frame.contentWindow.print();}}catch(e){toast('تعذرت الطباعة؛ يمكنك إغلاق المعاينة والمحاولة مجدداً');}});print.className='primary';print.disabled=true;
 add('إغلاق ×',()=>d.close());
 const frame=document.createElement('iframe');frame.title=title;frame.setAttribute('sandbox','allow-same-origin allow-modals');frame.onload=()=>{print.disabled=false;};frame.srcdoc=html;d.append(frame);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
};
// Compatibility adapter for existing report-specific HTML generators. No new window, no auto-print or auto-close.
window.pos427OpenReportPreview=function(){let html='',shown=false;const show=()=>{if(shown||!html)return;shown=true;window.pos427ShowPrintPreview(html);};return {closed:false,document:{open(){html='';},write(...parts){html+=parts.join('');},close:show},focus(){},print:show,close(){}};};
})();
