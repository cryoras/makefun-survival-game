import {interact,craft,update,eat,dist,score} from './world.js';
// Deterministic input autopilot. No inventory, kills, time, health or score grants.
// All travel uses the movement update; harvests respect hit cooldowns and recipes.
const DT=1/60;
export function stageShot(s,shot){if(shot==='start')return;s.mode='play';
 const tick=(keys={})=>{update(s,DT,keys);if(s.player.hunger<60)eat(s);};
 const walk=(x,y)=>{for(let i=0;i<1500&&s.mode==='play'&&Math.hypot(s.player.x-x,s.player.y-y)>3;i++){
  const dx=x-s.player.x,dy=y-s.player.y;tick({d:dx>2,a:dx< -2,s:dy>2,w:dy< -2});
 }};
 const harvest=type=>{const n=s.nodes.filter(n=>n.alive&&n.type===type&&!(n.type==='tree'&&n.x===800)).sort((a,b)=>dist(s.player,a)-dist(s.player,b))[0];if(!n)return;
  walk(n.x-32,n.y+18);for(let i=0;i<300&&n.alive&&s.mode==='play';i++){if(s.cooldown<=0)interact(s,n);tick();}
 };
 harvest('tree');harvest('rock');craft(s,3);
 for(let i=0;i<12;i++)harvest('tree');for(let i=0;i<2;i++)harvest('rock');for(let i=0;i<3;i++)harvest('fiber');for(let i=0;i<3;i++)harvest('berry');
 walk(740,600);
 const place=(i,x,y)=>{for(let r=0;r<=40;r+=10)for(let a=0;a<8;a++){const angle=a*Math.PI/4;if(craft(s,i,x+Math.cos(angle)*r,y+Math.sin(angle)*r))return true;}return false;};
 place(0,695,585);place(2,625,570);place(5,625,650);place(0,790,710);
 place(1,850,560);place(1,850,620);place(1,850,680);place(1,850,500);walk(650,600);place(1,560,550);place(1,560,620);walk(740,600);craft(s,4);s.selected=4;
 const tend=()=>{if(s.player.hunger<65)eat(s);const f=s.buildings.find(b=>b.type==='fire'&&b.fuel<35&&dist(s.player,b)<90);if(f&&s.inv.wood&&s.cooldown<=0)interact(s,f);};
 const defend=()=>{const wolf=s.wolves.filter(w=>dist(s.player,w)<70).sort((a,b)=>dist(s.player,a)-dist(s.player,b))[0];if(wolf&&s.cooldown<=0){s.player.angle=Math.atan2(wolf.y-s.player.y,wolf.x-s.player.x);interact(s,wolf);}else tend();const target=s.wolves.filter(w=>dist(s.player,w)<210).sort((a,b)=>dist(s.player,a)-dist(s.player,b))[0];if(target&&s.player.hp>65&&dist(s.player,target)>65){const dx=target.x-s.player.x,dy=target.y-s.player.y;tick({d:dx>4,a:dx< -4,s:dy>4,w:dy< -4});}else if(dist(s.player,{x:750,y:610})>12){const dx=750-s.player.x,dy=610-s.player.y;tick({d:dx>4,a:dx< -4,s:dy>4,w:dy< -4});}else tick();};
 if(shot==='play'){walk(765,588);while(s.time<70&&s.mode==='play')tick();s.selected=0;const tree=s.nodes.find(n=>n.type==='tree'&&n.x===800);while(s.cooldown>0)tick();s.player.angle=-.55;interact(s,tree);}
 if(shot==='night'){
  walk(735,550);
  for(let i=0;i<100*60&&s.mode==='play';i++){
   const close=s.wolves.find(w=>dist(s.player,w)<55);if(close&&s.cooldown<=0){s.player.angle=Math.atan2(close.y-s.player.y,close.x-s.player.x);interact(s,close);}else tend();tick();
   const visible=s.wolves.filter(w=>w.x>350&&w.x<1120&&w.y>415&&w.y<690);
   if(s.time>112&&visible.length>=4&&s.buildings.some(b=>b.type==='wall'&&s.time-b.attacked<.35))break;
  }
 }
 if(shot==='end'){
  walk(750,610);while(s.time<325&&s.mode==='play')defend();
  // After two nights, the survivor makes a final stand outside the camp.
  // Discontinue eating and tending; actual hunger/combat damage ends the run.
  walk(1000,790);while(s.mode==='play'&&s.time<650)update(s,DT);
 }
 s.notes=[];s.particles=[];s.score=score(s);
}
