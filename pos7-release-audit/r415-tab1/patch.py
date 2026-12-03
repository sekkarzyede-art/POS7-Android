from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1]);raw=p.read_bytes();assert hashlib.sha256(raw).hexdigest()=='ef159297d2c95e508551948cb7ce8bb41e2437c2261887f89efbe93efcb4fd80'
s=raw.decode();base=Path(__file__).parent

def once(x,a,b):
 assert x.count(a)==1,(a[:120],x.count(a))
 return x.replace(a,b,1)
def script(id,fn):
 global s
 tag='<script id="'+id+'">';assert s.count(tag)==1,id
 a=s.index(tag)+len(tag);b=s.index('</script>',a);s=s[:a]+fn(s[a:b])+s[b:]

def books(x):
 x=once(x,'function render(){renderBook("receipt");renderBook("payment");if(activeBook){','function render(){if(activeBook){renderBook(activeBook);')
 x=once(x,'window.pos443OpenVoucherBook=function(kind){','window.pos443RefreshSelectedBook=function(kind){if(!ids[kind])return;activeBook=kind;render();window.pos415NormalizeBook?.();};\nwindow.pos443OpenVoucherBook=function(kind){')
 return once(x,'actions.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.id!=="pos443OpenReceipts"&&b.id!=="pos443OpenPayments")window.pos443CloseVoucherBooks()})','/* R415: selection is managed centrally, never by a generic button listener. */')
script('pos7-v443-receipt-payment-voucher-books',books)
script('pos712-report-engine',lambda x:once(x,'window.pos712Run=function(type){','window.pos712ResetSelection=function(){custom=null;window._pos712CurrentReport=null;};\n window.pos712Run=function(type){'))
script('pos740-voucher-report-show-document-ref',lambda x:once(x,'function apply(){normalizeBook(document.getElementById("pos443PaymentBook"))}','function apply(){normalizeBook(document.getElementById("pos443PaymentBook"))}\n  window.pos415NormalizeBook=apply;'))
script('pos7-v48564-report-dates-and-back',lambda x:once(x,'button.onclick=scrollToOptions;','button.onclick=()=>window.pos486BackToReportChoices();'))
script('pos391-privacy',lambda x:once(x,'window.pos713ClearReportCache?.();','window.pos713ClearReportCache?.();\n  window.pos415ResetReports?.();'))
s=s.replace('485.7.229-r412-tab1','485.7.229-r415-tab1').replace("VERSION='R412'","VERSION='R415'").replace('المتقدم — R412','المتقدم — R415')
s+='\n<script id="pos7-r415-report-lifecycle">\n'+(base/'lifecycle.js').read_text()+'\n</script>\n'
p.write_bytes(s.encode())
assert hashlib.sha256(p.read_bytes()).hexdigest()=='c6ceacb58228673622f916e58659c8694502d24a5e312d2dbbd0973adf276b02','Must match locally exercised HTML'
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';g.write_text(once(g.read_text(),'485.7.229-r412-tab1','485.7.229-r415-tab1'))
