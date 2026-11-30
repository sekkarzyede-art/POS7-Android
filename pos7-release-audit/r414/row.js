(function(){'use strict';
const $=id=>document.getElementById(id),can=p=>window.v250Can?.(p)===true;
const actor=()=>window.v250CurrentActor?.();
const admin=()=>actor()?.role==='super_manager';
const auth=()=>!!actor();
const both=()=>can('sales')&&can('purchase');
const allowed=p=>p==='admin'?admin():p==='auth'?auth():p==='both'?both():can(p);
function page(id){openPage(id);return $(id)?.classList.contains('active')===true}
function focus(id,pageId){const field=$(id);if(!field)return toast('الحقل غير متاح');requestAnimationFrame(()=>{if(!$(pageId)?.classList.contains('active'))return;const panel=field.closest('.pos408-card,.panel')||field;panel.scrollIntoView({block:'start',behavior:'auto'});field.focus({preventScroll:true});});}
function printer(id){pos408OpenSettings();if($('pos408Settings')?.classList.contains('active'))focus(id,'pos408Settings')}
function saleSetting(id){if(!page('saleSettingsPage'))return;pos7RenderSaleSettings();if(id==='pos744AllowBelowCost')$(id).value=pos744BelowCostAllowed()?'1':'0';focus(id,'saleSettingsPage')}
function addUser(){if(v250OpenUsers()===true)v250AddUser()}
function calculator(){const c=$('pos151Calc');if(c?.hidden)$('pos151CalcToggle')?.click()}
const actions=[
 ['absentCustomer','متابعة عميل غائب','reports',()=>page('customerRetention')],
 ['syncProductPhotos','مزامنة صور المنتجات','stock',()=>pos7OpenPhotoCard()],
 ['moveDormantStock','تحريك بضاعة نائمة','stock',()=>page('dormantInventory')],
 ['backupCard','النسخة الاحتياطية','backup',()=>page('backupPage')],
 ['shareBackup','نسخة احتياطية عبر واتساب','backup',()=>pos162Share()],
 ['usersPermissions','المستخدمون والصلاحيات','admin',()=>v250OpenUsers()],
 ['addUser','إضافة مستخدم','admin',addUser],
 ['choosePrinter','اختيار أو اقتران طابعة Bluetooth','admin',()=>{pos408OpenSettings();if($('pos408Settings')?.classList.contains('active'))pos408ChoosePrinter()}],
 ['printCurrency','عملة الفاتورة المطبوعة','admin',()=>printer('pos408PrintUSD')],
 ['receiptAppearance','مظهر إيصال الطباعة','admin',()=>printer('pos408FontSize')],
 ['allowCredit','السماح بالبيع الآجل','admin',()=>saleSetting('saleCreditSetting')],
 ['belowCost','البيع تحت الكلفة','admin',()=>saleSetting('pos744AllowBelowCost')],
 ['editSalePrice','تعديل الأسعار عند البيع','admin',()=>saleSetting('pos486EditPrice')],
 ['showSaleDate','إظهار التاريخ في شاشة البيع','admin',()=>saleSetting('pos486ShowDate')],
 ['expiryAlerts','تنبيه انتهاء الصلاحية','admin',()=>saleSetting('pos486ExpiryDays')],
 ['dueDates','مواعيد التحصيل والدفع','both',()=>pos7OpenDueNotifications()],
 ['calculator','الآلة الحاسبة','auth',calculator],
 ['editSaleInvoice','تعديل فاتورة بيع حسب الرقم','sales',()=>pos293EditSaleByNumber()],
 ['editPurchaseInvoice','تعديل فاتورة شراء حسب الرقم','purchase',()=>pos293EditPurchaseByNumber()],
 ['customerViability','تحليل جدوى العملاء','reports',()=>page('customerViability')]
];
function refresh(){
 const card=$('r407Commands');if(!card||!$('r414Row'))return;
 const cfg=window.pos414ReadSaleSettings();
 const values={allowCredit:cfg.allowCredit,belowCost:pos744BelowCostAllowed(),editSalePrice:cfg.allowPriceEdit,showSaleDate:cfg.showSaleDate};
 for(const [id,value] of Object.entries(values)){
  const b=card.querySelector('[data-command="'+id+'"]'),label=b?.lastElementChild;if(!label)continue;
  const text=b.dataset.r414Label+' — '+(value?'مفعّل':'غير مفعّل');
  if(label.textContent!==text)label.textContent=text;
  b.setAttribute('aria-label',text);b.title=text;
  b.dataset.r414Enabled=value?'1':'0';
 }
}
function mount(){
 pos411MountCommands();const card=$('r407Commands');if(!card||$('r414Row'))return;
 const row=document.createElement('div');row.id='r414Row';row.className='r407-row';row.setAttribute('aria-label','الأوامر الإضافية');
 for(const [id,label,permission,run] of actions){
  const b=document.createElement('button');b.type='button';b.dataset.command=id;b.dataset.r414Label=label;b.title=label;b.setAttribute('aria-label',label);
  const c=document.createElement('span');c.className='r407-circle';c.setAttribute('aria-hidden','true');
  const t=document.createElement('span');t.textContent=label;b.append(c,t);
  b.onclick=()=>{if(!allowed(permission))return toast('لا توجد صلاحية لهذا الأمر');run()};row.append(b);
 }
 card.append(row);refresh();
 // Only observe actual home visibility and settings changes; no timer or polling.
 const home=$('home');if(home)new MutationObserver(()=>{if(home.classList.contains('active'))refresh()}).observe(home,{attributes:true,attributeFilter:['class']});
 document.addEventListener('change',e=>{if(['saleCreditSetting','pos744AllowBelowCost','pos486EditPrice','pos486ShowDate'].includes(e.target.id))refresh()});
}
window.pos414MountCommands=mount;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
