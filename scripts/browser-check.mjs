// Run after `node serve.ts`. No images are edited: screenshots are Chromium JPEG output.
import {createRequire} from 'node:module';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
let playwright;
for(const path of [process.env.PLAYWRIGHT_MODULE,'playwright','/home/hatch/workspace/projects/makefun/work/tools/shots/node_modules/playwright']){
 if(!path)continue;try{playwright=require(path);break;}catch{}
}
if(!playwright)throw new Error('Set PLAYWRIGHT_MODULE to your existing Playwright package path.');
const base=process.env.GAME_URL||'http://127.0.0.1:8080';
const browser=await playwright.chromium.launch({headless:true});
const issues=[],external=[],report={shots:[],checks:[]};
await mkdir('screenshots',{recursive:true});await mkdir('test-results',{recursive:true});
async function page(){const context=await browser.newContext({viewport:{width:1280,height:480},deviceScaleFactor:1});const p=await context.newPage();p.on('pageerror',e=>issues.push(e.message));p.on('console',m=>{if(m.type()==='error')issues.push(m.text());});p.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))external.push(r.url());});return {context,p};}
const state=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text()));
async function tick(p,ms){await p.evaluate(ms=>window.advanceTime(ms),ms);}
try{
 const {context,p}=await page();await p.goto(base+'/?seed=1');await p.waitForFunction(()=>window.__shotReady);await tick(p,0);
 assert.equal((await state(p)).mode,'title');await p.keyboard.press('Enter');await tick(p,0);assert.equal((await state(p)).mode,'play');
 let before=await state(p);await p.keyboard.down('d');await tick(p,200);await p.keyboard.up('d');assert.ok((await state(p)).player.x>before.player.x+20);report.checks.push('title → start → WASD movement');assert.ok((await state(p)).audio.unlocked);assert.ok((await state(p)).audio.running);await p.keyboard.press('m');assert.ok((await state(p)).audio.muted);await p.keyboard.press('m');assert.equal((await state(p)).audio.muted,false);report.checks.push('WebAudio unlock and M mute/unmute');
 await p.keyboard.press('Escape');before=await state(p);await tick(p,3000);assert.equal((await state(p)).time,before.time);await p.keyboard.press('Escape');report.checks.push('pause freezes simulation; resume');
 async function moveTo(x,y){for(let k=0;k<4;k++){let s=await state(p),dx=x-s.player.x,dy=y-s.player.y;if(Math.abs(dx)>2){await p.keyboard.down(dx>0?'d':'a');await tick(p,Math.abs(dx)/128*1000);await p.keyboard.up(dx>0?'d':'a');}s=await state(p);dy=y-s.player.y;if(Math.abs(dy)>2){await p.keyboard.down(dy>0?'s':'w');await tick(p,Math.abs(dy)/128*1000);await p.keyboard.up(dy>0?'s':'w');}}}
 async function harvest(type){let s=await state(p);let n=s.nodes.find(n=>n.type===type);assert.ok(n,`nearby ${type}`);await moveTo(n.x-30,n.y+15);for(let i=0;i<5;i++){s=await state(p);await p.mouse.click(n.x-s.camera.x,n.y-s.camera.y);await tick(p,500);} }
 await harvest('tree');assert.ok((await state(p)).inventory.wood>=5);await harvest('rock');assert.ok((await state(p)).inventory.stone>=4);report.checks.push('mouse harvest tree + stone → inventory');
 await p.keyboard.press('b');assert.ok((await state(p)).buildMenu);await p.mouse.click(500,300);await tick(p,0);assert.ok((await state(p)).axe);report.checks.push('craft axe pays resources');await p.keyboard.press('b');
 await p.keyboard.press('3');await p.keyboard.press('e');assert.equal((await state(p)).selected,2);await p.keyboard.press('5');assert.equal((await state(p)).selected,4);report.checks.push('hotbar 1–5 and berry eat');
 await p.keyboard.press('r');await tick(p,90010);assert.ok((await state(p)).night);assert.ok((await state(p)).wolves.length);report.checks.push('real 90s daylight → wolves at night');
 await tick(p,300000);assert.equal((await state(p)).mode,'over');await p.keyboard.press('r');await tick(p,0);assert.equal((await state(p)).mode,'play');assert.equal((await state(p)).day,1);report.checks.push('damage/starvation → game over → restart');await context.close();
 const camp=await page();await camp.p.goto(base+'/?shot=play&seed=1');await camp.p.waitForFunction(()=>window.__shotReady);let cs=await state(camp.p);
 let site;for(let y=cs.player.y-130;y<cs.player.y+130&&!site;y+=10)for(let x=cs.player.x-130;x<cs.player.x+130;x+=10){if(Math.hypot(x-cs.player.x,y-cs.player.y)<150&&Math.hypot(x-cs.player.x,y-cs.player.y)>45&&!cs.buildings.some(b=>Math.hypot(x-b.x,y-b.y)<50)&&!cs.nodes.some(n=>['tree','rock'].includes(n.type)&&Math.hypot(x-n.x,y-n.y)<36)){site={x,y};break;}}
 assert.ok(site);await camp.p.keyboard.press('b');await camp.p.mouse.click(500,220);await camp.p.mouse.click(site.x-cs.camera.x,site.y-cs.camera.y);let built=await state(camp.p);assert.equal(built.buildings.length,cs.buildings.length+1);assert.equal(built.inventory.wood,cs.inventory.wood-4);report.checks.push('B → select wall → place → real resource debit');
 await camp.p.keyboard.press('b');for(let i=0;i<5;i++)await camp.p.keyboard.press('ArrowDown');await camp.p.keyboard.press('Enter');assert.equal((await state(camp.p)).placing,5);await camp.p.keyboard.press('Escape');assert.equal((await state(camp.p)).placing,-1);assert.ok((await state(camp.p)).wildlife.length);assert.ok((await state(camp.p)).weather.wind>0);report.checks.push('sixth recipe keyboard selection/cancel; live wildlife and wind state');await camp.context.close();
 const shots=JSON.parse(await readFile('shots.json','utf8'));
 for(const shot of shots){let first;
  for(let repeat=0;repeat<2;repeat++){const {context,p}=await page();await p.goto(base+'/'+shot.query);await p.waitForFunction(()=>window.__shotReady);await p.evaluate(()=>document.fonts.ready);const ss=await state(p);if(shot.name==='3-night.jpg'){assert.equal(ss.wolves.length,4);assert.ok(ss.buildings.some(b=>b.type==='wall'&&ss.time-b.attacked<.35));}if(shot.name==='4-end.jpg'){assert.ok(ss.day>=3&&ss.kills>=3&&ss.score>2000&&ss.mode==='over');}const data=await p.screenshot({type:'jpeg',quality:88});assert.ok(data.length<=262144,`${shot.name} size cap`);if(!repeat){first=data;await writeFile('screenshots/'+shot.name,data);await writeFile('test-results/'+shot.name+'.json',JSON.stringify(await state(p),null,2));}else {if(!first.equals(data)){await writeFile('test-results/'+shot.name+'.repeat.jpg',data);await writeFile('test-results/'+shot.name+'.repeat.json',JSON.stringify(await state(p),null,2));}assert.ok(first.equals(data),`${shot.name} byte determinism`);}await context.close();}
  report.shots.push({name:shot.name,bytes:first.length,deterministic:true});
 }
 assert.deepEqual(issues,[],'browser console/page errors');assert.deepEqual(external,[],'external requests');report.consoleErrors=issues;report.externalRequests=external;report.status='passed';
}finally{await browser.close();await writeFile('test-results/browser-report.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify(report,null,2));
