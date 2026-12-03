from pathlib import Path
import hashlib,sys,json,shutil,re
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='ce50b438f4344fc948140828ac4cde8d7b6a471212749226dfb5d5a267b9d49d','Exact delivered Layout1 required'
s=raw.decode('utf-8');base=Path(__file__).parent
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1';new=old+'-art1'
assert s.count(old)==3
assert 'id="r427-art1-large-icons"' not in s
dest=p.parent/'r427-large-icons';assert not dest.exists();dest.mkdir()
m=json.loads((base/'manifest.json').read_text())
assert len(m)==9
for key,v in m.items():
 data=(base/'images'/f'{key}.webp').read_bytes()
 assert len(data)==v['bytes'] and hashlib.sha256(data).hexdigest()==v['sha256'],key
 assert data[:4]==b'RIFF' and data[8:12]==b'WEBP',key
 (dest/f'{key}.webp').write_bytes(data)
updated=s.replace(old,new)+'\n<style id="r427-art1-large-icons">\n'+(base/'art1.css').read_text()+'</style>\n'
# All executable scripts are byte-for-byte unchanged except the existing version label.
a=re.findall(r'<script\b[^>]*>.*?</script>',s,re.S)
b=re.findall(r'<script\b[^>]*>.*?</script>',updated,re.S)
assert [x.replace(old,new) for x in a]==b
p.write_bytes(updated.encode('utf-8'))
g=p.parents[3]/'build.gradle'
v=g.read_text();assert v.count(old)==1;g.write_text(v.replace(old,new))
assert 'com.sokkarzeyedeh.pos7.permissionslab427' in g.read_text()
Path('/tmp/unified1-art1.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS: exact Layout1 input, nine verified images, no executable code changes beyond version identifier.')
