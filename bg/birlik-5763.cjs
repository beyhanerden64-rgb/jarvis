'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test');
function section(file,from,to){
 const s=fs.readFileSync(__dirname+'/../'+file,'utf8'),a=s.indexOf(from),b=s.indexOf(to,a);
 assert(a!==-1&&b>a,from);return s.slice(a,b);
}
function make(remote){
 const mem=new Map([['activeProject','örnek']]),label={textContent:'eski özet'},out=[];
 const noop=()=>{};
 const ctx={chat:{messages:[{content:'eski'}],summary:'eski özet'},server:{sync:true},items:[],archive:[],patients:[],opLog:[],updated:1,answering:false,syncing:false,
   store:{get:(k,d)=>mem.has(k)?mem.get(k):d,set:(k,v)=>mem.set(k,v)},window:{},fold:x=>x,validLog:x=>x,renderItems:noop,renderProjects:noop,renderChat:noop,renderOps:noop,renderPatients:noop,sysInfo:noop,
   $:()=>label,chip:(id,t,on)=>out.push([t,on]),api:async()=>({ok:true,json:async()=>remote}),sync:{ready:()=>false,readFile:async()=>1,decrypt:async()=>remote,encrypt:async x=>x,writeFile:async()=>{}},out,label,mem,scheduleSync(){mem.set('retry',true)}};
 vm.createContext(ctx);
 vm.runInContext(section('plus.js','const snapshot = () => ({ items','/* ================= kilit:')+section('app.js','async function pushSync()', "document.addEventListener('visibilitychange'"),ctx);
 return ctx;
}
for(const p of ['gist','server']){
 const run=c=>p==='gist'?c.window.jarvisSync.pull():c.pullSync();
 test(p+' • daha yeni boş özet hem depodan hem ekrandan silinir',async()=>{
   const c=make({updated:2,chat:{messages:[],summary:''},activeProject:''});await run(c);
   assert.equal(c.chat.summary,'');assert.equal(c.mem.get('summary'),'');assert.equal(c.chat.messages.length,0);
   assert.equal(c.label.textContent,'Sohbetler uzadıkça eski kısımları buraya özetlerim.');if(p==='gist')assert.equal(c.mem.get('activeProject'),'');
 });
 test(p+' • eksik alan mevcut özeti silmez',async()=>{const c=make({updated:2});await run(c);assert.equal(c.chat.summary,'eski özet')});
 test(p+' • eski cihaz daha yeni özeti silemez',async()=>{const c=make({updated:0,chat:{summary:''}});await run(c);assert.equal(c.chat.summary,'eski özet')});
 test(p+' • geçersiz alanlar yerel sohbeti bozamaz',async()=>{const c=make({updated:2,chat:{messages:{},summary:{}}});await run(c);assert.equal(c.chat.summary,'eski özet');assert.equal(c.chat.messages.length,1)});
}
test('sunucu güncellemeyi reddettiğinde yeşil durum yok',async()=>{
 const c=make({});c.api=async()=>({ok:false,status:503});await c.pushSync();assert.deepEqual(c.out.map(x=>x[1]),[false]);
});
test('geri gönderim bitmeden ve reddedildiğinde başarı gösterilmez',async()=>{
 const c=make({});let finish;
 c.api=async(_,o)=>o?new Promise(r=>finish=r):{ok:true,json:async()=>({updated:0})};
 const pending=c.pullSync();await new Promise(r=>setImmediate(r));assert.equal(c.out.length,0);finish({ok:false});await pending;assert.deepEqual(c.out.map(x=>x[1]),[false]);
});
test('gönderim sırasında yeni yerel değişiklik başarıya dönüşmez',async()=>{
 const c=make({});c.api=async()=>{c.updated++;return {ok:true}};await c.pushSync();assert.equal(c.out.at(-1)[1],false);assert(c.mem.get("retry"));
});
test('sunucu okuma hatasında eski yeşil durum kalmaz',async()=>{
 const c=make({});c.api=async()=>{throw Error('koptu')};await c.pullSync();assert.equal(c.out.at(-1)?.[1],false);
});
test('başarılı yazım bir kez bildirilir',async()=>{const c=make({updated:0});await c.pullSync();assert.deepEqual(c.out.map(x=>x[1]),[true])});
function watch({stop=false,checked=false,storm=0,bad=false,handler}={}){
 const memory=new Map(),S={get:(k,d)=>memory.get(k)??d,set:(k,v)=>memory.set(k,v)};
 if(checked)S.set('golgeV','v1');
 const ctx={S,store:{get:()=>Array.from({length:storm},()=>({t:100,m:'TypeError'}))},NOW:()=>100,BOOT:100,
  stopped:()=>stop,window:{jarvisRunTools(){}},TOOLS:Object.fromEntries(Array.from({length:101},(_,n)=>[n,{}])),
  localStorage:{setItem(){},removeItem(){}},document:{getElementById:()=>!bad},O:()=>({APPV:'v1',versionCheck:handler}),log(){},think(){},localCommand(){}};
 vm.runInNewContext(section('bakim.js','  const CORE = () =>','  function shadowText()'),ctx);
 return ctx;
}
for(const state of [{bad:true,stop:true},{bad:true,checked:true},{storm:6},{bad:true}])
 test('arıza gizlenmez '+JSON.stringify(state),async()=>assert.doesNotMatch((await watch(state).watchdog(true)).eylem,/sağlam/i));
