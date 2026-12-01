// Seeded ambient wildlife: forage, pause, flee the survivor and nearby predators.
export function createWildlife(rng){
 const animals=[{kind:'deer',x:1030,y:515},{kind:'rabbit',x:920,y:720},{kind:'rabbit',x:515,y:725}];
 for(let i=0;i<17;i++)animals.push({kind:i%4?'rabbit':'deer',x:100+rng()*2200,y:150+rng()*1300});
 return animals.map((a,i)=>({...a,homeX:a.x,homeY:a.y,angle:rng()*6.28,phase:i*1.7,flee:false}));
}
export function updateWildlife(s,dt){for(const a of s.wildlife){
 let threat=[s.player,...s.wolves].find(p=>Math.hypot(p.x-a.x,p.y-a.y)<(a.kind==='deer'?125:95));a.flee=!!threat;
 if(threat)a.angle=Math.atan2(a.y-threat.y,a.x-threat.x);
 else if(Math.hypot(a.x-a.homeX,a.y-a.homeY)>110)a.angle=Math.atan2(a.homeY-a.y,a.homeX-a.x);
 else a.angle+=Math.sin(s.time*.4+a.phase)*dt*.6;
 const speed=a.flee?(a.kind==='deer'?145:110):Math.sin(s.time*.65+a.phase)>.3?13:0;
 a.x=Math.max(35,Math.min(s.width-35,a.x+Math.cos(a.angle)*speed*dt));a.y=Math.max(40,Math.min(s.height-35,a.y+Math.sin(a.angle)*speed*dt));
}}
export function drawWildlife(c,a,time){c.save();c.translate(a.x,a.y);c.scale(Math.cos(a.angle)>0?1:-1,1);const deer=a.kind==='deer',k=deer?1:.6;c.scale(k,k);
 c.fillStyle='#293b3030';c.beginPath();c.ellipse(0,7,23,7,0,0,6.29);c.fill();
 c.fillStyle=deer?'#aa774d':'#d1c5a1';c.beginPath();c.ellipse(0,-6,19,11,0,0,6.29);c.fill();
 let hop=a.flee?Math.sin(time*20)*4:0;c.fillRect(-13,0,4,15+hop);c.fillRect(9,0,4,15-hop);
 c.save();c.translate(15,-(deer?24:14));c.rotate(-.2);c.fillRect(-4,0,8,19);c.beginPath();c.ellipse(4,0,10,7,0,0,6.29);c.fill();
 c.fillRect(-2,-(deer?13:22),4,deer?14:23);c.fillRect(5,-(deer?10:20),4,deer?12:21);c.fillStyle='#25382f';c.fillRect(9,-3,2,2);c.restore();
 if(deer){c.fillStyle='#f5dfb0';for(let i=0;i<4;i++)c.fillRect(-11+i*6,-10,2,2);}else{c.fillStyle='#eee0bf';c.beginPath();c.arc(-18,-6,5,0,6.29);c.fill();}c.restore();}
