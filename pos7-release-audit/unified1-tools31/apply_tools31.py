"""Tools31: scoped UI/branding, no accounting or data schema modifications."""
from pathlib import Path
import hashlib,re,json,subprocess,sys
from html.parser import HTMLParser
BASE='120d0941952779d0ed02876ae79561fec19f448031f9aed259258998c4543735'
STYLE='''#pos7StartupSplash{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#eee9e8;opacity:1;visibility:visible;transition:none}
#pos7StartupSplash.pos7-splash-hide{opacity:0;visibility:hidden;pointer-events:none}
#pos7StartupSplash .pos7-splash-card{position:relative;z-index:1;width:min(94vw,108vh,900px);width:min(94vw,108dvh,900px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;animation:none!important;transform:none!important}
#pos7StartupSplash img,.pos31-shop-preview img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;border-radius:12px}
.pos31-shop-name{display:block;max-width:100%;box-sizing:border-box;color:#123960;background:#ffffffde;border-radius:12px;padding:5px 14px;overflow-wrap:anywhere;text-align:center;line-height:1.15;font:900 clamp(23px,4.2vmin,46px)/1.15 Tahoma,Arial,sans-serif}
.pos31-shop-name[data-long="1"]{font-size:clamp(18px,3.3vmin,34px)}.pos31-shop-name[data-long="2"]{font-size:clamp(15px,2.8vmin,27px)}
#pos31ShopSettings[hidden]{display:none!important}.pos31-shop-preview{max-width:380px;margin:10px auto;display:flex;flex-direction:column;align-items:center;gap:5px;background:#eee9e8;padding:8px;border-radius:12px}.pos31-shop-preview .pos31-shop-name{font-size:22px}.pos31-shop-preview .pos31-shop-name[data-long="1"]{font-size:18px}.pos31-shop-preview .pos31-shop-name[data-long="2"]{font-size:15px}
'''
EARLY=r'''<script id="pos31-splash-name-early">
(function(){'use strict';const key='POS7_TAB2_SPLASH_SHOP_NAME_V1',fallback='سكر زيادة';
function normalize(value){return Array.from(String(value??'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()).slice(0,48).join('');}
function read(){try{return normalize(localStorage.getItem(key))||fallback}catch(e){return fallback}}
function apply(node,value){if(!node)return;const name=normalize(value)||fallback;node.textContent=name;const n=Array.from(name).length;node.dataset.long=n>32?'2':n>18?'1':'0';}
window.pos31ShopName=Object.freeze({key,normalize,read,apply});apply(document.getElementById('pos31StartupName'),read());})();
</script>
'''
SPLASH='''<div id="pos7StartupSplash" role="status" aria-label="جاري تحميل البرنامج"><div class="pos7-splash-card"><span class="pos31-shop-name" id="pos31StartupName" dir="auto">سكر زيادة</span><img alt="واجهة المتجر" width="640" height="480" src="r427-large-icons/homeCards.webp"></div><div id="pos168LoadingText" hidden>جارٍ تجهيز البرنامج…</div></div>
'''+EARLY
PANEL='''<details class="panel" id="pos31ShopSettings" hidden><summary>اسم المتجر وشاشة الإقلاع</summary><label for="pos31ShopInput">اسم المتجر</label><input type="text" id="pos31ShopInput" maxlength="48" dir="auto" autocomplete="off" placeholder="سكر زيادة">
<div class="pos31-shop-preview"><span class="pos31-shop-name" id="pos31PreviewName" dir="auto">سكر زيادة</span><img alt="معاينة شاشة الإقلاع" width="640" height="480" loading="lazy" src="r427-large-icons/homeCards.webp"></div>
<button type="button" class="save" id="pos31ShopSave">حفظ اسم المتجر</button> <button type="button" class="soft" id="pos31PinShop">إضافة / تحديث اختصار الشاشة الرئيسية</button><div class="muted" id="pos31ShopStatus" role="status" aria-live="polite">الاسم خاص بشاشة الإقلاع والاختصار؛ لا يغير الفواتير.</div></details>
'''
SETTINGS='''<script id="pos31-shop-settings">
(function(){'use strict';const $=id=>document.getElementById(id),api=window.pos31ShopName;let session=null;
function actor(){return window.v250CurrentActor?.()}
function permitted(){const a=actor();return a?.userId==='USR-SUPER-1'&&!!a.sessionId&&$('saleSettingsPage')?.classList.contains('active');}
function render(){const p=$('pos31ShopSettings');if(!p)return;const a=actor();if(!permitted()){p.hidden=true;p.open=false;session=null;$('pos31ShopInput').value='';return;}p.hidden=false;if(session!==a.sessionId){session=a.sessionId;const value=api.read();$('pos31ShopInput').value=value;api.apply($('pos31PreviewName'),value);$('pos31ShopStatus').textContent='اسم التطبيق الرسمي ثابت. يمكن تخصيص اختصار الشاشة الرئيسية دون تغيير الفواتير.';}}
function shortcut(name){try{const bridge=window.Pos7Android;if(!bridge||typeof bridge.pos31LauncherName!=='function')return 'unsupported';return String(bridge.pos31LauncherName(name));}catch(e){return 'failed';}}
function message(code){return ({updated:' تم قبول طلب تحديث اسم الاختصار.',requested:' وافق على إضافة الاختصار من شاشة Android.',unsupported:' مشغّل الشاشة لا يدعم تثبيت اختصار مخصص.',failed:' تعذر تحديث الاختصار؛ أعد المحاولة من الزر المجاور.',denied:' لم يسمح Android بهذا الطلب.',invalid:' اسم الاختصار غير صالح.'})[code]||' تعذر التحقق من حالة الاختصار.';}
function mount(){const p=$('saleSettingsPage'),input=$('pos31ShopInput'),button=$('pos31ShopSave'),pin=$('pos31PinShop');if(!p||!input||!button||!pin)return;
pin.addEventListener('click',()=>{if(!permitted()||actor()?.sessionId!==session){render();return;}const value=api.normalize(input.value),status=$('pos31ShopStatus');if(!value||value!==api.read()){status.textContent='احفظ اسم المتجر أولًا.';return;}status.textContent='اسم المتجر محفوظ.'+message(shortcut(value));});
input.addEventListener('input',()=>{if(permitted()&&actor()?.sessionId===session)api.apply($('pos31PreviewName'),input.value);});
button.addEventListener('click',()=>{if(!permitted()||actor()?.sessionId!==session){render();return;}const value=api.normalize(input.value),status=$('pos31ShopStatus');if(!value){status.textContent='أدخل اسم المتجر أولًا.';return;}try{localStorage.setItem(api.key,value);if(localStorage.getItem(api.key)!==value)throw Error('storage');input.value=value;api.apply($('pos31PreviewName'),value);status.textContent='تم حفظ اسم المتجر للإقلاع القادم.'+message(shortcut(value));}catch(e){status.textContent='تعذر حفظ الاسم. أعد المحاولة.';}});
new MutationObserver(render).observe(p,{attributes:true,attributeFilter:['class']});render();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();})();
</script>
'''
NATIVE='''
        @JavascriptInterface public String pos31LauncherName(String name) {
            if (!pos322TrustedPage) return "denied";
            if (android.os.Build.VERSION.SDK_INT < 26) return "unsupported";
            if (name == null) return "invalid";
            name = name.trim();
            if (name.isEmpty() || name.codePointCount(0, name.length()) > 48) return "invalid";
            for (int i=0; i<name.length(); i++) {
                char c=name.charAt(i);
                if (Character.isISOControl(c) || (c>=0x202a && c<=0x202e) || (c>=0x2066 && c<=0x2069)) return "invalid";
            }
            try {
                android.content.Context context=MainActivity.this;
                android.content.pm.ShortcutManager sm=context.getSystemService(android.content.pm.ShortcutManager.class);
                if (sm==null) return "unsupported";
                String id="pos7_tab2_shop_home";
                android.content.Intent launch=context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
                if (launch==null || launch.getComponent()==null) return "failed";
                launch.setAction(android.content.Intent.ACTION_MAIN);
                android.content.pm.ShortcutInfo.Builder builder=new android.content.pm.ShortcutInfo.Builder(context,id).setShortLabel(name).setLongLabel(name).setIntent(launch);
                int icon=context.getApplicationInfo().icon;
                if (icon!=0) builder.setIcon(android.graphics.drawable.Icon.createWithResource(context,icon));
                android.content.pm.ShortcutInfo shortcut=builder.build();
                for (android.content.pm.ShortcutInfo existing:sm.getPinnedShortcuts()) {
                    if (id.equals(existing.getId())) return sm.updateShortcuts(java.util.Collections.singletonList(shortcut)) ? "updated" : "failed";
                }
                if (!sm.isRequestPinShortcutSupported()) return "unsupported";
                return sm.requestPinShortcut(shortcut,null) ? "requested" : "denied";
            } catch (RuntimeException e) { return "failed"; }
        }
'''
NATIVE_MARKER='''        @JavascriptInterface public String pos23NativeWriteTiming() {
            return pos322TrustedPage && pos322NativeState != null
                ? pos322NativeState.pos23WriteTiming() : "null";
        }'''

