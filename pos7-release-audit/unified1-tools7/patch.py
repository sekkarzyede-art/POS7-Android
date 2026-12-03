from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);h=p.read_text();base=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='efb9256efd6a700599a555ff6259340ae4f70f0658a5001272589a91a16f983d','Exact delivered Tools6 required'
def replace(a,b):
 global h
 assert h.count(a)==1,a[:80]
 h=h.replace(a,b,1)
def block(tag,id,file):
 global h
 start='<'+tag+' id="'+id+'">'
 assert h.count(start)==1
 left,tail=h.split(start,1);old,right=tail.split('</'+tag+'>',1)
 new=(base/file).read_text()
 if tag=='script':subprocess.run(['node','--check'],input=new,text=True,check=True)
 h=left+start+new+'</'+tag+'>'+right
block('script','r427-tools6-favorites','favorites.js')
block('script','r427-section-nav6','section-nav.js')
block('style','r427-section-nav6-style','section-nav.css')
# Four guarded legacy renderHome branches write only the four debt labels;
# the outer canonical calculation overwrites them synchronously. Apply its
# established navigation guard also during saves/startup, no formula changes.
assert h.count('if(pos378HomeFinalDebtDepth)return r;')==4
replace('const skip=pos378HomeNavigationDepth>0;if(skip)pos378HomeFinalDebtDepth++;','const skip=true;if(skip)pos378HomeFinalDebtDepth++;')
# Avoid obsolete performance version name; extend existing opt-in measurements.
replace("const VERSION='R427', MAX=250;","const VERSION='Tools7', MAX=250;")
replace("'save','saveState','pos485SaveSession'","'save','saveState','saveSale','savePurchase','persist','pos7R102SaveStateDirect','pos7R100PrepareStockRevisions','pos485SaveSession'")
replace("version:VERSION,device:'TAB2',durationSeconds:","version:VERSION,device:'TAB2',uiActivity:{favorites:window.r427Favorites6?.stats?.(),sectionNav:window.r427SectionNav6?.stats?.()},durationSeconds:")
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6'
new=old+'-tools7'
assert h.count(old)==3
h=h.replace(old,new)
# Keep legacy version hooks for diagnostics but remove the visual badge from all home layouts.
# The about entry is static, collapsed, and uses the exact same version as the signed package.
replace('<h2>⚙️ إعدادات البيع والبرنامج</h2>','<h2>⚙️ إعدادات البيع والبرنامج</h2>\n<details class="panel" id="r427About7"><summary>حول البرنامج</summary><div class="r427AboutBody"><b>سكر زيادة</b><div>رقم النسخة</div><span id="r427AboutVersion7" dir="ltr">'+new+'</span></div></details>')
h+='\n<style id="r427-about7-style">html body #pos7HeaderVersion,html body header#r425Header.homeTop.top.r425-header #pos7HeaderVersion{display:none!important;visibility:hidden!important;pointer-events:none!important}#r427About7{margin:0 0 14px}#r427About7 summary{cursor:pointer;font-weight:800;padding:8px 0;min-height:32px}#r427About7 .r427AboutBody{display:grid;gap:8px;padding:8px 0}#r427AboutVersion7{display:block;max-width:100%;overflow-wrap:anywhere;word-break:break-word;user-select:text;text-align:left;font-size:13px}</style>\n'
p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools7.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Tools6; UI invalidation optimizations, +15% section sizes, redundant debt-label computations bypassed, durable writes unchanged')
