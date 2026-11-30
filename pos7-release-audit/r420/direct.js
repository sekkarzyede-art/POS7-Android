(function(){'use strict';
const $=id=>document.getElementById(id), ids={allowCredit:'allowCredit',allowPriceEdit:'editSalePrice',showSaleDate:'showSaleDate',belowCost:'belowCost'};
const permitted=p=>typeof window.v250Can==='function'&&window.v250Can(p);
function refresh(){
 const card=$('r407Commands');if(!card)return;
 const cfg=window.pos414ReadSaleSettings();
 for(const [key,id] of Object.entries(ids)){
  const b=card.querySelector('[data-command="'+id+'"]');if(!b)continue;
  const enabled=key==='belowCost'?!!window.pos744BelowCostAllowed():!!cfg[key];
  b.dataset.r420State=enabled?'yes':'no';b.dataset.r414Enabled=enabled?'1':'0';
  b.setAttribute('aria-pressed',String(enabled));
  const name=b.dataset.r414Label+' — '+(enabled?'مفعّل':'غير مفعّل');
  b.lastElementChild.textContent=name;b.setAttribute('aria-label',name);b.title=name;
 }
 const b=card.querySelector('[data-command="printCurrency"]');
 if(b){const cur=window.pos408GetSettings().currency==='LBP'?'LBP':'USD';b.dataset.r420State=cur;
  const name=b.dataset.r414Label+' — '+(cur==='LBP'?'ليرة لبنانية':'دولار');
  b.lastElementChild.textContent=name;b.setAttribute('aria-label',name);b.title=name;}
}
window.pos420ToggleSale=function(key){
 if(!permitted('admin')||!Object.hasOwn(ids,key))return toast('لا توجد صلاحية لهذا الأمر');
 const enabled=key==='belowCost'?!!window.pos744BelowCostAllowed():!!window.pos414ReadSaleSettings()[key];
 const ok=key==='belowCost'?window.pos744SetBelowCost(enabled?'0':'1'):window.pos420SetSaleFlag(key,!enabled);
 refresh();if(ok&&key!=='belowCost')toast(!enabled?'تم التفعيل':'تم التعطيل');return ok;
};
window.pos420TogglePrintCurrency=function(){
 if(!permitted('admin'))return toast('لا توجد صلاحية لهذا الأمر');
 const cur=window.pos408GetSettings().currency==='LBP'?'USD':'LBP';
 const ok=window.pos420SetPrintCurrency(cur);refresh();
 if(ok)toast(cur==='LBP'?'الطباعة بالليرة اللبنانية':'الطباعة بالدولار');return ok;
};
let busy=false;
const wait=()=>new Promise(r=>setTimeout(r,0));
function status(text){const x=$('pos162BackupStatus');if(x)x.textContent=text;toast(text);}
window.pos420ShareBackup=async function(){
 if(!permitted('backup'))return toast('لا توجد صلاحية للنسخ الاحتياطي');
 if(busy)return;busy=true;
 const button=$('r407Commands')?.querySelector('[data-command="shareBackup"]');if(button)button.disabled=true;
 const bridge=window.Pos7Android;let token=null;
 try{
  status('جارٍ تجهيز النسخة الاحتياطية…');await new Promise(r=>setTimeout(r,60));
  const backup=makeBackupObject('whatsapp');if(!validBackup(backup))throw Error('بيانات النسخة غير صالحة');
  const json=JSON.stringify(backup);
  const name='POS7_Backup_'+Date.now()+'.json';
  if(bridge&&typeof bridge.pos420BeginBackup==='function'){
   token=bridge.pos420BeginBackup(name);if(!token)throw Error('تعذر إنشاء ملف النسخة');
   for(let i=0;i<json.length;){
    let end=Math.min(i+65536,json.length);
    const c=json.charCodeAt(end-1);if(end<json.length&&c>=0xd800&&c<=0xdbff)end--;
    if(!bridge.pos420AppendBackup(token,json.slice(i,end)))throw Error('تعذر كتابة الملف؛ راجع المساحة المتاحة');
    i=end;await wait();
   }
   if(!bridge.pos420FinishBackup(token))throw Error('تعذر إكمال الملف');
   token=null;status('تم تجهيز الملف؛ اختر المستلم وأكمل الإرسال في واتساب.');
  }else{
   const f=new File([json],name,{type:'application/json'});
   if(navigator.share&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:'نسخة احتياطية POS7'});status('تحقق من الإرسال داخل واتساب.');}
   else {const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);status('تم طلب تنزيل الملف؛ شاركه كمستند عبر واتساب.');}
  }
  return true;
 }catch(e){if(token)try{bridge.pos420CancelBackup(token)}catch(_){}status(e.name==='AbortError'?'أُلغيت المشاركة':'تعذرت المشاركة: '+e.message);return false;}
 finally{busy=false;if(button)button.disabled=false;}
};
function mount(){
 const home=$('home');if(!home||home.dataset.r420Ready)return;home.dataset.r420Ready='1';refresh();
 new MutationObserver(()=>{if(home.classList.contains('active'))refresh()}).observe(home,{attributes:true,attributeFilter:['class','data-r415-view']});
 document.addEventListener('change',e=>{if(['saleCreditSetting','pos744AllowBelowCost','pos486EditPrice','pos486ShowDate','pos408PrintUSD','pos408PrintLBP'].includes(e.target.id))refresh()});
 const save=window.pos408SaveSettings;if(typeof save==='function')window.pos408SaveSettings=function(){const r=save.apply(this,arguments);refresh();return r};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();