def once(s,a,b):
    assert s.count(a)==1,(a[:100],s.count(a));return s.replace(a,b,1)

def patch_html(raw):
    assert hashlib.sha256(raw).hexdigest()==BASE
    s=raw.decode('utf-8')
    a=s.index('#pos7StartupSplash{position:fixed;');b=s.index('</style><script id="pos7-v465-boot-lock">',a)
    assert 'pos7SplashFloat' in s[a:b] and s[a:b].count('@keyframes pos7SplashFloat')==1
    s=s[:a]+STYLE+s[b:]
    a=s.index('<div id="pos7StartupSplash" role="status"');b=s.index('\n<script id="pos168-parallel-splash">',a)
    assert 'data:image/jpeg;base64,' in s[a:b] and 'id="pos168LoadingText"' in s[a:b]
    s=s[:a]+SPLASH+s[b:]
    marker='<section id="saleSettingsPage" class="page">'
    a=s.index(marker);b=s.index('</details>',s.index('<details class="panel" id="r427About7">',a))+len('</details>')
    s=s[:b]+'\n'+PANEL+s[b:]
    s=once(s,'animation:r427SearchFlash30 1s steps(1,end) 4!important','animation:r427SearchFlash30 .5s steps(1,end) 4!important')
    s=once(s,'},4000);if(focusIcon)','},2000);if(focusIcon)')
    s=once(s,'function close(){if(dialog?.open)dialog.close();cleanup()}','function close(){input?.blur();if(dialog?.open)dialog.close();cleanup()}')
    s=once(s,"document.addEventListener('click',e=>{if(!dialog?.open)return;const b=e.target.closest?.('button[data-command]');if(b&&source?.contains(b))close()},true)","document.addEventListener('click',e=>{if(!dialog?.open)return;const t=e.target;if(t&& !dialog.contains(t)&&!trigger?.contains(t))close()},true)")
    assert s.count('-tools29-tools30')==4
    s=s.replace('-tools29-tools30','-tools29-tools30-tools31')+'\n'+SETTINGS
    return s.encode('utf-8')

