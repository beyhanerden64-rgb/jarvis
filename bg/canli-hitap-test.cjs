// SATÜRN 56.0.1 • Proje kökünden: node bg/canli-hitap-test.cjs
// Bağımsız birim testi. Ağ, cihaz, arayüz, model ve eylemler taklit edilir.
// Bu test yalnızca güvenilen proje kopyasında çalıştırılmalıdır.
'use strict'; process.chdir(require('node:path').join(__dirname, '..'));
const fs = require('node:fs'), vm = require('node:vm');
function part(file,start,end){
  const src=fs.readFileSync(file+'.js','utf8'), a=src.indexOf(start), b=end?src.indexOf(end,a+start.length):src.length;
  if(a<0||b<0) throw Error(file+' kaynak yapısı değişti. Testin bölümlerini gözden geçir.');
  return src.slice(a,b);
}
const source=[
 part('plus','const trLower =','const short ='),
 part('cumle','window.jarvisAd ='),
 part('medya','const normV =','const isYT ='),
 part('medya','function directCmd(t)','const _lc = localCommand;'),
 'window.jarvisMedya={directCmd};',
 part('otocekirdek','const F =').split('\n')[0],
 part('otocekirdek','const DUR =','const later ='),
 'window.jarvisOtoCekirdek={yakala};',
 part('live','function stopPlayback(','async function startMic()'),
 part('live','const filmReq =','/* 52.9 KÖK NEDEN'),
 'globalThis.eventIn=onMessage;'
].join('\n');
async function run(q, answer='işleme alındı', extra={}){
 const calls=[],log=[],bubbles=[],tools=[],noop=()=>{}, state={sources:new Set(),playAt:0,ready:extra.ready!==false,turnUser:'',aiText:'',userText:'',ws:{send:noop}};
 const c={S:state, window:{jarvisRunTools:async(items)=>{tools.push(...items);return {text:answer}}}, phase:'listening',cam:null,
   P:()=>({mobile:true}),calan:()=>false,addEventListener:noop,store:{get:(_,d)=>d,set:noop},
   setPhase:noop,archiveTurn:noop,note:noop,short:s=>s,
   bubble:(who,t)=>bubbles.push([who,t]),logOp:(...r)=>log.push(r),
   localCommand:t=>{calls.push(t);if(answer instanceof Error) throw answer;return answer}};
 vm.runInNewContext(source,c,{timeout:500});
 const send=m=>c.eventIn({data:JSON.stringify(m)});
 for (const chunk of Array.isArray(q)?q:[q]) await send({serverContent:{inputTranscription:{text:chunk}}});
 if(extra.tool) await send({toolCall:{functionCalls:[{name:'komut',id:'a',args:{komut:'pc|test'}}]}});
 await send({serverContent:{outputTranscription:{text:'MODEL'},turnComplete:true}});
 if(extra.next){
   await send({serverContent:{inputTranscription:{text:extra.next}}});
   if(extra.nextTool) await send({toolCall:{functionCalls:[{name:'komut',id:'b',args:{komut:'pc|test2'}}]}});
   await send({serverContent:{outputTranscription:{text:'SONRA'},turnComplete:true}});
 }
 return {calls,log,bubbles,tools,hush:!!state.hush,guard:!!state.filmGuard};
}
(async()=>{
 let pass=0,fail=0;
 function check(name,ok,r){ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(r)))}
 const offline=await run("kontrol","cevap",{tool:true,ready:false});check("Bağlantı hazır olmadan araç çalışmaz",offline.tools.length===0,offline);
 for(const prefix of ['','Satürn, ','Jarvis, ','Ayşe, ']){
   const r=await run(prefix+'sus');check(prefix+'sus',r.hush,r);
   for(const cmd of ['YouTube aç','dur']){
    const v=await run(prefix+cmd);check(prefix+cmd, v.calls.length===1 && v.guard,v);
   }
 }
 const a=await run('Ayşe Hanım yarın gelecek'); check('Kişi adı korunur',a.calls.length===0&&!a.hush&&a.bubbles[0]?.[1]==='Ayşe Hanım yarın gelecek',a);
 for(const val of [null,'',{text:''},new Error('test')]){
   const u=await run('YouTube aç',val);
   check('Boş/hatalı yerel sonuç '+JSON.stringify(val),u.calls.length===1&&!u.guard&&!u.log.some(x=>x[2]==='başarılı')&&u.bubbles.some(x=>x[0]==='ai'&&x[1]),u)
 }
 const t=await run('kontrol', '',{tool:true});
 check('Boş araç yanıtı başarı olamaz',t.log.some(x=>x[0]==='canlı araç'&&x[2]==='başarısız'),t);
 const w=await run('sus','ok',{next:'Ayşe, YouTube aç'});
 check('Yeni hitapla uyanma',!w.hush&&w.calls.length===1,w);
 const x=await run(['Ayşe, ','YouTube aç']);
 check('Parçalı döküm tek çağrı üretir',x.calls.length===1 && x.bubbles[0][1]==='Ayşe, YouTube aç',x);
 const y=await run('YouTube aç',null,{tool:true,next:'farklı bir iş',nextTool:true});
 check('Belirsiz işlem yinelenmez, sonraki tur engellenmez',y.tools.length===1&&y.tools[0]==='pc|test2',y);
 const z=await run('Ayşe, YouTube aç','işleniyor',{tool:true});
 check('İkinci araç çağrısı önlenir',z.tools.length===0&&z.calls.length===1,z);
 const h=await run('Satürn, sus','ok',{next:'Bugün hava nasıl'});
 check('Sessizlik adsız sonraki turda sürer',h.hush&&!h.bubbles.length,h);
 const v=await run('Ayşe, sus','ok',{next:'Jarvis, dur'});
 check('Yeni hitap sonrasında dur',!v.hush&&v.calls.length===1,v);
 console.log({pass,fail});process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=2})
