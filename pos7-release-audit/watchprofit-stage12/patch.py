from pathlib import Path
from xml.etree import ElementTree as ET
import hashlib,re,shutil
ROOT=Path('r305-android/tab2/POS7_Tablet')
HERE=Path(__file__).parent
APP=ROOT/'app'
HTML=APP/'src/main/assets/index.html'
BASE='86540c4227a080c339426e51014001876d6d10e94144021dfa1dccc44efa32ca'
raw=HTML.read_bytes()
assert hashlib.sha256(raw).hexdigest()==BASE
add=(HERE/'lab/publisher.js').read_bytes()
assert b'</script>' not in add and b'fetch(' not in add and b'XMLHttpRequest(' not in add
result=raw+b'\n<script id="pos7-stage12-watch-profit-only">\n'+add+b'\n</script>\n'
HTML.write_bytes(result)
source=APP/'src/main/java/com/sokkarzeyedeh/pos7'
java=source/'MainActivity.java'
j=java.read_text()
m=list(re.finditer(r'webView\.addJavascriptInterface\([^\n]+,\s*"Pos7Android"\);',j))
assert len(m)==1
j=j[:m[0].end()]+'\n        webView.addJavascriptInterface(new Pos7WatchRelayBridge(this), "Pos7WatchRelay");'+j[m[0].end():]
java.write_text(j)
shutil.copyfile(HERE/'lab/Pos7WatchRelayBridge.java',source/'Pos7WatchRelayBridge.java')
g=APP/'build.gradle'
v=g.read_text()
assert v.count("versionName '42.9-STAGE12-LAB'")==1
g.write_text(v.replace("versionName '42.9-STAGE12-LAB'","versionName '42.9-STAGE12-WATCH-FINANCE-LAB'"))
p=APP/'src/main/AndroidManifest.xml'
a='{http://schemas.android.com/apk/res/android}';t='{http://schemas.android.com/tools}'
ET.register_namespace('android','http://schemas.android.com/apk/res/android')
ET.register_namespace('tools','http://schemas.android.com/tools')
tree=ET.parse(p);root=tree.getroot()
internet=[x for x in root if x.tag.startswith('uses-permission') and x.get(a+'name')=='android.permission.INTERNET']
assert len(internet)==1 and internet[0].get(t+'node')=='remove'
# Keep original offline property; permit local IPC only.
ET.SubElement(root,'uses-permission',{a+'name':'com.sokkarzeyedeh.pos7.watchrelay.PUBLISH'})
queries=root.find('queries')
if queries is None:
    queries=ET.Element('queries');root.insert(0,queries)
ET.SubElement(queries,'provider',{a+'authorities':'com.sokkarzeyedeh.pos7.watchrelay.profit'})
tree.write(p,encoding='utf-8',xml_declaration=True)
assert not (ROOT/'watchrelay').exists()
shutil.copytree(HERE/'relay',ROOT/'watchrelay')
s=ROOT/'settings.gradle';s.write_text(s.read_text()+"\ninclude ':watchrelay'\n")
Path('/tmp/unified1-tools39.sha').write_text(hashlib.sha256(result).hexdigest())
print('APP exact Stage12 bytes preserved; added local adapter; offline internet removal preserved')