def verify(raw,result):
    class P(HTMLParser):
        def __init__(self):super().__init__();self.active=False;self.s=[];self.ids=[]
        def handle_starttag(self,t,a):
            if t=='script':self.active=True;self.s.append('');self.ids.append(dict(a).get('id'))
        def handle_endtag(self,t):
            if t=='script':self.active=False
        def handle_data(self,d):
            if self.active:self.s[-1]+=d
    x=P();x.feed(raw.decode());y=P();y.feed(result.decode())
    assert len(x.s)==414 and len(y.s)==416,(len(x.s),len(y.s))
    before=[(i,v.replace('-tools29-tools30','-tools29-tools30-tools31')) for i,v in zip(x.ids,x.s) if i!='r427-tools28-command-search']
    after=[(i,v) for i,v in zip(y.ids,y.s) if i not in ('r427-tools28-command-search','pos31-splash-name-early','pos31-shop-settings')]
    assert before==after,'Unexpected script changes outside search/name/version'
    for i,v in zip(y.ids,y.s):
        if i in ('r427-tools28-command-search','pos31-splash-name-early','pos31-shop-settings'):
            r=subprocess.run(['node','--check'],input=v,text=True,capture_output=True)
            assert r.returncode==0,(i,r.stderr)
    assert b'pos7SplashFloat' not in result and b'animation:r427SearchFlash30 .5s steps(1,end) 4!important' in result
    assert b"entries=collect(a,source)" in result and b"codes.every(c=>root.r420CanCommand?.(c)===true)" in result
    return {'baselineSha256':hashlib.sha256(raw).hexdigest(),'releaseHtmlSha256':hashlib.sha256(result).hexdigest(),'previousScriptsUnchangedExceptSearchAndVersion':True,'inlineScripts':len(y.s),'changedScriptsSyntax':'pass','flashCycles':4,'flashOnMs':250,'flashOffMs':250,'nativeLauncher':'requires actual Android verification','realAndroidPerformance':'not measured'}

def main():
    root=Path(sys.argv[1]); p=root/'assets/index.html'; raw=p.read_bytes();result=patch_html(raw);report=verify(raw,result)
    asset=root/'assets/r427-large-icons/homeCards.webp';assert asset.is_file();report['existingSplashAssetSha256']=hashlib.sha256(asset.read_bytes()).hexdigest()
    java=root/'java/com/sokkarzeyedeh/pos7/MainActivity.java';j=java.read_text();j=once(j,NATIVE_MARKER,NATIVE_MARKER+'\n'+NATIVE)
    g=root.parent/'build.gradle';v=g.read_text();v=once(v,'-tools29-tools30','-tools29-tools30-tools31')
    p.write_bytes(result);java.write_text(j);g.write_text(v)
    Path('/tmp/unified1-tools31.sha').write_text(report['releaseHtmlSha256']);Path('/tmp/tools31-verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
if __name__=='__main__':main()
