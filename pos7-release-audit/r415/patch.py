from pathlib import Path
import sys,hashlib
from PIL import Image,ImageDraw,ImageFilter
p=Path(sys.argv[1]);raw=p.read_bytes();s=raw.decode()
assert hashlib.sha256(raw).hexdigest()=='6bf068b1cca48cad1a91e9e629a544619b78d3f6274a2fede762cdaa554021dc','R414 baseline must match verified release'
def replace(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b,1)
for a,b in [('485.7.229-r414-tab2','485.7.229-r415-tab2'),("VERSION='R414'","VERSION='R415'"),('المتقدم — R414','المتقدم — R415')]:replace(a,b)
replace('<section id="home" class="page active home-page">','<section id="home" class="page active home-page" data-r415-view="commands">\n<button id="r415Back" type="button">↩ العودة إلى الأوامر</button>')
# The original base navigation is reached only after all existing draft and authorization guards.
replace('function openPage(id){const target=document.getElementById(id);if(!target)return false;','function openPage(id){const target=document.getElementById(id);if(!target)return false;if(id==="home")target.dataset.r415View="commands";')
# Default to command home after a cold start; do not discard any persisted invoice drafts.
replace('var page="home";try{page=localStorage.getItem("POS7_ACTIVE_PAGE_V482")||"home"}catch(e){}if(!document.getElementById(page)||(pagePerm[page]&&!can(pagePerm[page])))page="home";','var page="home";')
replace("el('h3',card,'كل الأوامر');","card.setAttribute('aria-label','الأوامر');")
replace('<script id="pos7-r413-command-interaction">','<style id="pos7-r415-home-style">\n'+Path(__file__).with_name('home.css').read_text()+'\n</style>\n<script id="pos7-r415-command-home">\n'+Path(__file__).with_name('home.js').read_text()+'\n</script>\n<script id="pos7-r413-command-interaction">')
replace('if(buttons.length!==78)return;','if(buttons.length!==79)return;')
# New artwork is a local, text-free illustrated dashboard icon at the original resolution.
folder=p.parent/'r413-icons';assert len(list(folder.glob('*.webp')))==78
f=folder/'homeCards.webp';assert not f.exists()
scale=4
im=Image.new('RGB',(176*scale,132*scale),'white')
def box(a):return tuple(round(v*scale) for v in a)
def pts(a):return [(round(x*scale),round(y*scale)) for x,y in a]
shadow=Image.new('RGBA',im.size);d=ImageDraw.Draw(shadow)
d.ellipse(box((21,105,157,124)),fill=(29,53,83,70))
im=Image.alpha_composite(im.convert('RGBA'),shadow.filter(ImageFilter.GaussianBlur(4*scale))).convert('RGB')
d=ImageDraw.Draw(im)
# Soft ivory building with a deep blue 3D roof and four colored card tiles.
d.polygon(pts([(37,54),(141,54),(141,107),(37,107)]),fill='#b1c8dc')
d.polygon(pts([(35,53),(127,53),(127,109),(35,109)]),fill='#f0f5fa',outline='#7496b6',width=2*scale)
d.polygon(pts([(127,53),(141,45),(141,99),(127,109)]),fill='#8da9c6')
d.polygon(pts([(20,56),(80,12),(155,45),(141,58),(80,31),(34,68)]),fill='#1a4879')
d.polygon(pts([(20,56),(80,12),(144,53),(130,61),(80,28),(34,68)]),fill='#3c82c8')
d.line(pts([(24,55),(80,16),(140,54)]),fill='#8cc7f3',width=3*scale,joint='curve')
for x,y,c,edge in [(47,57,'#5bb1f2','#23649d'),(85,57,'#65c492','#25885a'),(47,83,'#f6bc67','#c18030'),(85,83,'#ac9bea','#7760bb')]:
    d.rounded_rectangle(box((x+2,y+3,x+33,y+22)),radius=5*scale,fill=edge)
    d.rounded_rectangle(box((x,y,x+31,y+19)),radius=5*scale,fill=c,outline=edge,width=scale)
    d.rounded_rectangle(box((x+4,y+3,x+26,y+5)),radius=scale,fill='#f8fcff')
    d.line(pts([(x+7,y+12),(x+23,y+12)]),fill=edge,width=2*scale)
im.resize((176,132),Image.Resampling.LANCZOS).save(f,'WEBP',quality=87,method=6)
assert len(list(folder.glob('*.webp')))==79
p.write_text(s)
if len(sys.argv)>2:
    g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r414-tab2'"
    assert v.count(a)==1
    g.write_text(v.replace(a,"versionName '485.7.229-r415-tab2'",1))
    Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
