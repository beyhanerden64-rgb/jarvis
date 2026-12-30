'use strict';
// Sahte uzak depo, yalnız örnek kayıtlar. Ağ ve cihaz bağlantısı yok.
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
function cut(file,from,to){
 const s=fs.readFileSync(__dirname+'/../'+file+'.js','utf8'),i=s.indexOf(from),j=s.indexOf(to,i);
 assert(i>=0&&j>i,from);return s.slice(i,j);
}
function rig(remote={updated:1}){
 const data=new Map(),nodes={},notes=[],ops=[],chips=[],writes=[],noop=()=>{};
 const store={get:(k,d)=>data.has(k)?data.get(k):d,set:(k,v)=>{data.set(k,v);return true}};
 const c={data,nodes,notes,ops,chips,writes,store,S:store,window:{},items:[],patients:[],archive:[],opLog:[],chat:{summary:'ilk',messages:[]},updated:1,answering:false,syncing:false,server:{sync:false},
 $:k=>nodes[k]??=( {textContent:''} ),sync:{ready:()=>true,setup:async()=>{},readFile:async()=>JSON.stringify(remote),decrypt:async x=>JSON.parse(x),encrypt:async x=>JSON.stringify(x),writeFile:async(k,x)=>{remote=JSON.parse(x);writes.push(remote)}},
 note:t=>notes.push(t),logOp:(k,a,s)=>ops.push(s),chip:(k,t,on)=>chips.push(on),guest:()=>false,once:(k,f)=>f(),fold:x=>x,short:x=>x,validLog:x=>x,renderItems:noop,renderProjects:noop,renderChat:noop,renderOps:noop,renderPatients:noop,sysInfo:noop,pcPing:noop,scheduleSync:noop,DAY:86400000,saveItem:()=>1,DEV:'test',opt:()=>''};
 c.window.SaturnDesk=vm.runInNewContext(cut('desk','  function validateBackup(','  function applyBackup(')+';({validateBackup})');
 vm.createContext(c);
 vm.runInContext([cut('plus','const snapshot = () => ({ items','/* ================= kilit:'),cut('app','async function pushSync()', "document.addEventListener('visibilitychange'"),cut('cihaz','  async function syncText','  /* ---------------- cihaz testi'),cut('orkestra','  async function transfer','  function incoming'),cut('klinik2','  async function backupGuard','  function lockHint'),cut('plus',"  $('syncSetup').onclick","  // HUD cards")].join('\n'),c);
 c.s=c.window.jarvisSync;return c;
}
test('elle eşitleme hatada aynı zamanda başarı bildirmez',async()=>{
 const c=rig();c.s.pull=async()=>{throw Error('kesildi')};
 const msg=await c.syncText(true);assert.doesNotMatch(msg,/Şimdi eşitlendi/);assert.match(msg,/HATA|BAŞARISIZ/);assert(!c.data.has('lastSync'));
});
test('elle eşitleme güncel kuyruk boşalmadan zamanı ilerletmez',async()=>{
 const c=rig();c.data.set('lastSync',7);c.s.push=async()=>false;
 const msg=await c.syncText(true);assert.doesNotMatch(msg,/Şimdi eşitlendi/);assert.match(msg,/bekliyor/i);assert.equal(c.data.get('lastSync'),7);
});
test('kurulumda okunamayan depo açık görünmez',async()=>{
 const c=rig();c.sync.decrypt=async()=>{throw Error('okunamadı')};await c.nodes.syncSetup.onclick();
 assert.notEqual(c.nodes.syncState.textContent,'açık');assert(!c.chips.includes(true));
});
test('kurulumda bekleyen gönderim yeşile dönmez',async()=>{
 const c=rig();c.data.set('sync.pending',3);c.s.push=async()=>false;await c.nodes.syncSetup.onclick();assert(!c.chips.includes(true));
});
test('günlük yedek beklerken tarih ve başarı kaydı yok',async()=>{
 const c=rig();c.s.push=async()=>false;await c.backupGuard();assert(!c.data.has('k2.lastCloud'));assert(!c.ops.includes('başarılı'));
});
test('aktarım beklerken diğer cihaza teslim bildirimi yok',async()=>{
 const c=rig();c.s.push=async()=>false;const msg=await c.transfer('telefon','test');assert.doesNotMatch(msg,/gönderildi|kartı çıkar/);assert.match(msg,/bekliyor/);
});
test('başarılı eşitleme zamanı, yedek ve kurulum görünür',async()=>{
 const c=rig();await c.nodes.syncSetup.onclick();assert.equal(c.nodes.syncState.textContent,'açık');assert.equal(c.chips.at(-1),true);
 assert.match(await c.syncText(true),/Şimdi eşitlendi/);assert(c.data.get('lastSync'));await c.backupGuard();assert(c.data.get('k2.lastCloud'));assert.deepEqual(c.ops,['başarılı']);
});
test('boş dosya yazımla değiştirilemez',async()=>{
 const c=rig();c.sync.readFile=async()=>'';c.data.set('sync.pending',8);await assert.rejects(c.s.push());assert.equal(c.writes.length,0);assert.equal(c.data.get('sync.pending'),8);
});
for(const [name,d] of Object.entries({zaman:{updated:'3'},negatif:{updated:-1},liste:{updated:3,items:null},satır:{updated:3,items:[null]},kesir:{updated:1.1},tür:{updated:3,stock:'eski'}})){
 test('geçersiz uzak kayıt reddedilir • '+name,async()=>{
 const c=rig(d);await assert.rejects(c.s.push());assert.equal(c.writes.length,0);assert.equal(c.updated,1);assert(!c.data.has('syncBase'));
 });
}
test('eksik liste açık silme olamaz',async()=>{
 const c=rig({updated:2,chat:{summary:'ikinci'}});c.items=[{id:'A',kind:'task',text:'eski'}];c.data.set('syncBase',{items:['A']});await c.s.pull();assert.equal(c.items.length,1);assert.equal(c.chat.summary,'ikinci');
});
test('açıkça boş liste bilinen öğeyi siler',async()=>{
 const c=rig({updated:2,items:[]});c.items=[{id:'A',kind:'task',text:'eski'}];c.data.set('syncBase',{items:['A']});await c.s.pull();assert.equal(c.items.length,0);
});
for(const key of ['updated','pending']){
 test('okuma sırasında yeni sohbeti korur • '+key,async()=>{
 const c=rig();c.sync.decrypt=async()=>{c.chat.summary='yeni';if(key==='updated')c.updated++;else c.data.set('sync.pending',7);return {updated:5,chat:{summary:'uzak'}}};
 await c.pullSync();assert.equal(c.chat.summary,'yeni');assert.equal(c.chips.at(-1),false);assert.equal(c.writes.length,0);
 });
}
test('geciken okuma sırasında yeni gönderim silinmez',async()=>{
 const c=rig();c.data.set('sync.pending',10);c.sync.readFile=async()=>{c.data.set('sync.pending',11);return JSON.stringify({updated:1})};
 assert.equal(await c.s.push(),false);assert.equal(c.writes.length,0);assert.equal(c.data.get('sync.pending'),11);
});
test('reddedilen aktarım geçmişi başarıya dönüştürmez',async()=>{
 const c=rig();c.s.push=async()=>{throw Error('ağ')};const msg=await c.transfer('telefon','test');assert.doesNotMatch(msg,/gönderildi|kartı çıkar/);
});
test('yalnız sohbet değişmişse ilk eşitlemede uzak kopya oluşur',async()=>{
 const c=rig({updated:0});await c.nodes.syncSetup.onclick();assert.equal(c.writes.length,1);assert.equal(c.writes[0].chat.summary,'ilk');
});
test('yalnız etkin proje değişmişse karşıya gider',async()=>{
 const c=rig({updated:0,chat:{summary:'ilk',messages:[]}});c.data.set('activeProject','test');await c.s.pull();assert.equal(c.writes[0]?.activeProject,'test');
});
test('aynı içerik her okumada tekrar yazılmaz',async()=>{
 const c=rig({updated:0,chat:{summary:'ilk',messages:[]}});await c.s.pull();assert.equal(c.writes.length,0);
});
for(const key of ['summary','updated','items','ledger']){
 test('yerel yazım reddi eski sohbeti ve tekrar denemeyi korur • '+key,async()=>{
 const c=rig({updated:3,chat:{summary:'ikinci',messages:[]},items:[{id:'B',kind:'note',text:'yeni'}]});
 c.data.set('summary','ilk');c.data.set('items',[]);c.data.set('updated',1);
 const write=c.store.set;c.store.set=(k,v)=>k===key?false:write(k,v);
 await c.pullSync();assert.equal(c.chips.at(-1),false);assert.equal(c.updated,1);assert.equal(c.chat.summary,'ilk');assert.equal(c.data.get('summary'),'ilk');assert.equal(c.data.get('items').length,0);assert.equal(c.data.get('updated'),1);assert.equal(c.writes.length,0);
 c.store.set=write;await c.pullSync();assert.equal(c.chat.summary,'ikinci');assert.equal(c.chips.at(-1),true);
 });
}
const entry={id:'N',kind:'note',text:'örnek'};
for(const [name,fields] of Object.entries({
 kimliksiz:{items:[{}]},yinelenen:{items:[entry,entry]},metin:{items:[{...entry,text:4}]},
 sohbet:{chat:'eski'},özet:{chat:{summary:[]}},geçmiş:{chat:{messages:[null]}},rol:{chat:{messages:[{role:'?',content:'a'}]}},
 proje:{activeProject:{}},taban:{known:{items:1}},alan:{chat:{messages:{}}}
})){
 test('Geçersiz uzak veri yazılamaz • '+name,async()=>{
  const c=rig({updated:9,...fields});c.data.set('sync.pending',7);
  await assert.rejects(c.s.push());
  assert.equal(c.writes.length,0);assert.equal(c.data.get('sync.pending'),7);assert.equal(c.updated,1);assert.equal(c.chat.summary,'ilk');assert(!c.data.has('syncBase'));
 });
}
for(const phase of ['oku','hazırla','gönder'])for(const key of ['durum','özet','bekleyen','geri yükle']){
 test('Arada yerel durum değişirse eski başarı yok • '+phase+' '+key,async()=>{
  const c=rig(),s=c.sync;c.data.set('sync.pending',7);
  function change(){if(key==='durum')c.updated=5;if(key==='özet')c.chat.summary='yeni';if(key==='bekleyen')c.data.set('sync.pending',8);if(key==='geri yükle')c.window.__yedekYuklendi=true}
  if(phase==='oku')s.readFile=async()=>{change();return JSON.stringify({updated:1})};
  if(phase==='hazırla')s.encrypt=async sn=>{change();return sn};
  if(phase==='gönder')s.writeFile=async(k,v)=>{c.writes.push(v);change()};
  assert.equal(await c.s.push(),false);assert.equal(c.data.get('sync.pending'),key==='bekleyen'?8:7);
  assert.equal(c.writes.length,phase==='gönder'?1:0);
 });
}
test('Yazılamayan aktarım gönderilmez',async()=>{
 const c=rig();c.saveItem=()=>null;const msg=await c.transfer('telefon','örnek');
 assert.match(msg,/kaydedilemedi/i);assert.equal(c.writes.length,0);assert(!c.data.has('aktarim'));
});
test('İki cihazda notlar birleşir, yenilemede kopyalanmaz, silme yayılır',async()=>{
 let shared={updated:0},writes=0;
 function device(id){
  const c=rig();c.items=[{...entry,id,text:id}];c.chat.summary='';
  c.sync.readFile=async()=>JSON.stringify(shared);
  c.sync.writeFile=async(k,v)=>{shared=JSON.parse(v);writes++};return c
 }
 const a=device('A'),b=device('B');
 assert(await a.s.push());assert(await b.s.push());await a.s.pull();
 for(const c of [a,b])assert.equal(Array.from(c.items,x=>x.id).sort().join(','),'A,B');
 const prev=writes;await b.s.pull();await a.s.pull();assert.equal(writes,prev,'Sıra farkından sonsuz yazma');
 a.items=a.items.filter(x=>x.id!=='B');a.updated++;assert(await a.s.push());await b.s.pull();
 assert.equal(b.items.length,1);assert.equal(b.items[0].id,'A');
});
// Bellek içi iki profil ve ortak dosya. Gerçek kayıt, komut ve eşitleme işlevleri.
function pair(){
 const net={remote:{updated:0},writes:0};
 function profile(label){
  const c=rig();c.DEV=label;c.updated=0;c.chat.summary='';c.window.jarvisLogOp=()=>{};
  c.localStorage={getItem:k=>c.data.has(k.slice(10))?JSON.stringify(c.data.get(k.slice(10))):null,removeItem:k=>c.data.delete(k.slice(10)),setItem:(k,v)=>c.data.set(k.slice(10),JSON.parse(v))};
  c.sync.readFile=async()=>JSON.stringify(net.remote);
  c.sync.writeFile=async(k,v)=>{net.remote=JSON.parse(v);net.writes++};
  c.scheduleSync=()=>c.data.set('sync.pending',(c.data.get('sync.pending')||0)+1);
  c.sayacRet=()=>false;c.katFold=t=>t;c.parseTimer=()=>null;c.setTimeout=()=>0;c.clearTimeout=()=>{};
  vm.runInContext(cut('app','function commitRecords(',"$('addTask').onsubmit")+cut('app','function localCommand(text)','/** One streamed model call.')+cut('app','/* long-term memory:', '/* ================= voice:')+cut('app',"$('clearChat').onclick",'\n'),c);
  return c;
 }
 return [profile('masa'),profile('cep'),net];
}
test('Komuttan kayda, iki profil, sohbet ve temizleme',async()=>{
 const [a,b,net]=pair();
 const ans=a.localCommand('not al deneme notu');assert.equal(ans,'Not aldım: deneme notu');assert.equal(a.items.length,1);
 await a.remember('örnek soru','örnek yanıt');assert(await a.s.push());await b.s.pull();
 assert.equal(b.items[0].text,'deneme notu');assert.equal(b.chat.messages.at(-1).content,'örnek yanıt');
 b.nodes.clearChat.onclick();assert(await b.s.push());await a.s.pull();
 assert.equal(a.chat.messages.length,0);assert.equal(a.items.length,1);assert.equal(net.remote.items.length,1);
});
test('Zayıf yerel depoda gönderim engellenir, düzeldikten sonra tek kart gider',async()=>{
 const [a,b,net]=pair();const set=a.store.set;
 a.store.set=(k,v)=>k==='updated'?false:set(k,v);
 assert.match(await a.transfer('telefon','örnek görev'),/kaydedilemedi/);assert.equal(net.writes,0);assert.equal(a.items.length,0);
 a.store.set=set;assert.match(await a.transfer('telefon','örnek görev'),/gönderildi/);
 await b.s.pull();await b.s.pull();assert.equal(b.items.length,1);assert.equal(b.items[0].text,'[AKTARIM:masa] örnek görev');
});
// Dosyayı yalnız metin olarak saklayan iki ayrı profil, iletişim sunucusu yok.
const texts=data=>Array.from(data.items,x=>x.text).sort().join(',');
for (const direction of [0,1]) {
 test('Başka profil hazırlık sırasında yazınca ilk gönderim ertelenir '+direction, async()=>{
  const [x,y,net]=pair(),[a,b]=direction?[x,y]:[y,x];
  a.localCommand('not al birinci');b.localCommand('not al ikinci');
  const enc=a.sync.encrypt;
  a.sync.encrypt=async snapshot=>{a.sync.encrypt=enc;assert.equal(await b.s.push(),true);return enc(snapshot)};
  assert.equal(await a.s.push(),false);
  assert.equal(net.writes,1);assert.equal(texts(net.remote),'ikinci');assert(a.data.get('sync.pending'));
  assert.equal(await a.s.push(),true);await b.s.pull();
  for(const state of [a,b,net.remote])assert.equal(texts(state),'birinci,ikinci');
 });
 test('Aynı anda yazımda üzerine yazılan profil yanlış başarı döndürmez '+direction, async()=>{
  const [x,y,net]=pair(),[a,b]=direction?[x,y]:[y,x];
  a.localCommand('not al birinci');b.localCommand('not al ikinci');
  let count=0;let go;const gate=new Promise(r=>{go=r});
  for(const c of [a,b]){
   const write=c.sync.writeFile;
   c.sync.writeFile=async(k,v)=>{await write(k,v);count++;if(count===2)go();await gate;c.sync.writeFile=write};
  }
  const result=await Promise.all([a.s.push(),b.s.push()]);
  assert.equal(result.filter(Boolean).length,1);
  const loser=[a,b][result.indexOf(false)];assert(loser.data.get('sync.pending'));
  assert.equal(await loser.s.push(),true);await a.s.pull();await b.s.pull();
  for(const state of [a,b,net.remote])assert.equal(texts(state),'birinci,ikinci');
 });
}
for(const mode of ['boş','aynı kalmış','kopuk','farklı','değişen kuyruk','geri yükleme']){
 test('Doğrulanmayan yazma beklemede kalır • '+mode,async()=>{
  const [a,b,net]=pair();a.localCommand('not al yapılacak');
  const prior=JSON.stringify(net.remote),read=a.sync.readFile;
  a.sync.readFile=async()=>{
   if(!net.writes)return read();
   if(mode==='boş')return '';
   if(mode==='kopuk')throw Error('bağlantı kesildi');
   if(mode==='farklı')return JSON.stringify({updated:7});
   if(mode==='aynı kalmış')return prior;
   if(mode==='değişen kuyruk')a.data.set('sync.pending',5);
   if(mode==='geri yükleme')a.window.__yedekYuklendi=true;
   return read();
  };
  const success=await a.s.push().catch(()=>false);
  assert.equal(success,false);assert.equal(net.writes,1);
  assert.equal(a.data.get('sync.pending'),mode==='değişen kuyruk'?5:1);
  assert.equal(texts(a),'yapılacak');assert.equal(a.data.has('syncBase'),false);
  a.sync.readFile=read;a.window.__yedekYuklendi=false;
  assert.equal(await a.s.push(),true);await b.s.pull();assert.equal(texts(b),'yapılacak');
 });
}
test('Uzak aktarım onayı alınmadan teslim denmez',async()=>{
 const [a,,net]=pair();a.sync.writeFile=async()=>{net.writes++};
 const msg=await a.transfer('telefon','örnek iş');
 assert.doesNotMatch(msg,/gönderildi|kartı çıkar/);assert.match(msg,/doğrulanamadı/);assert.equal(a.data.get('sync.pending'),1);
});
test('Arka arkaya başarısız denemeler beş zamanlayıcıyla sınırlı',async()=>{
 const c=rig();const timers=[];c.data.set('sync.pending',7);
 c.document={hidden:false};c.navigator={onLine:true};c.nodes.lock={hidden:true};
 c.setTimeout=(fn,delay)=>{timers.push({fn,delay});return timers.length};c.clearTimeout=()=>{};
 c.s.push=async()=>false;
 vm.runInContext(cut('plus','let retryingSync=false', "window.addEventListener('online',recoverSync)"),c);
 await c.recoverSync();
 for(let i=0;i<5;i++){assert(timers[i]);timers[i].fn();await new Promise(r=>setImmediate(r))}
 assert.deepEqual(timers.map(t=>t.delay),[15000,30000,60000,120000,240000]);
});
// Gerçek uygulamanın dosya ve Web Crypto işlevleri. Tüm GET ve PATCH işlemleri yalnız bu belleğe gider.
async function transport(){
 const [a,b]=pair(),box={payload:'',reads:0,writes:0,accept:true};
 for(const c of [a,b]){
  Object.assign(c,{crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,atob,btoa});
  c.opt=k=>k==='syncPass'?'yerel-yapay-deneme':k==='ghToken'?'sanal':'';
  c.data.set('gistId','abcdef1234567890');
  c.fetch=async(url,opts={})=>{
   assert.equal(url,'https://api.github.com/gists/abcdef1234567890');
   if(opts.method==='PATCH'){
    const record=JSON.parse(opts.body).files['jarvis.enc'].content;
    if(box.accept)box.payload=record;
    box.writes++;return {ok:true};
   }
   assert(!opts.method||opts.method==='GET');box.reads++;
   const content=box.payload;return {ok:true,json:async()=>({files:{'jarvis.enc':{content}}})};
  };
  c.sync=vm.runInContext('(()=>{'+cut('plus',"const GH = 'https://api.github.com'",'const snapshot = () => ({ items')+';return sync})()',c);
 }
 box.payload=await a.sync.encrypt({updated:0});
 return [a,b,box];
}
test('Dosya aktarımı • gerçek kodla iki profil, Türkçe not ve emoji',async()=>{
 const [a,b,box]=await transport();
 a.localCommand('not al örnek çiçek 🌷');assert.equal(await a.s.push(),true);
 assert.equal(box.writes,1);assert(!box.payload.includes('örnek çiçek'));
 await b.s.pull();assert.equal(texts(b),'örnek çiçek 🌷');
 b.localCommand('not al diğer kayıt');assert(await b.s.push());await a.s.pull();
 assert.equal(a.items.length,2);assert.equal(texts(a),texts(b));assert.equal(box.writes,2);
});
test('Dosya aktarımı • sunucu başarı döner fakat dosya değişmez',async()=>{
 const [a,b,box]=await transport();box.accept=false;
 a.localCommand('not al deneme notu');
 assert.equal(await a.s.push(),false);assert(a.data.get('sync.pending'));assert.equal(box.writes,1);
 box.accept=true;assert.equal(await a.s.push(),true);await b.s.pull();assert.equal(texts(b),'deneme notu');
 assert.equal(box.writes,2);assert.equal(a.data.get('sync.pending'),0);
});
function retryRig(){
 const c=rig(),timers=[],cleared=[];
 c.data.set('sync.pending',7);c.document={hidden:false};c.navigator={onLine:true};c.nodes.lock={hidden:true};
 c.setTimeout=(fn,delay)=>{timers.push({fn,delay});return timers.length};
 c.clearTimeout=k=>{if(k!=null)cleared.push(k)};
 vm.runInContext(cut('plus','let retryingSync=false', "window.addEventListener('online',recoverSync)"),c);
 return {c,timers,cleared};
}
test('Yeni kayıt eski kuyruk sınırını devralmaz',async()=>{
 const {c,timers}=retryRig();c.s.push=async()=>false;
 await c.recoverSync();
 for(let i=0;i<5;i++){timers[i].fn();await new Promise(r=>setImmediate(r))}
 c.data.set('sync.pending',8);c.s.retryLater();c.s.retryLater();
 assert.equal(timers.length,6);assert.equal(timers[5].delay,15000);
});
test('Elle başarılı eşitleme bekleyen zamanlayıcıyı siler',async()=>{
 const {c,timers,cleared}=retryRig();c.s.retryLater();
 assert.equal(timers.length,1);assert.equal(await c.s.push(),true);
 assert.deepEqual(cleared,[1]);assert.equal(c.data.get('sync.pending'),0);
});

