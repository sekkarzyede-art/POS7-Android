from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='8e7e637ab4895f2f07a81b93239cc52921dd4fb8e8ede873c091fb1d2c3b7514'
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
for a,b in [('485.7.229-r420-tab2','485.7.229-r421-tab2'),("VERSION='R420'","VERSION='R421'"),('المتقدم — R420','المتقدم — R421')]:rep(a,b)
rep("if(!can('stock'))return toast('لا توجد صلاحية للمخزون');d.close();openProductModal(p.id);", "if(!can('stock'))return toast('لا توجد صلاحية للمخزون');d.close();if(['mCost','mName','mStock','mSell'].includes(field))return window.pos421OpenQuickProduct(p.id,field);openProductModal(p.id);")
d=Path(__file__).parent
s+='\n<style id="pos7-r421-quick-style">\n'+(d/'quick.css').read_text()+'\n</style>\n<script id="pos7-r421-quick-product">\n'+(d/'quick.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r420-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r421-tab2'"))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
