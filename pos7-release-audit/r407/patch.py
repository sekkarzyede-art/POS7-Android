from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);s=p.read_text();root=Path(__file__).parent
assert 'id="pos7-r407-commands"' not in s
needle="window.pos369Inquiry=function(){const canC=permission('customer')"
assert s.count(needle)==1
s=s.replace(needle,"window.pos369Inquiry=function(initialKind){const canC=permission('customer')")
needle="let k=canC?'customer':'supplier',name='',opts=[];"
assert s.count(needle)==1
s=s.replace(needle,"let k=initialKind==='supplier'&&canS?'supplier':canC?'customer':'supplier',name='',opts=[];")
s=s.replace('485.7.229-r401-tab2','485.7.229-r407-tab2').replace("VERSION='R401'","VERSION='R407'").replace('المتقدم — R401','المتقدم — R407')
s+='\n<style id="pos7-r407-command-style">'+(root/'commands.css').read_text()+'</style>\n<script id="pos7-r407-commands">\n'+(root/'commands.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2 and sys.argv[2]=='build':
 g=p.parents[3]/'build.gradle';g.write_text(g.read_text().replace('485.7.229-r401-tab2','485.7.229-r407-tab2'))
 Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('R407 Tab2 command card applied',hashlib.sha256(p.read_bytes()).hexdigest())
