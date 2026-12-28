'use strict';
const {open,BR}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 const h=await open({extra:{'set.speakOn':'1','set.autoListen':'0','set.continuous':false},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
 }});
 try{
  const p=h.p;

  const values=await p.evaluate(async()=>{
   const before=window.__spoken.length;
   const r=await window.__base.think("Bana sesli yanıt verme.",{voiceTurn:true});
   const silent=r===null&&window.__turSes===null;
   const screen=document.getElementById('feed').textContent.includes('sadece ekranda');
   const cancel=window.jarvisYerelCoz("Satürn, kamerayı açma").local;
   const question=window.jarvisYerelCoz("Mesajı gönderme. Göndermem istendi mi? EVET veya HAYIR.").local;
   await new Promise(resolve=>setTimeout(resolve,800));
   return {silent,screen,cancel,question,spoken:window.__spoken.length-before};
  });
  console.log(BR,values,h.errs);
  assert.equal(values.silent,true);assert.equal(values.screen,true);
  assert.equal(values.spoken,0);assert.match(values.cancel,/işleme almadım/);
  assert.equal(values.question,'HAYIR');assert.equal(h.errs.length,0);
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
