from pathlib import Path
import sys,hashlib,base64,re,json
p=Path(sys.argv[1]);s=p.read_text()
def replace(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b,1)
assert s.count('id="pos7-r413-command-interaction"')==1 and 'id="pos7-r414-commands"' not in s
for a,b in [('485.7.229-r413-tab2','485.7.229-r414-tab2'),("VERSION='R413'","VERSION='R414'"),('المتقدم — R413','المتقدم — R414')]:replace(a,b)
# Expose the exact existing sale settings reader, not a separate configuration.
replace('function ackMap(){try{return JSON.parse(localStorage.getItem(ACK_KEY)', 'window.pos414ReadSaleSettings=settings;\n  function ackMap(){try{return JSON.parse(localStorage.getItem(ACK_KEY)')
ids='absentCustomer syncProductPhotos moveDormantStock backupCard shareBackup usersPermissions addUser choosePrinter printCurrency receiptAppearance allowCredit belowCost editSalePrice showSaleDate expiryAlerts dueDates calculator editSaleInvoice editPurchaseInvoice customerViability'.split()
raw=base64.b64decode(''.join(Path(__file__).with_name('icons.json.b64').read_text().split()),validate=True)
assert hashlib.sha256(raw).hexdigest()=='39217a1b90cd034b6f4e0e33f70c4ddd47a3a72d389dcc399909a657774f22c2'
icons=json.loads(raw)
assert list(icons)==ids and len(icons)==20
folder=p.parent/'r413-icons'
assert len(list(folder.glob('*.webp')))==58
for id,b64 in icons.items():
    f=folder/(id+'.webp')
    assert not f.exists()
    b=base64.b64decode(b64,validate=True)
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'
    f.write_bytes(b)
assert len(list(folder.glob('*.webp')))==78
for token in ['pos7OpenPhotoCard','pos162Share','v250OpenUsers','v250AddUser','pos408ChoosePrinter','pos408PrintUSD','pos408FontSize','saleCreditSetting','pos744AllowBelowCost','pos486EditPrice','pos486ShowDate','pos486ExpiryDays','pos7OpenDueNotifications','pos151CalcToggle','pos293EditSaleByNumber','pos293EditPurchaseByNumber','customerViability','v250CurrentActor']:
    assert token in s,token
# Mount all twenty real buttons before the existing R413 interaction layer attaches.
replace('<script id="pos7-r413-command-interaction">','<script id="pos7-r414-commands">\n'+Path(__file__).with_name('row.js').read_text()+'\n</script>\n<script id="pos7-r413-command-interaction">')
replace('if(buttons.length!==58)return;','if(buttons.length!==78)return;')
p.write_text(s)
if len(sys.argv)>2:
    g=p.parents[3]/'build.gradle';raw=g.read_text();old="versionName '485.7.229-r413-tab2'"
    assert raw.count(old)==1
    g.write_text(raw.replace(old,"versionName '485.7.229-r414-tab2'",1))
    Path('/tmp/r364-html.sha').write_text(hashlib.sha256(p.read_bytes()).hexdigest())
