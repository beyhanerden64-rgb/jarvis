// Süre boyunca tek tarayıcı oturumu. Hesapsız test; ses ve dış sağlayıcılar taklit edilir.
// Örnek: SATURN_BUILD_SHA=<tam commit> node bg/dayaniklilik.cjs 24 ./24s.jsonl
'use strict';
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{performance}=require('node:perf_hooks'),{inspect}=require('./dayaniklilik-kanit.cjs');
const hours=Number(process.argv[2]||24),filename=process.argv[3],sha=process.env.SATURN_BUILD_SHA;
assert([24,72].includes(hours));assert(filename,'Benzersiz JSONL kayıt yolu gerekli');assert.match(sha??'',/^[0-9a-f]{40}$/);
const session=crypto.randomUUID(),rows=[];
let fd;
const record=(status,fields={})=>{
 const r={at:new Date().toISOString(),session,hours,sha,status,...fields};
 fs.writeSync(fd,JSON.stringify(r)+'\n');fs.fsyncSync(fd);rows.push(r);console.log(JSON.stringify(r));
};
(async()=>{
 fd=fs.openSync(filename,'wx'); // eski bir oturumun üzerine asla yazma
 const h=await open({setup:async ctx=>{
  await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
  await ctx.routeWebSocket(/.*/,()=>{});
 }});
 const start=performance.now(),wallStart=Date.now();let previous=start,n=0,baseHeap=null,baseNodes=null;
 record('START',{at:new Date(wallStart).toISOString(),scope:'tek tarayıcı, taklit ses ve dış kaynaklar'});
 try{
  for(;;){
   const began=performance.now(),measuredAt=Date.now(),gap=began-previous,elapsed=began-start;
   assert(gap<=105000,'ölçüm kesintisi');
   const m=await h.p.evaluate(async()=>{
    const result=await window.SaturnCore.diagnose();if(!result.includes('Yüklenen bileşen'))throw Error('Tanı kesildi');
    return {heap:performance.memory?.usedJSHeapSize||null,log:store.get('core.log',[]).length,nodes:document.querySelectorAll('*').length};
   });
   assert(m.log<=80);assert(!h.errs.length,JSON.stringify(h.errs.slice(0,3)));
   if(n===30){baseHeap=m.heap;baseNodes=m.nodes;}
   // Sürekli aşırı büyümeyi saklama; GC nedeniyle tek sıçramayı bellek sızıntısı sayma.
   assert(baseNodes===null||m.nodes<=baseNodes+2500,'DOM büyümesi');
   assert(baseHeap===null||m.heap===null||m.heap<baseHeap+256*1024*1024,'bellek üst sınırı');
   record('SAMPLE',{at:new Date(measuredAt).toISOString(),n:n++,elapsed:Math.round(elapsed),gap:Math.round(gap),ms:Math.round(performance.now()-began),...m,ok:true});previous=began;
   if(Math.min(elapsed,measuredAt-wallStart)>=hours*3600000){
    const end={at:new Date(measuredAt).toISOString(),finishedAt:new Date().toISOString(),sha,session,hours,status:'END',samples:n,elapsed:Math.round(elapsed),result:'PASS'};
    const r=inspect([...rows,end],{hours,sha});assert(r.pass,JSON.stringify(r));record('END',end);console.log('PASS gerçek süre',hours,'saat, örnek',n);break;
   }
   // Başlangıç zamanına göre 60 saniye hedefi; işlemin süresi aralıkta sayılır.
   const next=Math.max(0,60000-(performance.now()-began));await h.wait(next);
  }
 }catch(e){record('FAIL',{sha,error:String(e.message).slice(0,200)});throw e}
 finally{await h.b.close();fs.closeSync(fd);fd=undefined}
})().catch(e=>{if(fd!==undefined){try{fs.closeSync(fd)}catch{}}console.error(e);process.exitCode=1});
