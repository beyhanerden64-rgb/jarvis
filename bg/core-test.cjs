'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const cut=(f,a,b)=>{const s=read(f);let i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)};
const wait=n=>new Promise(r=>setTimeout(r,n));
const state=new Map(), msg=[],ui={},calls=[];
for(const [,id] of read('index.html').matchAll(/id="(core\w+)"/g))ui[id]={addEventListener(){},add(v){this.options.push(v)},options:[]};
const browser={
 window:{isSecureContext:true,jarvisUltra:{guest:()=>false},speechSynthesis:{getVoices:()=>[{lang:'tr-TR'}]},jarvisMerkez:{D:{}},jarvisForecast:{weather:async(c,d)=>{calls.push([c,d]);await wait(4);return 'Hava 19°C'}},jarvisResearch:{pubmed:async()=>[{title:'Araştırma',url:'https://pubmed.ncbi.nlm.nih.gov/123/'}]},jarvisHub:{radarText:r=>'RADAR '+r.analyzed},Translator:{availability:async()=>'available',create:async()=>({translate:async()=> 'Good morning',destroy(){}})}},
 document:{getElementById:k=>ui[k],scripts:[{}],addEventListener(){},documentElement:{classList:{toggle(){}},style:{setProperty(){}}},querySelectorAll:()=>[]},
 navigator:{onLine:true,permissions:{query:async()=>({state:'denied'})}}, localStorage:{getItem:()=>null},
 store:{get:(k,d)=>state.has(k)?state.get(k):d,set:(k,v)=>state.set(k,v)},confirm:()=>false,Option:class{constructor(text,value){this.text=text;this.value=value}},
 items:[{kind:'task',text:'Fizyovita kontrol',created:Date.now()},{kind:'memory',text:'Radar hatası',private:true,created:Date.now()}],opLog:[{status:'başarısız',tool:'pc'}],archive:[],
 bubble:(_,t)=>msg.push(t),pcLocal:true,pcLocalCall:async t=>t==='yerel_model'?{ok:true,text:'yanıt',data:{model:'test'}}:{ok:true,data:{CPU:'%50',RAM:'1/2 GB',Disk:'25 GB'}},
 fetch:async u=>{calls.push(u);if(u.includes('wikipedia'))return Response.json({query:{search:[{title:'Evren',pageid:1}]}});if(u.includes('frankfurter'))return Response.json({rates:{TRY:1},date:new Date().toISOString().split('T')[0]});if(u.includes('github.com/'))return Response.json({tag_name:'vtest',published_at:'test',html_url:'https://github.com/ggml-org/whisper.cpp/test'});return new Response('<title>Fizyovita</title>')},
 DOMParser:class{parseFromString(){return {title:'Fizyovita',body:{textContent:'Test'},documentElement:{lang:'tr'},querySelectorAll:()=>[],querySelector:()=>null}}},
 setTimeout,clearTimeout,URL,Response,AbortController,performance,DOMException,EventTarget,Event,CustomEvent,console};
