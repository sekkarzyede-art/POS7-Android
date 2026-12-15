from pathlib import Path
import hashlib,json,re,subprocess,sys,tempfile
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='5df224a77fef409130d47b0766fad1e4ec8ec270085ab9de3e8122e894f67efa','Exact RC5 gift candidate required'
h=raw.decode('utf-8')
spec=json.loads(Path('tab2-v42.9/rc6-payment-and-cancellation.json').read_text())
for a,b in spec['ops']:
    assert h.count(a)==1,(a[:180],h.count(a))
    h=h.replace(a,b,1)
# Preserve version identity and the isolated RC4/RC5 application ID.
assert '42.9-RC5-GIFT-LAB' in h
h=h.replace('42.9-RC5-GIFT-LAB','42.9-RC6-PAYMENT-LAB')
h+='\n<script id="rc6-payment-cancellation-ui">\n'+spec['js']+'\n</script>\n'
with tempfile.TemporaryDirectory() as d:
    q=Path(d)/'check.js';count=0
    for script in re.findall(r'<script\b[^>]*>(.*?)</script\s*>',h,flags=re.S|re.I):
        if script.strip():
            q.write_text(script)
            subprocess.run(['node','--check',str(q)],check=True)
            count+=1
    print('Inline scripts checked:',count)
    start=h.index('let done=false,confirming=false;function save(full)')
    end=h.index("btn(actions,k==='customer'?'قبض دفعة'",start)
    (Path(d)/'quick.js').write_text(h[start:end])
    (Path(d)/'cancel.js').write_text(spec['js'])
    subprocess.run(['node','tab2-v42.9/test_rc6_payment.cjs',str(Path(d)/'quick.js'),str(Path(d)/'cancel.js')],check=True)
p.write_bytes(h.encode('utf-8'))
print('RC6 exact merged candidate SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
