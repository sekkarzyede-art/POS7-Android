from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);h=p.read_text();d=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()==Path('/tmp/unified1-tools15.sha').read_text(),'Exact Tools15 candidate required'
def edit(id,pairs):
 global h
 tag='<script id="'+id+'">';a,b=h.split(tag,1);s,c=b.split('</script>',1)
 for old,new in pairs:
  assert s.count(old)==1,(id,old,s.count(old))
  s=s.replace(old,new,1)
 subprocess.run(['node','--check'],input=s,text=True,check=True)
 h=a+tag+s+'</script>'+c
edit('r427-group-script',[("'addUser','backupCard','shareBackup']]","'addUser','backupCard','shareBackup','wallpaperReset','wallpaper']]"),('root.r427WalletQuick14?.mount(card);','root.r427WalletQuick14?.mount(card);root.r427Wallpaper16?.mount(card);')])
edit('pos7-r429-themes',[("const row=card&&[...card.children].filter(e=>e.classList.contains('r427-group')&&!e.hidden).at(-1);","const row=card?.querySelector('#r427Group-settings');")])
tag='<script id="r427-group-script">';assert h.count(tag)==1
src=(d/'wallpaper.js').read_text();subprocess.run(['node','--check'],input=src,text=True,check=True)
h=h.replace(tag,'<script id="r427-tools16-wallpaper">'+src+'</script>\n'+tag,1)
h+='\n<style id="r427-tools16-wallpaper-style">'+(d/'wallpaper.css').read_text()+'</style>\n'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9-tools10-tools11-tools12-tools13-tools14-tools15'
new=old+'-tools16'
assert h.count(old)==4
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools16.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS Tools16: manager settings wallpaper shortcut next to theme, arbitrary JPG PNG WebP local image store, original invoice route retained')
