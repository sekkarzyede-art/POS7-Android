from pathlib import Path
import hashlib,sys,subprocess
p=Path(sys.argv[1]); raw=p.read_bytes();h=raw.decode('utf-8');d=Path(__file__).parent
assert hashlib.sha256(raw).hexdigest()==Path('/tmp/unified1-tools20.sha').read_text(),'Exact reconstructed Tools20 required'
def replace(a,b):
 global h
 assert h.count(a)==1,(a[:120],h.count(a))
 h=h.replace(a,b,1)
def edit(id,pairs):
 global h
 tag='<script id="'+id+'">';assert h.count(tag)==1,id
 a,b=h.split(tag,1);s,c=b.split('</script>',1)
 for old,new in pairs:
  assert s.count(old)==1,(id,old[:100],s.count(old))
  s=s.replace(old,new,1)
 subprocess.run(['node','--check'],input=s,text=True,check=True)
 h=a+tag+s+'</script>'+c
edit('pos168-parallel-splash',[
 ('var started=performance.now(),ready=false,elapsed=false,done=false;','var started=performance.now(),ready=false,done=false;'),
 ('minimumMs:5000','minimumMs:0'),
 ('if(done||!ready||!elapsed)return;','if(done||!ready)return;'),
 ('done=true;','done=true;clearTimeout(labelTimer);'),
 ("setTimeout(function(){elapsed=true;var label=document.getElementById('pos168LoadingText');if(!ready&&label)label.hidden=false;finish();},5000);","var labelTimer=setTimeout(function(){var label=document.getElementById('pos168LoadingText');if(!ready&&label)label.hidden=false;},5000);")
])
replace('splashMinimumMs:finish.minimumMs||5000,','splashMinimumMs:finish.minimumMs??5000,')
edit('pos7-r322-native-state-storage',[
 ("var bridge=window.Pos7Android,active=false,cache=null,fault='',migrated=false;","var bridge=window.Pos7Android,active=false,cache=null,fault='',migrated=false;\nvar stockSnapshot=null,perf={snapshotHits:0,snapshotMisses:0,validatedWrites:0,successfulWrites:0,validationMs:0,nativeWriteMs:0};"),
 (" return true;\n}\nfunction status(){"," return Object.freeze({products:Object.freeze(parsed.products.map(function(p){return p&&typeof p==='object'?Object.freeze({id:p.id,barcode:p.barcode,stock:p.stock,stock_revision:p.stock_revision,stock_revision_untrusted:p.stock_revision_untrusted}):p}))});\n}\nfunction stockState(raw){if(active&&!fault&&stockSnapshot&&raw===cache){perf.snapshotHits++;return stockSnapshot;}perf.snapshotMisses++;return null;}\nfunction status(){"),
 ("   valid(current);","   stockSnapshot=valid(current);"),
 ("   valid(old);","   stockSnapshot=valid(old);"),
 ("   valid(next);\n    if(bridge.pos322WriteState(next)!==true)\n    throw Error('R322: فشل الحفظ في ملف أندرويد؛ بقيت النسخة السابقة سليمة');\n   cache=next;","   var t=performance.now(),candidate=valid(next);perf.validationMs+=performance.now()-t;perf.validatedWrites++;\n   t=performance.now();var written=bridge.pos322WriteState(next);perf.nativeWriteMs+=performance.now()-t;\n   if(written!==true)throw Error('R322: فشل الحفظ في ملف أندرويد؛ بقيت النسخة السابقة سليمة');\n   cache=next;stockSnapshot=candidate;perf.successfulWrites++;"),
 ("window.POS7_R322_NATIVE_STORE={status:status};\n})();","window.POS7_R322_NATIVE_STORE={status:status,stockState:stockState,perf:function(){return Object.assign({},perf)}};\n})();")
])
# Only replace the durable pre-image read in the existing revision function. All revision and accounting rules remain byte-for-byte unchanged.
replace("var oldState=null;\n  try{oldState=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}","var oldState=null;\n  try{var raw=localStorage.getItem(KEY);oldState=window.POS7_R322_NATIVE_STORE?.stockState?.(raw)||JSON.parse(raw||'null')}catch(e){}")
edit('r427-section-nav6',[
 ("const stats={renders:0,scans:0,rebuilds:0,scrollChecks:0};","const stats={renders:0,scans:0,rebuilds:0,scrollChecks:0,headingReads:0};"),
 ("function syncPosition(){","function findSectionIndex(entries,selected,top){\n let i=Math.max(0,entries.findIndex(e=>e.id===selected));\n const read=j=>{stats.headingReads++;return entries[j].heading.getBoundingClientRect().top};\n while(i>0&&read(i)>top)i--;\n while(i+1<entries.length&&read(i+1)<=top)i++;\n return i;\n}\nfunction syncPosition(){"),
 (" let id=entries[0].id;\n for(const e of entries){if(!e.heading.isConnected){schedule();return;}if(e.heading.getBoundingClientRect().top<=top)id=e.id;else break;}\n highlight(id,true);"," if(entries.some(e=>!e.heading.isConnected)){schedule();return;}\n highlight(entries[findSectionIndex(entries,selected,top)].id,true);")
])
# Wallpaper cache is presentation only; no alteration to local wallpaper persistence.
edit('r427-tools16-wallpaper',[
 ("refresh();if(old)URL.revokeObjectURL(old)}","refresh();if(old)URL.revokeObjectURL(old);root.r427Perf21Wallpaper?.set(blob)}")
])
replace("last:()=>history[history.length-1]||null};","last:()=>history[history.length-1]||null,summary:()=>history.map(e=>({kind:e.kind,edit:e.edit,mainTime:e.mainTime,paintTime:e.paintTime,status:e.status,parts:Object.fromEntries(Object.entries(e.parts).map(([k,v])=>[k,{ms:v.ms,count:v.count}]))}))};")
edit('pos7-r380-perf-diagnostics',[
 ("const VERSION='Tools7', MAX=250;","const VERSION='Tools21', MAX=250;"),
 ("make('h3','تشخيص الأداء المتقدم — R427');","make('h3','قياس الأداء الموحد — Tools21');"),
 ("make('p','قياس مؤقت دون تغيير الحسابات أو المزامنة. التقرير لا يتضمن بيانات العملاء أو الفواتير.');","make('p','قياس موحد للإقلاع والحفظ والضغط والتنقل والتمرير والذاكرة. لا يتضمن بيانات العملاء أو تفاصيل الفواتير. أرسل التقرير لمقارنة Tools20 وTools21.');"),
 ("lastReport={version:VERSION,device:'TAB2',","lastReport={version:VERSION,device:'TAB2',startup:window.r427Perf21Summary?.(),saveAttempts:window.pos185Diag?.summary?.()||[],nativeStore:window.POS7_R322_NATIVE_STORE?.perf?.()||null,wallpaper:window.r427Perf21Wallpaper?.stats?.()||null,")
])
tag='<script id="r427-tools16-wallpaper">';src=(d/'perf.js').read_text()
subprocess.run(['node','--check'],input=src,text=True,check=True)
replace(tag,'<script id="r427-tools21-perf">'+src+'</script>\n'+tag)
h+='\n<style id="r427-tools21-style">'+(d/'style.css').read_text()+'</style>\n'
old='485.7.229-r427-permissions-lab-unified1-themes1-tools1-layout1-art1-tools2-tools3-tools4-purchase1-tools5-tools6-tools7-tools8-tools9-tools10-tools11-tools12-tools13-tools14-tools15-tools16-tools17-tools18-tools19-tools20'
new=old+'-tools21'
assert h.count(old)==4,h.count(old);h=h.replace(old,new);p.write_bytes(h.encode('utf-8'))
g=p.parents[3]/'build.gradle';s=g.read_text();assert s.count(old)==1;g.write_text(s.replace(old,new))
Path('/tmp/unified1-tools21.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
print('PASS Tools21: readiness-only splash, durable stock projection, fewer scroll layout reads, bounded wallpaper cache, unified diagnostics')
