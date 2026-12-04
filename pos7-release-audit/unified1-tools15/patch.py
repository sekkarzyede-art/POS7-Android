from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);h=p.read_text()
assert hashlib.sha256(h.encode()).hexdigest()==Path('/tmp/unified1-tools14.sha').read_text(),'Exact verified Tools14 required'
def change_script(id, pairs):
 global h
 tag='<script id="'+id+'">'
 assert h.count(tag)==1
 left,tail=h.split(tag,1);s,right=tail.split('</script>',1)
 for a,b in pairs:
  assert s.count(a)==1,(id,a,s.count(a))
  s=s.replace(a,b,1)
 subprocess.run(['node','--check'],input=s,text=True,check=True)
 h=left+tag+s+'</script>'+right
change_script('r427-print-script',[
 (" ['editLatestCustomerSale','تعديل آخر فاتورة لزبون',"," ['editLatestSale','تعديل آخر فاتورة بيع',s=>invoice(s,true,'edit')],\n ['editLatestCustomerSale','تعديل آخر فاتورة لزبون',"),
 ("if(staff&&!root.r427ShortcutPolicy.allowed(id,session))continue;","if(staff&&(id==='editLatestSale'||!root.r427ShortcutPolicy.allowed(id,session)))continue;"),
 ("img.src=root.r427Tools?.art(id)||'r427-print/'+id+'.webp';","img.src=id==='editLatestSale'?'r427-print/editLatestCustomerSale.webp':(root.r427Tools?.art(id)||'r427-print/'+id+'.webp');")
])
change_script('r427-group-script',[("'editSaleInvoice','editLatestCustomerSale'","'editSaleInvoice','editLatestSale','editLatestCustomerSale'")])
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9-tools10-tools11-tools12-tools13-tools14'
new=old+'-tools15'
assert h.count(old)==4
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
assert (p.parent/'r427-print/editLatestCustomerSale.webp').is_file()
Path('/tmp/unified1-tools15.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS Tools15: new manager-only direct last sale edit command in sales group, original validated route and existing art')
