from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);h=p.read_text();d=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='db06faf555e0aaabd8251b4eb004948b50f0da19141f61760921caf675126b88','Exact signed Tools11 required'
anchor='<b>💱 تصريف من صندوق إلى صندوق</b>'
assert h.count(anchor)==1
h=h.replace(anchor,anchor+(d/'card.html').read_text(),1)
src=(d/'card.js').read_text()
subprocess.run(['node','--check'],input=src,text=True,check=True)
h+='\n<style id="r427-tools12-card-style">#r427CardTransfer12[hidden]{display:none!important}#r427CardTransfer12 .row2>button{white-space:normal;min-width:0;min-height:48px;line-height:1.4}</style>\n<script id="r427-tools12-card-transfer">'+src+'</script>\n'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9-tools10-tools11'
new=old+'-tools12'
assert h.count(old)==4
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools12.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS Tools12: card/cash transfer shortcuts reuse guarded R361 transaction; exact Tools11 baseline')
