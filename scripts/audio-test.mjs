// Exercise actual synthesis routing with a minimal WebAudio graph test double.
import assert from 'node:assert/strict';
let started=0,ramps=0,resumed=0;
const param=()=>({value:1,setValueAtTime(){},exponentialRampToValueAtTime(){ramps++;},setTargetAtTime(){}});
class AudioContext {constructor(){this.currentTime=1;this.sampleRate=8000;this.state='suspended';}resume(){this.state='running';resumed++;return Promise.resolve();}createGain(){return {gain:param(),connect(){}};}createBuffer(){return {getChannelData:()=>new Float32Array(8000)};}createOscillator(){return {frequency:param(),connect(){},start(){started++;},stop(){}};}createBufferSource(){return {connect(){},start(){started++;},stop(){}};}createBiquadFilter(){return {frequency:param(),connect(){}};}}
globalThis.window={AudioContext};
const {unlockAudio,sound,toggleMute,audioStatus,ambientAudio}=await import('../game/src/audio.js');
assert.equal(audioStatus().unlocked,false);sound('chop');assert.equal(started,0);unlockAudio();assert.equal(resumed,1);
for(const name of ['chop','mine','pick','eat','build','hit','howl','growl','fire','ui']){const before=started;sound(name);assert.ok(started>before,name+' creates sound sources');}
assert.ok(ramps>30);assert.ok(toggleMute());const before=started;sound('build');assert.equal(started,before);assert.equal(toggleMute(),false);
ambientAudio({mode:'paused'});assert.equal(started,before);ambientAudio({mode:'play',player:{x:0,y:0},buildings:[{type:'fire',fuel:10,x:10,y:10}]});assert.ok(started>before);
console.log('PASS procedural audio: gesture gate, 10 effect routes, envelopes, mute, pause and nearby-fire ambience. Graph test; browser playback checked separately.');
