'use strict';
const {open,BR}=require('./ortak.cjs');
const print=(x,data)=>require('fs').writeSync(1,x+' '+require('zlib').deflateSync(JSON.stringify(data)).toString('base64')+'\n');
(async()=>{
 const h=await open({ctxOpts:{serviceWorkers:'block'},extra:{'set.speakOn':'1','set.autoListen':'0'},reply:()=> 'Mavi gezegen parlaktır.',setup:async(ctx,p)=>{
 await ctx.routeWebSocket(/.*/,()=>{});
 await ctx.route('**/*',r=>['http://localhost:8000','https://generativelanguage.googleapis.com'].includes(new URL(r.request().url()).origin)?r.fallback():r.abort());
 if(BR==='chromium')await p.coverage.startJSCoverage({resetOnNavigation:false});
 }});
 const p=h.p;await h.wait(4000);
 const out=await p.evaluate(async()=>{
 const sleep=t=>new Promise(r=>setTimeout(r,t)), rows=[];
 for(const [q,n] of [['13+26',39],['9-13',-4],['12×8',96],['121÷11',11],['2^3^2',512],['sqrt(144)',12],['15%*300',45],['(3+4)*5',35],['3,5+4,7',8.2],['sin(30)',0.5],['cos(60)',0.5],['log(1000)',3],['7/0',null],['sqrt(-1)',null],['(5+6',null]]){
 const a=opLog.length,b=performance.now();
 await window.jarvisRunTools(['hesapla|'+q],{say:()=>{}});
 const o=opLog.at(-1);rows.push([q,n,opLog.length>a,o?.status,String(o?.result||'').slice(0,60),Math.round((performance.now()-b)*10)/10]);
 }
 const talk=[];
 for(const q of ['Bana bir masal anlatır mısın','Bana kısa bir hikâye anlat','Bulutların nasıl oluştuğunu açıklar mısın','Gökkuşağı neden oluşur','Yıldızları bana tek cümleyle anlat']){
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
 print('ANSWER62',out);
 if(BR==='chromium'){
 const cov=(await p.coverage.stopJSCoverage()).filter(x=>x.url.startsWith('http://localhost:8000/')).map(x=>[new URL(x.url).pathname,x.text.length,x.ranges.reduce((a,r)=>a+r.end-r.start,0)]);
 print('COVER62',cov);
 }
 await p.evaluate(()=>{startTimer(3600000,'deneme');const k=store.get('sayaclar',[]);k[0].end=Date.now()-120000;store.set('sayaclar',k)});
 await p.reload();await h.wait(4800);
 const normal=await p.evaluate(()=>[!!document.querySelector('#feed .msg.alarm')?.innerText.includes('deneme'),timers.length]);
 await p.evaluate(()=>{startTimer(500,'ikinci')});
 await p.waitForFunction(()=>[...document.querySelectorAll('#feed .msg.alarm')].some(x=>x.innerText.includes('ikinci')),null,{timeout:5000});
 const seen=await p.evaluate(()=>[store.get('sayaclar',[]).length,document.querySelectorAll('#feed .msg.alarm').length]);
 await p.reload();await h.wait(4500);
 const after=await p.evaluate(()=>[store.get('sayaclar',[]).length,document.querySelectorAll('#feed .msg.alarm').length]);
 print('TIMER62',[{normal,seen,after}]);await h.b.close();process.exit(0);
})().catch(e=>{console.error(e.message.slice(0,300));process.exit(1)});
