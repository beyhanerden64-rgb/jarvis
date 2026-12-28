// Node: gerçek yönlendiriciler ve ses motoru, deterministik tarayıcı olayları ve ağ yanıtları.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let failed=0;
async function test(name,f){try{await f();console.log('PASS '+name)}catch(e){failed++;console.log('FAIL '+name+' '+e.message)}}
function context(){
  const c={window:{},navigator:{},URL,store:{get:(k,d)=>d,set(){}},document:{querySelectorAll:()=>[]},
    console,AbortController,setTimeout,clearTimeout,typedTurn(){},localCommand:t=>t==='YouTube aç'||t==='youtube aç'?'YT':t.startsWith('araştır:')?t:null,
    bubble(){return {el:{}}},addLinks(){}};
  const plus=read('plus.js'),ad=read('cumle.js');
  vm.runInNewContext(plus.slice(plus.indexOf('const trLower ='),plus.indexOf('const short ='))+ad.slice(ad.indexOf('window.jarvisAd =')),c);
  for(const p of ['yonet.js','merkez.js'])vm.runInNewContext(read(p),c);
  c.window.jarvisYerelCoz=t=>({local:c.localCommand(t)});
  return Object.assign(c,{m:c.window.jarvisMerkez,y:c.window.jarvisYurut});
}
function voice(){
  const C=vm.runInNewContext(read('voice-engine.js')+'\nJarvisVoice',{setTimeout,clearTimeout,console});
  const sent=[],v=new C({Recognition:class{start(){} abort(){}},synth:{cancel(){}},Utterance:class{},onState(){},onText:t=>{sent.push(t);return new Promise(()=>{})}});
  v.start();const r=v.recognition;r.onstart();
  return {v,r,sent,emit:(resultIndex,...a)=>r.onresult?.({resultIndex,results:a.map(([transcript,isFinal])=>Object.assign([{transcript}],{isFinal}))})};
}
(async()=>{
  await test('iki kesin parça arasında boşluk',async()=>{const {emit,v,sent}=voice();emit(0,['uzay',true],['belgeseli aç',true]);await wait(5);v.stop();assert.deepEqual(sent,['uzay belgeseli aç'])});
  await test('geçici son parçayı bekle ve yalnız bir kez ilet',async()=>{const {emit,v,sent}=voice();emit(0,['Ayşe',true],['yutub',false]);await wait(5);emit(1,['Ayşe',true],['YouTube aç',true]);await wait(5);v.stop();assert.deepEqual(sent,['Ayşe YouTube aç'])});
  await test('araştırma beklerken yeni komutu yutma',()=>{const c=context();c.m.D.bekle={soru:'arastir',t:Date.now()};assert.equal(c.localCommand('YouTube aç'),'YT')});
  await test('araştırma beklerken dur komutunu dışarı iletme',()=>{const c=context();c.m.D.bekle={soru:'arastir',t:Date.now()};assert.doesNotMatch(String(c.localCommand('dur')),/araştır:/)});
  await test('kısa konu yanıtı korunur',()=>{const c=context();c.m.D.bekle={soru:'arastir',t:Date.now()};assert.equal(c.localCommand('omuz sıkışması'),'araştır: omuz sıkışması')});
  await test('rica biçimi ve sözcük sırası',()=>{const {y}=context();for(const t of ['Ayşe, internetten kara delikleri araştırır mısın?','kara delikleri internetten araştır','İnternette kara delikleri arar mısın']) assert.equal(y.plan(t)?.value,'kara delikleri',t)});
  await test('hassas sorgu ve olumsuz istek',()=>{const {y}=context();assert.equal(y.plan('hasta kimliğini internetten araştır')?.kind,'private');assert.equal(y.plan('internetten kara delikleri araştırma'),null)});
  await test('video isteğinden vazgeçince geç gelen yanıt oynatılmaz',async()=>{const c=context();let n=0; c.window.jarvisMedya={W:[],ytSearch:async()=>{await wait(35);return [{id:'UZAY0000001',title:'uzay belgeseli'}]},playYT:async()=>{n++;return {}}};assert.match(c.localCommand('uzay belgeseli aç'),/açılıyor/);await wait(20);c.localCommand('iptal');await wait(60);assert.equal(n,0)});
  await test('alakasız ilk sonucu oynatma',async()=>{const c=context();let n=0;c.window.jarvisMedya={W:[],ytSearch:async()=>[{id:'UZAY0000001',title:'Yemek tarifleri'}],playYT:async()=>{n++;return {}}};c.localCommand('uzay belgeseli aç');await wait(60);assert.equal(n,0)});
  await test('canlı kip yazıya sızmaz',()=>{const c=context();c.m.canli('saat kaç');assert.equal(c.localCommand('youtube ağaç'),null)});
  function dialog(){
    const s=read('app.js'), mem=[],jobs=[],tools=[],data=new Map();
    const c={window:{},navigator:{onLine:true},chat:{messages:[]},turnPre:null,turnNoImage:false,pendingImage:null,pendingLinks:[],
      voiceSession:{generation:1},player:{},setting:()=>'0',setPhase(){},$(){return {}},performance,AbortController,DOMException,
      answering:false,controller:null,store:{get:k=>data.get(k),set:(k,v)=>data.set(k,v)},
      bubble:()=>({body:{},el:{classList:{add(){}}}}),yerelCoz:text=>({text,local:null}),instructions:()=>'',pickTier:()=>'',webSearch:{wanted:()=>false},
      cleanAnswer:t=>t,streamOnce:({messages},delta,signal)=>new Promise(resolve=>jobs.push({resolve,delta,signal,q:messages.at(-1).content})),
      applyActions(){},answerTools(){},remember:(q,a)=>mem.push([q,a])};
    c.window.jarvisRunTools=(_,opts)=>new Promise(resolve=>tools.push({resolve,signal:opts.signal}));
    vm.runInNewContext(s.slice(s.indexOf('async function think('),s.indexOf('/* 55.5: cevap alınamadığında'))+
      s.slice(s.indexOf('/* Typed turn (and recording fallback)'),s.indexOf('/* kurtarma ağı (kurtarma.js)')),c);
    return {c,jobs,mem,tools,data};
  }
  await test('geciken eski model yanıtı hafızaya veya yeni görev durumuna yazılmaz',async()=>{
    const {c,jobs,mem,data}=dialog();const a=c.typedTurn('önceki'),b=c.typedTurn('yeni');
    assert(jobs[0].signal.aborted);jobs[0].resolve('eski');await a;
    assert.equal(data.get('pendingTask')?.text,'yeni');assert.equal(c.window.__turAktif,true);
    jobs[1].resolve('son yanıt');await b;assert.deepEqual(mem,[['yeni','son yanıt']]);assert.equal(c.window.__turAktif,false);
  });
  await test('ön veri beklenirken yeni soru eski turu keser',async()=>{
    const {c,jobs,mem,tools}=dialog();c.turnPre=['saat'];const a=c.typedTurn('ilk soru'),b=c.typedTurn('yeni soru');
    assert.equal(tools[0].signal?.aborted,true);tools[0].resolve({text:'eski veri'});await wait(5);
    assert.equal(jobs.length,1);jobs[0].resolve('sonuç');await Promise.all([a,b]);assert.deepEqual(mem,[['yeni soru','sonuç']]);
  });
  await test('özel isim olarak Satürn araştırma konusundan silinmez',()=>{
    const {y}=context();assert.equal(y.plan('Satürn halkalarını internetten araştır')?.value,'Satürn halkalarını');
  });
  await test('yeni video araması öncekinin geç sonucundan etkilenmez',async()=>{
    const c=context(),played=[]; c.window.jarvisMedya={W:[],ytSearch:async q=>{const a=q.startsWith('uzay');await wait(a?60:5);return [{id:a?'UZAY0000001':'KEDI0000001',title:a?'uzay belgeseli':'kedi videosu'}]},playYT:async v=>{played.push(v.id);return {}}};
    c.localCommand('uzay belgeseli aç');await wait(25);c.localCommand('kedi videosu aç');await wait(100);
    assert.deepEqual(played,['KEDI0000001']);assert.equal(c.m.D.liste.konu,'kedi');
  });
  await test('130 ifadeyi uygulamanın girişinden geçir',()=>{
    const c=context(),s=read('app.js');
    c.localCommand=t=>c.y.plan(t)?.value||'';
    vm.runInNewContext(s.slice(s.indexOf('function onIsle('),s.indexOf('async function think(')),c);
    for(const [input,out] of require('./ifadeler.cjs'))assert.equal(c.window.jarvisYerelCoz(input).local,out,input);
  });
  process.exitCode=failed?1:0;
})();
