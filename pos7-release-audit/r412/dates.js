(function(){'use strict';
const ids=new Set(['pos403CustomerDate','pos403SupplierDate']);
function refresh(id,reset=false){const e=document.getElementById(id);if(!e)return;const today=pos403Today();e.max=today;if(reset||e.dataset.pos412Manual!=='1'){e.value=today;e.dataset.pos412Manual='0';}}
function edited(event){const e=event.target;if(ids.has(e?.id)){e.dataset.pos412Manual='1';e.max=pos403Today();}}
document.addEventListener('input',edited);document.addEventListener('change',edited);
for(const [fn,id] of [['openCustomerDetails','pos403CustomerDate'],['openSupplierDetails','pos403SupplierDate']]){const original=window[fn];if(typeof original==='function')window[fn]=function(){const result=original.apply(this,arguments);refresh(id,true);return result;};}
const originalDate=window.pos403PaymentDate;
window.pos403PaymentDate=function(id){if(ids.has(id))refresh(id);return originalDate.apply(this,arguments);};
function active(){for(const id of ids)refresh(id);}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)active();});window.addEventListener('focus',active);active();
})();
