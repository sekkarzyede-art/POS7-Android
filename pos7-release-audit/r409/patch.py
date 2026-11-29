from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1]);s=p.read_text()
assert s.count('id="pos7-r408-commands"')==1 and 'id="pos7-r409-commands"' not in s
for old,new in [('485.7.229-r408-tab2','485.7.229-r409-tab2'),("VERSION='R408'","VERSION='R409'"),('المتقدم — R408','المتقدم — R409')]:
    assert s.count(old)==1,old
    s=s.replace(old,new,1)
# Reuse the original cash-statement data query; existing calls without an override remain identical.
old='function cashStmtData(){cashStmtInitDates();'
assert s.count(old)==1
s=s.replace(old,'function cashStmtData(accountOverride){cashStmtInitDates();',1)
old='accounts=cashStmtAccounts();var from=new Date(f+'
assert s.count(old)==1
s=s.replace(old,'accounts=accountOverride||cashStmtAccounts();var from=new Date(f+',1)
for token in ['pos286InitCashReport','cashAdjustAccount','pos222RemitCashiers','mcFrom','pos385NewRate','pos7InvReportInit','function printCashStatement()','function mcEqUSD(']:
    assert token in s,token
s+='\n<style>#r409Row{border-top:1px solid #dce4ec;margin-top:8px;padding-top:12px!important}</style>\n<script id="pos7-r409-commands">\n'+(Path(__file__).parent/'row.js').read_text()+'\n</script>\n'
p.write_text(s)
if len(sys.argv)>2:
    g=p.parents[3]/'build.gradle';raw=g.read_text()
    old="versionName '485.7.229-r408-tab2'"
    assert raw.count(old)==1
    g.write_text(raw.replace(old,"versionName '485.7.229-r409-tab2'",1))
    Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
