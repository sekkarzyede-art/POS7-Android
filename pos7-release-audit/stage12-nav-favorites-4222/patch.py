"""42.22 Tab2 LAB: five by two section navigation and five local favorite zoom levels.
Only the existing favorites settings and scoped navigation CSS are changed.
"""
import argparse, hashlib
from pathlib import Path

BASE='9c96e5a2a38a931dc6d37c651a84c117ce1c81cea640286893bd24ac9a92c200'
OLD='42.21-STAGE12-VOUCH-RETURNS-LAB'
NEW='42.22-STAGE12-NAV-FAVORITES-LAB'
CSS=r'''
<style id="r4222-nav-favorites">
@media screen{
/* Five columns in the original RTL order. The second row uses the old wasted height. */
#r427SectionNav6:not([hidden]){display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-flow:row;grid-auto-rows:auto;gap:4px!important;padding:4px 6px!important;overflow:hidden!important;touch-action:pan-y;align-content:start}
html[data-r429-theme] #r427SectionNav6>button[data-section],html #r427SectionNav6>button[data-section]{
 min-width:0!important;width:100%!important;min-height:0!important;height:auto!important;max-height:none!important;padding:3px 4px!important;justify-content:center!important;align-items:center!important;gap:2px!important;box-sizing:border-box!important
}
html #r427SectionNav6>button[data-section]>.r427SectionArt{height:clamp(50px,11.25vw,96px)!important;align-items:center!important;justify-content:center!important;flex:none!important}
html #r427SectionNav6>button[data-section]>.r427SectionArt>img{height:100%!important;width:100%!important;object-fit:contain!important;object-position:center!important;align-self:center!important;flex:none!important}
html #r427SectionNav6>button[data-section]>.r427SectionLabel{min-height:0!important;height:auto!important;font-size:clamp(11px,1.75vw,16px)!important;line-height:1.2!important;text-align:center}
@media(max-height:520px){
 html #r427SectionNav6>button[data-section]>.r427SectionArt{height:clamp(30px,7vw,43px)!important}
 html #r427SectionNav6>button[data-section]>.r427SectionLabel{font-size:clamp(10px,1.5vw,13px)!important}
 html[data-r429-theme] #r427SectionNav6>button[data-section],html #r427SectionNav6>button[data-section]{padding:2px 3px!important;gap:1px!important}
}
/* Level one inherits the current user's saved size; only presentation expands. */
html[data-r427-fav-size="quarter"]{--r4222-fav-base:clamp(54px,7vw,100px)}
html[data-r427-fav-size="medium"]{--r4222-fav-base:clamp(64px,8.5vw,120px)}
html[data-r427-fav-size="half"]{--r4222-fav-base:clamp(74px,10vw,140px)}
html[data-r4222-fav-zoom="1"]{--r4222-fav-scale:1}
html[data-r4222-fav-zoom="2"]{--r4222-fav-scale:1.15}
html[data-r4222-fav-zoom="3"]{--r4222-fav-scale:1.30}
html[data-r4222-fav-zoom="4"]{--r4222-fav-scale:1.45}
html[data-r4222-fav-zoom="5"]{--r4222-fav-scale:1.60}
html[data-r427-fav-size][data-r4222-fav-zoom]{--r427-fav-w:min(calc(var(--r4222-fav-base) * var(--r4222-fav-scale)),34vw,224px)}
html[data-r4222-fav-zoom] #r427Favorites6 .r427FavArt{font-size:calc(22px * var(--r4222-fav-scale))}
html[data-r4222-fav-zoom] #r427Favorites6 .r427FavLabel{font-size:calc(clamp(10px,1.15vw,15px) * (1 + (var(--r4222-fav-scale) - 1) * .5))}
#r427Fav6Settings .r4222FavSizeLabel{font-weight:800;font-size:14px;margin:0;flex:none}
#r427Fav6Settings .r4222FavZoomRow{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;flex:none}
#r427Fav6Settings .r4222FavZoomRow>button{width:100%;min-width:0;font-size:17px;font-weight:800}
}
</style>
'''

