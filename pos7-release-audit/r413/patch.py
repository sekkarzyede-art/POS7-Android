from pathlib import Path
import sys,hashlib,re,base64,io
from PIL import Image
p=Path(sys.argv[1]);s=p.read_text()
assert s.count('id="pos7-r412-illustrated"')==1 and 'id="pos7-r413-command-performance"' not in s
def replace(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b,1)
for a,b in [('485.7.229-r412-tab2','485.7.229-r413-tab2'),("VERSION='R412'","VERSION='R413'"),('المتقدم — R412','المتقدم — R413')]:replace(a,b)
# Split the exact already-approved artwork into individually decodable local images.
sprite=re.search(r'background-image:url\("data:image/jpeg;base64,([A-Za-z0-9+/=]+)"\)!important',s)
assert sprite
raw=base64.b64decode(sprite.group(1),validate=True)
assert hashlib.sha256(raw).hexdigest()=='a52a9d11bb77c7030295cc671d025d43a9136a2f71e730fb05da82e618b78c5e'
im=Image.open(io.BytesIO(raw)).convert('RGB')
assert im.size==(1408,1056)
mapping={}
for m in re.finditer(r'#r407Commands button\[data-command="([^"]+)"\]>\.r407-circle\{background-position:([\d.]+)% ([\d.]+)%\}',s):
    k,x,y=m.groups();mapping[k]=(round(float(x)*7/100),round(float(y)*7/100))
assert len(mapping)==58 and len(set(mapping.values()))==58
assets=p.parent/'r413-icons';assets.mkdir(exist_ok=True)
for k,(x,y) in mapping.items():
    assert re.fullmatch(r'[A-Za-z0-9]+',k)
    im.crop((x*176,y*132,(x+1)*176,(y+1)*132)).save(assets/(k+'.webp'),'WEBP',quality=85,method=4)
assert len(list(assets.glob('*.webp')))==58
replace(sprite.group(0),'background-image:none!important')
# Suppress ONLY the redundant old report during a direct shortcut's synchronous navigation.
# Manual report navigation, selection, actual requested calculation, and printing retain their original handlers.
replace("function report(kind,type){if(!page('queries'))return;period(kind);pos712Run(type);}","function report(kind,type){if(!window.pos413OpenDirectReport(()=>page('queries')))return;period(kind);pos712Run(type);}")
replace("function profit(kind){pending=null;if(!openReports())return;period(kind);pos712Run(","function profit(kind){pending=null;if(!window.pos413OpenDirectReport(openReports))return;period(kind);pos712Run(")
replace("window.renderReportsHub=renderReportsHub=function(){if(custom){render();return}","window.renderReportsHub=renderReportsHub=function(){if(window.pos413OpeningDirectReport)return;if(custom){render();return}")
css=Path(__file__).with_name('style.css').read_text()
js=Path(__file__).with_name('interaction.js').read_text()
s+='\n<style id="pos7-r413-command-performance">\n'+css+'\n</style>\n<script id="pos7-r413-command-interaction">\n'+js+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
    g=p.parents[3]/'build.gradle';raw=g.read_text();old="versionName '485.7.229-r412-tab2'"
    assert raw.count(old)==1
    g.write_text(raw.replace(old,"versionName '485.7.229-r413-tab2'",1))
    Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
