from pathlib import Path
import sys,hashlib,subprocess
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='f31883fc5b26a1dca7fac1823eeb16f6f618c5b8e3b83b4dca1835111840d36e','exact delivered Tools5 required'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5'
new=old+'-tools6'
assert h.count(old)==3
subprocess.run(['node','--check',str(base/'favorites.js')],check=True)

# Replace product-only positioning, preserving cash panel dragging and product validation.
a='<script id="r427-tools5-ui">'
left,tail=h.split(a,1);body,right=tail.split('</script>',1)
start=body.index(' const fit=root.r427Float5.bind(shell,head,')
end=body.index(" for(const suffix of ['Name','Barcode','Cost','Sell','PiecesPerBox'])",start)
body=body[:start]+' root.r427ProductViewport6.bind(modal,shell,head);\n'+body[end:]
subprocess.run(['node','--check'],input=body,text=True,check=True)
h=left+'<style id="r427-product-viewport6-style">'+(base/'product-viewport.css').read_text()+'</style>\n<script id="r427-product-viewport6">'+(base/'product-viewport.js').read_text()+'</script>\n'+a+body+'</script>'+right

h=h.replace(old,new)+'\n<style id="r427-tools6-favorites-style">'+(base/'favorites.css').read_text()+'</style>\n<script id="r427-tools6-favorites">'+(base/'favorites.js').read_text()+'</script>\n'
subprocess.run(['node','--check',str(base/'section-nav.js')],check=True)
h+='\n<style id="r427-section-nav6-style">'+(base/'section-nav.css').read_text()+'</style>\n<script id="r427-section-nav6">'+(base/'section-nav.js').read_text()+'</script>\n'
p.write_bytes(h.encode());g=p.parents[3]/'build.gradle';raw=g.read_text();assert raw.count(old)==1;g.write_text(raw.replace(old,new))
Path('/tmp/unified1-tools6.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact delivered Tools5; append-only Favorites6; original actions unchanged')
