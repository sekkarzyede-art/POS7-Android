from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);s=p.read_text();assert 'id="pos7-r408-commands"' not in s
s=s.replace('485.7.229-r407-tab2','485.7.229-r408-tab2').replace("VERSION='R407'","VERSION='R408'").replace('المتقدم — R407','المتقدم — R408')
s+='\n<style>#r408Row{border-top:1px solid #dce4ec;margin-top:8px;padding-top:12px!important}.r408-party{width:min(92vw,520px);max-height:80vh;overflow:auto;border:1px solid #b6cce2;border-radius:14px;background:white;color:#142d50;padding:16px}.r408-party::backdrop{background:#0008}.r408-party>button{float:left}.r408-party input{width:100%;box-sizing:border-box;margin:14px 0;min-height:44px}.r408-party>div{display:grid;gap:6px}.r408-party>div button{text-align:right;min-height:44px}.r408-party>p{font-size:20px;font-weight:bold}</style>\n<script id="pos7-r408-commands">\n'+(Path(__file__).parent/'row.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';g.write_text(g.read_text().replace('485.7.229-r407-tab2','485.7.229-r408-tab2'));Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
