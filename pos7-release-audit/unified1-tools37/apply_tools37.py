"""Tools37: reduce redundant home UI work; no persistence or accounting changes."""
from pathlib import Path
import hashlib,json,subprocess,sys
from html.parser import HTMLParser
root=Path(sys.argv[1]);p=root/'assets/index.html';raw=p.read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(raw)=='20c6a302fbbc2ac7219984670ef84663e84f480ebe8d785240c9a7588eae12cb',sha(raw)
s=raw.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
def scoped(id,changes):
 global s
 a=s.index('<script id="'+id+'">');b=s.index('</script>',a);t=s[a:b]
 for old,new in changes:
  assert t.count(old)==1,(id,old[:100],t.count(old));t=t.replace(old,new,1)
 s=s[:a]+t+s[b:]
once("legacy('customerDebt',fm(customerTotal)+' ل.ل');legacy('supplierDebt',fm(supplierTotal)+' ل.ل');","if(!pos23FinalCustomerDebtDepth&&!pos378HomeFinalDebtDepth)legacy('customerDebt',fm(customerTotal)+' ل.ل');if(!pos378HomeFinalDebtDepth)legacy('supplierDebt',fm(supplierTotal)+' ل.ل');")
once("set('homeCustomerDebt','لنا '+fm(customerTotal)+' ل.ل');set('homeSupplierDebt','علينا '+fm(supplierTotal)+' ل.ل');","if(!pos23FinalCustomerDebtDepth&&!pos378HomeFinalDebtDepth)set('homeCustomerDebt','لنا '+fm(customerTotal)+' ل.ل');if(!pos378HomeFinalDebtDepth)set('homeSupplierDebt','علينا '+fm(supplierTotal)+' ل.ل');")
once("let total=Object.entries(state.customers||{}).filter(([n])=>n!=='زبون نقدي').reduce((a,[,b])=>a+nv(b||0),0);\n    let e=document.getElementById('homeCustomerDebt');","if(pos23FinalCustomerDebtDepth||pos378HomeFinalDebtDepth)return r;\n    let total=Object.entries(state.customers||{}).filter(([n])=>n!=='زبون نقدي').reduce((a,[,b])=>a+nv(b||0),0);\n    let e=document.getElementById('homeCustomerDebt');")
once("set('homeCustomerDebt','لنا '+USD(ct));set('homeSupplierDebt','علينا '+USD(st));","if(!pos23FinalCustomerDebtDepth&&!pos378HomeFinalDebtDepth)set('homeCustomerDebt','لنا '+USD(ct));if(!pos378HomeFinalDebtDepth)set('homeSupplierDebt','علينا '+USD(st));")
once("e=document.getElementById('customerDebt');if(e)e.textContent=USD(ct);e=document.getElementById('supplierDebt');if(e)e.textContent=USD(st);return r","e=document.getElementById('customerDebt');if(e&&!pos23FinalCustomerDebtDepth&&!pos378HomeFinalDebtDepth)e.textContent=USD(ct);e=document.getElementById('supplierDebt');if(e&&!pos378HomeFinalDebtDepth)e.textContent=USD(st);return r")
scoped('r427-tools6-favorites',[
 ("const wait=50-(performance.now()-lastLayout)","const wait=120-(performance.now()-lastLayout)"),
 ("root.addEventListener('scroll',queueLayout,{passive:true});","root.addEventListener('scroll',queueLayout,{passive:true});"),
 ("if(a?.sessionId!==session||e.target?.closest?.('#r407Commands,#r420StaffActions'))schedule();","if(a?.sessionId!==session||(!manager(a)&&e.target?.closest?.('#r420StaffActions')))schedule();"),
 ("'data-r422-preview','src']","'data-r422-preview','src','class','data-command']"),
])
scoped('r427-section-nav6',[
 ("function onMutation(records){if(changed(records))schedule();}","""function onMutation(records){if(changed(records))schedule();}
function onSourceMutation(records){
 const relevant=records.filter(r=>{
  const t=r.target.nodeType===1?r.target:r.target.parentElement;
  if(!t)return true;
  if(r.type==='attributes')return !t.closest('button[data-command]')||t.matches('button[data-command],img')||r.attributeName==='hidden'||r.attributeName==='aria-hidden';
  if(t.closest('.r427-group-title'))return true;
  if(r.type==='characterData')return false;
  return [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('.r427-group,.r427-group-title,button[data-command],img')||n.querySelector('.r427-group,.r427-group-title,button[data-command],img')));
 });if(changed(relevant))schedule();
}"""),
 ("watcher=new MutationObserver(onMutation)","watcher=new MutationObserver(onSourceMutation)"),
 ("'disabled','class','src']","'disabled','class','src','data-command','data-staff-group']"),
 ("const wait=50-(performance.now()-lastPosition)","const wait=100-(performance.now()-lastPosition)"),
 ("if(a?.sessionId!==session||e.target?.closest?.('#r407Commands,#r420StaffActions'))schedule();","if(a?.sessionId!==session||(!admin(a)&&e.target?.closest?.('#r420StaffActions')))schedule();"),
])
assert s.count('-tools35-tools36')==4
s=s.replace('-tools35-tools36','-tools35-tools36-tools37')
class P(HTMLParser):
 def __init__(self):super().__init__();self.active=False;self.s=[];self.ids=[]
 def handle_starttag(self,t,a):
  if t=='script':self.active=True;self.s.append('');self.ids.append(dict(a).get('id'))
 def handle_endtag(self,t):
  if t=='script':self.active=False
 def handle_data(self,d):
  if self.active:self.s[-1]+=d
a=P();a.feed(raw.decode());b=P();b.feed(s);assert a.ids==b.ids and len(b.s)==416
changed=[]
for i,(old,new) in enumerate(zip(a.s,b.s)):
 if old.replace('-tools35-tools36','-tools35-tools36-tools37')!=new:
  changed.append((i,b.ids[i]));r=subprocess.run(['node','--check'],input=new,text=True,capture_output=True);assert r.returncode==0,(i,r.stderr)
assert len(changed)==5,changed
for k in ['pos7-r357-prospective-journal','pos7-r359-accounting','pos168-parallel-splash','pos7-r420-stage6f','r427-print-script','pos7-v396-customer-statement-date-range','pos7-r420-stage5']:
 i=a.ids.index(k);assert a.s[i]==b.s[i],k
result=s.encode()
assert sha(result)=='abdef410e613ab5173a30bdeed5be62da0e578fcf6a444d6921a1083482d01c3',sha(result)
g=root.parent.parent/'build.gradle';v=g.read_text();assert v.count('-tools35-tools36')==1
g.write_text(v.replace('-tools35-tools36','-tools35-tools36-tools37'));p.write_bytes(result)
Path('/tmp/unified1-tools37.sha').write_text(sha(result))
report={'baselineSha256':sha(raw),'releaseHtmlSha256':sha(result),'changedScripts':changed,'syntax':'pass','accountingAndStorageUnchanged':True,'balanceCalculationUnchanged':True,'splashUnchanged':True,'realAndroidPerformance':'not measured'}
Path('/tmp/tools37-verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
