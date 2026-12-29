'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),a=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'..','voice-engine.js'),'utf8');
const P=vm.runInThisContext(code.slice(code.indexOf('class JarvisSpeechPlayer'),code.indexOf('class JarvisLiveDictation')).split("if (typeof module")[0]+';JarvisSpeechPlayer');
function trial({enabled=true,voice=true,engine=true,fetchTimeout=5000}={}){
 const times=new Map();let resolve,signal,spoken=0;
 const player=new P({synth:engine?{speak(){}}:null,AudioClass:null,AudioContextClass:null,
 UtteranceClass:voice?class{}:null,deviceFallback:()=>enabled,fetchTimeout,
 fetcher:(_u,opts)=>{signal=opts.signal;return new Promise(r=>resolve=r)},
 timers:{setTimeout:(fn,n)=>{times.set(n,fn);return n},clearTimeout:n=>times.delete(n)}});
 player.browserSpeak=()=>spoken++;
 return {player,times,resolve:()=>resolve(new Response('ok',{headers:{'Content-Type':'audio/wav'}})),aborted:()=>signal.aborted,spoken:()=>spoken};
}
(async()=>{
 for(const [opts,force,n,want] of [[{},true,28,2600],[{},true,100,2600],[{},true,101,7525],[{},false,28,5700],[{enabled:false},true,28,5700],[{engine:false},true,28,5700],[{voice:false},true,28,5700],[{fetchTimeout:500},true,28,1200]]){
  const x=trial(opts);const p=x.player.prepare('a'.repeat(n),force);
  a(x.times.has(want));x.resolve();await p;a.equal(x.times.size,0)
 }
 const tick=()=>new Promise(ok=>setImmediate(ok));
 const x=trial();x.player.speak({text:'Kısa yanıt.'});x.times.get(2600)();await tick();
 a(x.aborted());a.equal(x.spoken(),1);x.resolve();await tick();a.equal(x.spoken(),1);
 const y=trial();y.player.speak({text:'İptal.'});y.player.cancel();y.resolve();await tick();a(y.aborted());a.equal(y.spoken(),0);
 console.log('PASS 8 timeout boundaries, one fallback, late answer ignored, cancellation silent');
})().catch(e=>{console.error(e);process.exitCode=1});
