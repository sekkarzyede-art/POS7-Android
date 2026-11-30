(function(){'use strict';
const ids=['pos416CustomerDate','pos416SupplierDate','pos416QuickDate','pos416DebtDate'];
const edited=e=>{if(ids.includes(e.target?.id)){e.target.dataset.pos416Manual='1';e.target.max=pos416Today();}};
document.addEventListener('input',edited);document.addEventListener('change',edited);
for(const [fn,id] of [['openCustomerDetails','pos416CustomerDate'],['openSupplierDetails','pos416SupplierDate'],['pos318Open','pos416DebtDate']]){
 const original=window[fn];if(typeof original==='function')window[fn]=function(){const r=original.apply(this,arguments);pos416RefreshDate(id,true);return r;};
}
const refresh=()=>ids.forEach(id=>pos416RefreshDate(id));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});window.addEventListener('focus',refresh);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
})();