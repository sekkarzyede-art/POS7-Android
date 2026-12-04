const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(process.argv[2],'utf8'),palettes=JSON.parse(fs.readFileSync(path.join(__dirname,'palettes.json'),'utf8')),get=(tag,id)=>h.split('<'+tag+' id="'+id+'">')[1].split('</'+tag+'>')[0];
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:800,height:960}});
 const styles=['pos7-r429-theme-style','r427-tools6-favorites-style','r427-section-nav6-style','r427-tools8-palette-style'].map(id=>'<style>'+get('style',id)+'</style>').join('');
 await p.route('http://pos7.local/**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html><head><meta charset="utf-8">'+styles+'</head><body><header class="top">header</header><div id="r427SectionNav6"><button aria-current="location">selected</button><button>other</button></div><aside id="r427Favorites6"><button class="r427FavItem">favorite</button><button class="r427FavGear">gear</button></aside><main id="home" class="active" data-r415-view="commands"><div id="r407Commands" data-r427-grouped="1"><section class="r407-row r427-group"><button data-command="sale"><span class="r407-circle">art</span><span>sale</span></button></section><section class="r407-row r427-group" id="r427Group-settings"><button data-command="shareBackup">backup</button></section></div><div class="invoice-paper">paper</div></main><script>window.actor={userId:"USR-SUPER-1",sessionId:"a"};window.v250CurrentActor=()=>window.actor;if(!localStorage.getItem("seeded")){localStorage.setItem("POS7_TAB2_UNIFIED1_THEME_V1","orange");localStorage.setItem("accounting-sentinel","unchanged");localStorage.setItem("seeded","1");}</script><script>'+get('script','pos7-r429-themes')+'</script></body></html>'}));
 await p.goto('http://pos7.local/');const btn=p.locator('#r429ThemeButton'),preview=p.locator('#r429ThemePreview');
 await btn.waitFor();const active=()=>p.evaluate(()=>document.documentElement.dataset.r429Theme);
 assert.equal(await active(),palettes[0][0]);assert.equal(await p.locator('#r429ThemeButton').count(),1);
 const rgb=c=>'rgb('+[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(', ')+')';
 async function check(t){
  assert.equal(await active(),t[0]);
  const actual=await p.evaluate(()=>{const bg=s=>getComputedStyle(document.querySelector(s)).backgroundColor;return [bg('body'),bg('#r427SectionNav6'),bg('#r427SectionNav6 button'),bg('#r427Favorites6 .r427FavItem'),bg('#r407Commands [data-command="sale"]'),bg('.invoice-paper')]});
  assert.deepEqual(actual,[rgb(t[2]),rgb(t[2]),rgb(t[4]),rgb(t[3]),rgb(t[3]),'rgb(255, 255, 255)']);
 }
 await check(palettes[0]);
 // A second tap resets the full 3-second countdown.
 await btn.click();await p.waitForTimeout(450);await btn.click();assert((await preview.innerText()).includes(palettes[2][1]));assert.equal(await preview.locator('.r429-swatch').count(),4);await p.waitForTimeout(2650);assert.equal(await active(),palettes[0][0]);await p.waitForFunction(id=>document.documentElement.dataset.r429Theme===id,palettes[2][0]);await check(palettes[2]);
 for(const i of [3,4,5,6,7,0,1]){
  await btn.click();assert((await preview.innerText()).includes(palettes[i][1]));await p.waitForFunction(id=>document.documentElement.dataset.r429Theme===id,palettes[i][0]);await check(palettes[i]);
 }
 await p.reload();await btn.waitFor();await check(palettes[1]);
 await btn.click();await p.evaluate(()=>{actor={userId:"STAFF",sessionId:"b"};document.getElementById('home').classList.add('staff');});await btn.waitFor({state:'detached'});await p.waitForTimeout(3100);await check(palettes[1]);
 assert.equal(await p.evaluate(()=>localStorage.getItem('accounting-sentinel')),'unchanged');
 await b.close();console.log('PASS 8 new palettes, legacy migration, four swatches, debounce, persistence, manager-only changes, integrated navigation/favorites and untouched paper.');
})().catch(e=>{console.error(e);process.exit(1)});
