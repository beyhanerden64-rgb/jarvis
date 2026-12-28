'use strict';
// Bağımsız yerel denemeler: gerçek mikrofona, kullanıcı dosyalarına veya dış ağa bağlanmaz.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const db=new Map(),events={},window={addEventListener(){}},document={hidden:false,getElementById:()=>null,addEventListener(k,v){events[k]=v}};
const ctx=vm.createContext({window,document,console,navigator:{onLine:true,audioSession:{type:'auto'},mediaDevices:{getUserMedia(){return Promise.reject(Error('Test'))}}},setTimeout,clearTimeout,addEventListener(){},EventTarget,CustomEvent,DOMException,AbortController,performance,URL,
store:{get:(k,d)=>db.has(k)?db.get(k):d,set:(k,v)=>db.set(k,v)},fold:s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i'),items:[],archive:[],opLog:[]});
for(const f of ['audiohub.js','pusula.js','desk.js'])vm.runInContext(read(f),ctx);
const core=window.SaturnCore,desk=window.SaturnDesk,hub=window.AudioHub;
let fail=0;
async function test(label,f){try{await f();console.log('PASS',label)}catch(e){fail++;console.error('FAIL',label,e.message.slice(0,105))}}
(async()=>{
 await test('izin reddi sesi ahize modunda bırakmaz',async()=>{await a.rejects(hub.mic());a.equal(ctx.navigator.audioSession.type,'auto')});
 await test('kesilen ses bağlamını uyandır',async()=>{let n=0;hub.ctx={state:'interrupted',resume:async()=>n++};events.visibilitychange();a.equal(n,1)});
 await test('gösterge ek mikrofon isteği açmaz',async()=>{
   let n=0,closed=0,callback;
   const stream={getAudioTracks:()=>[{readyState:'live'}],getTracks:()=>[{stop(){closed++}}]};
   const env={window:{AudioHub:{stream,ctx:{state:'running',createAnalyser:()=>({disconnect(){}}),createMediaStreamSource:()=>({connect(){},disconnect(){}})}},addEventListener(){}},document,isIOS:false,phase:'listening',voiceSession:{active:true},opt:()=>1,navigator:{userAgent:'',mediaDevices:{getUserMedia:async()=>{n++;return stream}}},setInterval(fn){callback=fn}};
   const hud=read('hud.js');vm.runInNewContext(hud.slice(hud.indexOf('  let an = null, micStream'),hud.indexOf('  let wt = 0;')),env);
   callback();callback();env.phase='idle';callback();a.equal(n,0);a.equal(closed,0);
 });
 await test('geç sessiz ses onayı konuşmayı kesmez',async()=>{
   let resume,pauses=0;
   const player=vm.runInContext(read('voice-engine.js')+'\n;JarvisSpeechPlayer',ctx);
   const sound={play:()=>new Promise(r=>resume=r),pause:()=>pauses++};
   const p=new player({sharedAudio:sound,AudioClass:class{},AudioContextClass:null});
   await p.unlock();sound.src='blob:test';p.audio=sound;resume();await Promise.resolve();await Promise.resolve();
   a.equal(pauses,0);await p.unlock();a.equal(sound.src,'blob:test');
 });
 await test('gizli ve arşivlenmiş görevleri okuma',async()=>{
   const due=new Date(Date.now()+10800000).toISOString().split('T')[0]+'T14:10';
   ctx.items=['hidden','arsiv','deleted','private','incognito','archived','done','silindi','visible'].map(k=>({kind:'task',text:k,due,[k]:true}));
   a.equal(await core.run('personal',{day:0}),'14:10 visible');a.equal(core.route('Bugünkü planımı oku'),'14:10 visible');
 });
 await test('metin biçimindeki kapalı geçmişi uygula',()=>{
   db.set('core.memory','false');a.throws(()=>desk.learn('örnek','yerel hata ozeti'));db.set('core.memory',true)
 });
 await test('hatalı günlükleri istatistikten çıkar',()=>{
   db.set('core.log',[null,3,{id:'health',t:Date.now(),ms:-5,state:'sonuç alındı'}]);a.match(core.stats(),/Henüz/);
 });
 await test('başka aracın başarısı hatayı gizlemez',()=>{
   db.set('core.log',['voice','voice','voice','health'].map(id=>({id,ms:4,t:Date.now(),state:id==='voice'?'eksik':'sonuç alındı'})));a.match(desk.audit(),/Ses girişi/);
 });
 await test('başlangıç olayında iptal edilir',async()=>{
   const free=core.onStep(e=>{if(e.detail.state==='çalışıyor')core.stop()});
   try{await a.rejects(core.run('personal'),{name:'AbortError'})}finally{free()}
 });
 await test('girdiyi sonradan değiştirmek sonucu değiştirmez',async()=>{
   const args={day:0};const result=core.run('personal',args);args.day=1;a.match(await result,/visible/);
 });
 await test('geçersiz referans kuru kullanma',async()=>{
   ctx.fetch=async()=>({ok:true,headers:{get(){}},json:()=>({rates:{TRY:'1e999'},date:new Date().toISOString().split('T')[0]})});
   await a.rejects(core.run('finance'));
 });
 await test('yeni komutlar ve olumsuz biçim',()=>{
   a.match(core.route('Ayşe, günlük hata raporu'),/24 saat/);
   a.match(core.route('Hangi kontroller kaldı?'),/Bekleyen/);
   a.equal(desk.plan('Sistem hatalarını ara').length,3);
   a.equal(desk.plan('Sistem hatalarını arama'),null);
   a.equal(core.intent('Son işlemi iptal et').id,'stop');
 });
 await test('yeni komutların katalog ve ayrıntı eşleşmesi',()=>{
  const phrases=['bugunku planimi oku','yarinki gorevlerimi listele','gunluk hata raporu','denetim panelini ac','performans ozetini goster','hangi kontroller kaldi','sistem hatalarini ara','son islemi iptal et','mikrofon ve izinleri kontrol et'];
  const catalog=JSON.parse(read('komutlar.js').match(/const KAT = (\[\[[\s\S]*?\]\]);/)[1]);
  const rows=JSON.parse(read('komut-kaydi.json')).komutlar;
  for(const q of phrases){
   const pair=catalog.filter(([key])=>key===q);
   a.equal(pair.length,1,q);a.equal(rows.filter(r=>r.ph===q&&r.mod===pair[0][1]).length,1,q);
  }
 });
 const workers=[];
 class Worker {
  constructor(){workers.push(this);this.messages=[]}
  postMessage(m){this.messages.push(m)}
  terminate(){this.closed=true}
  emit(type,extra={}){this.onmessage({data:{type,...extra}})}
 }
 const env=vm.createContext({window:{},AudioHub:{ctx:{state:'running',currentTime:0}},navigator:{},document:{querySelector(){return null}},Worker,store:ctx.store,fold:ctx.fold,localCommand:()=>null,setTimeout:(fn,n)=>n===8000||n===2500?0:setTimeout(fn,n),clearTimeout});
 env.window.AudioHub=env.AudioHub;
 vm.runInContext(read('yerelses.js'),env);
 const y=env.window.jarvisYerelSes;
 await test('konuşma iptali bekleyen işlemi de bitirir',async()=>{
  const p=y.load();workers.at(-1).emit('ready');await p;
  let ends=0;const playing=y.speak('Deneme',{onend(){ends++}});
  await Promise.resolve();a.equal(workers.at(-1).messages.at(-1).type,'speak');
  y.cancel();y.cancel();a.equal(await Promise.race([playing,new Promise(r=>setTimeout(()=>r('bekledi'),70))]),false);a.equal(ends,1);
 });
 await test('ses motoru çökerse eski yanıtı yoksay ve yeniden yükle',async()=>{
  const old=workers.at(-1),playing=y.speak('Deneme');await Promise.resolve();
  old.onerror({message:'kesildi'});await a.rejects(playing,/kesildi/);
  const restart=y.load();old.emit('ready');a.equal(y.ready,false);
  workers.at(-1).emit('ready');await restart;a.equal(y.ready,true);
 });
 await test('konuşma algılayıcı kapatıldığında bekleyen söz sonunu iptal et',async()=>{
  vm.runInContext(read('vad.js'),env);
  const v=env.window.jarvisVAD;
  v.load();workers.at(-1).emit('ready');a.equal(workers.at(-1).messages.length,1);
  env.localCommand('akilli soz sonu ac');const w=workers.at(-1);
  w.emit('ready');w.emit('turnReady');const p=v.turn(new Float32Array(100));
  env.localCommand('vad kapat');a.equal(w.closed,true);a.equal(await p,null);
  w.emit('ready');a.equal(v.ready,false);a.equal(v.turnReady,false);
 });
 await test('söz sonu indirilemediğinde süresiz yükleniyor yazmaz',()=>{
  env.localCommand('vad ac');const w=workers.at(-1);w.emit('ready');w.emit('error',{message:'indirme yok'});
  a.match(env.localCommand('vad durum'),/yüklenemedi/);a.equal(env.window.jarvisVAD.ready,true);
 });
 process.exitCode=fail?1:0;
})();
