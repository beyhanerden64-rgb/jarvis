'use strict';
// Yerel tarayıcı karşılaştırması, sayfada ürün kodu yoktur.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
  for(const mode of ['simple','layers','cancel','settled']){
   const ctx=await b.newContext(),p=await ctx.newPage();
   const pageErrors=[],events=[];let count=0;
   p.on('pageerror',e=>pageErrors.push(String(e.message).slice(0,130)));
   p.on('console',m=>{if(['CAUGHT','WINDOW_ERROR','UNHANDLED'].includes(m.text()))events.push(m.text())});
   let signal;
   await ctx.route('**/*',async r=>{
    const u=new URL(r.request().url());
    if(u.origin!=='http://localhost:8000')return r.abort();
    if(u.pathname==='/test')return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Yerel test</title>'});
    if(u.pathname==='/sample'){
     count++;signal();
     await new Promise(resolve=>setTimeout(resolve,120));
    }
    return r.abort().catch(()=>{});
   });
   await p.goto('http://localhost:8000/test');
   for(let i=0;i<8;i++){
    const begin=new Promise(r=>signal=r);
    await p.evaluate(mode=>{
     addEventListener('unhandledrejection',()=>console.log('UNHANDLED'));
     addEventListener('error',()=>console.log('WINDOW_ERROR'));
     const ac=new AbortController();
     if(mode==='cancel')addEventListener('pagehide',()=>ac.abort());
     const send=()=>fetch('/sample',{signal:ac.signal});
     const first=()=>send().then(x=>x,e=>{throw e});
     const second=async()=>{try{return await first()}catch(e){throw e}};
     const third=async()=>await second();
     window.pending=(async()=>{try{await (mode==='simple'?send():third())}catch{console.log('CAUGHT')}})();
    },mode);
    await begin;
    if(mode==='settled')await p.evaluate(()=>window.pending);
    await p.reload({waitUntil:'load'});
   }
   await p.waitForTimeout(200);
   console.log('BARE',mode,'req',count,'page',pageErrors.length,'uncaught',events.filter(x=>x!=='CAUGHT').length,'caught',events.filter(x=>x==='CAUGHT').length,pageErrors[0]||'');
   assert.equal(count,8);
   if(mode==='settled'){assert.equal(pageErrors.length,0);assert.deepEqual(events,Array(8).fill('CAUGHT'))}
   await ctx.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
