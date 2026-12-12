from pathlib import Path
import hashlib, subprocess, sys
p=Path(sys.argv[1]);raw=p.read_bytes();h=raw.decode('utf-8')
assert hashlib.sha256(raw).hexdigest() in {'170ea835050ffec40a6891f644bbcd2e5904d107b1db6930553d6ffe52c08662','6a12a9aff15da96f4ececc4f28dac025d8862d8249139b65722af7dc31af51a6'}, 'Expected V42.2 or staged manager phase 1'
def one(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a));return s.replace(a,b,1)
def edit(id,fn):
 global h
 a=h.index('<script id="'+id+'">');b=h.index('</script>',a);s=fn(h[a:b]);subprocess.run(['node','--check'],input=s.split('>',1)[1],text=True,check=True);h=h[:a]+s+h[b:]
edit('r427-group-script',lambda s:one(s,"['reportsCard','r423SalesDay'","['reportsCard','managerTools','r423SalesDay'"))
def manager(s):
 s=one(s,"function open(){const a=actor();if(!a||!$('home')?.classList.contains('active')||$('home').dataset.r415View!=='commands'||overlay)return;session=a.sessionId;", """let managerPinPending=false;
function entryAllowed(a){const home=$('home');return !!(a&&home?.classList.contains('active')&&home.dataset.r415View==='commands'&&launch?.isConnected&&!launch.hidden&&!overlay);}
async function open(){
 const a=actor();if(!entryAllowed(a)||managerPinPending)return;
 const ask=window.r427Profit5?.ask;if(typeof ask!=='function'){toast('تعذر فتح التحقق من كلمة سر الأرباح');return;}
 managerPinPending=true;
 try{const ok=await ask(a.sessionId);if(ok===true&&actor()?.sessionId===a.sessionId&&entryAllowed(actor()))openVerified(a);}
 catch(e){toast('تعذر التحقق من كلمة سر الأرباح');}finally{managerPinPending=false;}
}
function openVerified(a){session=a.sessionId;""")
 s=one(s,"function sync(){const card=$('r407Commands');if(!card)return;if(!launch||!launch.isConnected){launch=document.createElement('button');launch.id='pos39ManagerLaunch';launch.type='button';launch.textContent='◉ أدوات المدير';launch.onclick=open;card.prepend(launch)}launch.hidden=!actor();if(overlay&&!active())close()}", """const managerArt='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 132"><defs><linearGradient id="navy" x2="0" y2="1"><stop stop-color="#497bb4"/><stop offset="1" stop-color="#163a59"/></linearGradient><linearGradient id="paper" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#dae8f4"/></linearGradient></defs><ellipse cx="88" cy="121" rx="70" ry="7" fill="#243e59" opacity=".16"/><rect x="17" y="16" width="142" height="92" rx="12" fill="url(#navy)" stroke="#183c60" stroke-width="2"/><rect x="25" y="24" width="126" height="76" rx="6" fill="url(#paper)"/><path d="M39 82h69M39 82V38" stroke="#7c96ad" stroke-width="2" fill="none"/><rect x="45" y="65" width="14" height="17" rx="2" fill="#82b2df"/><rect x="64" y="52" width="14" height="30" rx="2" fill="#497bb4"/><rect x="83" y="38" width="14" height="44" rx="2" fill="#248662"/><path d="M47 54l20-10 23-12" stroke="#248662" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M112 37h28M112 45h28M112 53h19" stroke="#91a7ba" stroke-width="3" stroke-linecap="round"/><path d="M74 108h28v8H63v5h50v-5h-11" fill="#58738b"/><circle cx="132" cy="93" r="25" fill="#fff" stroke="#345f86" stroke-width="2"/><path d="M132 76a8 8 0 1 1 0 16 8 8 0 1 1 0-16m-14 30v-2a14 14 0 0 1 28 0v2z" fill="#245681"/></svg>');
function sync(){
 const card=$('r407Commands');if(overlay&&!active()){close();return;}
 if(!card||!actor()){if(launch?.isConnected)launch.remove();return;}
 if(launch&&card.contains(launch))return;
 if(launch?.isConnected)launch.remove();
 launch=document.createElement('button');launch.id='pos39ManagerLaunch';launch.type='button';launch.dataset.command='managerTools';launch.title='أدوات المدير';launch.setAttribute('aria-label','أدوات المدير');
 const circle=document.createElement('span');circle.className='r407-circle';circle.setAttribute('aria-hidden','true');const img=document.createElement('img');img.src=managerArt;img.alt='';img.width=176;img.height=132;img.decoding='async';img.draggable=false;circle.append(img);const label=document.createElement('span');label.textContent='أدوات المدير';launch.append(circle,label);launch.onclick=open;
 const group=$('r427Group-reports');if(group&&card.contains(group)){const anchor=group.querySelector('button[data-command="reportsCard"]');if(anchor)anchor.after(launch);else group.append(launch);}else card.append(launch);
}""")
 return s
edit('pos39-manager-readonly',manager)
old='#pos39ManagerLaunch{grid-column:1/-1;width:100%;min-height:64px;margin:8px 0!important;border:1px solid #164b72;border-radius:12px;background:#163a59!important;color:#fff!important;font-size:20px;font-weight:800}'
new='#r407Commands #pos39ManagerLaunch>.r407-circle{display:block!important;position:relative;overflow:hidden;background:transparent!important;background-image:none!important}#r407Commands #pos39ManagerLaunch>.r407-circle>img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}'
h=one(h,old,new)
p.write_bytes(h.encode('utf-8'));print('Manager access candidate:',hashlib.sha256(p.read_bytes()).hexdigest())
