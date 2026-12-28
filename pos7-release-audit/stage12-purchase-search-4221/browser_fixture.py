"""Generate a Chromium fixture from the real purchase-picker HTML and stylesheet cascade.
Run: chromium --headless --no-sandbox --disable-dev-shm-usage --virtual-time-budget=3000 --dump-dom file:///tmp/purchase-search.html
Require: <body data-test-result="pass">.
"""
import sys,re
from pathlib import Path
from html.parser import HTMLParser
class Styles(HTMLParser):
    def __init__(self):super().__init__();self.instyle=False;self.styles=[]
    def handle_starttag(self,t,a):
        if t=='style':self.instyle=True;self.styles.append('')
    def handle_endtag(self,t):
        if t=='style':self.instyle=False
    def handle_data(self,d):
        if self.instyle:self.styles[-1]+=d
s=Path(sys.argv[1]).read_text()
p=Styles();p.feed(s)
a=s.index('<aside class="sale-picker-pane">',s.index('<section id="purchase"'))
b=s.index('</aside>',a)+len('</aside>')
aside=s[a:b]
css='\n'.join('<style>'+x+'</style>' for x in p.styles if '.sale-picker' in x or '#pSearch' in x or '#purchase' in x or '.sale-name-suggestions' in x or '.search' in x)
out='''<!doctype html><html dir="rtl"><head><meta charset="utf-8">'''+css+'''
<style>
body{margin:0!important;padding:0!important;overflow:hidden!important}
#fixture{position:relative!important;display:block!important;overflow:hidden!important;margin:12px!important;width:280px!important}
#purchase.page{position:relative!important;display:block!important;height:auto!important;overflow:visible!important}
#purchase .sale-picker-pane{height:var(--test-height,540px)!important;width:100%!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}
</style></head><body data-test-result="pending"><div id="fixture"><section id="purchase" class="page tablet-sale-page r419-ready">'''+aside+'''
</section></div><script>
const input=document.getElementById('pSearch'),wrap=document.getElementById('purchasePickerWrap'),results=document.getElementById('purchasePickerResults'),pane=wrap.parentElement;
function beep(){} function handlePurchasePickerEnter(){}
function renderPurchasePicker(){
 results.replaceChildren();
 for(let n=0;n<35;n++){
  const d=document.createElement('div');d.className='sale-name-suggestion';
  d.textContent=input.value+' — صنف تجريبي '+n+' / باركود 12345678912 / متوفر 8 / تكلفة 3.5';
  d.style.minHeight='65px';results.append(d);
 }
}
function check(height,query){
 pane.style.setProperty('--test-height',height+'px');
 input.focus();input.value=query;input.dispatchEvent(new Event('input',{bubbles:true}));wrap.scrollTop=0;
 const field=input.getBoundingClientRect(),list=wrap.getBoundingClientRect(),container=pane.getBoundingClientRect();
 if(input.value!==query||document.activeElement!==input||field.height<43||list.top<field.bottom+1||field.bottom>container.bottom||list.height<=0)throw Error('field/list overlap: '+JSON.stringify({height,field:field.toJSON(),list:list.toJSON()}));
 if(wrap.scrollHeight<=wrap.clientHeight)throw Error('results are not independently scrollable');
 wrap.scrollTop=90;
 if(wrap.scrollTop<1||Math.abs(input.getBoundingClientRect().top-field.top)>1||input.value!==query)throw Error('scroll displaced field');
}
try{check(540,'م');check(300,'مت');check(125,'مترو');document.body.dataset.testResult='pass';}catch(e){document.body.dataset.testResult='fail';document.body.dataset.error=e.message;}
</script></body></html>'''
Path(sys.argv[2]).write_text(out)
