const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const html=fs.readFileSync(process.argv[2],'utf8'),src=html.split('<script id="pos7-r429-themes">')[1].split('</script>')[0];
const css=html.split('<style id="pos7-r429-theme-style">')[1].split('</style>')[0];
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});
await p.route('http://pos7.local/**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html><head><meta charset="utf-8"><style>'+css+'</style></head><body><main id="home" class="active" data-r415-view="commands"><div id="r407Commands" data-r427-grouped="1"><section class="r407-row r427-group"><button data-command="sale">sale</button></section><section class="r407-row r427-group" id="r427Group-settings"><button data-command="shareBackup">backup</button></section></div></main><script>window.actor={userId:"USR-SUPER-1"};window.v250CurrentActor=()=>window.actor;</script><script>'+src+'</script></body></html>'}));
await p.goto('http://pos7.local/');assert.equal(await p.evaluate(()=>document.characterSet),'UTF-8');
const btn=p.locator('#r429ThemeButton'),preview=p.locator('#r429ThemePreview'),active=()=>p.evaluate(()=>document.documentElement.dataset.r429Theme||null);
await btn.waitFor();assert.equal(await p.locator('#r427Group-settings>button').last().getAttribute('id'),'r429ThemeButton');assert.equal(await p.locator('button[data-command]').count(),2);
await p.evaluate(()=>localStorage.setItem('POS7_TRIAL188_CLEAN','sentinel'));
await btn.click();assert((await preview.innerText()).includes('أسود وبرتقالي'));assert.equal(await active(),null);await p.waitForTimeout(400);await btn.click();assert((await preview.innerText()).includes('أبيض وكحلي'));await p.waitForTimeout(2700);assert.equal(await active(),null);await p.waitForTimeout(450);assert.equal(await active(),'navy');
for(const [label,id] of [['أبيض وأزرق','blue'],['ذهبي وأسود','gold'],['فضي وأسود','silver'],['أسود وبرتقالي','orange']]){await btn.click();assert((await preview.innerText()).includes(label));await p.waitForTimeout(3150);assert.equal(await active(),id);}
assert.equal(await p.evaluate(()=>localStorage.getItem('POS7_TRIAL188_CLEAN')),'sentinel');await p.reload();await btn.waitFor();assert.equal(await active(),'orange');
await btn.click();await p.evaluate(()=>{window.actor={userId:'STAFF-TEST'};document.getElementById('home').classList.add('test-session');});await btn.waitFor({state:'detached'});await p.waitForTimeout(3150);assert.equal(await active(),'orange');
await p.evaluate(()=>{window.actor={userId:'USR-SUPER-1'};document.getElementById('home').classList.remove('test-session');});await btn.waitFor();assert.equal(await btn.count(),1);await b.close();console.log('PASS themes: grouped last tile, five values, reset timer, reload persistence, manager-only selection, protected state unchanged (fixture).');
})().catch(e=>{console.error(e);process.exit(1)});
