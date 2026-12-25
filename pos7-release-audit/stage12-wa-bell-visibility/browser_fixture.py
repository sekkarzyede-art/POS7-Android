from pathlib import Path
import sys,re
src=Path(sys.argv[1]).read_text()
target=Path(sys.argv[2])
def exact(id,tag):
 m=re.search(r'<'+tag+r'\b[^>]*\bid="'+re.escape(id)+r'"[^>]*>[\s\S]*?</'+tag+r'>',src)
 assert m,id
 return m.group()
styles='\n'.join(re.findall(r'<style\b[^>]*>[\s\S]*?</style>',src))
art=exact('pos7-r425-header-art','script')
wa=exact('pos4216-wa-ui','script')
header=re.search(r'<header class="top homeTop">[\s\S]*?</header>',src).group()
# Actual skin styles, actual header mount and actual bell script. Only app state,
# search mount and Android transport are simulated. No business data.
body='''<body><div class="app">'''+header+'''<main><section id="home" class="page active home-page" data-r415-view="commands"><div id="r407Commands"></div><div id="r427SectionNav6"></div></section><section id="sales" class="page"><input id="draft" value="12"></section><section id="saleSettingsPage" class="page"><details id="pos4216WaSettings" hidden><input type="checkbox" id="pos4216WaEnabled"><span id="pos4216WaStatus"></span><button id="pos4216WaPermission"></button><button id="pos4216WaRefresh"></button><div id="pos4216WaDiag"></div></details></section></main></div>'''
init='''<script>
let admin=true, calls=[];
// Virtual-time fixture only: deliver scheduled frame callbacks, not actual device latency.
window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),16);
window.v250CurrentActor=()=>admin?{userId:'USR-SUPER-1',sessionId:'test-session'}:{userId:'STAFF',sessionId:'staff'};
window.v250Can=()=>true;
window.Pos7WABell=new Proxy({}, {get:(_,k)=>(...a)=>calls.push([k,...a])});
</script>'''
test='''<script>
const $=id=>document.getElementById(id);
function assert(v,m){if(!v)throw Error(m)}
function tick(){return new Promise(r=>setTimeout(r,80))}
const rows=[{id:'a',name:'علي CL',role:'CL',messages:3,calls:2,messageRev:3,callRev:2,canOpen:true},{id:'b',name:'تاجر SP',role:'SP',messages:4,calls:0,messageRev:4,callRev:0}];
let seq=0;
function send(rs,pulse=false,enabled=true){window.pos4216WABellOnState({seq:++seq,enabled,granted:true,connected:true,people:rs.length,clients:rs.filter(x=>x.role==='CL').length,suppliers:rs.filter(x=>x.role==='SP').length,rows:rs,pulse,diag:{samples:0}},'test-session')}
function realButton(b){
 const s=getComputedStyle(b),r=b.getBoundingClientRect();
 assert(s.display!=='none'&&s.visibility==='visible'&&s.pointerEvents!=='none'&&r.width>=44&&r.height>=44,'bell rendered and interactive: '+[s.display,s.visibility,s.pointerEvents,r.width,r.height]);
 const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 assert(b.contains(hit),'bell hit target: '+hit?.id+' '+hit?.className);
 return r;
}
window.addEventListener('DOMContentLoaded',async()=>{try{
 // Search is inserted after the art mount in the actual program.
 const search=document.createElement('button');search.id='r427CommandSearch28';search.textContent='بحث عن أمر';$('r425Header').append(search);
 await tick();send(rows,true);await tick();
 const bell=$('pos4216WaBell');
 assert(bell.textContent.includes('2')&&bell.classList.contains('has-pending'),'count and pending style');
 assert(bell.classList.contains('pulse'),'arrival glow');
 const b=realButton(bell),r=search.getBoundingClientRect(),head=$('r425Header').getBoundingClientRect();
 assert(getComputedStyle(search).display!=='none'&&r.width>0,'search visible');
 assert(b.left>=r.right+6&&b.right<=head.right&&b.top>=head.top&&b.bottom<=head.bottom,'no overlap or clipping: '+JSON.stringify({bell:b.toJSON(),search:r.toJSON(),head:head.toJSON()}));
 assert(calls.some(x=>x[0]==='ack'),'arrival paint acknowledgement');
 document.elementFromPoint(b.x+b.width/2,b.y+b.height/2).click();
 const d=$('pos4216WaDialog');assert(d.open,'dialog opens');d.querySelector('.pos4216-wa-card').click();assert(d.querySelectorAll('.pos4216-wa-person').length===1,'customer');
 assert(d.querySelectorAll('.pos4216-wa-done').length===2,'separate review');
 d.querySelector('.pos4216-wa-done').click();assert(calls.some(x=>x[0]==='done'&&x[3]===1),'review messages');
 send([{...rows[0],messages:0},rows[1]]);assert(bell.textContent.includes('2'),'missed call remains');
 d.close();send(rows.slice(1));assert(bell.textContent.includes('1'),'count reduced');send(rows);assert(bell.textContent.includes('2'),'new event');
 $('home').classList.remove('active');$('sales').classList.add('active');await tick();assert(getComputedStyle(bell).display==='none'&&$('draft').value==='12','invoice safe');
 $('sales').classList.remove('active');$('home').classList.add('active');await tick();realButton(bell);
 send(rows,false,false);assert(getComputedStyle(bell).display==='none','OFF hides bell');send(rows);realButton(bell);
 admin=false;window.pos4216WaBell.auth();assert(getComputedStyle(bell).display==='none'&&d.textContent==='','staff safe');
 document.body.dataset.testResult='pass';
 }catch(e){document.body.dataset.testResult='fail';document.body.dataset.error=e.message}});
</script>'''
# Test both initialization orders, including when legacy header mount runs after the bell.
scripts=wa+art if '--bell-first' in sys.argv else art+wa
target.write_text('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+styles+'</head>'+body+init+scripts+test+'</body></html>')
