from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='3ca22920b86aecde695abd060985d1cef2090463d1f649dc820e01b8860f08b9','Exact Unified1 required'
s=raw.decode();d=Path(__file__).parent
old='485.7.229-r427-permissions-lab-unified1';new='485.7.229-r427-permissions-lab-unified1-themes1'
assert s.count(old)==3
s=s.replace(old,new)
s+='\n<style id="pos7-r429-theme-style">\n'+(d/'themes.css').read_text()+'\n</style>\n<script id="pos7-r429-themes">\n'+(d/'themes.js').read_text()+'\n</script>\n'
p.write_bytes(s.encode())
g=p.parents[3]/'build.gradle';v=g.read_text();assert v.count(old)==1;g.write_text(v.replace(old,new))
assert 'com.sokkarzeyedeh.pos7.permissionslab427' in g.read_text()
Path('/tmp/unified1-themes.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
