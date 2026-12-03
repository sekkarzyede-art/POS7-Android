from pathlib import Path
import sys,hashlib,subprocess
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='b3865be7b7b62bfc249f8c0bc3838667cb21e317af257016b02cf846b6044158','delivered Tools4 mismatch'
def once(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a))
 return s.replace(a,b,1)
def script(id,fn):
 global h
 left,tail=h.split('<script id="'+id+'">',1);old,right=tail.split('</script>',1)
 new=fn(old);subprocess.run(['node','--check'],input=new,text=True,check=True)
 h=left+'<script id="'+id+'">'+new+'</script>'+right
# Original controls remain the sole implementation of adding and keyboard toggling.
def tools(x):
 x=once(x,"const defs=[['print'","const defs=[['add','إضافة صنف','#pos297BackPurchaseInvoice','<path d=\"m3 7 9-5 9 5-9 5-9-5zm0 0v10l9 5 9-5v-4M12 12v10\"/><circle class=\"accent\" cx=\"19\" cy=\"16\" r=\"4\"/><path class=\"accent\" d=\"M19 14v4m-2-2h4\"/>'],['keyboard','إخفاء الكيبورد','button[aria-controls=\"pSearch\"]','<rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"3\"/><path d=\"M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M7 16h10\"/><path class=\"accent\" d=\"m3 3 18 18\"/>'],['print'")
 x=once(x,"label.textContent=name;label.hidden=false;return;","label.textContent=id==='keyboard'?(page.querySelector(selector)?.textContent?.replace('⌨','').trim()||name):name;label.hidden=false;return;")
 x=once(x,"if(original&&!original.disabled)original.click();else toast('الأمر غير متاح حالياً');","if(original&&!original.disabled){original.click();if(id==='keyboard'){const n=original.textContent.replace('⌨','').trim();b.setAttribute('aria-label',n);b.title=n;}}else toast('الأمر غير متاح حالياً');")
 return x
script('pos7-r419-purchase-tools',tools)
h+='\n<style id="r427-tools4-purchase-compact">'+(base/'purchase-compact.css').read_text()+'</style>\n'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4'
new=old+'-purchase1'
assert h.count(old)==3
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';g.write_text(once(g.read_text(),old,new))
Path('/tmp/unified1-tools4-purchase.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact delivered Tools4, purchase-only presentation changes and original control dispatch')
