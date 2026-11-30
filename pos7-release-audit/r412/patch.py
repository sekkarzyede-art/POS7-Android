from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();assert 'pos7-r412-payment-dates' not in s
s=s.replace('485.7.229-r406-tab1','485.7.229-r412-tab1').replace("VERSION='R406'","VERSION='R412'").replace('المتقدم — R406','المتقدم — R412')
s+='\n<script id="pos7-r412-payment-dates">\n'+(Path(__file__).parent/'dates.js').read_text()+'\n</script>\n';p.write_text(s)
if len(sys.argv)>2:
 g=p.parents[3]/'build.gradle';g.write_text(g.read_text().replace('485.7.229-r406-tab1','485.7.229-r412-tab1'))
