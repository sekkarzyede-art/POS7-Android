from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);s=p.read_text()
assert s.count('id="pos7-r410-commands"')==1 and 'id="pos7-r411-commands"' not in s
def replace(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b,1)
for a,b in [('485.7.229-r410-tab2','485.7.229-r411-tab2'),("VERSION='R410'","VERSION='R411'"),('المتقدم — R410','المتقدم — R411')]:replace(a,b)
# Expose the original product search and selector refresh without duplicating business logic.
replace('window.pos407MountCommands=mount;',"window.pos411OpenPhotoSearch=()=>search('pos205-file','اختيار صنف لإضافة صورة');\nwindow.pos407MountCommands=mount;")
replace("requestAnimationFrame(()=>{input.scrollIntoView({block:'center'});input.focus();input.select?.();});","requestAnimationFrame(()=>{if(field==='pos205-file'){document.getElementById('pos205-image-field')?.scrollIntoView({block:'center'});input.focus({preventScroll:true});return;}input.scrollIntoView({block:'center'});input.focus();input.select?.();});")
replace('window.pos712Run=function(type){','window.pos411RefreshReportSelectors=refreshSelectorsIfNeeded;\n window.pos712Run=function(type){')
# Do not let the original delayed accountant auto-focus steal focus from report shortcuts.
replace("if(q&&document.getElementById('queries')?.classList.contains('active'))q.focus({preventScroll:true})","if(q&&!window.pos411SkipAccountantFocus&&document.getElementById('queries')?.classList.contains('active'))q.focus({preventScroll:true})")
# Print only the selected result, including when a previous movement preview still exists.
replace('if(current&&box&&box.innerHTML.trim()&&!String(window._pos712CurrentReport?.type||"").startsWith("profit-period-"))','if(current&&box&&box.innerHTML.trim()&&window.pos411ReportTarget==="movement")')
for token in ['pos205-image-field','pos205-file','pos712ProfitSupplier','pos712ProfitCustomer','pos712ProfitProduct','pos712ProfitCategory','pos712InvoiceNumber','pos713-comparisons','pos742ProductMovementResult','pos742RunProductMovement','profit-period-month','id="reportFrom"','id="reportsHub"']:
    assert token in s,token
s+='\n<style>#r411Row{border-top:1px solid #dce4ec;margin-top:8px;padding-top:12px!important}#queries #reportsHub,#queries #pos742ProductMovementResult,#queries .pos713-comparisons,#queries input[type=search]{scroll-margin-top:18px}</style>\n<script id="pos7-r411-commands">\n'+(Path(__file__).parent/'row.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
    g=p.parents[3]/'build.gradle';raw=g.read_text()
    old="versionName '485.7.229-r410-tab2'"
    assert raw.count(old)==1
    g.write_text(raw.replace(old,"versionName '485.7.229-r411-tab2'",1))
    Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
