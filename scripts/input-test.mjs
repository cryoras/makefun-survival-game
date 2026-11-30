// Control-routing unit check, NOT a browser or visual-rendering substitute.
import assert from 'node:assert/strict';
const events={},canvasEvents={};
const context=new Proxy({},{get:(o,k)=>o[k]??(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const canvas={getContext:()=>context,focus(){},addEventListener:(k,f)=>canvasEvents[k]=f,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:480})};
globalThis.document={querySelector:()=>canvas,createElement:()=>({getContext:()=>context})};
globalThis.location={search:'?seed=1'};globalThis.requestAnimationFrame=()=>{};
globalThis.window={addEventListener:(k,f)=>events[k]=f};
await import('../game/src/main.js');
const state=()=>JSON.parse(window.render_game_to_text());
const press=key=>{events.keydown({key,repeat:false,preventDefault(){}});events.keyup({key});};
const click=(x,y)=>canvasEvents.mousedown({clientX:x,clientY:y});
assert.equal(state().mode,'title');press('Enter');assert.equal(state().mode,'play');
events.keydown({key:'d',preventDefault(){}});window.advanceTime(250);events.keyup({key:'d'});assert.ok(state().player.x>770);
for(let i=0;i<3;i++){const s=state();click(800-s.camera.x,570-s.camera.y);window.advanceTime(500);}assert.equal(state().inventory.wood,5);
press('b');assert.ok(state().buildMenu);click(500,220);assert.equal(state().placing,1);
let s=state(),site;for(let y=s.player.y-130;y<s.player.y+130&&!site;y+=10)for(let x=s.player.x-130;x<s.player.x+130;x+=10){if(Math.hypot(x-s.player.x,y-s.player.y)<150&&Math.hypot(x-s.player.x,y-s.player.y)>45&&!s.nodes.some(n=>['tree','rock'].includes(n.type)&&Math.hypot(x-n.x,y-n.y)<36)){site={x,y};break;}}
click(site.x-s.camera.x,site.y-s.camera.y);assert.equal(state().buildings.length,1);assert.equal(state().inventory.wood,1);
press('Escape');assert.equal(state().mode,'paused');let time=state().time;window.advanceTime(1000);assert.equal(state().time,time);press('Escape');assert.equal(state().mode,'play');
press('3');assert.equal(state().selected,2);press('q');assert.equal(state().inventory.berry,2);press('5');assert.equal(state().selected,4);
press('r');assert.equal(state().time,0);assert.equal(state().buildings.length,0);window.advanceTime(90010);assert.ok(state().night);window.advanceTime(300000);assert.equal(state().mode,'over');press('r');assert.equal(state().mode,'play');
console.log('PASS input routing: title, start, WASD, mouse gather, B/select/place wall, resource debit, Esc pause/resume, hotbar, eating, restart, night and game over. Drawing APIs mocked; no browser/visual claims.');
