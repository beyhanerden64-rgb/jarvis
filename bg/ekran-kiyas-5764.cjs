'use strict';
// Gerçek uygulama, örnek sohbet, iki ayrı tarayıcı profili. Uzak dosya test belleğinde.
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
let closing=false;
const make=(browser,tag)=>open({browser,extra:{'set.autoListen':'0','set.speakOn':'0','teklif.kapali':true},ctxOpts:{serviceWorkers:'allow'},setup:async (ctx,p)=>{
 await require('./test-cevrimdisi-5764.cjs').blockRegistration(ctx);
 p.on('close',()=>{if(!closing){console.log('ERKEN KAPANDI',tag);process.exitCode=1}});
 p.on('crash',()=>{console.log('SAYFA COKTU',tag);process.exitCode=1});
 p.on('pageerror',e=>console.log('PAGE ERROR',String(e.stack||e.message).slice(0,450)));
 await ctx.routeWebSocket(/.*/,()=>{});
 await ctx.route('**/*',route=>new URL(route.request().url()).origin===new URL(process.env.SATURN_URL||'http://localhost:8000/').origin?route.fallback():route.abort());
}});
function check(name,ok){console.log(ok?'PASS':'FAIL',name);if(!ok)process.exitCode=1}
(async()=>{
 const a=await make(undefined,'A');
 a.b.on('disconnected',()=>{if(!closing){console.log('TARAYICI KOPTU');process.exitCode=1}});
 const b=await make(a.b,'B').catch(async err=>{closing=true;await a.b.close();throw err});
 assert(a.b===b.b && a.p.context()!==b.p.context());
 console.log('İki farklı profil, tek tarayıcı');
 const mode=process.env.UPDATE_CASE||'normal';
 try{
 for(const {p} of [a,b])await p.evaluate(()=>{
   window.testRemote={updated:0};window.testWrites=0;
   sync.ready=()=>true;sync.setup=async()=>{};sync.readFile=async()=>1;
   sync.decrypt=async()=>structuredClone(window.testRemote);sync.encrypt=async x=>x;
   sync.writeFile=async(k,x)=>{window.testRemote=structuredClone(x);window.testWrites++};
   items=[];archive=[];opLog=[];patients=[];chat.messages=[];chat.summary='';updated=1;
   store.set('sync.pending',0);store.set('syncKnown',{});store.set('syncBase',{});
 });
 const first=await a.p.evaluate(async()=>{
   chat.summary='örnek sohbet';saveItem({kind:'task',text:'örnek görev'});clearTimeout(syncTimer);
   const done=await jarvisSync.push();return {done,sn:testRemote};
 });
 console.log('first',JSON.stringify(Object.keys(first.sn||{})).slice(0,250));
 check('ilk profil görev ve özeti kaydetti',first.done&&first.sn.items.length===1&&first.sn.chat.summary==='örnek sohbet');
 const second=await b.p.evaluate(async sn=>{
   window.testRemote=sn;await pullSync();
   return [store.get('history',[]).length,store.get('summary',''),$('summary').textContent,$('cMem').dataset.s,items[0]?.text];
 },first.sn);
 console.log('second',JSON.stringify(second).slice(0,250));
 check('ikinci profilde depo ve ekran aynı',JSON.stringify(second)===JSON.stringify([0,'örnek sohbet','örnek sohbet','on','örnek görev']));
 const empty=await b.p.evaluate(async()=>{
   window.testRemote={updated:updated+2,chat:{messages:[],summary:''}};await pullSync();
   return [items.length,store.get('summary','?'),$('summary').textContent.includes('Sohbetler uzadıkça')];
 });
 console.log('empty',JSON.stringify(empty).slice(0,250));
 check('açık özet temizliği, eksik görev listesini silmedi',empty[0]===1&&empty[1]===''&&empty[2]);
 const bad=await a.p.evaluate(async()=>{
   sync.readFile=async()=>'';const writes=testWrites;await $('syncSetup').onclick();
   const setup=[$('syncState').textContent,$('cMem').dataset.s];
   const text=await jarvisCihaz.syncText(true);
   const run=await jarvisRunTools(['esitleme_durumu|simdi'],{});
   return {setup,text,run:run.text,status:opLog.at(-1)?.status,unchanged:writes===testWrites};
 });
 console.log('bad',JSON.stringify(bad).slice(0,250));
 check('boş depoda kurulum doğrulanmadı',bad.setup[0]==='doğrulanamadı'&&bad.setup[1]==='off');
 check('elle eşitlemede yanıltıcı başarı yok',bad.unchanged&&bad.text.startsWith('BAŞARISIZ')&&!bad.text.includes('Şimdi eşitlendi'));
 check('komutun işlem kaydında hata göründü',bad.status==='başarısız'&&bad.run.includes('BAŞARISIZ'));
 check('komut çıktısı tek durum etiketiyle açıklamayı korudu', (bad.run.match(/BAŞARISIZ/g)||[]).length===1 && bad.run.includes('Eşitleme tamamlanamadı.'));
 const late=await b.p.evaluate(async()=>{
   sync.decrypt=async()=>{const old=updated;chat.summary='son yerel';persist();clearTimeout(syncTimer);return {updated:old+1000,chat:{summary:'eski uzak'}}};
   await pullSync();return [chat.summary,store.get('summary',''),$('cMem').dataset.s,!!store.get('sync.pending',0)];
 });
 console.log('late',JSON.stringify(late).slice(0,250));
 check('geciken okumada yeni sohbet ve gönderim kuyruğu korundu',JSON.stringify(late)===JSON.stringify(['son yerel','son yerel','off',true]));
 const partial = await b.p.evaluate(async()=>{
   clearTimeout(syncTimer);
   items=[];chat.summary='';chat.messages=[];opLog=[];archive=[];patients=[];
   store.set('syncKnown',{});store.set('syncBase',{items:[]});store.set('sync.pending',0);
   saveItem({kind:'task',text:'yerel-görev'});clearTimeout(syncTimer);
   const remote={updated:updated+1,items:[{id:'diger',kind:'task',text:'uzak-görev',t:updated,mt:updated}]};
   sync.decrypt=async()=>structuredClone(remote);
   sync.writeFile=async()=>{throw Error('yapay yazma kesintisi')};
   let failed=false;
   try{await jarvisSync.push()}catch{failed=true}
   return {remote,failed,base:store.get('syncBase',{}).items||[],queue:!!store.get('sync.pending',0),
     list:store.get('items',[]).map(x=>x.text).sort().join(',')};
 });
 const both='uzak-görev,yerel-görev';
 check('kesintide görevler ve yeniden deneme kaybolmadı',partial.failed&&partial.queue&&partial.list===both&&partial.base.length===0);
 // Gerçek checkUpdate ile yanıt, açıkken ağ kesintisi veya yenileme anında bekleyen istek.
 if(process.env.AFTER_BOOT==='1'){
   await b.p.waitForFunction(()=>performance.now()>5500);
   await b.p.waitForLoadState('networkidle',{timeout:15000});
 }
 if(mode!=='normal'){
   const regex=/\/sw\.js\?u=/;
   const p=b.p;
   const errors=b.errs.length;
   if(mode==='denied'){
     let dropped=0;
     await p.route(regex,route=>{dropped++;return route.abort('failed')});
     const ok=await p.evaluate(async()=>await checkUpdate(false));
     await p.waitForTimeout(220);
     check('istek reddedildiğinde yenileme başlatılmadı',ok===false && dropped>=1 && b.errs.length===errors);
     await p.unroute(regex);
   }else if(mode==='accepted'){
     const [resp,ok]=await Promise.all([p.waitForResponse(r=>regex.test(r.url()),{timeout:10000}),p.evaluate(()=>checkUpdate(false))]);
     const source=await resp.text();
     check('sunucudaki sürüm aynı ve yenileme gerekmiyor',resp.ok()&&source.includes("const CACHE = 'jarvis-app-57.6.4';")&&ok===false);
   }else if(mode==='pending'){
     let signal;
     const started=new Promise(resolve=>signal=resolve);
     await p.route(regex,async route=>{
       signal();
       await new Promise(done=>setTimeout(done,600));
       await route.abort('failed').catch(()=>{});
     });
     await p.evaluate(()=>{window.__pendingUpdate=checkUpdate(false)});
     await started;
   }else throw Error('case');
   console.log('NAVIGATION',mode,b.errs.length);
 }
 // Yalnız geçici test profili yeniden açılır. Sahte uzak kayıt değişmez.
 await b.p.reload({waitUntil:'domcontentloaded'});
 await b.p.waitForFunction(()=>!!window.jarvisSync);
 if(mode==='pending'){
   await b.p.waitForTimeout(850);
   await b.p.unroute(/\/sw\.js\?u=/);
 }
 const replay=await b.p.evaluate(async remote=>{
   clearTimeout(syncTimer);
   sync.ready=()=>true;sync.readFile=async()=>1;
   sync.decrypt=async()=>structuredClone(remote);sync.encrypt=async x=>x;
   let writes=0;
   sync.writeFile=async(k,x)=>{remote=structuredClone(x);writes++};
   const ok=await jarvisSync.push();
   const names=rows=>rows.map(x=>x.text).sort().join(',');
   return {ok,writes,local:names(items),sent:names(remote.items),saved:names(store.get('items',[])),
     queue:!!store.get('sync.pending',0),count:store.get('syncBase',{}).items?.length};
 },partial.remote);
 check('yeniden açılan profilde iki görev de tek yazımla eşitlendi',replay.ok&&replay.writes===1&&replay.local===both&&replay.sent===both&&replay.saved===both);
 check('onaydan sonra ortak taban yenilendi ve kuyruk kapandı',!replay.queue&&replay.count===2);
 if (a.errs.length+b.errs.length) console.log('ERROR',a.errs.concat(b.errs).map(x=>x.slice(0,90)));
 check('uygulamada yakalanmamış hata yok',a.errs.length+b.errs.length===0);
 }finally{closing=true;await a.b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
