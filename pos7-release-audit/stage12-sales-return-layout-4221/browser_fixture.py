"""Build a standalone real-WebView layout regression fixture using actual return UI and CSS."""
import sys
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
css='\n'.join('<style>'+x+'</style>' for x in p.styles if 'r364Dialog' in x or '.sale-row' in x or '.sale-picker-pane' in x or '.primary' in x or '.soft' in x or 'r429-theme' in x)
js=s.split('<script id="pos7-r365-return-cards">')[1].split('</script>')[0]
fixture="""<!doctype html><html dir="rtl"><head><meta charset="utf-8">"""+css+"""</head><body data-test-result="pending">
<script>
const items=Array.from({length:28},(_,i)=>({id:i+1,productId:i+1,barcode:String(100001+i),name:'مترو صنف '+(i+1),qty:5,price:3+i/10}));
const state={sales:[{id:'a',number:'SAL-1',customer:'أحمد CL',date:'2026-12-27T12:00:00Z',items},{id:'b',number:'SAL-2',customer:'أحمد CL',date:'2026-12-26T12:00:00Z',items:[{...items[0],price:2}]},{id:'c',number:'SAL-3',customer:'أحمد CL',date:'2026-12-25T12:00:00Z',items:[{...items[0],price:1}]}],purchases:[],products:[],salesReturns:[],fxRate:90000};
const MC_ACCOUNTS={main_usd:'الصندوق الكبير',cashier_usd:'الكاشير'};
window.v250Can=()=>true;window.toast=()=>{};window.POS7R365={price:(s,i,l)=>l.price,quantities:(s,i)=>i.items.map(x=>x.qty),plan:(s,cart)=>({groups:[{invoice:cart[0].invoice,total:cart.reduce((n,z)=>n+Math.round(z.price*z.qty*100),0),mode:'credit',rc7Before:0,rc7After:0,debt:0,amountOriginal:0,credit:0}],stock:[]})};window.confirm=()=>true;
</script><script>"""+js+"""</script><script>
const q=s=>document.querySelector(s),details=()=>q('.r4221-return-basket'),pick=()=>q('.r4221-return-results');
function click(label,root=document){const n=[...root.querySelectorAll('button')].find(b=>b.textContent===label);if(!n)throw Error('missing '+label);n.click();}
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
function verifyGeometry(){
 const input=q('.r4221-return-search input'),list=pick(),picker=q('.r4221-return-picker'),cart=q('.r4221-return-invoice');
 const a=input.getBoundingClientRect(),b=list.getBoundingClientRect(),l=picker.getBoundingClientRect(),r=cart.getBoundingClientRect();
 assert(a.height>=40&&b.top>=a.bottom&&b.height>0,'search field is overlapped or clipped: '+JSON.stringify({input:a.toJSON(),list:b.toJSON(),picker:l.toJSON(),cart:r.toJSON(),dialog:q('#r364Dialog').getBoundingClientRect().toJSON(),grid:q('.r4221-return-grid').getBoundingClientRect().toJSON()}));
 assert(l.right<=r.left+1,'picker/cart are not beside each other');
 assert(list.scrollHeight>list.clientHeight,'results should scroll independently');
 const value=input.value;list.scrollTop=80;assert(list.scrollTop>0&&input.value===value&&Math.abs(input.getBoundingClientRect().top-a.top)<1,'scroll moved the query');
}
(async()=>{try{
 window.pos7R364OpenReturns(true);
 const party=q('#r368PartySearch');party.value='أح';party.dispatchEvent(new Event('input',{bubbles:true}));click('أحمد CL',q('#r368PartyMatches'));
 const scope=q('#r42ReturnInvoiceScope');scope.value='3';scope.dispatchEvent(new Event('change',{bubbles:true}));
 const input=q('.r4221-return-search input');input.value='مت';input.dispatchEvent(new Event('input',{bubbles:true}));
 await new Promise(resolve=>setTimeout(resolve,150));verifyGeometry();
 const first=pick().querySelector('button.r4221-return-item');first.click();
 assert(details().querySelectorAll('.r4221-return-row').length===1,'cart not populated');
 const row=details().querySelector('.r4221-return-row');assert(row.textContent.includes('$3.00'),'original price missing');
 const qty=row.querySelector('input[aria-label="كمية المرتجع"]');qty.value='3';qty.dispatchEvent(new Event('change',{bubbles:true}));
 assert(q('.r4221-return-summary').textContent.includes('$9.00'),'cart summary wrong');
 click('حاسب');assert(!q('.r4221-return-settlement').hidden&&details().hidden,'settlement did not open');
 click('عودة للسلة');assert(q('.r4221-return-settlement').hidden&&!details().hidden,'cart did not reappear');
 document.body.dataset.testResult='pass';
}catch(e){document.body.dataset.testResult='fail';document.body.dataset.error=e.message;}})();
</script></body></html>"""
Path(sys.argv[2]).write_text(fixture)
