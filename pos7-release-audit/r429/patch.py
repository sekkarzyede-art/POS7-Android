from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='a8b21d16d543d2c84ff31bdfc529867053064b2e495c8a975c418cfe4ee3bea7','not exact operational R427'
s=raw.decode();d=Path(__file__).parent
for a,b in [('485.7.229-r427-tab2','485.7.230-r429-tab2'),("VERSION='R427'","VERSION='R429'"),('المتقدم — R427','المتقدم — R429'),("badge.textContent='R427'","badge.textContent='R429'"),('إصدار البرنامج R427','إصدار البرنامج R429')]:
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
s+='\n<style id="pos7-r429-theme-style">\n'+(d/'themes.css').read_text()+'\n</style>\n<script id="pos7-r429-themes">\n'+(d/'themes.js').read_text()+'\n</script>\n'
p.write_text(s)
g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r427-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.230-r429-tab2'"))
Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