test('sağlıklı durumda denetim gerekmiyor',async()=>assert.match((await watch().watchdog(true)).eylem,/sağlam/i));
test('yarım kalan denetim yeniden denenebilir, tamamlanan tekrarlanmaz',async()=>{
 let n=0;const c=watch({bad:true,handler:async()=>{if(++n===1)throw Error('geçici');return {ok:false,severe:true}}});
 const first=await c.watchdog(true);assert.match(first.eylem,/tamamlanamadı/);await c.watchdog(true);await c.watchdog(true);assert.equal(n,2);
});
test('geç gelen okuma, arada eklenen yerel sohbeti ezmez',async()=>{
 const c=make({});c.api=async()=>({ok:true,json:async()=>{c.updated=3;c.chat.summary='yeni';return {updated:4,chat:{summary:'uzak'}}}});
 await c.pullSync();assert.equal(c.chat.summary,'yeni');assert.equal(c.out.at(-1)[1],false);
});
test('uzak saat geçersizse yeşil durum gösterilmez',async()=>{const c=make({updated:'iki'});await c.pullSync();assert.equal(c.out.at(-1)[1],false)});
function vision(){
 const c={pendingImage:null,camTicket:1,turnNoImage:false,guest:()=>false,File:class{},URL:{revokeObjectURL(){}},cameraReplies:new WeakSet(),stat:{analiz:0},events:[],prepareImage:async()=>({url:'blob:test'})};
 c.logR=(...a)=>c.events.push(a);vm.runInNewContext(section('eylem.js','  async function analyzeBlob','  async function analyze(q)'),c);return c;
}
test('hazırlama hatası eski resmi göndermez',async()=>{
 const c=vision();let n=0;c.typedTurn=async()=>n++;c.prepareImage=async()=>{throw Error('bozuk')};
 await assert.rejects(c.analyzeBlob({}),/hazırlanamadı/);assert.equal(n,0);assert.equal(c.stat.analiz,0);assert.equal(c.events[0][1],false);
});
test('eski ek korunur, analiz için kullanılmaz',async()=>{
 const c=vision();c.pendingImage={url:'mevcut'};await assert.rejects(c.analyzeBlob({}),/ekli/);assert.equal(c.pendingImage.url,'mevcut');
});
test('yanıtsız ve yanlış fotoğraflı tur başarı sayılmaz',async()=>{
 const c=vision();c.typedTurn=async()=>c.cameraReplies.add({});await assert.rejects(c.analyzeBlob({}),/doğrulanamadı/);
 assert.equal(c.pendingImage,null);assert.equal(c.stat.analiz,0);assert.equal(c.events[0][1],false);
});
test('geciken hazırlama, çekim kapatıldıktan sonra gönderilmez',async()=>{
 const c=vision();c.prepareImage=async()=>{c.camTicket++;return {url:'test'}};await assert.rejects(c.analyzeBlob({}),/gönderilmedi/);assert.equal(c.pendingImage,null);
});
test('yalnız aynı görsele dönen yanıt sayılır',async()=>{
 const c=vision();c.typedTurn=async()=>{c.cameraReplies.add(c.pendingImage);c.pendingImage=null};
 await c.analyzeBlob({});assert.equal(c.stat.analiz,1);assert.equal(c.events[0][1],true);
});
