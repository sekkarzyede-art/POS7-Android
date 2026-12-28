"""Exercise actual navigation/favorite scripts and all production CSS in Chromium.
The fixture uses only synthetic commands and products (no store data).
"""
from html.parser import HTMLParser
from pathlib import Path
import sys

class Parse(HTMLParser):
    def __init__(self):super().__init__();self.current=None;self.styles=[];self.scripts={}
    def handle_starttag(self,t,a):
        if t=='style':self.current=['style',dict(a).get('id',''),''];self.styles.append(self.current)
        if t=='script' and dict(a).get('id') in ('r427-tools6-favorites','r427-section-nav6','r428-negative-stock'):
            self.current=['script',dict(a)['id'],'']
    def handle_data(self,d):
        if self.current:self.current[2]+=d
    def handle_endtag(self,t):
        if self.current and self.current[0]==t:
            if t=='script':self.scripts[self.current[1]]=self.current[2]
            self.current=None

p=Parse();p.feed(Path(sys.argv[1]).read_text())
css='\n'.join('<style>'+x[2]+'</style>' for x in p.styles)
js='\n'.join('<script>'+p.scripts[x]+'</script>' for x in ('r427-tools6-favorites','r427-section-nav6','r428-negative-stock'))
# Production CSS is preserved; fixture-specific geometry only represents the header, page and sample section content.
fixture="""<!doctype html><html dir="rtl" data-r429-theme="navtest"><head><meta charset="utf-8">"""+css+"""
<style>
html{margin:0!important;overflow-x:hidden!important;overflow-y:auto!important;height:auto!important;max-height:none!important;scroll-behavior:auto!important}
body{margin:0!important;overflow:visible!important;height:auto!important;max-height:none!important;scroll-behavior:auto!important}
html{--r429-bg:#e7eff6;--r429-panel:#eff5fa;--r429-tile:#fff;--r429-text:#16283d;--r429-line:#cdd8e3;--r429-head:#234e79;--r429-accent:#3f75ac;--r429-on:#fff}
body>header.top{position:sticky!important;display:flex!important;inset:0 0 auto!important;height:65px!important;min-height:65px!important;max-height:65px!important;background:#fff!important;z-index:1100!important;box-sizing:border-box!important}
#home.home-page.active{display:block!important;position:static!important;width:100%!important;max-width:none!important;min-height:0!important;overflow:visible!important;padding-top:8px!important;padding-right:12px!important}
#r407Commands,#r420StaffActions{display:block;position:static!important;overflow:visible!important}
#r407Commands[hidden],#r420StaffActions[hidden]{display:none!important}
.fixture-group{display:block!important;min-height:640px!important;padding:10px!important;box-sizing:border-box!important}
.fixture-group>.r427-group-title{display:block!important;min-height:30px!important;visibility:visible!important}
.fixture-command{display:inline-flex!important;position:static!important;width:85px!important;height:75px!important;visibility:visible!important}
body>nav.bottom{position:fixed!important;inset:auto 0 0!important;min-height:36px!important;height:36px!important;max-height:36px!important;display:block!important;background:white!important}
</style></head><body data-test-result="pending"><header class="top">متجر</header><section id="home" class="home-page active" data-r415-view="commands"><div id="r407Commands" data-r427-grouped="1"></div><div id="r420StaffActions" hidden></div></section><nav class="bottom"></nav>
<script>
const IDS=['quick','sales','purchase','suppliers','customers','stock','cash','reports','printing','settings'];
const CMDS=['homeCards','sale','purchase','supplierStatement','customerStatement','stock','cashbox','reportsCard','printerCard','usersPermissions'];
const NAMES=['الأوامر السريعة','المبيعات','المشتريات','الموردون','العملاء','المخزون','الصندوق والمصاريف','الأرباح والتقارير','الطباعة عبر Bluetooth','الإعدادات والصلاحيات'];
const $=id=>document.getElementById(id);
const storage=new Map(); // deterministic fixture storage, same exact key and serialization as production
Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,String(v))},configurable:true});
const key='POS7_TOOLS6_FAVORITES_USR-SUPER-1';
const order=['stock','sale','purchase','homeCards','customerStatement','supplierStatement','cashbox','reportsCard','printerCard','usersPermissions'];
storage.set(key,JSON.stringify({v:1,size:'half',ids:order}));
let act={userId:'USR-SUPER-1',sessionId:'manager'},clicks=[],writes=0;
window.v250CurrentActor=()=>act;window.v250Can=()=>true;window.r420CanCommand=c=>c!=='denied';
window.state={products:[{id:'test-negative',name:'اختبار',barcode:'001',stock:-1}]};
window.toast=()=>{};
function create(host,staff){
 for(let i=0;i<IDS.length;i++){
  const g=document.createElement('section');g.className='r427-group fixture-group';g.id=staff?'staff-'+IDS[i]:'r427Group-'+IDS[i];g.dataset.staffGroup=IDS[i];
  const h=document.createElement('h2');h.className='r427-group-title';h.textContent=NAMES[i];g.append(h);
  const b=document.createElement('button');b.type='button';b.className='fixture-command';b.dataset.command=CMDS[i];b.setAttribute('aria-label',NAMES[i]);b.onclick=()=>clicks.push(CMDS[i]);if(staff)b._r427StaffRoute=[null,null,null,[i<6?'allowed':'denied']];
  const art=document.createElement('span');art.className='r407-circle';const img=document.createElement('img');img.src=(i===9?'r413-icons/':'r427-large-icons/')+CMDS[i]+'.webp';art.append(img);const label=document.createElement('span');label.textContent=NAMES[i];b.append(art,label);g.append(b);host.append(g);
 }
}
create($('r407Commands'),false);create($('r420StaffActions'),true);
</script>"""+js+"""
<script>
const wait=ms=>new Promise(r=>setTimeout(r,ms)),assert=(x,m)=>{if(!x)throw Error(m)},rect=e=>e.getBoundingClientRect(),approx=(x,y)=>Math.abs(x-y)<2;
const rail=()=>$('r427Favorites6'),bar=()=>$('r427SectionNav6'),buttons=()=>[...bar().querySelectorAll('button[data-section]')],favs=()=>[...rail().querySelectorAll('[data-fav-id]')],list=()=>rail().querySelector('.r427FavList');
const delay=()=>wait(350);
function verifyGrid(){
 const bs=buttons();assert(bs.length===10,'wrong nav count: '+bs.length);
 const a=bs.map(rect);assert(a.slice(0,5).every(r=>approx(r.top,a[0].top))&&a.slice(5).every(r=>approx(r.top,a[5].top))&&a[5].top>a[0].bottom-1,'not 5 + 5: '+a.map(r=>Math.round(r.top)).join(','));
 assert(a[0].left>a[1].left&&a[5].left>a[6].left,'RTL order reversed');
 assert(bs.map(b=>b.dataset.section).join(',')===IDS.join(','),'section order');
 assert(bar().scrollWidth<=bar().clientWidth+2,'horizontal scroll or overflow');
 for(const b of bs){const r=rect(b),art=rect(b.querySelector('.r427SectionArt')),label=rect(b.querySelector('.r427SectionLabel'));assert(art.width>30&&art.height>=29&&label.bottom<=r.bottom+1&&label.top>=art.bottom-1,'art / label clipped: '+b.dataset.section);}
 const badge=$('r428NegativeBadge');assert(badge&&!badge.hidden,'negative badge vanished');const r=rect(badge),s=rect(bs[5]);assert(r.top>=s.top-2&&r.bottom<=s.bottom+2&&r.left>=s.left-2&&r.right<=s.right+2,'negative badge off stock tile');
}
function verifyRail(){
 const r=rect(rail()),b=rect(bar()),g=rect(rail().querySelector('.r427FavGear')),l=rect(list());
 assert(r.top>=Math.min(innerHeight-60,b.bottom)-1,'rail overlaps navigation');
 assert(+getComputedStyle($('home')).paddingLeft.replace('px','')>=r.width+8,'home rail overlaps command area');
 assert(l.bottom<=g.top+1&&g.bottom<=r.bottom+1&&l.height>5,'gear / list clipping '+[l.height,g.bottom,r.bottom].join(','));
 assert(favs().map(b=>b.dataset.favId).join(',')===order.join(','),'favorite order changed');
}
async function setZoom(v){
 rail().querySelector('.r427FavGear').click();await delay();const d=$('r427Fav6Settings');assert(d?.open,'settings did not open');
 const opts=[...d.querySelectorAll('.r4222FavZoomRow button')];assert(opts.length===5&&opts.map(b=>b.textContent).join('')==='12345','wrong zoom choices');
 opts[v-1].click();assert(opts[v-1].getAttribute('aria-pressed')==='true','selection did not highlight');
 const save=[...d.querySelectorAll('button')].find(b=>b.textContent==='حفظ');save.click();await delay();
 const saved=JSON.parse(storage.get(key));assert(saved.zoom===v&&saved.size==='half'&&saved.ids.join(',')===order.join(','),'wrong saved profile');
 assert(document.documentElement.dataset.r4222FavZoom===String(v),'zoom did not apply');verifyRail();
}
(async()=>{try{
 document.body.dataset.stage='initial';await delay();verifyGrid();verifyRail();
 assert(document.documentElement.dataset.r4222FavZoom==='1','old profile must be level 1');
 const widths=[],heights=[],fontSizes=[],rebuilds=window.r427Favorites6.stats().rebuilds;
 for(let v=1;v<=5;v++){document.body.dataset.stage='zoom '+v;await setZoom(v);widths.push(rect(rail()).width);heights.push(rect(favs()[0].querySelector('.r427FavArt')).height);fontSizes.push(parseFloat(getComputedStyle(favs()[0].querySelector('.r427FavLabel')).fontSize));}
 assert(widths.every((v,i)=>!i||v>widths[i-1]+1)&&heights.every((v,i)=>!i||v>heights[i-1]+1)&&fontSizes.every((v,i)=>!i||v>=fontSizes[i-1]),'non-increasing dimensions '+widths.join(',')+' '+heights.join(','));
 assert(window.r427Favorites6.stats().rebuilds===rebuilds,'zoom unnecessarily rebuilt favorite commands');
 document.body.dataset.stage='reopen';const saved=storage.get(key);act={...act,sessionId:'reopened'};r427Favorites6.refresh();r427SectionNav6.refresh();await delay();assert(rail().dataset.zoom==='5'&&storage.get(key)===saved,'reload lost zoom');
 // Actual action routing stays unchanged and independent rail scroll cannot move document.
 document.body.dataset.stage='scroll';const y=scrollY;list().scrollTop=200;await delay();assert(list().scrollTop>0&&Math.abs(scrollY-y)<1,'favorite scroll moved page');
 favs()[0].click();assert(clicks.at(-1)==='stock','favorite route changed');
 for(const name of ['stock','sales','reports','quick']){document.body.dataset.stage='section '+name;const b=buttons().find(b=>b.dataset.section===name);b.click();await delay();const h=$('r427Group-'+name).querySelector('h2');assert(b.getAttribute('aria-current')==='location','section highlight failed: '+name+' active='+buttons().find(x=>x.getAttribute('aria-current')==='location')?.dataset.section+' y='+scrollY+' target='+rect(h).top+' bar='+rect(bar()).bottom+' doc='+document.scrollingElement?.scrollHeight+' body='+rect(document.body).height);assert(Math.abs(rect(h).top-rect(bar()).bottom)<=20,'section anchor under navigation: '+name+' '+rect(h).top+' '+rect(bar()).bottom);}
 // Restricted staff still receives only allowed source sections and own default size.
 document.body.dataset.stage='staff';act={userId:'staff',sessionId:'staff-1'};document.documentElement.classList.add('r420-staff-restricted');$('r407Commands').hidden=true;$('r420StaffActions').hidden=false;r427Favorites6.refresh();r427SectionNav6.refresh();await delay();
 assert(buttons().length===6&&buttons().every(b=>IDS.slice(0,6).includes(b.dataset.section)),'staff permission mismatch: '+buttons().map(b=>b.dataset.section).join(','));
 assert(rail().dataset.zoom==='1'&&favs().every(b=>CMDS.slice(0,6).includes(b.dataset.favId)),'staff inherited another user or denied commands');
 $('home').classList.remove('active');await delay();assert(bar().hidden&&rail().hidden&&!document.documentElement.classList.contains('r427-fav-active'),'navigation shown outside home');
 document.body.dataset.testResult='pass';document.body.dataset.widths=widths.join(',');
}catch(e){document.body.dataset.testResult='fail';document.body.dataset.error=e.message;}})()
</script></body></html>"""
Path(sys.argv[2]).write_text(fixture)
