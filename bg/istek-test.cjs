// Gerçek uygulama kodu, taklit ağ, pencere ve oynatıcı. Dışarıya istek yok.
'use strict'; process.chdir(require('node:path').join(__dirname, '..'));
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=f=>fs.readFileSync(f+'.js','utf8'), results=[], calls=[], links=[], aramalar=[];
const tick=()=>new Promise(r=>setImmediate(r));
let guest=false, win;
const c={window:{
  jarvisUltra:{guest:()=>guest},
  jarvisNet:{cevapla:q=>new Promise(r=>aramalar.push([q,r]))},
  jarvisMedya:{openWin:()=>win={body:{replaceChildren(d){this.val=d.textContent}}},focus(){},maximize(w){w.on=true},closeWin(w){w.closed=true}},
  jarvisStage:{design:async q=>({q}),showDesign:d=>calls.push(d.q)},
  jarvisSinema:{komut:q=>q,serbestFilm:()=>'film'},
},localCommand:s=>s,bubble:(_,s)=>{results.push(s);return {el:{}}},addLinks:(_,l)=>links.push(...l),
openDrawer:p=>calls.push(p),document:{createElement:()=>({style:{}}),querySelector:()=>true}};
const plus=src('plus'), ad=src('cumle'), cinema=src('sinema');
vm.runInNewContext(plus.slice(plus.indexOf('const trLower ='),plus.indexOf('const short ='))+ad.slice(ad.indexOf('window.jarvisAd ='))+src('istek'),c);
vm.runInNewContext(cinema.slice(cinema.indexOf('const turkce ='),cinema.indexOf('async function ytBul(')),c);
const sec=c.window.jarvisIstek.sec,run=c.localCommand;
(async()=>{
  assert.equal(run('Satürn, bir film aç.'),'bir film aç');
  assert.equal(run('ücretsiz bir platformdan bir film full HD oynat'),'film');
  assert.match(run('Ayşe, Metropolis filmini full HD Türkçe dublaj veya altyazılı ön ekranda oynat'),/^Metropolis filmini/);
  assert.equal(run('Nosferatu filmini Türkçe altyazılı aç'),'Nosferatu filmini ücretsiz Türkçe altyazılı aç');
  assert.equal(sec('Ücretsiz bir platformdan Avatar filmini full hd bulup oynat').q,'Avatar');
  assert.equal(sec('İnternetten Satürn halkalarını araştır ve ön ekrana getir').q,'Satürn halkalarını');
  assert.equal(sec('İnternetten hastamın telefon numarasını ara').is,'ozel');
  assert.equal(sec('film açma'),null);assert.equal(sec('film açmamı ister misin'),null);
  assert.equal(sec('Bu filmi full HD aç'),null);
  assert.equal(run('Tamam sorun gününü çıkar'),'sorun günlüğü');
  assert.match(run('Satün duyuyor musun beni?'),/ulaştı/);
  assert.equal(run('Telefon ve bilgisayar bağlantılarını test et'),'cihaz testi');
  run('Telefonuma ve bilgisayarıma bağlan');assert.equal(calls.pop(),'link');
  assert.equal(run('Bilgisayarımda gezegenleri ara'),'bilgisayarda gezegenleri ara');
  const a=[{language:'en',enabled:true},{language:'tr-TR',enabled:false}];
  const r=c.oynaticiBilgi({video:{audioTracks:a,videoHeight:1080}},false);
  assert(r.tr && a[1].enabled && !a[0].enabled);assert.match(r.bilgi,/1080p/);
  assert.match(c.oynaticiBilgi({},false).bilgi,/doğrulanamadı/);
  run('İnternetten galaksileri araştır');await tick();
  run('İnternetten kara delikleri araştırıp önüme koy');await tick();
  assert.equal(aramalar.length,2);
  aramalar[1][1]({text:'yeni',links:[{url:'https://example.org'},{url:'javascript:alert()'}]});
  aramalar[0][1]({text:'eski',links:[{url:'https://example.com'}]});await tick();
  assert.equal(win.body.val,'yeni');assert(win.on);assert.equal(links.length,2);assert(links.every(l=>l.url==='https://example.org'));
  run('Fizyovita için bir afiş tasarla ve ön ekrana yansıt');await tick();
  assert.match(calls.pop(),/afiş.*Fizyovita/);
  const total=results.length;
  run('İnternetten kara delikleri araştır');await tick();run('dur');
  aramalar[2][1]({text:'iptal',links:[{url:'https://example.org'}]});await tick();
  assert(win.closed);assert.equal(results.length,total);
  guest=true;assert.equal(sec('Telefonuma bağlan'),null);assert.equal(sec('İnternetten gezegenleri araştır'),null);
  console.log('PASS İstek seçimi, dil, çözünürlük, kaynaklar, tasarım, cihazlar, misafir ve iptal');
})().catch(e=>{console.error(e);process.exitCode=1});
