function pos416Today(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function pos416VoucherDate(day,now=new Date()){
 const today=pos416Today(now);
 if(day===undefined||day===today)return now.toISOString();
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day>today)throw Error('اختر تاريخ اليوم أو تاريخًا سابقًا');
 const date=new Date(day+'T23:59:59.999');
 if(!Number.isFinite(+date)||pos416Today(date)!==day)throw Error('تاريخ السند غير صالح');
 return date.toISOString();
}
function pos416RefreshDate(id,reset=false){
 const e=document.getElementById(id);if(!e)return;
 const today=pos416Today();e.max=today;
 if(reset||e.dataset.pos416Manual!=='1'){e.value=today;e.dataset.pos416Manual='0';}
}
function pos416SelectedDay(id){
 pos416RefreshDate(id);const e=document.getElementById(id);
 if(!e)throw Error('حقل تاريخ السند غير متاح');
 pos416VoucherDate(e.value);return e.value;
}
function pos416ReadDate(id){try{return pos416VoucherDate(pos416SelectedDay(id));}catch(e){toast(e.message);return null;}}
