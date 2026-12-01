from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);raw=p.read_bytes();assert hashlib.sha256(raw).hexdigest()=='b680976028c1aa58b3261238bb83c76c3b192183f9babdd2cfca200507db15b3'
s=raw.decode();d=Path(__file__).parent
for a,b in [('485.7.229-r425-tab2','485.7.229-r426-tab2'),("VERSION='R425'","VERSION='R426'"),('المتقدم — R425','المتقدم — R426'),("badge.textContent='R425'","badge.textContent='R426'"),('إصدار البرنامج R425','إصدار البرنامج R426')]:
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
s+='\n<style id="pos7-r426-layout-style">\n'+(d/'layout.css').read_text()+'\n</style>\n<script id="pos7-r426-layout">\n'+(d/'layout.js').read_text()+'\n</script>\n'
p.write_text(s)
assert hashlib.sha256(p.read_bytes()).hexdigest()=='b1074136238d47eda63efc2f0465aa1f1170cd69385b6b7a01a4cb51b285bc0d'
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r425-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r426-tab2'"));Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('R426 sha256',hashlib.sha256(p.read_bytes()).hexdigest())
