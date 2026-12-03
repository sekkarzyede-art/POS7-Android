from pathlib import Path
import sys,hashlib,subprocess
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='f31883fc5b26a1dca7fac1823eeb16f6f618c5b8e3b83b4dca1835111840d36e','exact delivered Tools5 required'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5'
new=old+'-tools6'
assert h.count(old)==3
subprocess.run(['node','--check',str(base/'favorites.js')],check=True)
h=h.replace(old,new)+'\n<style id="r427-tools6-favorites-style">'+(base/'favorites.css').read_text()+'</style>\n<script id="r427-tools6-favorites">'+(base/'favorites.js').read_text()+'</script>\n'
p.write_bytes(h.encode());g=p.parents[3]/'build.gradle';raw=g.read_text();assert raw.count(old)==1;g.write_text(raw.replace(old,new))
Path('/tmp/unified1-tools6.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact delivered Tools5; append-only Favorites6; original actions unchanged')
