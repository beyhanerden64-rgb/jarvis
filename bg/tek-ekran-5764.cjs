'use strict';
// Gerçek tarayıcı deposu, yapay kayıtlar. Dış ağ, yerel hesap ve mikrofon yok.
const {open,BR}=require('./ortak.cjs'),a=require('node:assert/strict');
(async()=>{
 const h=await open({extra:{'set.speakOn':'0','set.autoListen':'0','teklif.kapali':true},ctxOpts:{serviceWorkers:'allow'},setup:async ctx=>{
   await require('./test-cevrimdisi-5764.cjs').blockRegistration(ctx);
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route('**/*',r=>new URL(r.request().url()).origin==='http://localhost:8000'?r.fallback():r.abort());
 }});
 try{
 const p=h.p;
 const recorded=await p.evaluate(async()=>{
   const {inner,stat}=window.jarvisKurtarma,old=inner.tt;
   const results=[];
   try{
     for(const mode of ['error','wait','cancel']){
       const label='prova-'+mode;
       const before=timers.length,stalls=stat.takilma;
       let calls=0;
       inner.tt=async()=>{
         calls++;
         window.__base.localCommand('not al '+label);
         window.__base.localCommand('8 dakika sayaç kur');
         if(mode==='wait')await new Promise(r=>setTimeout(r,9450));
         if(mode==='cancel')throw new DOMException('Test','AbortError');
         throw Error('Örnek işlem sonrasında hata');
       };
       await typedTurn('not al '+label,false);
       const count=rows=>rows.filter(x=>x.kind==='note'&&x.text===label).length;
       results.push([mode,calls,count(items),count(store.get('items',[])),timers.length-before,stat.takilma-stalls]);
     }
   }finally{inner.tt=old}
   return [results, JSON.stringify(store.get('kurtar.hatalar',[])).includes('prova-')];
 });
 console.log('TEK',BR,JSON.stringify(recorded));
 a.deepEqual(recorded,[[['error',1,1,1,1,0],['wait',1,1,1,1,1],['cancel',1,1,1,1,0]],false]);
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!window.jarvisKurtarma && timers.length>=3,null,{timeout:6500});
 const saved=await p.evaluate(()=>[items.filter(x=>x.kind==='note'&&x.text.startsWith('prova-')).length,timers.length]);
 console.log('KALICI',BR,JSON.stringify(saved));
 a.deepEqual(saved,[3,3]);a.deepEqual(h.errs,[]);a.equal(h.asked.length,0);
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
