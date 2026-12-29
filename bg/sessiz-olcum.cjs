'use strict';
const a=require('node:assert/strict'), fs=require('node:fs'), {open,BR}=require('./ortak.cjs');
const old=fs.readFileSync('pusula.js','utf8');
const prev='sadece yaz|yalnizca yaz';
const next='(?:sadece|yalnizca|yalniz) yaz|(?:(?:sadece|yalnizca|yalniz) )?(?:yazili(?: olarak)?|yazi ile|yaziyla|metin olarak) (?:cevapla|yanitla|(?:cevap|yanit) ver)';
a.equal(old.split(prev).length,2);const updated=old.replace(prev,next);
const cases=['Sadece yaz','Sesli yanıt verme','Yalnızca yazılı cevap ver.','Lütfen sadece yazılı yanıt ver.','Yalnız yazılı cevap ver','Yalnızca yazı ile yanıt ver','Bana yazılı cevap ver','Bunu bir cümleyle anlatır mısın?'];
async function run(patched){
 const h=await open({extra:{'set.speakOn':'1','set.autoListen':'0','set.readTyped':true},reply:()=> 'Kısa örnek yanıt.',setup:async ctx=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(patched&&u.origin==='http://localhost:8000'&&u.pathname==='/pusula.js')return r.fulfill({contentType:'application/javascript',body:updated});
   return ['http://localhost:8000','https://generativelanguage.googleapis.com'].includes(u.origin)?r.fallback():r.abort();
  })
 }});
 try{
  await h.wait(2200);
  const rows=[];
  for(const [i,q] of cases.entries()){
   const start=h.asked.length;
   const data=await h.p.evaluate(async q=>{
    const text=()=>document.querySelectorAll('#feed .msg.ai').length;
    const n=window.__spoken.length,m=text();
    window.__lastUserMsg=Date.now();
    const silent=window.SaturnCore.silentOnly(q);
    await typedTurn(q,true);
    await new Promise(ok=>setTimeout(ok,1650));
    return [silent,text()-m,window.__spoken.length-n];
   },q);
   rows.push([...data,h.asked.length-start])
  }
  console.log('SESSIZ',BR,patched?'new':'original',JSON.stringify(rows));
  if(patched){
   for(const r of rows.slice(0,-1))a(r[0]&&r[1]>0&&!r[2]&&!r[3]);
   a(!rows.at(-1)[0]&&rows.at(-1)[2]>0);
  }
 }finally{await h.b.close()}
}
(async()=>{await run(false);await run(true);console.log('PASS sessiz istek ve sonraki sesli soru');process.exit(0)})().catch(e=>{console.error(e.name,e.message.slice(0,150));process.exit(1)});
