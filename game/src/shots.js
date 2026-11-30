import {interact,craft,update} from './world.js';
// Snapshot staging harvests real nodes and pays the normal recipe costs.
export function stageShot(s,shot){if(shot==='start')return;s.mode='play';
 for(const type of ['tree','tree','tree','tree','tree','tree','rock','rock','fiber','fiber']){const n=s.nodes.find(n=>n.alive&&n.type===type&&!(n.type==='tree'&&n.x===800));s.player.x=n.x-38;s.player.y=n.y+18;while(n.alive){s.cooldown=0;interact(s,n);}}
 s.player.x=740;s.player.y=600;
 const place=(i,x,y)=>{for(let r=0;r<=70;r+=10)for(let a=0;a<8;a++){let angle=a*Math.PI/4;if(craft(s,i,x+Math.cos(angle)*r,y+Math.sin(angle)*r))return;}};
 place(0,695,585);place(1,850,620);place(1,850,680);place(2,625,570);craft(s,3);craft(s,4);s.selected=4;
 s.player.x=785;s.player.y=570;s.notes=[];s.particles=[];
 s.player.x=775;s.player.y=603;
 if(shot==='play'){for(let i=0;i<25*60;i++)update(s,1/60);s.player.x=765;s.player.y=588;let tree=s.nodes.find(n=>n.type==='tree'&&n.x===800);s.cooldown=0;s.selected=0;interact(s,tree);s.player.angle=-.55;}
 else{for(let i=0;i<84*60;i++)update(s,1/60);s.player.x=750;s.player.y=610;s.selected=4;const fire=s.buildings.find(b=>b.type==='fire');if(fire){s.inv.wood>0&&(s.cooldown=0,interact(s,{x:fire.x,y:fire.y}));}
 // Wolves are spawned by the actual night system; advance while approaching the camp.
 for(let i=0;i<16*60;i++)update(s,1/60);
 for(let i=0;i<18;i++)update(s,1/60,{d:true});for(let i=0;i<18;i++)update(s,1/60,{s:true});
 if(shot==='end'){s.player.x=1120;s.player.y=820;for(let i=0;i<30000&&s.mode!=='over';i++)update(s,1/60);}}
 s.notes=[];s.score=Math.floor((s.day-1)*500+s.time*2+s.gathered*8+s.built*80+s.kills*65);
}
