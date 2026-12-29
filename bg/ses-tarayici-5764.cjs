'use strict';
// Gerçek wasm ve ONNX dosyaları, yapay giriş ve yalnız yerel ağ.
const {open,BR}=require('./ortak.cjs'),a=require('node:assert/strict');
(async()=>{
 const calls=[];
 const h=await open({extra:{'set.autoListen':'0','set.speakOn':'0','teklif.kapali':true},ctxOpts:{serviceWorkers:'allow'},setup:async(ctx,p)=>{
   await require('./test-cevrimdisi-5764.cjs').blockRegistration(ctx);
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route('**/*',route=>{
     const u=new URL(route.request().url());
     if(u.origin!=='http://localhost:8000')return route.abort();
     if(u.pathname.startsWith('/vad/')||u.pathname.startsWith('/zerre/ort/'))calls.push(u.pathname);
     return route.fallback();
   });
   p.on('pageerror',e=>console.error('PAGE ERROR',e.stack));
   await p.addInitScript(locked=>{
     if(window!==top)return;
     window.micCalls=0;
     if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:!locked,writable:!locked,value:()=>{window.micCalls++;return Promise.reject(new Error('Sınama profili'))}});
   },process.env.LOCK_MIC==='1');
 }});
 try{
   const p=h.p;
   await p.waitForTimeout(3300);
   const idle=await p.evaluate(()=>({vad:jarvisVAD.ready,filter:jarvisDenoise.ready,calls:window.micCalls}));
   console.log('IDLE',BR,JSON.stringify(idle),JSON.stringify(calls));
   a.deepEqual(idle,{vad:false,filter:false,calls:0});a.deepEqual(calls,[]);
   const r=await p.evaluate(async()=>{
     const start=performance.now();
     const part=()=>({connect(){},disconnect(){}});
     const hub=window.AudioHub,ctx=hub.ctx,prime=hub.prime;
     let count=0;
     const proc=part();
     hub.prime=()=>{};
     hub.ctx={state:'running',sampleRate:48000,createMediaStreamSource:part,createGain:()=>({...part(),gain:{}}),createScriptProcessor:()=>proc};
     const cap=hub.capture({},()=>count++);
     const data=new Float32Array(4096);
     proc.onaudioprocess({inputBuffer:{getChannelData:()=>data}});
     const first=performance.now()-start;
     let vad=null,rn=null;
     while(performance.now()-start<23000){
        const t=performance.now()-start;
        if(vad===null&&jarvisVAD.ready)vad=t;
        if(rn===null&&jarvisDenoise.ready)rn=t;
        if(vad!==null&&rn!==null)break;
        await new Promise(done=>setTimeout(done,20));
     }
     const clean=jarvisDenoise.clean([data],48000)[0];
     const silence=await jarvisVAD.test();
     cap.stop();hub.ctx=ctx;hub.prime=prime;
     return {count,first,vad,rn,err:jarvisVAD.err.slice(0,120),rnErr:jarvisDenoise.err.slice(0,120),silence:silence?.silence,filter:clean!==data&&clean.length===data.length&&clean.every(Number.isFinite),mic:window.micCalls};
   });
   console.log('VOICE',BR,JSON.stringify(r),JSON.stringify(calls));
   a.equal(r.mic,0);a.equal(r.count,1);a.equal(r.filter,true);
   a.ok(r.vad!==null&&r.rn!==null&&r.silence>=0&&r.silence<0.5);
   a.equal(calls.filter(x=>x.endsWith('rnnoise.wasm')).length,1);
   const diag=await p.evaluate(()=>({api:!!navigator.mediaDevices,observer:window.jarvisSesAgi?.T?.micObserver||'',ok:!!window.jarvisSesAgi?.diagnose}));
   console.log('DIAG',BR,process.env.LOCK_MIC,JSON.stringify(diag));
   a.ok(diag.ok&&diag.api);
   a.equal(diag.observer,process.env.LOCK_MIC==='1'?'readonly':'');
   a.deepEqual(h.errs,[]);
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
