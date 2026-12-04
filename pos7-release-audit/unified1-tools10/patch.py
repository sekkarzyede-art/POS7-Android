from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='4110fd5e360eb01a94e3feb9049a3f86b4ffb78cd535d4677dd73940c61ce971','Exact delivered Tools9 required'
def one(s,a,b):
 assert s.count(a)==1,(a[:120],s.count(a))
 return s.replace(a,b,1)
# Move the actual existing node (not a clone) out of the overflow-clipped invoice or app container.
# Do this when the existing arrange() binds it, after earlier ID-based handlers have initialized.
h=one(h,'function bind(modal,shell,head){\n let position=null,drag=null,raf=0;','function bind(modal,shell,head){\n document.body.append(modal);\n let position=null,drag=null,raf=0;')
# Normalize Arabic and Persian numerals before classifying the barcode. Preserve leading zeroes.
h=one(h,"let isBarcode=/^[0-9 ._-]+$/.test(q)&&q.replace(/\\D/g,'').length>=3;document.getElementById('pName').value=isBarcode?'':q;document.getElementById('pBarcode').value=isBarcode?q.replace(/\\s/g,''):'';","let scanned=normalizeBarcode(q),isBarcode=/^\\d+$/.test(scanned);document.getElementById('pName').value=isBarcode?'':q;document.getElementById('pBarcode').value=isBarcode?scanned:'';")
# No stale picker floats over the editor and no delayed focus steals input after close.
h=one(h,"m.classList.add('show');setTimeout(()=>document.getElementById(isBarcode?'pName':'pCost')?.focus(),50)","m.classList.add('show');document.getElementById('pSearch')?.blur();setTimeout(()=>{if(m.classList.contains('show'))document.getElementById(isBarcode?'pName':'pCost')?.focus({preventScroll:true})},50)")
# The original validation, existing product handlers, invoice persistence, and numeric counter remain unchanged.
subprocess.run(['node','--check',str(base/'purchase-scan.js')],check=True)
h+='\n<style id="r427-tools10-product-style">'+(base/'product.css').read_text()+'</style>\n<script id="r427-tools10-purchase-scan">'+(base/'purchase-scan.js').read_text()+'</script>\n'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9'
new=old+'-tools10'
assert h.count(old)==4
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools10.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS Tools10: real editor nodes moved to body; indexed exact barcode auto-add; normalized scanned barcode, existing guards and persistence unchanged')