// 58.0.2 · Hesap ve Gist seçimi, erişim reddi, gerçek WebCrypto ve anahtar rotasyonu.
async function setupRig({old='',wrong=false,broken=false,denied=0}={}){
 const c=rig(),first='abcdef1234567890',second='fedcba0123456789';
 const state={requests:[],patches:0,created:0,rows:[
  {id:first,description:'JARVIS-SYNC (şifreli)',public:false,updated_at:'2026-12-16T00:00:00Z'},
  {id:second,description:'JARVIS-SYNC (şifreli)',public:false,updated_at:'2026-12-20T00:00:00Z'}
 ],remote:{}};
 let pass='yapay-kurulum-parolasi';
 Object.assign(c,{crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,atob,btoa,URL});
 c.opt=k=>k==='syncPass'?pass:k==='ghToken'?'yapay-token':'';
 if(old)c.data.set('gistId',old);
 c.fetch=async(url,o={})=>{
  state.requests.push([String(url),o.method||'GET']);
  if(url.includes('?per_page=100'))return {ok:true,status:200,json:async()=>state.rows};
  if(o.method==='POST'){state.created++;throw Error('beklenmeyen oluşturma');}
  if(o.method==='PATCH'){state.patches++;throw Error('beklenmeyen yazma');}
  const id=url.split('/').pop();
  if(denied||!state.remote[id])return {ok:false,status:denied||404};
  return {ok:true,status:200,json:async()=>({files:{'jarvis.enc':{content:state.remote[id]}}})};
 };
 c.sync=vm.runInContext('(()=>{'+cut('plus',"const GH = 'https://api.github.com'",'const snapshot = () => ({ items')+';return sync})()',c);
 state.remote[first]=await c.sync.encrypt(broken?{updated:'bozuk'}:{updated:1});
 state.remote[second]=await c.sync.encrypt({updated:2});
 if(wrong){pass='baska-parola';c.sync.key=null;}
 return {c,state,first,second};
}
test('Aynı isimli iki Gist: mevcut kimlik korunur',async()=>{
 const {c,state,first}=await setupRig({old:'abcdef1234567890'});
 await c.sync.setup();assert.equal(c.sync.gistId,first);assert.equal(state.patches+state.created,0);
});
test('İlk kurulumda en yakın güncellenen Gist seçilir',async()=>{
 const {c,state,second}=await setupRig();
 await c.sync.setup();assert.equal(c.sync.gistId,second);assert.equal(state.patches+state.created,0);
});
test('Mevcut Gist listede yoksa başka kayıt seçilmez',async()=>{
 const {c,state}=await setupRig({old:'aaaaa'});
 await assert.rejects(c.sync.setup(),/bulunamadı/);assert.equal(c.sync.gistId,'aaaaa');assert.equal(state.patches+state.created,0);
});
test('Yanlış şifreyle eşleşme ve veri değişmez',async()=>{
 const {c,state}=await setupRig({wrong:true});
 await assert.rejects(c.sync.setup(),/Şifreli kayıt açılamadı/);assert.equal(c.sync.gistId,'');assert(!c.data.has('gistId'));assert.equal(state.patches+state.created,0);
});
test('Bozuk uzak şema eşleşmeden önce reddedilir',async()=>{
 const {c,state}=await setupRig({old:'abcdef1234567890',broken:true});
 await assert.rejects(c.sync.setup(),/Geçersiz/);assert.equal(state.patches+state.created,0);
});
for(const code of [401,403,404,429]){
 test('GitHub okuma hata kodu korunur '+code,async()=>{
  const {c,state}=await setupRig({denied:code});await assert.rejects(c.sync.setup(),new RegExp(String(code)));assert(!c.data.has('gistId'));assert.equal(state.patches+state.created,0);
 });
}
test('Elle eşitleme bekleyen veriyi güvenli kuyruğa alır',async()=>{
 const c=rig({updated:1});c.data.set('sync.pending',7);assert.equal(await c.pullSync(true),true);assert.equal(c.data.get('sync.pending'),0);assert.equal(c.writes.length,1);assert.equal(c.nodes.syncState.textContent,'açık');
});
test('Elle eşitleme hata nedenini gösterir ve veriyi korur',async()=>{
 const c=rig();c.data.set('sync.pending',7);c.sync.readFile=async()=>{throw Error('Gist okuma (403)')};
 assert.equal(await c.pullSync(true),false);assert.equal(c.data.get('sync.pending'),7);assert.equal(c.nodes.syncState.textContent,'hata');assert.match(c.notes.at(-1),/403/);
});
test('Windows köprüsünde anahtar rotasyonu gerçek 2xx onayı gerektirir',async()=>{
 const {c}=await setupRig();let token='birinci-yapay',calls=0,accept=true;
 c.sync.gistId='abcdef1234567890';c.opt=k=>({ghToken:token,pcToken:'pc-sanal',syncPass:'yapay-kurulum-parolasi',ntfyTopic:''})[k]||'';
 c.PC='http://127.0.0.1:9999';c.fetch=async(url,o)=>{assert(url.endsWith('/eslestir'));assert.equal(JSON.parse(o.body).token,token);calls++;return {ok:accept,json:async()=>({ok:accept})}};
 vm.runInContext(cut('plus','let pcPairJob = null;','async function pcRemoteCall('),c);
 assert.equal(await c.pcPair(),true);const saved=c.data.get('pcPaired');assert.match(saved,/^v2:[a-f0-9]{64}$/);assert.equal(await c.pcPair(),true);assert.equal(calls,1);
 token='ikinci-yapay';accept=false;assert.equal(await c.pcPair(),false);assert.equal(c.data.get('pcPaired'),saved);
 accept=true;assert.equal(await c.pcPair(),true);assert.equal(calls,3);assert.notEqual(c.data.get('pcPaired'),saved);
});
