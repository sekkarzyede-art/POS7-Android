from pathlib import Path
import hashlib,re,sys
D=Path(__file__).parent
OLD='42.29-STAGE12-PACK-SIZESXXX-LAB'
NEW='42.30-STAGE12-GIFTS-RETURNS-LAB'
assert len(OLD)==len(NEW),(len(OLD),len(NEW))
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()=='7261dd8b6cf345e170ee8d6ba392eec59d655ea96f13994fe27a2e6a172900b3'
s=raw.decode()
def once(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a))
 return s.replace(a,b,1)
def script(id,fn):
 global s
 pattern=r'(<script id="'+re.escape(id)+r'">)([\s\S]*?)(</script>)'
 s,n=re.subn(pattern,lambda m:m[1]+fn(m[2])+m[3],s);assert n==1,(id,n)
def helper(js):
 js=once(js,'const packOptions=[4,6,8,10,12,14,18,24,48];','const packOptions=[4,6,12];')
 # Keep a selected historical/custom size visible; do not expand presets with saved arbitrary sizes.
 js=once(js,' if(boxSizeOK(saved))sizes.add(saved);','')
 js=once(js,"option(value(n),n+' علبة'+(n===saved?' (محفوظ)':''));","option(value(n),String(n));")
 js=once(js,"option('custom','عدد مخصص…');","option('custom','عدد مخصص…');")
 js=js.replace("+' صندوق × '+","+' ص × '+")
 # Current source gift row can be split directly, with explicit paid/free quantities and price.
 js,n=re.subn(r'function editGift\(x\)\{[\s\S]*?(?=\nfunction purchaseDraw)',lambda _: (D/'gift.js').read_text().rstrip(),js);assert n==1
 js=once(js,"g.textContent=m.gift?'🎁 هدية مجانية':'🎁 هدية';","g.textContent=m.gift?'🎁 مجاني — تقسيم':'🎁 مدفوع / مجاني';")
 return js
script('pos4225-helpers',helper)
def returns(js):
 js,n=re.subn(r'function linePrice\(sale,inv,line\)\{[\s\S]*?(?=\nfunction opening)',lambda _: (D/'returns.js').read_text().rstrip(),js);assert n==1
 js=once(js,'const grouped=new Map(),stock=new Map();','const grouped=new Map(),stock=new Map(),plannedByInvoice=new Map();')
 js=once(js,'const value=cents(unit*(already+qty))-cents(unit*already);','''let planned=plannedByInvoice.get(inv);if(!planned){planned=new Map();plannedByInvoice.set(inv,planned);}
  const earlier=planned.get(item.index)||0;
  const value=returnValue(sale,inv,item.index,qty,already,earlier);planned.set(item.index,earlier+qty);''')
 # Existing purchase accounting uses return total for supplier and inventory credit.
 # Respect original final net line cost in stock movement metadata.
 js=once(js,'const p=product(line),unit=linePrice(sale,inv,line),cost=usd(inv,line.cost);','const p=product(line),unit=linePrice(sale,inv,line),cost=sale?usd(inv,line.cost):unit;')
 return js
script('pos7-r365-returns-engine',returns)
def cards(js):
 js=once(js,"node(pick,'strong',source.line.name??source.line.product??source.line.barcode??'صنف');","node(pick,'strong',(source.line.name??source.line.product??source.line.barcode??'صنف')+(source.line.pos4225Line?.gift?' — مجاني':source.line.pos4225Line?.discount?' — حسم '+source.line.pos4225Line.discount+'%':''));")
 js=once(js,"(sale?' / سعر البيع الأصلي':' / سعر الشراء الأصلي')","(sale?' / سعر البيع الصافي':' / سعر الشراء الصافي بعد الحسم وTVA')")
 return js
script('pos7-r365-return-cards',cards)
def printing(js):
 js=once(js,"function read(){","function receiptSize(v,kind){const n={small:1,medium:2,large:3,'1':1,'2':2,'3':3,'4':4,'5':5}[v]||2;return ({level:[1,2,3,4,5],preview:[12,14,18,21,24],html:[11,13,16,19,22],raster:[20,24,30,35,40]})[kind][n-1];}\nfunction read(){")
 js=once(js,"el('pos408FontSize').value=settings.fontSize;","el('pos408FontSize').value=String(receiptSize(settings.fontSize,'level'));")
 js=once(js,"s.fontSize==='small'?'12px':s.fontSize==='large'?'18px':'14px'","receiptSize(s.fontSize,'preview')+'px'")
 js=once(js,"s.fontSize==='small'?11:s.fontSize==='large'?16:13","receiptSize(s.fontSize,'html')")
 # Retain previous size behavior for non-invoice reports; invoice raster and HTML both use five levels.
 needle="fs=s.fontSize==='small'?20:s.fontSize==='large'?30:24"
 assert js.count(needle)==2
 js=js.replace(needle,"fs=receiptSize(s.fontSize,'raster')",1)
 # Existing voucher/report levels remain equivalent for old settings and respect newly numeric choices.
 js=js.replace("cfg.fontSize==='small'?20:cfg.fontSize==='large'?30:24","receiptSize(cfg.fontSize,'raster')")
 js=js.replace(needle,"fs=receiptSize(s.fontSize,'raster')")
 js=js.replace("settings&&settings.fontSize==='small'?20:(settings&&settings.fontSize==='large'?30:24)","receiptSize(read().fontSize,'raster')")
 # The primary thermal receipt path previously ignored saved independent purchase-gift labels.
 js=once(js,"if(isSale&&item.r429Free===true", "if(!isSale&&item.pos4225Line){const m=item.pos4225Line;return name+(m.mode==='box'&&kind==='purchase'?' — '+m.count+' ص × '+m.pack:'')+(m.gift?' — مجاني':m.discount?' — حسم '+m.discount+'%':'')+(m.vatCents&&kind==='purchase'?' — TVA '+fMoney(m.vatCents/100,cur,inv):'');}if(isSale&&item.r429Free===true")
 return js
script('pos408-printer-settings-and-receipt',printing)
s=once(s,'<select id="pos408FontSize"><option value="small">صغير</option><option value="medium">متوسط</option><option value="large">كبير</option></select>','<select id="pos408FontSize">'+''.join(f'<option value="{i}">{i}</option>' for i in range(1,6))+'</select>')
s=s.replace(OLD,NEW).replace('42.29','42.30')
Path(sys.argv[2]).write_text(s)
print(hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest())
