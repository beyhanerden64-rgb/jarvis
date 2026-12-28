// Kontrollü tarayıcı oturumunda gerçek süre geçer. Sahte mikrofon, sahte sağlayıcılar.
'use strict';
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 const hours=Number(process.argv[2]||24);assert([24,72].includes(hours));
 const h=await open({setup:async ctx=>{
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1:18571\/|localhost:8000\/)/,r=>r.abort());
  await ctx.routeWebSocket(/.*/,()=>{});
 }});
 const start=Date.now(), samples=[];
 try{
  for(;;){
   const m=await h.p.evaluate(async()=>{
    const a=await window.SaturnCore.diagnose();
    if(!a.includes('Yüklenen bileşen'))throw Error('Tanı kesildi');
    return {size:performance.memory?.usedJSHeapSize||null,log:store.get('core.log',[]).length,n:document.querySelectorAll('*').length};
   });
   samples.push(m);console.log(JSON.stringify({t:Date.now(),...m}));
   assert(m.log<=80);assert(!h.errs.length);
   if(Date.now()-start>=hours*3600000)break;
   await h.wait(60000);
  }
  console.log('PASS süre',hours,'saat, ölçüm',samples.length);
 } finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
