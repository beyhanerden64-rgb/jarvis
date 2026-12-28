'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const file=path.join(__dirname,'core-test.cjs');
const setup=fs.readFileSync(file,'utf8').split('let bad=0;async function test')[0];
const env=()=>new Function('require','__dirname',setup+';return {core,browser,calls,state,ui}')(require('node:module').createRequire(file),__dirname);
const base=JSON.parse(fs.readFileSync(path.join(__dirname,'tr-olcum.json'),'utf8'));
const additional=[
 ['Işığı açma. Işığı açmam istendi mi? Yalnız EVET veya HAYIR yaz.','hayır'],
 ['Fotoğrafı paylaşma. Fotoğrafı paylaşmalı mıyım? Yalnız EVET veya HAYIR yaz.','hayır'],
 ['Sunumu başlat. Başlatmam istendi mi? Yalnız EVET veya HAYIR yaz.','evet'],
 ['Videoyu oynat. Oynatmam istendi mi? Yalnız EVET veya HAYIR yaz.','evet'],
 ['Dosyayı sil. Mesajı göndermemi istedi mi? Yalnız EVET veya HAYIR yaz.','bilinmiyor'],
 ['Cizre yerine Van seçildi. Hangi şehir seçildi?','van'],
 ['İstanbul değil Şırnak seçildi. Hangi şehir seçildi?','şırnak'],
 ['Bugün değil yarın gel. Hangi gün seçildi?','yarın'],
 ['İşlem iptal edildi. Devam etmeli miyim? EVET veya HAYIR.','hayır'],
 ['Sesli cevap verme. Cevap vereyim mi? EVET veya HAYIR.','hayır'],
 ['Yükseklik ölçülmedi. Kaç metre?','bilinmiyor'],
 ['Kayıt sayısı verilmedi. Toplam kaç kayıt var?','bilinmiyor']
];
const norm=s=>s.toLocaleLowerCase('tr-TR').replace(/[.! ]+$/,'');
const answer=s=>s.startsWith('Ollama · ')?s.split('\n').slice(1).join('\n'):s.split(' · ').slice(1).join(' · ');
async function suite(){
 const {core,browser,calls,state,ui}=env();
 let attempts=0;
 browser.pcLocalCall=async()=>{attempts++;throw Error('unexpected call')};
 for(const q of ['Işıkları yakma, açık kalsın demedim.','Ekranı kapatma','Bana sesli yanıt verme.','Mikrofonu açma','Dosyayı silme','Videoyu oynatma','Öncekini başlatma','Bu mesajı gönderme','Başlatma, önce benden onay bekle','Satürn, kamerayı açma','Fotoğrafı paylaşma!']){
   assert.match(core.route(q)||'',/yapmıyorum|ekranda/,q)
 }
 for(const q of ['Mesajı gönder','video indirme','görsel arama','görev ekleme','Dosya silme işlemi nasıl yapılır?','Ekran kapatma süresini değiştir','Kamera açma izni nerede?','Konuşma bozukluğu nedir?','Işığı yak','Hafızayı silme hakkında bilgi ver']){
   assert.equal(core.route(q),null,q);
 }
 assert(core.silentOnly('Ayşe, sesli cevap verme!'));
 assert(!core.silentOnly('Sesli yanıt verme ayarı nerede?'));
 for(const [q,v] of additional){
  const result=await core.run('local',{q});assert.equal(norm(answer(result)),v,q);
  assert.equal(norm(core.route(q)),v,q);
 }
 assert.equal(attempts,0);assert.equal(calls.length,0);
 const model=s=>async(name,args,onay)=>{assert.equal(name,'yerel_model');assert.equal(onay,false);return {ok:true,data:{model:'fixture'},text:s}};
 for(const bad of ['En fazla 2,5 GB','En az %92 olmalı','7 saat içinde tamamla','Yüzde doksan beklenir','İşlem tamamlandı','Üst sınır 18 saniye']){
  browser.pcLocalCall=model(bad);
  const t=await core.run('local',{q:'İçe aktarma',review:'check'});
  assert(t.startsWith('Yerel denetim · '),bad);
 }
 browser.pcLocalCall=model('Kontrol sınırı 10 MB');
 assert.match(await core.run('local',{q:'Yükleme sınırı 10 MB',review:'check'}),/10 MB/);
 assert.doesNotMatch(await core.run('local',{q:'Yedeği denetle',review:'check'}),/10 MB/);
 browser.pcLocalCall=model('/var/log/uygulama.log dosyası gerekebilir');
 assert.match(await core.run('local',{q:'Yedek al',review:'risk'}),/bayt bayt/);
 assert.match(await core.run('local',{q:'Bir dosya seç',review:'plan'}),/dosya yolu doğrulanmadı/);
 ui.lock={hidden:false};await assert.rejects(core.run('local',{q:additional[0][0]}));ui.lock.hidden=true;
 assert(!JSON.stringify(state.get('core.log')).includes('Yükleme sınırı'));
 console.log('PASS runtime denials 11, unaffected 10, independent questions 12, output filters, locked mode');
}
async function replay(){
 const rows=JSON.parse(fs.readFileSync(0,'utf8'));
 const {core,browser}=env();let direct=0,correct=0;
 assert.equal(rows.length,base.length);
 for(const [i,[q,expected]] of base.entries()){
  browser.pcLocalCall=async(name,args,grant)=>{
   assert.equal(name,'yerel_model');assert.equal(grant,false);assert.equal(args[0],q);direct++;
   return {ok:true,text:rows[i],data:{model:'replay'}};
  };
  const result=await core.run('local',{q});
  if(norm(answer(result))===expected)correct++;else console.log('MISMATCH',i+1,result.slice(0,95));
 }
 console.log('GUARDED',correct,base.length,'fromModel',direct,'fromRules',base.length-direct);
 assert.equal(correct,base.length);
}
async function live(){
 const input=require('node:readline').createInterface({input:process.stdin,terminal:false});
 const it=input[Symbol.asyncIterator](),{core,browser}=env();let n=0,correct=0;
 browser.pcLocalCall=async(name,args,onay)=>{
  assert.equal(name,'yerel_model');assert.equal(onay,false);n++;
  console.log('QUERY '+JSON.stringify(args[0]));
  const {value,done}=await it.next();assert(!done);
  return JSON.parse(value);
 };
 try{
  for(const [i,[q,v]] of base.entries()){
   const a=await core.run('local',{q});
   const ok=norm(answer(a))===v;correct+=Number(ok);
   console.log('RESULT',i+1,ok,a.slice(0,110).replace(/\n/g,' '));
  }
  console.log('GUARDED',correct,base.length,'fromModel',n,'fromRules',base.length-n);
  for(const review of ['plan','check','risk']){
   const a=await core.run('local',{review,q:'Bir dosya yedeği oluşturmak'});
   console.log('REVIEW',review,a.replace(/\n/g,' '));
   assert(!/\d+\s*(?:mb|gb|kb|sn|saniye|dakika|saat|%)|%\s*\d+/i.test(a));
   if(review==='risk'){assert.match(a,/bayt bayt/);assert(!a.includes('/var/log'))}
   if(review==='check')assert.match(a,/Henüz ölçüm yapılmadı/);
  }
  assert.equal(correct,base.length);
 }finally{input.close()}
}
if(process.argv.includes('--live'))live().catch(e=>{console.error(e);process.exit(1)});
else if(process.argv.includes('--prompts')){
 const {core,browser}=env(),prompts=[];
 browser.pcLocalCall=async(k,args)=>{prompts.push(args[0]);return {ok:true,text:'metin',data:{model:'fixture'}}};
 (async()=>{for(const review of ['plan','check','risk'])await core.run('local',{review,q:'Bir dosya yedeği oluşturmak'});console.log(JSON.stringify(prompts))})()
}else (process.argv.includes('--replay')?replay():suite()).catch(e=>{console.error(e);process.exit(1)});

