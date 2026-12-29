'use strict';
const {open,BR}=require('./ortak.cjs');
(async()=>{
 const h=await open({ctxOpts:process.env.MODE==='natural'?{}:{serviceWorkers:'block'},extra:{'set.speakOn':'1','set.autoListen':'0'},reply:()=> 'Mavi gezegen parlaktır.',setup:async(ctx,p)=>{
 p.on('close',()=>console.log('EVENT page-close'));
 p.on('crash',()=>console.log('EVENT page-crash'));
 p.on('pageerror',err=>console.log('EVENT page-error',err.name));
 p.on('console',e=>{if(/^TRACE [a-z0-9-]+$/.test(e.text()))console.log(e.text())});
 p.on('framenavigated',frame=>{if(frame===p.mainFrame())console.log('EVENT main-frame')});
 ctx.on('close',()=>console.log('EVENT context-close'));
 ctx.browser().on('disconnected',()=>console.log('EVENT disconnected'));
 await ctx.routeWebSocket(/.*/,()=>{});
 await ctx.route('**/*',r=>['http://localhost:8000','https://generativelanguage.googleapis.com'].includes(new URL(r.request().url()).origin)?r.fallback():r.abort());

 }});
 const p=h.p;await h.wait(4000);
 console.log('PHASE arithmetic');
 const out=await p.evaluate(async()=>{
 const sleep=t=>new Promise(r=>setTimeout(r,t)), rows=[];
 for(const [q,n] of [['13+26',39],['9-13',-4],['12×8',96],['121÷11',11],['2^3^2',512],['sqrt(144)',12],['15%*300',45],['(3+4)*5',35],['3,5+4,7',8.2],['sin(30)',Math.sin(30)],['cos(60)',Math.cos(60)],['sin(30°)',0.5],['cos(60°)',0.5],['15/100*300',45],['log(1000)',3],['7/0',null],['sqrt(-1)',null],['(5+6',null]]){
 const a=opLog.length,b=performance.now();
 await window.jarvisRunTools(['hesapla|'+q],{say:()=>{}});
 const o=opLog.at(-1);rows.push([q,n,opLog.length>a,o?.status,String(o?.result||'').slice(0,60),Math.round((performance.now()-b)*10)/10]);
 }
 console.log('TRACE arithmetic-done');
 const talk=[];
 for(const q of ['Bana bir masal anlatır mısın','Bana kısa bir hikâye anlat','Bulutların nasıl oluştuğunu açıklar mısın','Gökkuşağı neden oluşur','Yıldızları bana tek cümleyle anlat']){
 console.log('TRACE speech-'+talk.length);
 const n=window.__spoken.length,m=document.querySelectorAll('#feed .msg.ai').length,s=performance.now();
 window.__lastUserMsg=Date.now();typedTurn(q,true).catch(()=>{});let txt=null,voice=null;
 while(performance.now()-s<5000){await sleep(25);
 if(!txt&&[...document.querySelectorAll('#feed .msg.ai')].slice(m).some(x=>/Mavi gezegen/i.test(x.textContent)))txt=Math.round(performance.now()-s);
 if(!voice&&window.__spoken.slice(n).some(x=>/Mavi gezegen/i.test(x)))voice=Math.round(performance.now()-s);
 if(txt&&voice)break}
 await sleep(1250); talk.push([q,txt,voice,window.__spoken.slice(n).filter(x=>/Mavi gezegen/i.test(x)).length]);
 }
 return [{rows,talk,tools:Object.keys(TOOLS).length,routes:jarvisRota.liste().length,conflicts:jarvisRota.denetle().length}];
 });
 const a=require('node:assert/strict');
 for(const [q,text,voice,count] of out[0].talk) { a(text&&voice&&count===1,q); }
 console.log('PASS '+BR+' beş sahte yanıt, her biri bir kez ses kuyruğunda');
 console.log('PHASE timer'); const test=await p.evaluate(async()=>{
 let rows=[];
 for(const q of ['1,5 dakika sayaç kur','1.5 dakika sayaç kur','yarım saat sayaç kur','10 dakika sayaç kur','bir buçuk saat sayaç kur','25 dakika sayaç kur','on beş dakika sayaç kur','bir dakika sonra hatırlat','15 saniye sayaç kur','7 dakika sayaç kurma']){
 console.log('TRACE timer-'+rows.length);const m=timers.length; window.__lastUserMsg=Date.now();
 await Promise.race([typedTurn(q,false),new Promise(r=>setTimeout(r,2600))]);
 rows.push([q,timers.length-m,timers.slice(m).map(t=>Math.round((t.end-Date.now())/1000))]);timers.slice(m).forEach(t=>cancelTimer(t.id));
 }
 return rows;
 });
 await p.evaluate(()=>{startTimer(3600000,'deneme');const k=store.get('sayaclar',[]);k[0].end=Date.now()-120000;store.set('sayaclar',k)});
 console.log('PHASE reload');await p.reload();await h.wait(4800);
 const normal=await p.evaluate(()=>[!!document.querySelector('#feed .msg.alarm')?.innerText.includes('deneme'),timers.length]);
 await p.evaluate(()=>{startTimer(500,'ikinci')});
 await p.waitForFunction(()=>[...document.querySelectorAll('#feed .msg.alarm')].some(x=>x.innerText.includes('ikinci')),null,{timeout:5000});
 const seen=await p.evaluate(()=>[store.get('sayaclar',[]).length,document.querySelectorAll('#feed .msg.alarm').length]);
 console.log('PHASE reload');await p.reload();await h.wait(4500);
 const after=await p.evaluate(()=>[store.get('sayaclar',[]).length,document.querySelectorAll('#feed .msg.alarm').length]);

 a.deepEqual(normal,[true,0]);a.deepEqual(after,[0,1]);
 for(const [q,n,added,status,msg] of out[0].rows) {
   a(added);a.equal(status,n===null?'başarısız':'başarılı',q);
   if(n!==null){const m=msg.match(/= ([-0-9,]+)/);a(m && Math.abs(Number(m[1].replace(',','.'))-n)<1e-6,q)}
   else a(msg.includes('Sonlu bir sayısal sonuç alınamadı'),q);
 }
 for(const [i,s] of [90,90,1800,600,5400,1500,900,null,15,0].entries()){
   if(s===null)continue;
   a.equal(test[i][1],s?1:0,test[i][0]);if(s)a(Math.abs(test[i][2][0]-s)<=3,test[i][0]);
 }
 const voice=await p.evaluate(()=>{
  const trials=[];
  for(const q of ['7 dakika sayaç kurma','sayaç kurmayın','10 dakika alarm başlatma','2 saat zamanlayıcı ayarlama','1,5 dakika sayaç kur','1.5 dakika sayaç kur']){
   const m=timers.length; const msg=jarvisMerkez.canli(q);
   trials.push([timers.length-m,Math.round((timers[m]?.end-Date.now())/1000)||0,!!msg]);
   timers.slice(m).forEach(t=>cancelTimer(t.id));
  }return trials;
 });
 for(const [i,[n,sec,reply]] of voice.entries()){
   a.equal(n,i<4?0:1);a(reply);if(n)a(Math.abs(sec-90)<2);
 }
 console.log('PASS '+BR+' sesli komut metni, 4 olumsuz komut ve 2 kesirli süre');
 const rescue=await p.evaluate(async()=>{
   const old=window.fetch;let calls=0,models=0,aborts=0;
   window.fetch=(u,opt={})=>{
     if(String(u).includes('generativelanguage'))models++;
     calls++;
     return new Promise((resolve,reject)=>{opt.signal?.addEventListener('abort',()=>{aborts++;reject(new DOMException('İptal','AbortError'))},{once:true})});
   };
   try{
     const t=performance.now(),r=await jarvisNet.cevapla('Deniz neden mavidir?','',{ms:220,signal:new AbortController().signal});
     const elapsed=performance.now()-t;
     const c=new AbortController(),s=performance.now();
     const task=jarvisNet.cevapla('Kutup neden soğuktur?','',{ms:3500,signal:c.signal});
     setTimeout(()=>c.abort(),60);
     const r2=await task;
     return {elapsed,second:performance.now()-s,none:r===null&&r2===null,calls,models,aborts};
   }finally{window.fetch=old}
 });
 a(rescue.none && rescue.calls>=2 && rescue.aborts>=2 && !rescue.models && rescue.elapsed<1700 && rescue.second<1500,JSON.stringify(rescue));
 console.log('PASS '+BR+' yedek kaynaklar yanıt vermezse süre sınırı ve iptal',JSON.stringify(rescue));
 console.log('PASS hesap sonucu, olumsuz emir, ondalık süre, yeniden açılış');await h.b.close();process.exit(0);
})().catch(e=>{console.error(e.stack.slice(0,480));process.exit(1)});
