'use strict';
// Akışı sekme ömrü boyunca tut. Uygulamanın ses ve odak sarmalayıcıları çalışmaya devam eder.
module.exports = async context=>context.addInitScript(()=>{
 const md=navigator.mediaDevices;
 if(!md)return;
 const input=async c=>{
   if(!c?.audio||c.video)throw new Error('Yalnız test sesi');
   const ac=new AudioContext();
   const tone=ac.createOscillator(), gain=ac.createGain(), out=ac.createMediaStreamDestination();
   gain.gain.value=0.0001;tone.connect(gain).connect(out);tone.start();
   (window.__saturnTestAudio??=[]).push({ac,tone,gain,out});
   await ac.resume();
   return out.stream;
 };
 Object.defineProperty(md,'getUserMedia',{configurable:true,writable:true,value:input});
});
