from pathlib import Path
import hashlib,sys
base=Path(sys.argv[1])
p=base/'src/main/assets/index.html' if base.is_dir() else base
raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='d7a148524c324081431c9ba5496b87c79ce76d10a591e4d418ae85a57480ed01', 'Unexpected 42.16 source'
s=raw.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
# Exempt the new button in both legacy header suppression mechanisms.
once('header#r425Header.homeTop.top.r425-header>:not(#r425HeaderArtwork):not(#pos7HeaderVersion){','header#r425Header.homeTop.top.r425-header>:not(#r425HeaderArtwork):not(#pos7HeaderVersion):not(#pos4216WaBell){')
once('if(node!==picture&&node!==badge){node.style.setProperty','if(node!==picture&&node!==badge&&node.id!==\'pos4216WaBell\'){node.style.setProperty')
# Keep the existing search button unchanged. Align to its responsive width and left edge.
new_css='''
@media screen{
header#r425Header.homeTop.top.r425-header>#pos4216WaBell:not([hidden]){
 display:inline-flex!important;visibility:visible!important;pointer-events:auto!important;
 position:absolute!important;left:calc(clamp(6px,1.6vw,20px) + clamp(86px,12vw,148px) + 10px)!important;
 top:50%!important;transform:translateY(-50%)!important;z-index:12!important;
 width:clamp(54px,8vw,76px)!important;min-width:0!important;height:44px!important;
 min-height:44px!important;margin:0!important;box-sizing:border-box!important;
 touch-action:manipulation!important;
}
header#r425Header.homeTop.top.r425-header>#pos4216WaBell[hidden]{display:none!important;visibility:hidden!important;pointer-events:none!important}
}
@media print{#pos4216WaBell{display:none!important}}
'''
once('<style id="pos4216-wa-style">','<style id="pos4216-wa-style">'+new_css)
# Version labels, keeping all internal IDs and the native bridge protocol intact.
assert s.count('42.16')==6
s=s.replace('42.16-STAGE12-WA-FOLLOWUP-LAB','42.17-STAGE12-WA-BELL-VISIBILITY-LAB').replace('42.16','42.17')
p.write_bytes(s.encode())
print('42.17 HTML SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
if base.is_dir():
 g=base/'build.gradle'
 t=g.read_text();old="versionName '42.16-STAGE12-WA-FOLLOWUP-LAB'"
 assert t.count(old)==1
 g.write_text(t.replace(old,"versionName '42.17-STAGE12-WA-BELL-VISIBILITY-LAB'"))
