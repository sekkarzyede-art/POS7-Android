import sys,zipfile,struct,hashlib,re
from pathlib import Path
old,html,out=map(Path,sys.argv[1:4])
version=int(sys.argv[4])
assert hashlib.sha256(old.read_bytes()).hexdigest()=='5172c04019453465f5a4e3b8bb18d119e484fa07ff1366be130c1ec8c3333ce9'
assert version>2001901630 and version<=2100000000
before='42.33-STAGE12-SAFE-CMT-PERF-LAB'
after='42.34-STAGE12-SAFE-OPS-PERF-LAB'
assert len(before)==len(after)
def manifest(raw):
 b=bytearray(raw)
 u16=lambda p:struct.unpack_from('<H',b,p)[0]
 u32=lambda p:struct.unpack_from('<I',b,p)[0]
 assert u16(0)==3 and u32(4)==len(b)
 off=8;strings=[];offsets=[];changed=0
 while off<len(b):
  typ=u16(off);head=u16(off+2);size=u32(off+4)
  assert 8<=head<=size and off+size<=len(b)
  if typ==1:
   assert not strings and not (u32(off+16)&256) and u32(off+12)==0
   for i in range(u32(off+8)):
    p=off+u32(off+20)+u32(off+head+4*i);n=u16(p);assert n<32768
    strings.append(bytes(b[p+2:p+2+n*2]).decode('utf-16le'))
    offsets.append(p+2)
  if typ==0x102 and strings[u32(off+20)]=='manifest':
   first=u16(off+24);asz=u16(off+26);n=u16(off+28)
   found={}
   for i in range(n):
    a=off+16+first+i*asz;name=strings[u32(a+4)];rawindex=u32(a+8);kind=b[a+15];val=u32(a+16)
    if name=='versionCode':
     assert kind==0x10 and rawindex==0xffffffff and val==2001901630
     struct.pack_into('<I',b,a+16,version);found[name]=True
    elif name=='versionName':
     assert kind==3 and strings[val]==before and (rawindex==0xffffffff or rawindex==val)
     p=offsets[val];assert strings.count(before)==1
     enc=after.encode('utf-16le')
     b[p:p+len(enc)]=enc;found[name]=True
   assert set(found)=={'versionCode','versionName'}
   changed+=1
  off+=size
 assert changed==1 and len(b)==len(raw)
 return bytes(b)
def signature_entry(n):return re.fullmatch(r'META-INF/(MANIFEST\.MF|[^/]+\.(SF|RSA|DSA|EC))',n,re.I) is not None
with zipfile.ZipFile(old) as zi,zipfile.ZipFile(out,'w') as zo:
 assert zi.testzip() is None
 for i in zi.infolist():
  if signature_entry(i.filename):continue
  data=zi.read(i)
  if i.filename=='AndroidManifest.xml':data=manifest(data)
  elif i.filename=='assets/index.html':
   assert hashlib.sha256(data).hexdigest()=='83630ba3eba5bb2f2cb26d16a6a1fae304ddc2afb32067a01227c4b083a6d8dd'
   data=html.read_bytes()
  zo.writestr(i,data)
with zipfile.ZipFile(old) as zi,zipfile.ZipFile(out) as zo:
 assert zo.testzip() is None
 names={n for n in zi.namelist() if not signature_entry(n)}
 assert names==set(zo.namelist())
 assert all(zi.read(n)==zo.read(n) for n in names-{'AndroidManifest.xml','assets/index.html'})
print('PASS content-preserving APK repack; all native, resource, audio and other payload bytes equal')

