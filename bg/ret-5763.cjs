'use strict';
const {open,BR}=require('./ortak.cjs');
const a=require('node:assert/strict');
const tests={"guards":["5 dakika sonra hatırlatma","10 saniye sonra haber verme","2 dakika sonra söyleme","5 dakika sonra uyarma","2 dakika sonra hatırlatmayın","Sayaçları iptal etme","Sayaçları durdurma lütfen","Sakın alarmı kapatma","Sayacı silmeyin","Zamanlayıcıyı durdurmayın","2 dakika geri sayım başlatma","7 dakika sayaç kurma","Lütfen 3 dakika alarm kurmayın","2 dakika sayaç kurmanı istemiyorum","Sayaçları silme","5 dakika alarm kurma lütfen","3 dakika zamanlayıcı başlatmayın","Hatırlatmayı iptal etmeyin","Sayaçları iptal etmek istemiyorum","5 dakika sonra beni uyarma","5 dakika sonra hatırlatmanı istemiyorum"],"checks":["5 dakika sonra hatırlat","10 saniye sonra haber ver","2 dakika sonra söyle","5 dakika sonra uyar","1 dakika sayaç kur","7 dakika alarm kur","10 saniye geri sayım başlat","Sayaçları durdur","Sayaçları iptal et","Alarmı kapat"]};
async function run(){
 const h=await open({ctxOpts:{serviceWorkers:'block'},extra:{'set.speakOn':'0','set.autoListen':'0','set.readTyped':false},reply:()=> 'Deneme',setup:async ctx=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route('**/*',r=>['http://localhost:8000','https://generativelanguage.googleapis.com'].includes(new URL(r.request().url()).origin)?r.fallback():r.abort());
 }});
 try{
 h.p.on('crash',()=>console.log('PAGE CRASH',BR));
 await h.wait(2100);
 for(const mode of ['typed','spoken']){
  const before=h.asked.length;
  const data=await h.p.evaluate(async({mode,tests})=>{
   const reset=()=>{timers.slice().forEach(t=>cancelTimer(t.id));startTimer(800000,'deneme A');startTimer(900000,'deneme B')};
   const snap=()=>JSON.stringify([timers.map(t=>[t.id,t.label,t.end]),store.get('sayaclar',[]),store.get('items',[]).map(t=>t.id)]);
   reset();
   const init=snap(), rows=[];
   for (const q of tests.guards){
    window.__lastUserMsg=Date.now();
    const n=document.querySelectorAll('#feed .msg.ai').length;
    let ans;
    if(mode==='typed'){
     await typedTurn(q,false);
     if(document.querySelectorAll('#feed .msg.ai').length>n)ans=document.querySelectorAll('#feed .msg.ai')[n]?.textContent;
    }else ans=jarvisMerkez.canli(q);
    await new Promise(ok=>setTimeout(ok,100));
    rows.push([q,snap()===init,/değişiklik yapmadım/.test(ans||'')]);
   }
   const stable=snap()===init;
   const positive=[];
   for(const [i,q] of tests.checks.entries()){
    reset();window.__lastUserMsg=Date.now();
    if(mode==='typed')await typedTurn(q,false);else jarvisMerkez.canli(q);
    await new Promise(ok=>setTimeout(ok,200));
    const expected=i<7?3:0;
    positive.push([q,timers.length,store.get('sayaclar',[]).length,expected]);
   }
   timers.slice().forEach(t=>cancelTimer(t.id));
   return {rows,positive,stable};
  },{mode,tests});
  const failed=data.rows.filter(x=>!x[1]||!x[2]),bad=data.positive.filter(x=>x[1]!==x[3]||x[2]!==x[3]);
  console.log('RETTEST',BR,mode,JSON.stringify({n:data.rows.length,failed,positive:data.positive.length,bad,stable:data.stable,model:h.asked.length-before}));
  a.equal(failed.length,0);a(data.stable);a.equal(bad.length,0);a.equal(h.asked.length,before);
 }
 }finally{await h.b.close()}
}
run().catch(e=>{console.error(e);process.exit(1)});