def replace_once(s,a,b):
    assert s.count(a)==1,(a[:100],s.count(a))
    return s.replace(a,b,1)

def apply(raw):
    assert hashlib.sha256(raw).hexdigest()==BASE,'wrong 42.21 base'
    s=raw.decode()
    marker='<script id="r427-tools6-favorites">'
    a=s.index(marker)+len(marker);b=s.index('</script>',a)
    js=s[a:b]
    js=replace_once(js,"function config(a){","function normalizeZoom(x){return Number.isInteger(x)&&x>=1&&x<=5?x:1;}\nfunction config(a){")
    js=replace_once(js,"return {size:v.size,ids:","return {size:v.size,zoom:normalizeZoom(v.zoom),ids:")
    js=replace_once(js,"return {size:'half',ids:null};","return {size:'half',zoom:1,ids:null};")
    js=replace_once(js,"const next=[[session,profile.size],","const next=[[session],")
    js=replace_once(js,"if(rail.dataset.size!==profile.size)rail.dataset.size=profile.size;if(document.documentElement.dataset.r427FavSize!==profile.size)document.documentElement.dataset.r427FavSize=profile.size;","""if(rail.dataset.size!==profile.size)rail.dataset.size=profile.size;if(document.documentElement.dataset.r427FavSize!==profile.size)document.documentElement.dataset.r427FavSize=profile.size;
 const zoom=String(normalizeZoom(profile.zoom));
 if(rail.dataset.zoom!==zoom)rail.dataset.zoom=zoom;
 if(document.documentElement.dataset.r4222FavZoom!==zoom){document.documentElement.dataset.r4222FavZoom=zoom;queueLayout();root.r427SectionNav6?.refresh?.();}""")
    js=replace_once(js,"size=profile.size,filter='';","size=profile.size,zoom=normalizeZoom(profile.zoom),filter='';")
    js=replace_once(js,"const sizeRow=el(d,'div');sizeRow.className='r427FavSizes';const sizeButtons=[];\n for(const [v,name] of [['quarter','¼ المساحة'],['medium','متوسط'],['half','½ المساحة']]){const b=button(sizeRow,name,()=>{size=v;for(const [n,k] of sizeButtons)n.setAttribute('aria-pressed',String(size===k));});sizeButtons.push([b,v]);b.setAttribute('aria-pressed',String(size===v));}", """el(d,'p','حجم أيقونات المفضلة').className='r4222FavSizeLabel';
 const sizeRow=el(d,'div');sizeRow.className='r427FavSizes r4222FavZoomRow';sizeRow.setAttribute('role','group');sizeRow.setAttribute('aria-label','حجم أيقونات المفضلة');const sizeButtons=[];
 for(const v of [1,2,3,4,5]){const b=button(sizeRow,String(v),()=>{zoom=v;for(const [n,k] of sizeButtons)n.setAttribute('aria-pressed',String(zoom===k));});sizeButtons.push([b,v]);b.setAttribute('aria-label','درجة التكبير '+v);b.setAttribute('aria-pressed',String(zoom===v));}""")
    js=replace_once(js,"JSON.stringify({v:1,size,ids:safe}));profile={size,ids:safe};signature=null;d.close();render();","JSON.stringify({v:1,size,zoom,ids:safe}));profile={size,zoom,ids:safe};d.close();render();")
    # All existing eligibility, tap dispatch, ordering, observers and accounting paths stay intact.
    s=s[:a]+js+s[b:]+CSS
    assert s.count(OLD)==3 and s.count('42.21')==6
    s=s.replace(OLD,NEW).replace('42.21','42.22')
    return s.encode()

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('html',type=Path);p.add_argument('--output',type=Path);args=p.parse_args()
    data=apply(args.html.read_bytes());(args.output or args.html).write_bytes(data)
    print('42.22 navigation candidate',hashlib.sha256(data).hexdigest())
