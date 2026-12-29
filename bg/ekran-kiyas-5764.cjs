'use strict';
// Gerçek uygulama, örnek sohbet, iki ayrı tarayıcı profili. Uzak dosya test belleğinde.
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
const make=()=>open({extra:{'set.autoListen':'0','set.speakOn':'0','teklif.kapali':true},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
 await ctx.routeWebSocket(/.*/,()=>{});
 await ctx.route('**/*',route=>new URL(route.request().url()).origin===new URL(process.env.SATURN_URL||'http://localhost:8000/').origin?route.fallback():route.abort());
}});
function check(name,ok){console.log(ok?'PASS':'FAIL',name);if(!ok)process.exitCode=1}
(async()=>{
 const a=await make(),b=await make();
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
 if (a.errs.length+b.errs.length) console.log('ERROR',a.errs.concat(b.errs).map(x=>x.slice(0,90)));
 check('uygulamada yakalanmamış hata yok',a.errs.length+b.errs.length===0);
 }finally{await Promise.all([a.b.close(),b.b.close()])}
})().catch(e=>{console.error(e);process.exit(1)});
