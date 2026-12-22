from pathlib import Path
import sys,hashlib
p=Path(sys.argv[1])
here=Path(__file__).parent
s=p.read_text()
def once(old,new):
 global s
 assert s.count(old)==1,(s.count(old),old[:100])
 s=s.replace(old,new,1)
once("['3210','توزيعات وسلف أرباح الشركاء','equity'],","['3210','توزيعات وسلف أرباح الشركاء','equity'],['3220','زكاة المال – سحوبات حقوق الملكية','equity'],")
once("['r423CustomerBalance','رصيد عميل','👤$',customerCard]];","['r423CustomerBalance','رصيد عميل','👤$',customerCard],['r423Zakat','زكاة المال','🤲💰',()=>window.pos7ZakatQuick()]];")
# Restrict icon to same manager account as the detailed panel.
once("if(id==='r423Capital')bindCapitalPreview(b);","if(id==='r423Capital')bindCapitalPreview(b);if(id==='r423Zakat'){b.hidden=window.v250CurrentActor?.()?.userId!=='USR-SUPER-1';b.dataset.zakatManager='1';}")
# Use existing manager-only permissions dynamically; no timers beyond the 3-second value.
# Remove initial hidden flag: the existing command-policy engine hides by reports, while the click handler verifies manager.
once("b.hidden=window.v250CurrentActor?.()?.userId!=='USR-SUPER-1';b.dataset.zakatManager='1';","b.dataset.zakatManager='1';")
once("badge.textContent='42.9';badge.setAttribute('aria-label','إصدار البرنامج 42.9 (مرشح دمج الصلاحيات)');","badge.textContent='42.10';badge.setAttribute('aria-label','إصدار البرنامج 42.10 — زكاة المال');")
once('42.9 — OFFLINE TEST','42.10 — OFFLINE TEST')
assert s.count('42.9-RC10-ACCOUNTING-LAB')==2
s=s.replace('42.9-RC10-ACCOUNTING-LAB','42.10-STAGE12-ZAKAT-LAB')
js=(here/'zakat.js').read_text();css=(here/'zakat.css').read_text()
assert '</script>' not in js.lower() and '</style>' not in css.lower()
s+='\n<style id="pos7-zakat-style">\n'+css+'\n</style>\n<script id="pos7-zakat-module">\n'+js+'\n</script>\n'
p.write_text(s)
print('Zakat + pending fixes SHA256:',hashlib.sha256(p.read_bytes()).hexdigest())
