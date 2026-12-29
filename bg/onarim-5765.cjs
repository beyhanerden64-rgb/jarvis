'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),a=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function part(f,start,end){
 const src=read(f),i=src.indexOf(start),j=src.indexOf(end,i+1);a(i>=0&&j>i);return src.slice(i,j);
}
async function navigation(status,page='./',cached=200){
 const scope='https://example.test/jarvis/',events={},hits=[];
 const ctx={URL,Response,location:new URL(scope),self:{registration:{scope},addEventListener:(name,fn)=>events[name]=fn},
  caches:{open:async name=>({match:async key=>name.startsWith('jarvis-app-')&&key==='./'&&cached?new Response('cached',{status:cached}):undefined,put:async()=>hits.push(1)}),match:async()=>undefined},
  fetch:async()=>{if(!status)throw Error('offline');return new Response('net',{status})}};
 vm.runInNewContext(read('sw.js'),ctx);
 let result;events.fetch({request:{mode:'navigate',url:new URL(page,scope).href,method:'GET'},respondWith:p=>result=p});
 const r=await result;a(r);return [r.status,await r.text()];
}
(async()=>{
 const count={v:0,a:0,f:0};
 let offline=false;
 const loadMock=async id=>{
   count[id]++;
   if(offline)throw Error('offline');
   const n={loadFromUri:async()=>{}};
   return {FilesetResolver:{forAudioTasks:async()=>({}),forVisionTasks:async()=>({})},
    AudioClassifier:{createFromOptions:async()=>({})},ObjectDetector:{createFromOptions:async()=>({})},
    nets:{tinyFaceDetector:n,faceLandmark68Net:n,faceRecognitionNet:n}};
 };
 const mockEng=part('algi.js','  const ENG =','  /* ---------------- Türkçe adlar').replaceAll('import(URLS.','loadMock(URLS.');
 const ctx={timeout:p=>p,loadMock,URLS:{vision:'v',audio:'a',face:'f'}};
 const eng=vm.runInNewContext(mockEng+';ENG',ctx);
 for(const key of ['vision','face','audio']){
   const r=await Promise.all(Array.from({length:12},()=>eng[key]()));
   a.equal(new Set(r).size,1);
 }
 a.deepEqual(count,{v:1,f:1,a:1});
 eng._v=null;offline=true;
 const rejected=await Promise.allSettled(Array.from({length:8},()=>eng.vision()));
 a.equal(rejected.filter(x=>x.status==='rejected').length,8);a.equal(count.v,2);
 offline=false;await eng.vision();a.ok(eng._v);a.equal(count.v,3);
 let calls=0;
 const run=vm.runInNewContext(part('algi.js','  const checks = new Map();','  async function runCheck')+'selfCheck',{runCheck:async key=>{calls++;return key}});
 const reports=await Promise.all([...Array.from({length:12},()=>run(true)),run(false)]);
 a.equal(calls,2);a.equal(reports.at(-1),false);a.ok(reports[0]);
 await run(true);a.equal(calls,3);
 console.log('PASS taklit algı motorları, 36 çağrı, geçici hata ve bağımsız durum kontrolü');
 const history=['oplog','usageLog','voiceLog','metrics','ytHist','webResHist','ultronHist','ultronFaults','pulse','items','history','sorun.gunluk'];
 for(const mode of ['full','retry','denied']){
  let calls=0;
  const storage={setItem(k,v){calls++;if(mode==='denied')throw Error('denied');if(mode==='full'||calls===1)throw new DOMException('full','QuotaExceededError');this[k]=v},removeItem(k){delete this[k]}};
  for(const k of [...history,'ytCache'])storage['jarvisapp.'+k]='keep';
  const store=vm.runInNewContext(part('app.js','const store = {','const TZ =')+'store',{localStorage:storage,window:{},setTimeout(){},console:{warn(){}}});
  a.equal(store.set('new',1),mode==='retry');a.equal(calls,mode==='denied'?1:2);
  for(const k of history)a.equal(storage['jarvisapp.'+k],'keep');
  a.equal(storage['jarvisapp.ytCache'],mode==='denied'?'keep':undefined);
 }
 console.log('PASS kota, yazma engeli, yeniden deneme ve 12 kayıt türü');
 for(const status of [0,500,502,503,504])a.deepEqual(await navigation(status,'./?src=home'),[200,'cached']);
 a.deepEqual(await navigation(503,'index.html'),[200,'cached']);
 for(const status of [200,401,403,404])a.deepEqual(await navigation(status),[status,'net']);
 a.deepEqual(await navigation(502,'yardim.html'),[502,'net']);
 for(const cached of [0,503])a.deepEqual(await navigation(503,'./',cached),[503,'net']);
 console.log('PASS çevrimdışı ve HTTP yanıtları, yalnız geçerli kabuk');
 const d=vm.runInNewContext(part('desk.js','  function continuity()', '  const duration=continuity();')+'continuity()');
 for(let i=0;i<=4320;i++){
  const t=i*60000;d.sample(t,t+4000,true);
  if([1439,1440,4319,4320].includes(i)){const e=d.evidence(t,t+4000);a.equal(e.reached24h,i>=1440);a.equal(e.reached72h,i>=4320)}
 }
 d.sample(259300000,259304000,true);a.equal(d.evidence(259300000,259304000).reached24h,false);
 console.log('PASS 24 ve 72 saat eşikleri ayrı, kesinti sıfırlıyor (sentetik)');
 const apply=vm.runInNewContext(part('desk.js','  function validateBackup(', '  const panels=')+'applyBackup');
 const data=new Map([['jarvisapp.x','old'],['jarvisapp.extra','keep']]),j={jarvis:'yedek',veri:{'jarvisapp.x':'a','jarvisapp.y':'b'}};
 apply(j,{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)});
 a.deepEqual([...data.values()],['a','keep','b']);
 let msg='',readCount=0;
 const el={files:[{size:16*1024*1024+1,text(){readCount++}}]};
 vm.runInNewContext(part('app.js',"$('backupFile').onchange","/* ================= status"),{$:()=>el,note:t=>msg=t,window:{jarvisUltra:{restore(){throw Error('Yazılan kayıtlar geri alındı.')}}}});
 await el.onchange();a.equal(readCount,0);a.match(msg,/16 MiB/);
 el.files=[{size:35,text:async()=>JSON.stringify(j)}];await el.onchange();a.match(msg,/geri alındı/);
 el.files=[{size:1,text:async()=>'!'}];await el.onchange();a.match(msg,/yedeği değil/);
 console.log('PASS yedek sınırı, birleştirme, geri alma ve bozuk dosya ayrımı');
 const env={window:{jarvisKurtarma:{errorReport:()=> 'Kurtarma kaydı'}},fold:s=>s,localCommand:()=>null,store:{get:()=>[],set:()=>false}};
 vm.runInNewContext(read('sorun.js'),env);
 a.match(env.localCommand('hata gunlugu'),/Kurtarma kaydı[\s\S]*SORUN GÜNLÜĞÜ/);
 a.match(env.localCommand('sorun gunlugunu temizle'),/temizlenemedi/);
 console.log('PASS hata günlüğü iki kaynağı gösteriyor, başarısız silmeyi bildirdi');
})().catch(e=>{console.error(e);process.exitCode=1});
