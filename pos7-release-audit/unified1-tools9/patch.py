from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='dbc0a67a4d95d92f90a3d5ada51e4e49289ad657240e04a281ae3d697a2a681c','Exact delivered Tools8 required'
subprocess.run(['node','--check',str(base/'modal-lock.js')],check=True)
h+='\n<style id="r427-tools9-modal-style">'+(base/'modal-lock.css').read_text()+'</style>\n<script id="r427-tools9-modal-lock">'+(base/'modal-lock.js').read_text()+'</script>\n'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8'
new=old+'-tools9'
assert h.count(old)==4,h.count(old)
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
# Keep the validated frame parser, 128-byte maximum, wake/reset delays, graphics execution pause, and no retry.
# Reduce excessive per-chunk and per-strip pacing only; preserve complete byte stream and timeout margin.
native=p.parents[1]/'java/com/sokkarzeyedeh/pos7/Pos7RasterTransport.java'
s=native.read_text()
for a,b in [('if(p<dataEnd)pause.sleep(18);','if(p<dataEnd)pause.sleep(10);'),('pause.sleep(f.kind==3?500:65);','pause.sleep(f.kind==3?500:35);')]:
 assert s.count(a)==1,a
 s=s.replace(a,b)
native.write_text(s)
Path('/tmp/unified1-tools9.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Tools8; modal isolation, larger nav, raster pacing only; byte framing and accounting unchanged')
