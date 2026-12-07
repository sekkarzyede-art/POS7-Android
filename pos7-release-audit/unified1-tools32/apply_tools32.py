"""Tools32: presentation-only startup and frozen product selection fixes."""
from pathlib import Path
import hashlib,json,subprocess,sys
from html.parser import HTMLParser
root=Path(sys.argv[1]); p=root/'assets/index.html'; raw=p.read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(raw)=='f5ec86ded772fab37c2f4af4c17943f05ea9c35109d4f49e5ab1f7c8a19bf5e2',sha(raw)
s=raw.decode('utf-8')
def once(old,new):
 global s
 assert s.count(old)==1,(old[:100],s.count(old))
 s=s.replace(old,new,1)
once("var started=performance.now(),ready=false,done=false;\nwindow.POS7_SPLASH_TIMING={startedAt:started,minimumMs:0};","var started=performance.now(),ready=false,done=false,minimumMs=3000,finishTimer=0;\nwindow.POS7_SPLASH_TIMING={startedAt:started,minimumMs:minimumMs};")
once(" if(done||!ready)return;\n done=true;clearTimeout(labelTimer);"," if(done||!ready)return;\n var remaining=minimumMs-(performance.now()-started);\n if(remaining>0){if(!finishTimer)finishTimer=setTimeout(function(){finishTimer=0;finish()},Math.ceil(remaining));return;}\n done=true;clearTimeout(labelTimer);")
once("html.pos168-starting #v250Login,html.pos168-starting #v250Login *{visibility:hidden!important;pointer-events:none!important}","html.pos168-starting #v250Login,html.pos168-starting #v250Login *,html.pos168-starting.v250locked #v250Login,html.pos168-starting.v250locked #v250Login *{visibility:hidden!important;pointer-events:none!important}\nhtml.pos168-starting.v250locked body>#pos7StartupSplash{display:flex!important;visibility:visible!important;opacity:1!important;z-index:2147483647!important}")
# Existing login is created synchronously during DOMContentLoaded; retain two frame readiness barrier.
once("requestAnimationFrame(function(){requestAnimationFrame(function(){ready=true;window.POS7_SPLASH_TIMING.uiReadyAt=performance.now();","requestAnimationFrame(function(){requestAnimationFrame(function(){if(!document.getElementById('v250Login')||!document.getElementById('v250U')||!document.getElementById('v250P')){window.dispatchEvent(new ErrorEvent('error',{message:'تعذر تجهيز شاشة تسجيل الدخول'}));return;}ready=true;window.POS7_SPLASH_TIMING.uiReadyAt=performance.now();")
# Existing indexed sale name/barcode searches already exclude frozen products.
once("window.pos719SearchProducts(q,20):state.products.filter(p=>!p.frozen","window.pos719SearchProducts(q,20,false):state.products.filter(p=>!p.frozen")
once("window.pos719SearchProducts(q,1)[0]","window.pos719SearchProducts(q,1,false)[0]")
# Do not expose an unrelated name match for an exact frozen barcode.
once("let matches=window.pos719SearchProducts?window.pos719SearchProducts(q,20,false)","if(window.pos719ProductByBarcode&&window.pos719ProductByBarcode(raw,true)){wrap.classList.remove('show');box.innerHTML='';return}let matches=window.pos719SearchProducts?window.pos719SearchProducts(q,20,false)")
# Quick-sale group memberships remain intact: hide only the sellable tiles.
once("const matches=query?products().filter(p=>norm(p.name).includes(query)||norm(p.barcode).includes(query))","const matches=query?products().filter(p=>!p.frozen&&(norm(p.name).includes(query)||norm(p.barcode).includes(query)))")
once("const saleItems=assigned.length?assigned.map(p=>","const sellable=assigned.filter(p=>!p.frozen);const saleItems=sellable.length?sellable.map(p=>")
once("function addSale(id){const p=product(id);if(!p)return alert('هذا الصنف غير موجود حاليًا في المخزون');","function addSale(id){const p=product(id);if(!p)return alert('هذا الصنف غير موجود حاليًا في المخزون');if(p.frozen){draw();return toast('هذا المنتج مجمّد عن البيع والشراء');}")
once("el('pos193AddToGroup').onclick=()=>{const p=product(selectedProduct);if(!p)return;","el('pos193AddToGroup').onclick=()=>{const p=product(selectedProduct);if(!p||p.frozen)return;")
once("function init(){const sales=el('sales');if(!sales||el('pos192Rail'))return;load();","window.pos32RefreshQuickSale=function(){if(groupOpen()&&group())draw();};\nfunction init(){const sales=el('sales');if(!sales||el('pos192Rail'))return;load();")
once("if(typeof window.renderPurchasePicker==='function')window.renderPurchasePicker()}\nwindow.pos467ToggleFreeze","if(typeof window.renderPurchasePicker==='function')window.renderPurchasePicker();window.pos32RefreshQuickSale?.()}\nwindow.pos467ToggleFreeze")
# Movement offers: retain records but exclude them from sales and badge counts.
once("function offerOf(p){var o=p&&p.pos379MovementOffer;return o&&","function offerOf(p){var o=p&&!p.frozen&&p.pos379MovementOffer;return o&&")
once("function listBatchOffers(box){var offers=[];(state.products||[]).forEach(function(p){(p.expiryBatches||[])","function listBatchOffers(box){var offers=[];(state.products||[]).forEach(function(p){if(p.frozen)return;(p.expiryBatches||[])")
once("batchCount=(state.products||[]).reduce(function(a,p){return a+(p.expiryBatches||[])","batchCount=(state.products||[]).reduce(function(a,p){if(p.frozen)return a;return a+(p.expiryBatches||[])")
assert s.count('-tools30-tools31')==4
s=s.replace('-tools30-tools31','-tools30-tools31-tools32')
result=s.encode('utf-8')
class P(HTMLParser):
 def __init__(self):super().__init__();self.active=False;self.s=[];self.ids=[]
 def handle_starttag(self,t,a):
  if t=='script':self.active=True;self.s.append('');self.ids.append(dict(a).get('id'))
 def handle_endtag(self,t):
  if t=='script':self.active=False
 def handle_data(self,d):
  if self.active:self.s[-1]+=d
a=P();a.feed(raw.decode());b=P();b.feed(s)
assert a.ids==b.ids and len(b.s)==416
changed=[]
for i,(old,new) in enumerate(zip(a.s,b.s)):
 if old.replace('-tools30-tools31','-tools30-tools31-tools32')!=new:
  changed.append((i,b.ids[i]))
  r=subprocess.run(['node','--check'],input=new,text=True,capture_output=True)
  assert r.returncode==0,(i,r.stderr)
assert len(changed)<=7,changed
assert "if(p.frozen)return toast('هذا المنتج مجمّد عن البيع والشراء." in s
assert 'function cartFrozenError(' in s
assert 'pos7SplashFloat' not in s
g=root.parent.parent/'build.gradle';v=g.read_text();assert v.count('-tools30-tools31')==1
g.write_text(v.replace('-tools30-tools31','-tools30-tools31-tools32'))
p.write_bytes(result)
Path('/tmp/unified1-tools32.sha').write_text(sha(result))
report={'baselineSha256':sha(raw),'releaseHtmlSha256':sha(result),'scripts':len(b.s),'changedScripts':changed,'syntax':'pass','splashMinMs':3000,'frozenProducts':'exclude from sale selection and quick-sale offers; preserve records','realAndroid':'not tested'}
Path('/tmp/tools32-verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
