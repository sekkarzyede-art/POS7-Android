from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]);h=p.read_text();d=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='b61b94c7e530369647b8a603d7e87bb99a25147089bc65d71828a7581e87297b','Exact signed Tools12 required'
assert h.count('id="r427-tools9-modal-style"')==1
h+='\n<style id="r427-tools13-nav-height">'+(d/'nav.css').read_text()+'</style>\n'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9-tools10-tools11-tools12'
new=old+'-tools13'
assert h.count(old)==4
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools13.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Tools12, screen-only vertical CSS and release version')
