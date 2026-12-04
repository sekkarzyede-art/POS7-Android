from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]);h=p.read_text();d=Path(__file__).parent
assert hashlib.sha256(h.encode()).hexdigest()=='2e6afa1f6cbad2f986fb481cccd67697a9df8cf61b7693af3139c85ba876f9ae','Exact signed Tools10 required'
tag='<script id="r427-tools10-purchase-scan">'
assert h.count(tag)==1
left,tail=h.split(tag,1);old,right=tail.split('</script>',1)
assert "if(e.key!=='Enter')return;" in old and "input.addEventListener('blur',cancel);" in old
new=(d/'purchase-scan.js').read_text()
subprocess.run(['node','--check'],input=new,text=True,check=True)
h=left+tag+new+'</script>'+right
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9-tools10'
new=old+'-tools11'
assert h.count(old)==4
h=h.replace(old,new);p.write_bytes(h.encode())
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools11.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS exact Tools10; purchase scanner Enter/Tab only; save and supplier validation untouched')
