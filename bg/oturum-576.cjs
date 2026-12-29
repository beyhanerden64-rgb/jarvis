'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync(require('node:path').join(__dirname,'../live.js'),'utf8');
function harness(){
 const sockets=[],events=new EventTarget(),doc=new EventTarget(),noop=()=>{},el=()=>({dataset:{},append:noop,after:noop,closest:el,setAttribute:noop,classList:{add:noop,remove:noop}});
 const nav={onLine:true,userAgent:'iPhone'},track={readyState:'live',muted:false};
 const hub={ctx:{state:'running',resume:async()=>{}},prime:noop,mic:async()=>({getAudioTracks:()=>[track]}),capture:()=>({stop:noop}),releaseMic:noop};
 const notes=[],timers=new Map();let seq=0;
 const env={window:{},document:Object.assign(doc,{hidden:false,createElement:el,head:el(),body:el()}),navigator:nav,AudioHub:hub,el,$:el,Option:class{},localCommand:noop,
 localStorage:{getItem:()=>'"test"',removeItem:noop},store:{get:(_,d)=>d,set:noop},opt:()=>'',instructions:()=>'',setPhase:noop,note:t=>notes.push(t),withTimeout:q=>q,
 addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events),dispatchEvent:events.dispatchEvent.bind(events),Event,CustomEvent,
 setInterval:noop,setTimeout:(fn,ms)=>{timers.set(++seq,{fn,ms});return seq},clearTimeout:id=>timers.delete(id),
 WebSocket:class{constructor(){sockets.push(this)} close(){}send(){} ready(){this.onopen();this.onmessage({data:'{"setupComplete":{}}'})}}};
 vm.runInNewContext(code,env);
 return {live:env.window.jarvisLive,nav,doc,sockets,events,track,hub,notes,timers};
}
(async()=>{
 const h=harness(),{live,sockets,nav,events}=h;
 await live.start(); sockets[0].ready(); assert.ok(live.state().ready);
 nav.onLine=false;sockets[0].onclose({code:1006,reason:''});
 live.stop();nav.onLine=true;await live.start();
 events.dispatchEvent(new Event('online'));
 assert.equal(sockets.length,2,'Önceki oturum yeni bağlantıyı değiştirdi');
 sockets[1].ready();assert.ok(live.state().ready);live.stop();
 console.log('PASS kapanan oturumun ağ dinleyicisi yeni bağlantıyı değiştirmiyor');
 for(let i=0;i<100;i++){
  await live.start();sockets.at(-1).ready();nav.onLine=false;sockets.at(-1).onclose({code:1006});
  const n=sockets.length;nav.onLine=true;events.dispatchEvent(new Event('online'));events.dispatchEvent(new Event('online'));
  assert.equal(sockets.length,n+1);sockets.at(-1).ready();assert.ok(live.state().ready);live.stop();
 }
 console.log('PASS 100 bağlantı kaybı ve geri dönüş · her turda tek soket');
 const u=harness();await u.live.start();u.sockets[0].ready();
 const pushHandle=()=>u.sockets[0].onmessage({data:JSON.stringify({sessionResumptionUpdate:{newHandle:'test-id',resumable:true}})});
 pushHandle();u.sockets[0].onclose({code:1001});[...u.timers.values()].find(t=>t.ms===0).fn();
 const setup=[];
 function open(s){s.send=msg=>setup.push(JSON.parse(msg).setup.sessionResumption.handle);s.onopen()}
 open(u.sockets[1]);assert.equal(setup[0],'test-id');
 u.sockets[1].onclose({code:1008,reason:'Invalid session resumption handle'});
 open(u.sockets[2]);assert.equal(setup[1],undefined);u.sockets[2].onmessage({data:'{"setupComplete":{}}'});
 assert.ok(u.live.state().ready);u.live.stop();
 console.log('PASS reddedilen oturum kimliği yeni bağlantıda kullanılmıyor');
 const t=harness();await t.live.start();t.sockets[0].ready();t.track.readyState='ended';t.doc.dispatchEvent(new Event('visibilitychange'));
 assert.equal(t.live.active(),false);assert.match(t.notes.at(-1),/Mikrofon/);
 console.log('PASS biten mikrofon dönüşte açık görünmüyor');
 const k=harness();k.hub.mic=async()=>{throw Error('Mikrofon izni verilmedi.')};await k.live.start();assert.equal(k.live.active(),false);
 k.sockets[0].ready();assert.equal(k.live.active(),false);console.log('PASS geç gelen kurulum izinsiz mikrofonu açmıyor');
})().catch(e=>{console.error(e);process.exitCode=1});

{
 const desk=fs.readFileSync(require('node:path').join(__dirname,'../desk.js'),'utf8');
 const tracker=vm.runInNewContext(desk.slice(desk.indexOf('  function continuity()'),desk.indexOf('  const duration=continuity();'))+'continuity()');
 let n=0;
 for(;n<=259200000;n+=30000)tracker.sample(n,n+100,true);
 assert.equal(tracker.read(n,n+100).seconds,259200);
 assert.equal(tracker.read(n+100000,n+100100).seconds,0);
 tracker.sample(n,n+100,false);tracker.sample(n+10000,n+10100,true);
 assert.equal(tracker.read(n+10000,n+10100).seconds,0);
 tracker.sample(n+120000,n+120100,true);
 assert.equal(tracker.read(n+120000,n+120100).gaps,2);
 tracker.sample(n+150000,n+700000,true);
 assert.equal(tracker.read(n+150000,n+700000).gaps,3);
 console.log('PASS simüle süre, gizli sekme, donma ve duvar saati farkı');
}
