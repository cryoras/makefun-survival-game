import {createWildlife,updateWildlife} from './wildlife.js';
import {createWeather,updateWeather} from './weather.js';
import {sound} from './audio.js';
// Original seeded landscape and all survival rules.
export const RECIPES=[
 {name:'Campfire',cost:{wood:5,stone:3},kind:'fire',hint:'Light, warmth & cooking'},
 {name:'Timber wall',cost:{wood:4},kind:'wall',hint:'Stops wolves • 120 durability'},
 {name:'Leaf shelter',cost:{wood:8,fiber:4},kind:'shelter',hint:'Rest nearby to heal faster'},
 {name:'Stone axe',cost:{wood:2,stone:2},kind:'axe',hint:'Double harvest & attack power'},
 {name:'Hand torch',cost:{wood:1,fiber:1},kind:'torch',hint:'Carry light • select slot 5'},
 {name:'Timber store',cost:{wood:6,fiber:2},kind:'store',hint:'4 logs automatically feed a nearby fire',place:true}
];
export function random(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function createWorld(seed=1){
 const rng=random(seed),s={seed,rng,mode:'title',time:0,day:1,night:false,phase:0,score:0,best:0,player:{x:740,y:600,hp:100,hunger:100,angle:0},inv:{wood:0,stone:0,berry:3,fiber:0,torch:0},axe:false,selected:0,build:false,placing:-1,nodes:[],buildings:[],wolves:[],particles:[],notes:[],cooldown:0,spawn:0,kills:0,gathered:0,built:0,shake:0,swing:0,death:'',width:2400,height:1600};
 try{s.best=Number(localStorage.getItem('emberfall-best'))||0;}catch{}
 const add=(type,x,y)=>s.nodes.push({type,x,y,hp:type==='tree'?3:type==='rock'?4:1,alive:true,variant:rng(),regrow:0});
 add('tree',800,570);add('rock',675,650);add('berry',690,530);add('fiber',830,660);
 for(let i=0;i<260;i++){let x=70+rng()*2260,y=85+rng()*1430;if(Math.hypot(x-740,y-600)<150)continue;add(['tree','tree','tree','rock','berry','fiber'][Math.floor(rng()*6)],x,y);}
 s.decor=Array.from({length:2200},()=>({x:rng()*2400,y:rng()*1600,r:rng(),a:rng()*6.28}));s.wildlife=createWildlife(rng);s.weather=createWeather(rng);return s;
}
export function note(s,text,color='#f4c47d'){s.notes.push({text,color,life:3});if(s.notes.length>3)s.notes.shift();}
export function burst(s,x,y,color,n=9){for(let i=0;i<n;i++){let a=s.rng()*6.28,v=30+s.rng()*65;s.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,life:.6,color});}}
export function score(s){return Math.floor((s.day-1)*500+s.time*2+s.gathered*8+s.built*80+s.kills*65);}
export function die(s,cause){s.mode='over';s.death=cause;s.score=score(s);s.best=Math.max(s.best,s.score);try{if(!s.preview)localStorage.setItem('emberfall-best',s.best);}catch{}}
export function craft(s,i,x,y){const r=RECIPES[i];if(!r)return false;if(r.kind==='axe'&&s.axe){note(s,'Your axe is already equipped');return false;}if(Object.entries(r.cost).some(([k,v])=>s.inv[k]<v)){note(s,'Gather more materials first','#ee9a7e');return false;}
 if(i<3||r.place){if(!Number.isFinite(x)||!Number.isFinite(y))return false;if(i===1&&dist(s.player,{x,y})<44){note(s,'Leave room to stand beside the wall');return false;}if(dist(s.player,{x,y})>155){note(s,'Build within the dotted reach');return false;}if(x<35||y<35||x>s.width-35||y>s.height-35||s.buildings.some(b=>dist(b,{x,y})<48)||s.nodes.some(n=>n.alive&&['tree','rock'].includes(n.type)&&dist(n,{x,y})<35)){note(s,'Find a clear patch of ground');return false;}}
 Object.entries(r.cost).forEach(([k,v])=>s.inv[k]-=v);
 if(i<3||r.place){s.buildings.push({type:r.kind,x,y,hp:120,fuel:90,reserve:r.kind==='store'?4:0});s.built++;burst(s,x,y,'#dcb56e',18);}else if(i===3)s.axe=true;else{s.inv.torch++;s.selected=4;}
 sound('build');note(s,r.name+' ready');return true;
}
export function interact(s,target=null){if(s.mode!=='play'||s.build||s.cooldown>0)return;const p=s.player;s.cooldown=s.axe?.25:.48;s.swing=.25;
 const wolf=s.wolves.filter(w=>dist(p,w)<72&&(!target||dist(w,target)<65)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 if(wolf){sound('hit');wolf.hp-=s.axe?28:14;wolf.x+=Math.cos(p.angle)*15;wolf.y+=Math.sin(p.angle)*15;burst(s,wolf.x,wolf.y,'#e7b684');if(wolf.hp<=0){s.wolves.splice(s.wolves.indexOf(wolf),1);s.kills++;note(s,'Wolf driven off +65');}return;}
 const targetedFire=target&&s.buildings.find(b=>b.type==='fire'&&dist(b,target)<25&&dist(b,p)<90);if(targetedFire&&s.inv.wood){s.inv.wood--;targetedFire.fuel=Math.min(150,targetedFire.fuel+30);sound('fire');note(s,'Fire fed • +30 seconds');return;}
 const node=s.nodes.filter(n=>n.alive&&dist(p,n)<86&&(!target||dist(n,target)<75)).sort((a,b)=>target?dist(target,a)-dist(target,b):dist(p,a)-dist(p,b))[0];
 if(node){sound(node.type==='tree'?'chop':node.type==='rock'?'mine':'pick');node.hp-=s.axe&&['tree','rock'].includes(node.type)?2:1;burst(s,node.x,node.y,node.type==='rock'?'#b5b8ad':'#dab167');if(node.hp<=0){node.alive=false;node.regrow=80;const k={tree:'wood',rock:'stone',berry:'berry',fiber:'fiber'}[node.type],v={tree:5,rock:4,berry:4,fiber:3}[node.type];s.inv[k]+=v;s.gathered+=v;note(s,'+'+v+' '+k.toUpperCase());}return;}
 const fire=s.buildings.find(b=>b.type==='fire'&&dist(b,p)<90);if(fire&&s.inv.wood){s.inv.wood--;fire.fuel=Math.min(150,fire.fuel+30);sound('fire');note(s,'Fire fed • +30 seconds');return;}note(s,'Move closer to gather or strike');}
export function eat(s){if(s.inv.berry>0&&s.player.hunger<100){s.inv.berry--;sound('eat');let cooked=s.buildings.some(b=>b.type==='fire'&&b.fuel>0&&dist(b,s.player)<100);s.player.hunger=Math.min(100,s.player.hunger+(cooked?35:23));note(s,cooked?'Warm berries • +35 hunger':'Berries • +23 hunger');}}
function move(s,obj,dx,dy,r,wolf=false){for(const axis of ['x','y']){const d=axis==='x'?dx:dy;obj[axis]+=d;obj[axis]=Math.max(r,Math.min((axis==='x'?s.width:s.height)-r,obj[axis]));for(const b of s.buildings){if(b.type!=='wall')continue;const nx=Math.max(b.x-25,Math.min(obj.x,b.x+25)),ny=Math.max(b.y-12,Math.min(obj.y,b.y+12));if(Math.hypot(obj.x-nx,obj.y-ny)<r){obj[axis]-=d;if(wolf&&s.time-(obj.wallHit??-2)>.9){b.hp-=9;b.attacked=s.time;obj.wallHit=s.time;}}}}}
export function update(s,dt,keys={}){if(s.mode!=='play')return;const p=s.player;s.stepDt=dt;s.time+=dt;updateWildlife(s,dt);updateWeather(s,dt);s.phase=s.time%150;s.day=1+Math.floor(s.time/150);let night=s.phase>=90;
 if(night&&!s.night){note(s,'NIGHTFALL • Keep the ember alive');s.spawn=0;sound('howl');}if(!night&&s.night){note(s,'DAWN • You survived the night');s.wolves=[];p.hunger=Math.min(100,p.hunger+10);}s.night=night;
 s.cooldown=Math.max(0,s.cooldown-dt);s.swing=Math.max(0,s.swing-dt);s.shake=Math.max(0,s.shake-dt);
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),l=Math.hypot(dx,dy)||1;move(s,p,dx/l*128*dt,dy/l*128*dt,12);
 p.hunger=Math.max(0,p.hunger-dt*.37);if(p.hunger<=0)p.hp-=dt*4;
 let warm=s.buildings.some(b=>b.type==='fire'&&b.fuel>0&&dist(p,b)<135);let sheltered=s.buildings.some(b=>b.type==='shelter'&&dist(p,b)<85);if(warm&&p.hunger>15)p.hp=Math.min(100,p.hp+dt*(sheltered?4:1.6));
 for(const b of s.buildings)if(b.type==='fire'){b.fuel=Math.max(0,b.fuel-dt);const store=s.buildings.find(r=>r.type==='store'&&r.reserve>0&&dist(r,b)<180);if(store&&b.fuel<15){store.reserve--;b.fuel+=30;}}s.buildings=s.buildings.filter(b=>b.hp>0);
 if(night){s.spawn-=dt;if(s.spawn<=0&&s.wolves.length<9){s.spawn=Math.max(3,8-s.day);let a=s.rng()*6.28;s.wolves.push({x:Math.max(20,Math.min(s.width-20,p.x+Math.cos(a)*350)),y:Math.max(20,Math.min(s.height-20,p.y+Math.sin(a)*240)),hp:55,attack:0});}}
 for(const w of s.wolves){let a=Math.atan2(p.y-w.y,p.x-w.x);let fire=s.buildings.find(b=>b.type==='fire'&&b.fuel>0&&dist(w,b)<175);let repel=fire&&dist(w,p)>82;w.angle=a;let speed=49+s.day*3;if(repel){a=Math.atan2(w.y-fire.y,w.x-fire.x)+Math.PI/2+.12;speed=30;}move(s,w,Math.cos(a)*speed*dt,Math.sin(a)*speed*dt,12,true);w.attack-=dt;if(dist(w,p)<27&&w.attack<=0){p.hp-=12;sound('growl');w.attack=1.1;s.shake=.2;burst(s,p.x,p.y,'#d7664b');}}
 for(const n of s.nodes)if(!n.alive){n.regrow-=dt;if(n.regrow<=0){n.alive=true;n.hp=n.type==='tree'?3:n.type==='rock'?4:1;}}
 for(const part of s.particles){part.x+=part.vx*dt;part.y+=part.vy*dt;part.vy+=90*dt;part.life-=dt;}s.particles=s.particles.filter(p=>p.life>0);for(const n of s.notes)n.life-=dt;s.notes=s.notes.filter(n=>n.life>0);s.score=score(s);if(p.hp<=0){p.hp=0;die(s,p.hunger<=0?'The valley outlasted your provisions.':'The pack found a gap in your defenses.');}}
