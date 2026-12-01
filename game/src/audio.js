// All sounds are synthesized locally. No assets, network or autoplay before input.
let ctx,master,muted=false,noiseBuffer,lastAmbient=0;
export function unlockAudio(){if(!globalThis.window)return;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;try{if(!ctx){ctx=new Audio();master=ctx.createGain();master.gain.value=muted?0:.22;master.connect(ctx.destination);noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);let data=noiseBuffer.getChannelData(0),n=17;for(let i=0;i<data.length;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;data[i]=n/2147483648-1;}}if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}}
export function toggleMute(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.22,ctx.currentTime,.025);return muted;}
export function audioStatus(){return {muted,unlocked:!!ctx,running:ctx?.state==='running'};}
function tone(freq,end,duration,volume,type='sine',delay=0){const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,end),t+duration);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.02);}
function noise(duration,cutoff,volume){const t=ctx.currentTime,n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noiseBuffer;f.type='lowpass';f.frequency.value=cutoff;g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);n.connect(f);f.connect(g);g.connect(master);n.start(t);n.stop(t+duration);}
export function sound(name){if(!ctx||muted||ctx.state!=='running')return;
 switch(name){case 'chop':noise(.14,1400,.6);tone(180,70,.12,.4,'triangle');break;
 case 'mine':noise(.08,4700,.24);tone(1600,700,.15,.25,'triangle');break;
 case 'pick':tone(540,940,.1,.2);tone(760,1100,.14,.16,'sine',.08);break;
 case 'eat':noise(.16,1100,.25);tone(280,400,.12,.12);break;
 case 'build':noise(.22,900,.4);tone(160,80,.2,.32,'triangle');tone(240,120,.18,.22,'triangle',.12);break;
 case 'hit':noise(.16,650,.5);tone(120,48,.2,.35,'sawtooth');break;
 case 'howl':tone(240,460,.8,.12,'triangle');tone(470,290,.9,.09,'sine',.65);break;
 case 'growl':noise(.35,260,.38);tone(75,48,.35,.15,'sawtooth');break;
 case 'fire':noise(.09,1800,.13);tone(330,90,.05,.08);break;
 case 'ui':tone(560,800,.07,.12,'triangle');break;
 }}
export function ambientAudio(s){if(!ctx||s.mode!=='play'||ctx.currentTime-lastAmbient<.6)return;lastAmbient=ctx.currentTime;if(s.buildings.some(b=>b.type==='fire'&&b.fuel>0&&Math.hypot(b.x-s.player.x,b.y-s.player.y)<340))sound('fire');}
