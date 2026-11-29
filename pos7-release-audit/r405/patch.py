from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def put(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a[:80])
 s=s.replace(a,b,1)
a=s.index('window.pos404PrintNames=');b=s.index('window.pos408GetSettings=read;',a)
s=s[:a]+r'''
window.pos404PrintNames=async function(report){
 const bridge=window.Pos7Android;
 if(typeof bridge?.printBluetoothBase64!=='function'||!bridge.getSelectedBluetoothPrinterAddress?.())return toast('اختر طابعة Bluetooth المعتمدة من إعدادات الطباعة');
 if(btBusy)return toast('الطابعة تنفذ عملية أخرى؛ انتظر حتى تنتهي');
 if(!report.rows.length)return false;
 btBusy=true;
 try{
  const width=Number(read().paperDots)===384?384:576,parts=[],money=c=>(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' $';
  for(let start=0;start<report.rows.length;start+=80){
   const first=start===0,last=start+80>=report.rows.length,canvas=document.createElement('canvas');canvas.width=width;
   const ctx=canvas.getContext('2d'),rows=[];
   ctx.font='bold 21px Arial,Tahoma,sans-serif';
   const amountWidth=Math.min(width*.45,Math.max(115,...report.rows.slice(start,start+80).map(row=>ctx.measureText(money(row.cents)).width+12)));
   const split=18+amountWidth,nameWidth=width-split-30;
   ctx.font='bold 24px Arial,Tahoma,sans-serif';
   for(const row of report.rows.slice(start,start+80)){
    const lines=[];let line='';
    for(const char of row.name){if(line&&ctx.measureText(line+char).width>nameWidth){lines.push(line);line='';}line+=char;}lines.push(line);
    rows.push({lines,cents:row.cents,height:lines.length*34+12});
   }
   canvas.height=(first?130:36)+rows.reduce((n,row)=>n+row.height,0)+(last?65:0)+12;
   ctx.fillStyle='#fff';ctx.fillRect(0,0,width,canvas.height);ctx.fillStyle='#000';
   function text(value,x,y,align,dir,size,max){ctx.direction=dir;ctx.textAlign=align;ctx.font='bold '+size+'px Arial,Tahoma,sans-serif';ctx.fillText(value,x,y,max);}
   function rule(y){ctx.fillRect(12,y,width-24,1);}
   let y=0;
   if(first){text(report.title,width/2,30,'center','rtl',25,width-24);text(report.date,width/2,61,'center','rtl',19,width-24);rule(76);y=94;}
   text('الاسم',width-18,y+24,'right','rtl',23,nameWidth);
   text('الرصيد $',18,y+24,'left','rtl',20,amountWidth-6);y+=36;rule(y-3);
   for(const row of rows){
    text(money(row.cents),18,y+27,'left','ltr',21,amountWidth-6);
    row.lines.forEach((line,i)=>text(line,width-18,y+27+i*34,'right','rtl',24,nameWidth));
    ctx.fillRect(split,y,1,row.height);y+=row.height;rule(y-2);
   }
   if(last){text('المجموع النهائي',width-18,y+40,'right','rtl',24,width*.46);text(money(report.totalCents),18,y+40,'left','ltr',23,width*.46);}
   const bytes=escPosBytes(canvas);parts.push(bytes.subarray(first?0:2,last?bytes.length:bytes.length-6));canvas.width=1;canvas.height=1;
   await new Promise(resolve=>setTimeout(resolve,0));
  }
  const bytes=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}
  const ok=await pos7SendNativeBluetooth(bytes,report.title,true);toast(ok?'أُرسل كشف الأرصدة إلى طابعة Bluetooth':'تعذرت الطباعة؛ تحقّق من الطابعة قبل إعادة المحاولة');return ok;
 }catch(e){console.error(e);toast('تعذر تجهيز كشف الأرصدة للطباعة');return false;}finally{btBusy=false;}
};

'''+s[b:]
put("function allowed(kind){if(!['customer','supplier'].includes(kind))return false;", "function allowed(kind){if(typeof pos391Private!=='undefined'&&pos391Private){pos391Blocked();return false;}if(!['customer','supplier'].includes(kind))return false;")
a=s.index(' const collect=()=>[...names]',s.index('window.pos404DebtNameSnapshot='));b=s.index('\n};',a)
s=s[:a]+''' const collect=()=>[...names].filter(n=>typeof n==='string'&&n.trim()&&n!=='زبون نقدي').map(name=>{const v=Number(balance(name));if(!Number.isFinite(v))throw Error('تعذر قراءة رصيد '+name);return {name,cents:Math.round(v*100)};}).filter(row=>row.cents>0).sort((a,b)=>a.name.localeCompare(b.name,'ar',{numeric:true,sensitivity:'base'}));
 const rows=customer&&window.pos389WithBalanceIndex?window.pos389WithBalanceIndex(collect,null,[]):collect();
 return {kind,title:customer?'العملاء — الأرصدة النهائية':'الموردون — الأرصدة النهائية',date:new Date().toLocaleString('ar-LB'),rows,totalCents:rows.reduce((sum,row)=>sum+row.cents,0)};'''+s[b:]
put(" add(d,'p','أسماء فقط، دون مبالغ — '+report.names.length+' اسم');", " const money=c=>(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' $';\n add(d,'p','الرصيد النهائي بالدولار — '+report.rows.length+' اسم');")
s=s.replace('print.disabled=!report.names.length','print.disabled=!report.rows.length')
put(" if(report.names.length){const list=add(d,'ol');for(const name of report.names)add(list,'li',name);}else add(d,'p','لا توجد أرصدة مستحقة.');", """ if(report.rows.length){
  const area=add(d,'div');area.className='pos405-balance-table';
  const table=add(area,'table'),head=add(add(table,'thead'),'tr');add(head,'th','الاسم');add(head,'th','الرصيد النهائي $');
  const body=add(table,'tbody');for(const row of report.rows){const tr=add(body,'tr');add(tr,'td',row.name);add(tr,'td',money(row.cents)).dir='ltr';}
  const total=add(add(table,'tfoot'),'tr');add(total,'th','المجموع النهائي');add(total,'td',money(report.totalCents)).dir='ltr';
 }else add(d,'p','لا توجد أرصدة مستحقة.');""")
s+='''\n<style id="pos405-balance-table-style">.pos405-balance-table{max-height:58vh;overflow:auto;margin-top:12px}.pos405-balance-table table{width:100%;border-collapse:collapse}.pos405-balance-table th,.pos405-balance-table td{padding:10px;border:1px solid #cbd6d0;text-align:right;overflow-wrap:anywhere}.pos405-balance-table td[dir=ltr]{text-align:left;white-space:nowrap;font-weight:bold}.pos405-balance-table th,.pos405-balance-table tfoot{background:#edf5f0;font-weight:bold}</style>\n'''
s=s.replace('الأسماء ذات الرصيد','الأسماء والأرصدة').replace('485.7.229-r404-tab1','485.7.229-r405-tab1').replace("VERSION='R404', MAX=250","VERSION='R405', MAX=250").replace('تشخيص الأداء المتقدم — R404','تشخيص الأداء المتقدم — R405')
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();assert '485.7.229-r404-tab1' in v;g.write_text(v.replace('485.7.229-r404-tab1','485.7.229-r405-tab1'))
