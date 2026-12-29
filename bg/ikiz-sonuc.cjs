'use strict';
process.env.DEV='iPhone 14 Pro';
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
let fails=0;const check=(name,v)=>{if(!v)fails++;console.log(v?'PASS':'FAIL',name)};
(async()=>{
 const h=await open({ctxOpts:{serviceWorkers:'allow'},reply:()=> 'Örnek yanıt.',extra:{'set.newsLive':'0','set.autoListen':'0','set.speakOn':'0','teklif.kapali':true},setup:async ctx=>{
   await ctx.addInitScript(()=>{try{Object.defineProperty(navigator,'serviceWorker',{value:undefined})}catch{}});
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===new URL(process.env.SATURN_URL).origin? r.fallback() : r.fulfill({status:503,body:'test'})});
 }});
const {p,b}=h;
p.on('console',e=>{if(/gundelik|rota|dogruis/.test(e.text()))console.log(e.text().slice(0,180))});
try{
console.log(await p.evaluate(()=>{
  let q='yarın 10’a deneme görevi ekle';
  const results=[];
  for(const x of [q,q.replace('’',"'"),q.replace('’a',''),q.replace('’a','’da'),q.replace('deneme','örnek'),q.replace('görevi','randevu')]){
    results.push([x,jarvisRota.bul(x)?.r.id,localCommand(x),items.length])
  }
  return [results,jarvisRota.eski(q),jarvisGundelik.etkinlik(q),items.map(i=>i.text)];
}));
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
