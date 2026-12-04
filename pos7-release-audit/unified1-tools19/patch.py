from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]);raw=p.read_bytes();h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest()==Path('/tmp/unified1-tools18.sha').read_text(),'Exact Tools18 required'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9-tools10-tools11-tools12-tools13-tools14-tools15-tools16-tools17-tools18'
new=old+'-tools19'
assert h.count(old)==4,h.count(old)
assert 'id="r427-tools19-frosted-bold"' not in h
h=h.replace(old,new)+'\n<style id="r427-tools19-frosted-bold">'+(Path(__file__).parent/'style.css').read_text()+'</style>\n'
p.write_bytes(h.encode('utf-8'))
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools19.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS Tools19: group-only backdrop blur and 20% larger bold navigation labels; presentation only')
