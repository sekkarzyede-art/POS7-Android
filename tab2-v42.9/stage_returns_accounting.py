"""Compose RC3 staged return changes in a temporary file; no APK publication."""
from pathlib import Path
import subprocess, sys, tempfile
target=Path(sys.argv[1]); base=Path(__file__).parent
with tempfile.TemporaryDirectory() as tmp:
    p=Path(tmp)/'index.html'; p.write_bytes(target.read_bytes())
    for name in ['stage_supplier_statement_actions.py','stage_return_settlement_edit.py']:
        subprocess.run([sys.executable,str(base/name),str(p)],check=True)
    h=p.read_text(encoding='utf-8')
    a=h.index('<script id="pos7-r368-return-receipts">'); b=h.index('</script>',a)
    s=h[a:b]
    marker="button('إغلاق',()=>d.close());button('طباعة Bluetooth'"
    replacement="button('إغلاق',()=>d.close());if(window.v250CurrentActor?.()?.userId==='USR-SUPER-1'&&window.POS7R365.active(r)){button('تعديل التسوية',()=>window.pos7EditReturnSettlement(sale,r.id,()=>{d.close();window.pos368OpenReturns(sale,ids,index)}));button('إرجاع المرتجع',()=>{try{if(window.POS7R365.reverseOpenReturn(sale,r.id)){d.close();toast('تم عكس المرتجع')}}catch(e){toast(e.message)}});}button('طباعة Bluetooth'"
    assert s.count(marker)==1
    s=s.replace(marker,replacement,1)
    hook='window.pos368OpenReturns=function'
    assert s.count(hook)==1
    s=s.replace(hook,"window.pos7EditReturnSettlement=function(sale,id,onSaved){\n if(window.v250CurrentActor?.()?.userId!=='USR-SUPER-1')return toast('هذا الإجراء للمدير فقط');\n const ret=window.POS7R365.returns(sale).find(r=>String(r.id)===String(id));\n if(!ret)return toast('المرتجع غير متاح');\n document.getElementById('rc3ReturnSettlementEdit')?.remove();\n const d=document.createElement('dialog');d.id='rc3ReturnSettlementEdit';d.dir='rtl';d.style.cssText='width:min(90vw,480px);padding:16px;border:1px solid #ccc;border-radius:12px';\n document.body.append(d);d.onclose=()=>d.remove();\n function node(tag,txt){const e=document.createElement(tag);if(txt)e.textContent=txt;d.append(e);return e;}\n node('h3','تعديل تسوية '+ret.number);\n node('p','تصحيح من تخفيض الدين إلى '+(sale?'رد نقدي':'قبض نقدي')+' — دون تغيير قيمة المرتجع أو الكمية.');\n node('p','للمرتجع غير المقفل اليوم فقط، ومن دون سند مرتبط. أكّد أن النقد تحرك فعلياً.');\n node('label','الصندوق');const account=node('select');\n for(const [value,label] of [['cashier_usd','الكاشير دولار'],['cashier_lbp','الكاشير ليرة'],['main_usd','الصندوق الكبير دولار'],['main_lbp','الصندوق الكبير ليرة']]){const o=document.createElement('option');o.value=value;o.textContent=label;account.append(o)}\n account.value=sale?'cashier_usd':'main_usd';\n node('label','سعر الصرف');const rate=node('input');rate.type='number';rate.value=Number(ret.fxRate||state.fxRate||90000);rate.min='1';\n const status=node('p');status.setAttribute('role','status');\n const save=node('button','اعتماد التصحيح');save.className='primary';save.type='button';\n const cancel=node('button','إلغاء');cancel.type='button';cancel.onclick=()=>d.close();\n save.onclick=()=>{save.disabled=true;try{if(window.POS7R365.debtToCash(sale,id,account.value,Number(rate.value))){d.close();onSaved?.();return}status.textContent='لم يتم اعتماد التصحيح.'}catch(e){status.textContent=e.message}finally{save.disabled=false}};\n d.showModal();\n};\n"+hook,1)
    subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True)
    h=h[:a]+s+h[b:]
    target.write_bytes(h.encode('utf-8'))
print('RC3 experimental settlement and statement patch; NOT a validated APK.')
