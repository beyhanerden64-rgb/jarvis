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
 await p.waitForFunction(()=>performance.now()>8500);
 await p.waitForLoadState('networkidle',{timeout:15000});
 p.on('console',m=>{if(m.text().startsWith('DURUM '))console.log(m.text())});
 const recorded=await p.evaluate(async()=>{
   const {inner,stat}=window.jarvisKurtarma,old=inner.tt;
   const results=[];
   const state=tag=>console.log('DURUM '+JSON.stringify({tag,ms:Math.round(performance.now()),turn:stat.tur,phase,answering,
     panel:document.querySelector('.mw-root:not([hidden]) .mw-win, .sheet:not([hidden])')?.id??null,
     count:document.querySelectorAll('#feed .msg').length,last:document.querySelector('#feed .msg:last-child')?.className}));
   const realTimer=window.setTimeout;
   window.setTimeout=function(fn,t,...args){
     if(t!==9000||typeof fn!=='function')return realTimer(fn,t,...args);
     state('basla');
     return realTimer(function(...inner){state('kontrol');try{return fn.apply(this,inner)}finally{state('bitis')}},t,...args);
   };
   try{
     for(const mode of ['wait','error','cancel']){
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
   }finally{inner.tt=old;window.setTimeout=realTimer}
   return [results, JSON.stringify(store.get('kurtar.hatalar',[])).includes('prova-')];
 });
 console.log('TEK',BR,JSON.stringify(recorded));

 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!window.jarvisKurtarma && timers.length>=3,null,{timeout:6500});
 const saved=await p.evaluate(()=>[items.filter(x=>x.kind==='note'&&x.text.startsWith('prova-')).length,timers.length]);
 console.log('KALICI',BR,JSON.stringify(saved));
 a.deepEqual(recorded,[[['wait',1,1,1,1,1],['error',1,1,1,1,0],['cancel',1,1,1,1,0]],false]);
 a.deepEqual(saved,[3,3]);a.deepEqual(h.errs,[]);a.equal(h.asked.length,0);
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
