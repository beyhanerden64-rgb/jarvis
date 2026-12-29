'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),a=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
const wasm=read('vad/rnnoise.wasm');
const wait=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(){
 const workers=[],calls=[],settings=new Map(),events={},timers=new Map();
 let seq=0,action;
 const tick=delay=>{for(const [id,[cb,n]] of [...timers])if(n<=delay&&timers.delete(id))cb()};
 class Worker{
   constructor(){workers.push(this)}
   postMessage(m){this.last=m}
   emit(type){this.onmessage({data:{type}})}
   terminate(){this.closed=true}
 }
 const window={addEventListener:(k,f)=>(events[k]??=[]).push(f)};
 const env=vm.createContext({window,navigator:{},document:{querySelector(){return null},addEventListener(){}},addEventListener(){},setTimeout:(cb,n)=>{timers.set(++seq,[cb,n]);return seq},clearTimeout:id=>timers.delete(id),AbortController,Worker,localCommand(){},fold:s=>s,store:{get:(k,d)=>settings.has(k)?settings.get(k):d,set:(k,v)=>settings.set(k,v)},fetch:(url,opts)=>{calls.push(opts);return action?action(opts):{ok:true,arrayBuffer:async()=>wasm}}});
 for(const f of ['audiohub.js','vad.js','denoise.js'])vm.runInContext(read(f).toString(),env);
 const conn=()=>({connect(){},disconnect(){}});
 window.AudioHub.ctx={state:'running',sampleRate:48000,createMediaStreamSource:conn,createScriptProcessor:conn,createGain:()=>({...conn(),gain:{}})};
 return {hub:window.AudioHub,v:window.jarvisVAD,d:window.jarvisDenoise,cmd:env.localCommand,tick,events,calls,workers,settings,change:f=>{action=f}};
}
(async()=>{
 const s=fixture();s.tick(60000);a.equal(s.workers.length+s.calls.length,0);
 a.match(s.cmd('vad durum'),/mikrofon/);a.match(s.cmd('gurultu temizleyici durum'),/mikrofon/);
 const first=s.hub.capture({},()=>{}),other=s.hub.capture({},()=>{});await s.d.load();
 a.equal(s.calls.length,1);a.equal(s.workers.length,1);a.equal(s.d.ready,true);
 s.workers[0].emit('ready');s.tick(21000);a.equal(s.v.ready,true);
 first.stop();other.stop();
 const dead=fixture();dead.v.load();dead.tick(20001);
 a.equal(dead.workers[0].closed,true);a.equal(dead.v.ready,false);a.match(dead.v.err,/zaman/);
 dead.v.load();dead.workers[0].emit('ready');a.equal(dead.v.ready,false);dead.workers[1].emit('ready');a.equal(dead.v.ready,true);
 const off=fixture();off.cmd('vad kapat');off.cmd('gurultu temizleyici kapat');
 off.hub.capture({},()=>{}).stop();await wait();a.equal(off.calls.length+off.workers.length,0);
 const missing=fixture();missing.change(()=>({ok:false,status:503}));await missing.d.load();a.match(missing.d.err,/503/);
 const samples=new Float32Array(480);a.equal(missing.d.stream(samples,48000),samples);
 missing.change(null);await missing.d.load();a.equal(missing.d.ready,true);a.equal(missing.d.err,'');
 const racing=fixture();let resolve;
 racing.change(()=>new Promise(done=>resolve=done));
 const loading=racing.d.load();await wait();racing.cmd('gurultu temizleyici kapat');
 a.equal(racing.calls[0].signal.aborted,true);
 racing.change(null);racing.cmd('gurultu temizleyici ac');await racing.d.load();
 resolve({ok:false,status:404});await loading;a.equal(racing.d.ready,true);a.equal(racing.d.err,'');
 const lost=fixture();lost.change(({signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('kesildi')))));
 const timeout=lost.d.load();await wait();lost.tick(12000);await timeout;a.match(lost.d.err,/zaman/);
 lost.change(null);await lost.d.load();a.equal(lost.d.ready,true);
 const exit=fixture();exit.v.load();for(const cb of exit.events.pagehide)cb({persisted:true});a.ok(!exit.workers[0].closed);
 for(const cb of exit.events.pagehide)cb({persisted:false});a.equal(exit.workers[0].closed,true);
 const bad=fixture();bad.change(()=>{throw Error('ilk deneme')});await bad.d.load();bad.change(null);await bad.d.load();a.equal(bad.d.ready,true);
 console.log('PASS açılış, durumlar, ortak yükleme, devre dışı, zaman aşımı, geç yanıt, kapatma ve tekrar yükleme');
})().catch(e=>{console.error(e);process.exitCode=1});
