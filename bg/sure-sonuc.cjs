'use strict';
const {open,BR}=require('./ortak.cjs');
const a=require('node:assert/strict');
const tests={"guards":["5 dakika sonra hatırlatma","10 saniye sonra haber verme","2 dakika sonra söyleme","5 dakika sonra uyarma","2 dakika sonra hatırlatmayın","Sayaçları iptal etme","Sayaçları durdurma lütfen","Sakın alarmı kapatma","Sayacı silmeyin","Zamanlayıcıyı durdurmayın","2 dakika geri sayım başlatma","7 dakika sayaç kurma","Lütfen 3 dakika alarm kurmayın","2 dakika sayaç kurmanı istemiyorum","Sayaçları silme","5 dakika alarm kurma lütfen","3 dakika zamanlayıcı başlatmayın","Hatırlatmayı iptal etmeyin","Sayaçları iptal etmek istemiyorum","5 dakika sonra beni uyarma","5 dakika sonra hatırlatmanı istemiyorum"],"checks":["5 dakika sonra hatırlat","10 saniye sonra haber ver","2 dakika sonra söyle","5 dakika sonra uyar","1 dakika sayaç kur","7 dakika alarm kur","10 saniye geri sayım başlat","Sayaçları durdur","Sayaçları iptal et","Alarmı kapat"]};
tests.checks.push('5 dakika sonra su içmeyi hatırlat');
tests.guards.push('18 dakika sonra bana hatırlatma','Lütfen sayaçları iptal etmeyin','Saat 10.00 alarmı silme','30 saniye sonra söylemeyin');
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
   const snap=()=>JSON.stringify([timers.map(t=>[t.id,t.label,t.end]),store.get('sayaclar',[]),store.get('items',[]).map(t=>t.id),store.get('jobs',[]),!!document.querySelector('.ksSayac')]);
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
    const saved=store.get('items',[]), t=Date.now(), jobs=store.get('jobs',[]).length;
    let reply;
    if(mode==='typed'){await typedTurn(q,false);reply=document.querySelectorAll('#feed .msg.ai')[document.querySelectorAll('#feed .msg.ai').length-1]?.textContent}
    else reply=jarvisMerkez.canli(q);
    await new Promise(ok=>setTimeout(ok,320));
    const j=store.get('jobs',[]).slice(jobs), count=timers.length, disk=store.get('sayaclar',[]).length;
    const icon=document.querySelector('.ksSayac span')?.textContent;
    const secs=x=>Math.round((x-t)/1000);
    let good=false;
    const entries=store.get('items',[]);
    if (i===0) good=/Neyi hatırlatayım/.test(reply||'') && !j.length && count===2 && disk===2 && JSON.stringify(saved)===JSON.stringify(entries);
    else if(i===10){
      const add=entries.filter(x=>!saved.some(y=>y.id===x.id)), reminder=add[0];
      const due=Date.parse(reminder?.due);
      good=add.length===1 && reminder.kind==='task' && /su iç/.test(reminder.text) && !j.length && count===2 && disk===2 &&
        Math.floor(due/60000)>=Math.floor(t/60000)+5 && Math.floor(due/60000)<=Math.floor(Date.now()/60000)+5;
      console.log('Reminder checked',!!good);
    }
    else if(i===2) good=count===2 && disk===2 && j.length===1 && j[0].kind==='once' &&
      Math.abs(secs(j[0].next)-120)<=2 && j[0].cmd==='söyle' && j[0].tur==='komut';
    else if(i===6)good=count===2 && disk===2 && !!icon && /^0:(10|09)$/.test(icon) && j.length===0;
    else if(i>=7)good=!count&&!disk&&!j.length;
    else good=count===3&&disk===3&&Math.abs(secs(timers.at(-1).end)-[0,10,0,300,60,420][i])<=2&&!j.length;
    positive.push([q,good,count,disk,j.map(x=>[x.kind,x.tur,secs(x.next),x.cmd.slice(0,15)]),icon||'',String(reply||'').slice(0,95)]);
    document.querySelector('.ksSayac button')?.click();
   }
   timers.slice().forEach(t=>cancelTimer(t.id));
   const n=document.querySelectorAll('#feed .msg.alarm').length;
   if(mode==='typed')await typedTurn('3 saniye sayaç kur',false);else jarvisMerkez.canli('3 saniye sayaç kur');
   const active=timers.length===1 && store.get('sayaclar',[]).length===1;
   await new Promise(ok=>setTimeout(ok,4900));
   const expired=active && document.querySelectorAll('#feed .msg.alarm').length===n+1 && !timers.length && !store.get('sayaclar',[]).length;
   return {rows,positive,stable,expired};
  },{mode,tests});
  const failed=data.rows.filter(x=>!x[1]||!x[2]),bad=data.positive.filter(x=>!x[1]);
  console.log('RETTEST',BR,mode,JSON.stringify({n:data.rows.length,failed,positive:data.positive.length,bad,stable:data.stable,expired:data.expired,model:h.asked.length-before}));
  console.log('ROUTES',mode,JSON.stringify(data.positive));
  if(failed.length||!data.expired||!data.stable||bad.length||h.asked.length!==before)process.exitCode=1;
 }
 }finally{await h.b.close()}
}
run().catch(e=>{console.error(e);process.exit(1)});
