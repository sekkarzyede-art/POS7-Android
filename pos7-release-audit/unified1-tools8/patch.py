from pathlib import Path
import hashlib,sys,subprocess,re,json
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='1957819b5949589861e3ba8681d153dc4706dd7a665cbec6c5bf1dc55dbd526c','Exact delivered Tools7 required'
palettes=json.loads((base/'palettes.json').read_text())
assert len(palettes)==8 and len(set(t[0] for t in palettes))==8
def one(s,a,b):
 assert s.count(a)==1,a[:100]
 return s.replace(a,b,1)
start='<script id="pos7-r429-themes">'
left,tail=h.split(start,1);body,right=tail.split('</script>',1)
body,n=re.subn(r'const themes=\[\[.*?\]\];','const themes='+json.dumps(palettes,ensure_ascii=False,separators=(',',':'))+';',body,count=1)
assert n==1
body=one(body,'if(current>=0)root.dataset.r429Theme=themes[current][0];','if(current<0)current=0;\nroot.dataset.r429Theme=themes[current][0];')
body=one(body,'const swatches=[0,1].map','const swatches=[0,1,2,3].map')
body=one(body,"title.textContent=t[1];swatches[0].style.background=t[2];swatches[1].style.background=t[3];","title.textContent=(pending+1)+' / '+themes.length+' — '+t[1];for(let i=0;i<4;i++)swatches[i].style.background=t[i+2];")
body=one(body,'timer=setTimeout(()=>{if(!manager()){cancel();return;}','const sessionAtChoice=window.v250CurrentActor?.()?.sessionId;\n  timer=setTimeout(()=>{if(!manager()||window.v250CurrentActor?.()?.sessionId!==sessionAtChoice){cancel();return;}')
subprocess.run(['node','--check'],input=body,text=True,check=True)
h=left+start+body+'</script>'+right
start='<style id="pos7-r429-theme-style">'
left,tail=h.split(start,1);style,right=tail.split('</style>',1)
style,n=re.subn(r'^:root\[data-r429-theme="(?:orange|navy|blue|gold|silver)"\]\{[^\n]*\}\n','',style,flags=re.M)
assert n==5,'remove every previous palette'
# Keep old shared selectors, replace only their palette definitions.
h=left+start+'\n'+(base/'palette.css').read_text()+'\n'+style+'</style>'+right
h+='\n<style id="r427-tools8-palette-style">'+(base/'integration.css').read_text()+'</style>\n'
# Keep the nine existing large icon style blocks intact; append only scoped card styling.
h+='\n<style id="r427-tools8-harmony-style">'+(base/'harmony.css').read_text()+'</style>\n'
# Prefer the actual packaged Art1 files for copies in the navigation and favorites.
large_ids=["homeCards","sale","purchase","supplierStatement","customerStatement","stock","cashbox","reportsCard","printerCard"]
# JSON array literal is also valid Python here (strings only).
start='<script id="r427-section-nav6">'
left,tail=h.split(start,1);body,right=tail.split('</script>',1)
body=one(body,"const img=imageButton?.querySelector('.r407-circle img')?.getAttribute('src')||'';","const img="+json.dumps(large_ids)+".includes(imageButton?.dataset.command)?'r427-large-icons/'+imageButton.dataset.command+'.webp':imageButton?.querySelector('.r407-circle img')?.getAttribute('src')||'';")
subprocess.run(['node','--check'],input=body,text=True,check=True)
h=left+start+body+'</script>'+right
start='<script id="r427-tools6-favorites">'
left,tail=h.split(start,1);body,right=tail.split('</script>',1)
body=one(body,"function art(b){return b?.querySelector('.r407-circle img')?.getAttribute('src')||'';}","function art(b){return "+json.dumps(large_ids)+".includes(b?.dataset.command)?'r427-large-icons/'+b.dataset.command+'.webp':b?.querySelector('.r407-circle img')?.getAttribute('src')||'';}")
subprocess.run(['node','--check'],input=body,text=True,check=True)
h=left+start+body+'</script>'+right
# Verify all original print assets actually exist in the generated Android assets tree.
asset_dir=p.parent
for name in ['editLatestCustomerSale','editLatestPurchase','editLatestSupplierPurchase','printCustomerBalance','printExpensesDay','printExpensesMonth','printLatestCustomerReceipt','printLatestCustomerSale','printLatestSale','printLatestSupplierPayment','printLatestSupplierPurchase','printSupplierBalance']:
 assert (asset_dir/'r427-print'/(name+'.webp')).is_file(),name
for name in large_ids:
 assert (asset_dir/'r427-large-icons'/(name+'.webp')).is_file(),name
start='<script id="r427-print-script">'
left,tail=h.split(start,1);body,right=tail.split('</script>',1)
body=one(body,"img.decoding='async';img.loading='lazy';img.draggable=false;","img.decoding='async';img.loading='eager';img.draggable=false;img.addEventListener('error',()=>{if(id!=='printLatestSale')img.src='r427-print/printLatestSale.webp';},{once:true});")
subprocess.run(['node','--check'],input=body,text=True,check=True)
h=left+start+body+'</script>'+right

old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7'
new=old+'-tools8'
assert h.count(old)==4
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools8.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Tools7; all five legacy theme definitions removed; eight palettes; existing 3-second selection, manager gate, and print styling preserved.')