const ctx=vm.createContext(browser);
vm.runInContext(cut('plus.js','const trLower =','const short =')+read('pusula.js'),ctx);
const core=browser.window.SaturnCore,W=browser.window;
let bad=0;async function test(label,fn){try{await fn();console.log('PASS '+label)}catch(e){bad++;console.error('FAIL '+label+' '+e.stack)}}
(async()=>{
 state.set('newsBreaking',{t:Date.now(),items:[{title:'Haber',url:'https://test.invalid/',t:Date.now()}]});
 state.set('webResHist',[{report:'Bilgi [1]',sources:[{url:'https://example.org/'}]}]);
 state.set('radarLast',{t:Date.now(),picks:[],analyzed:12});
 for(const r of core.roles)await test('rol '+r.id,async()=>{
  assert.equal(r.cost,0);if(r.id==='vision')return assert.rejects(core.run(r.id),/kamerayı aç/);
  const args=r.id==='hava'?{city:'Cizre',day:0}:{q:'Fizyovita',day:0};
  const text=await core.run(r.id,args);assert(text?.length>2);
 });
 await test('panel bağları ve izin reddi',async()=>{assert.equal(ui.coreRole.options.length,21);ui.coreRole.value='research';ui.coreQuery.value='tanım';const n=calls.length;await ui.coreRun.onclick();assert.equal(calls.length,n);ui.coreRole.value='orchestrator';await ui.coreRun.onclick();assert.match(ui.coreResult.textContent,/Yüklenen bileşen/);assert.equal(ui.coreRun.disabled,false)});
 await test('ses ve metin girişi',async()=>{
   const h=read('bg/tur-koruma.cjs');const c=vm.runInNewContext(h.slice(h.indexOf('function context()'),h.indexOf('function voice()'))+'context()', {vm,read,console,URL,AbortController,setTimeout,clearTimeout});
   c.window.SaturnCore=core;vm.runInNewContext(cut('app.js','function onIsle(','async function think('),c);
   assert.match(c.window.jarvisYerelCoz("Ayşe, bugün dışarı çıkılır mı?").local,/Hava bakılıyor/);
   assert.match(c.m.canli("Satürn, Mardin'de şemsiyeye gerek var mı?"),/Hava bakılıyor/);
   await wait(12);assert.equal(calls.at(-1)[0],'Mardin');assert.equal(core.route('Peki yarın?'),'Hava bakılıyor…');await wait(10);assert.equal(calls.at(-1)[1],1);
 });
 await test('aynı istek tek çağrı',async()=>{const n=calls.length,a={city:'Cizre',day:0};await Promise.all([core.run('hava',a),core.run('hava',a)]);assert.equal(calls.length,n+1)});
 await test('iptalden sonra konuşma yok',async()=>{const n=msg.length;core.route('Bugün dışarı çıkılır mı?');core.stop();await wait(15);assert.equal(msg.length,n)});
 await test('yanlış sonuca başarı yok',async()=>{const temp=W.jarvisForecast.weather;W.jarvisForecast.weather=async()=> 'NaN°C';await assert.rejects(core.run('hava',{city:'Van',day:1}));W.jarvisForecast.weather=temp});
 await test('hassas veri ve araç filtreleri',async()=>{await assert.rejects(core.run('research',{q:'hasta kimlik 11111111111'}));await assert.rejects(core.run('sil'));await assert.rejects(core.run('health',{exec:1}));assert.doesNotMatch(JSON.stringify(state.get('core.log')),/Fizyovita|hasta|11111|Mardin/)});
 await test('kilit ve misafir',async()=>{ui.lock={hidden:false};await assert.rejects(core.run('memory'));ui.lock.hidden=true;W.jarvisUltra.guest=()=>true;await assert.rejects(core.run('health'));W.jarvisUltra.guest=()=>false});
 await test('geçmiş ve mahremiyet',async()=>{assert.match(core.route('Fizyovita’da eksik kalanları göster'),/kontrol/);assert.doesNotMatch(core.route('Radarın en son sorunu neydi'),/Radar hatası/);state.set('core.memory',false);assert.match(core.route('Dün kaldığımız yerden devam et'),/kapalı/);state.set('core.memory',true)});
 await test('çevrimdışı ağ işi reddedilir',async()=>{browser.navigator.onLine=false;await assert.rejects(core.run('innovation'),/Çevrimdışı/);browser.navigator.onLine=true});
 await test('eski radar ve haber engeli',async()=>{for(const key of ['newsBreaking','radarLast'])state.get(key).t-=86400000;await assert.rejects(core.run('radar'));await assert.rejects(core.run('news'))});
 await test('hatalarda devre kesici',async()=>{const f=browser.fetch;browser.fetch=async()=>new Response('',{status:503});for(let i=0;i<3;i++)await assert.rejects(core.run('innovation'),/503/);await assert.rejects(core.run('innovation'),/beklemede/);browser.fetch=f});
 await test('haber önbelleğinin tarihi değişmez',async()=>{const feed={ekonomi:{t:1,items:[{}]}};const c={feed,store:browser.store,CATS:{ekonomi:{}},collect:async()=>{throw Error()},viaSearch:async()=>[],saveFeed(){throw Error('yazma')},cluster:x=>x};const f=vm.runInNewContext(cut('news.js','const freshNews =','async function viaSearch')+';fetchCat',c);assert.equal((await f('ekonomi')).length,0);assert.equal(feed.ekonomi.t,1)});
 await test('bugünün hava kaydı yarına taşınmaz',async()=>{const today=d=>new Date(+d+10800000).toISOString().slice(0,10);const c={isoLocal:today,store:browser.store,withTimeout:x=>x,fetch:async()=>Response.json({daily:{time:[today(new Date())],temperature_2m_min:[14],temperature_2m_max:[19],weather_code:[0],wind_speed_10m_max:[7]}})};const f=vm.runInNewContext(cut('forecast.js','const WMO =','Object.assign(TOOLS,')+';weather',c);assert.match(await f(),/19°C/);c.fetch=async()=>{throw Error('kesinti')};await assert.rejects(f('Cizre',1,1));assert.match(await f(),/önceki veri/)});
 const h=read('bg/tur-koruma.cjs');const voice=vm.runInNewContext(h.slice(h.indexOf('function voice()'),h.indexOf('(async()=>{'))+'voice',{vm,read,console,setTimeout,clearTimeout});
 for(const [t,n] of [['mesajı gönder',0],['dosya sil',0],['kamerayı aç',0],['dur',0],['Cizre hava nasıl',1]])await test('geçici ses olayı '+t,async()=>{const {v,r,emit,sent}=voice();emit(0,[t,false]);r.onend?.();await wait(5);v.stop();assert.equal(sent.length,n)});
 await test('iptal süreleri',async()=>{const ms=[];for(let i=0;i<100;i++){const p=core.run('hava',{city:'Ankara',day:0});const t=performance.now();core.stop();await assert.rejects(p);ms.push(performance.now()-t)}ms.sort((a,b)=>a-b);console.log('SÜRE',ms.reduce((a,b)=>a+b)/ms.length,ms[49],ms[94]);assert(ms[94]<300);assert(state.get('core.log').length<=80)});
 await test('yerel inceleme: tekrar, kontrol, iptal ve gizlilik',async()=>{
   const orig=browser.pcLocalCall;
   let n=0;
   try{
     browser.pcLocalCall=async()=>({ok:true,data:{model:'test'},text:++n===3?'Ölçtüm, 44 saniye sürdü.':'Örneği incele.'});
     await assert.rejects(core.reviewTeam('şifre 1234'));assert.equal(n,0);
     const report=await core.reviewTeam('Kopyanın tutarlılığı');
     assert.equal(n,3);assert.equal(report.unique,1);assert.equal(report.guarded,1);
     assert.doesNotMatch(report.text,/44 saniye/);
     const inputs=[];
     browser.pcLocalCall=async(_,args)=>{inputs.push(args);return {ok:true,data:{model:args[1]},text:args[1]==='plan'?'Yedek oluştur.':'Dosyayı denetle.'}};
     const second=await core.reviewTeam('Dosya düzeni');
     assert.equal(second.models,3);assert.match(inputs[1][0],/Yedek oluştur/);assert.equal(inputs[2][1],'risk');
     const backup=await core.reviewTeam('Yedekleme');assert.equal(backup.guarded,2);assert.equal(backup.models,1);
     await assert.rejects(core.run('local',{q:'Deneme',review:'check',draft:'şifre 1234'}));
     const p=core.reviewTeam('Ses kaydı');core.stop();await assert.rejects(p,{name:'AbortError'});
     browser.pcLocal=false;assert.equal((await core.reviewTeam('Ses kaydı')).unique,0);
   }finally{browser.pcLocal=true;browser.pcLocalCall=orig}
 });
 await test('tüm arşivde eski ve benzersiz eşleşme',async()=>{
   const t=Date.now()-500000;
   browser.archive.push({q:'Denizaltı ekibi',t},...Array.from({length:410},(_,i)=>({q:'Toplantı',t:t+i+1})));
   assert.match(await core.run('memory',{q:'yerel hafizada ara denizalti'}),/Denizaltı/);
 });
 await test('sabit açık kamera karesinde pozlama ve kontrast',async()=>{
   const doc=browser.document;
   const video={srcObject:{getVideoTracks:()=>[{readyState:'live',enabled:true}]},readyState:3,videoWidth:800,videoHeight:600};
   const copy={...doc};
   try{
     doc.querySelectorAll=()=>[video];
     doc.createElement=()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8Array(64*48*4)})})});
     assert.match(await core.run('vision'),/karanlık.*kontrast/i);
     video.paused=true;
     await assert.rejects(core.run('vision'));
   }finally{browser.document=copy}
 });
 process.exitCode=bad?1:0;
})();
