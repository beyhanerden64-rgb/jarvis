'use strict';
const a=require('node:assert/strict'), fs=require('node:fs'), {open,BR}=require('./ortak.cjs');
const cases=['Sadece yaz','Sesli yanıt verme','Yalnızca yazılı cevap ver.','Lütfen sadece yazılı yanıt ver.','Yalnız yazılı cevap ver','Yalnızca yazı ile yanıt ver','Bana yazılı cevap ver','Bunu bir cümleyle anlatır mısın?'];
async function run(){
 const h=await open({extra:{'set.speakOn':'1','set.autoListen':'0','set.readTyped':true},reply:()=> 'Kısa örnek yanıt.',setup:async ctx=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route('**/*',r=>{
   const u=new URL(r.request().url());
   return ['http://localhost:8000','https://generativelanguage.googleapis.com'].includes(u.origin)?r.fallback():r.abort();
  })
 }});
 try{
  h.p.on('crash',()=>console.log('CRASH',BR));
  h.p.on('close',()=>console.log('CLOSED',BR));
  h.b.on('disconnected',()=>console.log('DISCONNECTED',BR));
  await h.wait(2200);
  const bounds=await h.p.evaluate(()=>{
   const fn=window.SaturnCore.silentOnly;
   const yes=['lütfen yalnızca yazılı yanıt ver','sadece yaz','Sesli cevap verme','Bana sadece yazıyla yanıt ver','Yalnızca metin olarak cevapla','Ayşe, yazılı olarak yanıtla'];
   const no=['Yazılı cevap verme','Sadece yaz demedim','Bunu sesli söyle','Yalnızca yazılı cevap verme','Yazılı sınav hakkında konuş','Bu metni sesli oku'];
   return [yes.map(fn),no.map(fn)];
  });
  a(bounds[0].every(Boolean)&&bounds[1].every(v=>!v),JSON.stringify(bounds));
  console.log('PASS 6 silent + 6 controls');
  const rows=[];
  for(const [i,q] of cases.entries()){
   console.log('TURN',i);const start=h.asked.length;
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
  console.log('SESSIZ',BR,'fixed',JSON.stringify(rows));
  {
   for(const r of rows.slice(0,-1))a(r[0]&&r[1]>0&&!r[2]&&!r[3]);
   a(!rows.at(-1)[0]&&rows.at(-1)[2]>0);
  }
 }finally{await h.b.close()}
}
(async()=>{await run();console.log('PASS sessiz istek ve sonraki sesli soru');process.exit(0)})().catch(e=>{console.error(e.name,e.message.slice(0,150));process.exit(1)});
