from pathlib import Path
import sys,hashlib,json,base64
p=Path(sys.argv[1]);raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='33aa7efa880b7519db16855ca8561aa8d650fe6f2e1ffd0048c07532e80acdfd'
s=raw.decode();d=Path(__file__).parent
for a,b in [('485.7.229-r424-tab2','485.7.229-r425-tab2'),("VERSION='R424'","VERSION='R425'"),('المتقدم — R424','المتقدم — R425')]:
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
anchor='function positionHeaderDueButton(){'
assert s.count(anchor)==1
s=s.replace(anchor,anchor+"return;/* R425: header bell moved to due-date card. */",1)
expected={'header.css':'a5060afdae95d8af6e594e2ca322198409f0515be40b8ae14f3bf809d9a58c62','header.js':'d4b941095019073151840c9d1adf4e5037929f9ae19db8b4d0a2bcc2208aded2'}
for name,sha in expected.items():assert hashlib.sha256((d/name).read_bytes()).hexdigest()==sha,name
s+='\n<style id="pos7-r425-header-style">\n'+(d/'header.css').read_text()+'\n</style>\n<script id="pos7-r425-header-art">\n'+(d/'header.js').read_text()+'\n</script>\n'
p.write_text(s)
assert hashlib.sha256(p.read_bytes()).hexdigest()=='b680976028c1aa58b3261238bb83c76c3b192183f9babdd2cfca200507db15b3'
hashes={
 'customerBalancesPrint.webp':'f1a6ac53e2d5305dcfbb57108d687d5e4f6f6258e04abcf991ec7b3e2e8a31b9',
 'dailyCashPrint.webp':'b170b81d2ef841cf5b37a363b0df672174f6ecc67b55efea515ed7904a7e6e5b',
 'header.webp':'8adad2953b18bad9c0abe72fc94a0ed2d64a1574308915e649b86a4e76535e39',
 'r423Capital.webp':'bc0f6383b1e40497f8863b9987081a39d6f597a3ab8bb58af4da7658fdd5e445',
 'r423CustomerBalance.webp':'851f60e69004fb4b2f29e1480be38b4b590ae6416c4d7ae83ba0702d48b0bb9d',
 'r423Dormant.webp':'eaa11b69272512d53b780bb2cd815417593afd42543e85c31a0deca2f58a5503',
 'r423Inventory.webp':'aaaec8073b3a1940606612366d5d289cb79b16fc5c0ef2c179439d7119766d9f',
 'r423SalesDay.webp':'10860d601cdfbbb95718d1c2643e0e44338eabef2a3bcf654205122fb341e584',
 'r423SalesMonth.webp':'046c8cfb3b83fc34dc8e6404ee6eaa1e0db5a9607b5fe8b750c64bd15b2b12b7',
 'supplierBalancesPrint.webp':'e6eb5597c50d2455bfae23ecf98eeaafec742ee8d35213a41bb764fc54a3441f'}
assets=json.loads((d/'assets.json').read_text());assert set(assets)==set(hashes)
dest=p.parent/'r425-art';dest.mkdir(exist_ok=True)
for name,encoded in assets.items():
 data=base64.b64decode(encoded,validate=True);assert hashlib.sha256(data).hexdigest()==hashes[name],name
 assert data[:4]==b'RIFF' and data[8:12]==b'WEBP';(dest/name).write_bytes(data)
assert sum(f.stat().st_size for f in dest.glob('*.webp'))==116038
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';v=g.read_text();a="versionName '485.7.229-r424-tab2'";assert v.count(a)==1;g.write_text(v.replace(a,"versionName '485.7.229-r425-tab2'"));Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
