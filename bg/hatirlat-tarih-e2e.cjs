// Yalıtılmış deneme. Ağ ve gerçek kullanıcı hesabı kullanılmaz.
require('node:child_process').execFileSync(process.execPath,['--input-type=module','-e',`
  import assert from 'node:assert/strict';
  import {runTasks,encryptPayload} from './gorev.mjs';
  const pass='mock',gist='abcde',topic='dry',logs=[],now=Date.parse('2026-12-27T09:00:00Z');
  const raw=await encryptPayload({gorevler:[{tur:'hatirlat',id:'demo',zaman:{tip:'gunluk',saat:'12:00'},metin:'ornek_metin'}]},pass);
  let calls=0,posts=0;
  const trial=(mode,override={})=>runTasks({now,pass,gist,topic,log:s=>logs.push(s),...override,f:async(u,o)=>{
    calls++;
    if(u.includes('github.com'))return Response.json(mode==='missing'?{}:{files:{'bulut-gorev.enc':{content:raw}}},{status:mode==='auth'?403:200});
    if(o?.method!=='POST'){
      const receipt={id:'a',event:'message',topic,time:Math.floor(now/1000),tags:['k_demo_202612271200']};
      const value=mode==='invalid'?'bad':mode==='repeat'?JSON.stringify(receipt):mode==='missing-topic'?JSON.stringify({...receipt,topic:undefined}):mode==='missing-time'?JSON.stringify({...receipt,time:undefined}):mode==='wrong-topic'?JSON.stringify({...receipt,topic:'other'}):'';
      return new Response(value,{status:mode==='history'?503:200});
    }
    posts++;return Response.json(mode==='empty'?{}:{id:'a',topic,event:'message',tags:JSON.parse(o.body).tags},{status:mode==='reject'?429:200});
  }});
  assert.ok((await trial('',{pass:''})).skipped);assert.equal(calls,0);
  for(const mode of ['auth','missing','history','invalid','missing-topic','missing-time','wrong-topic'])await assert.rejects(trial(mode));
  assert.equal((await trial('repeat')).sent.length,0);
  const dry=await trial('',{dry:true});assert.equal(dry.preview.length,1);assert.equal(dry.sent.length,0);assert.equal(posts,0);
  for(const mode of ['reject','empty']){const result=await trial(mode);assert.equal(result.failed,1);assert.equal(result.sent.length,0);}
  assert.equal((await trial('ok')).sent.length,1);assert.equal(posts,3);assert.ok(!logs.join('').includes('ornek_metin'));
  console.log('PASS Bulut görevleri · 13 çevrimdışı senaryo, gerçek gönderim yok');
`],{stdio:'inherit',cwd:__dirname});
// CI (55.8.0): HATIRLATMA TARİHİ + DÜZ CÜMLE. Saat sabit: 27 Aralık 2026 Pazar 12:00 (İstanbul). Söylenen gün/saat ile KAYDEDİLEN gün/saat aynı olmalı; sohbet cümlesi iş kurmamalı/komut çalıştırmamalı. Dış ağ yok.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400))); };
const T = [ // söz, beklenen zaman, beklenen metin
  ['haftaya salı 14:00 dişçi hatırlat', '2026-12-29T14:00', 'dişçi'], ['salı günü 14:00 dişçi hatırlat', '2026-12-29T14:00', 'dişçi'], ['salı 14:00’te dişçiyi hatırlat', '2026-12-29T14:00', 'dişçiyi'],
  ['cuma saat 10’da toplantı hatırlat', '2027-01-01T10:00', 'toplantı'], ['cuma 5’te toplantı hatırlat', '2027-01-01T17:00', 'toplantı'], ['pazartesi 9’da Ali’yi ara hatırlat', '2026-12-28T09:00', 'ali’yi ara'],
  ['önümüzdeki perşembe 16:30 seans hatırlat', '2026-12-31T16:30', 'seans'], ['haftaya pazar 10:00 kahvaltı hatırlat', '2027-01-03T10:00', 'kahvaltı'], ['pazar 15:00 maç hatırlat', '2026-12-27T15:00', 'maç'], ['pazar 09:00 koşu hatırlat', '2027-01-03T09:00', 'koşu'],
  ['3 gün sonra 10:00 ilaç hatırlat', '2026-12-30T10:00', 'ilaç'], ['iki gün sonra saat 10’da ilaç hatırlat', '2026-12-29T10:00', 'ilaç'], ['bir hafta sonra 09:00 kontrol hatırlat', '2027-01-03T09:00', 'kontrol'], ['2 ay sonra 09:00 kontrol hatırlat', '2027-02-27T09:00', 'kontrol'],
  ['haftaya bugün 10:00 fatura hatırlat', '2027-01-03T10:00', 'fatura'], ['ayın 5’inde 10:00 kira hatırlat', '2027-01-05T10:00', 'kira'], ['ayın 30’unda 10:00 kira hatırlat', '2026-12-30T10:00', 'kira'], ['5 ocakta 10:00 kira hatırlat', '2027-01-05T10:00', 'kira'], ['5 Ocak saat 10:00 kira hatırlat', '2027-01-05T10:00', 'kira'],
  ['15.01.2027 10:00 kira hatırlat', '2027-01-15T10:00', 'kira'], ['hafta sonu 11:00 piknik hatırlat', '2027-01-02T11:00', 'piknik'], ['öbür gün 10:00 pazar hatırlat', '2026-12-29T10:00', 'pazar'],
  ['bu akşam 8’de film hatırlat', '2026-12-27T20:00', 'film'], ['yarın akşam 7’de yemek hatırlat', '2026-12-28T19:00', 'yemek'], ['yarın sabah 8 buçukta spor hatırlat', '2026-12-28T08:30', 'spor'], ['akşam sekiz buçukta film hatırlat', '2026-12-27T20:30', 'film'], ['yarın saat dokuzda spor hatırlat', '2026-12-28T09:00', 'spor'],
  ['akşam 9’da ilaç hatırlat', '2026-12-27T21:00', 'ilaç'], ['öğlen 1’de yemek hatırlat', '2026-12-27T13:00', 'yemek'], ['gece 12’de kapı hatırlat', '2026-12-28T00:00', 'kapı'], ['bir buçuk saat sonra arabayı hatırlat', '2026-12-27T13:30', 'arabayı'], ['bana yarın 9’da toplantıyı hatırlat', '2026-12-28T09:00', 'toplantıyı'], ['hatırlat yarın 14:30 ilaç', '2026-12-28T14:30', 'ilaç'],
  ['yarın 10:00 2 kutu ilaç al hatırlat', '2026-12-28T10:00', '2 kutu ilaç al']
];
// 58.0.3: bütün dakika değerleri kayıttaki tarih ve başlıkla kontrol edilir.
const onlar=['','on','yirmi','otuz','kırk','elli'],birler=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'];
for(let i=1;i<60;i++){
  const soz=[onlar[Math.floor(i/10)],birler[i%10]].filter(Boolean).join(' ');
  for(const n of [soz,String(i)])T.push([n+' dakika sonra toplantıyı hatırlat','2026-12-27T12:'+String(i).padStart(2,'0'),'toplantıyı']);
}
for (const ifade of ['1,5 saat','1.5 saat','1 saat 30 dakika','bir saat otuz dakika','bir saat ve otuz dakika','90 dakika'])
  T.push([ifade+' sonra toplantıyı hatırlat','2026-12-27T13:30','toplantıyı']);
for(const [n,day] of [['yirmi beş gün sonra','2027-01-21'],['bir hafta iki gün sonra','2027-01-05'],['15-01-2027','2027-01-15'],['2027-01-15','2027-01-15']])
  T.push([n+' saat 09:15 toplantıyı hatırlat',day+'T09:15','toplantıyı']);
const DUZ = ['Saat 5 gibi gelirim', 'Beş dakika sonra ararım', 'Yarın 9’da işe gidiyorum', 'Salı 14:00 maç var', 'Resim yapmayı severim', 'Resim çizmek zor mu', 'Video izlemekten gözüm ağrıdı', 'Video çekmek istiyorum', 'Video oyunları zararlı mı', 'Rota değiştirdik hayatta', 'Göster kendini', 'Göster bakalım marifetini', 'Kamera korkum var', 'Yapay zeka işimizi alacak mı', 'Dur bakalım ne olacak', 'Pencere açık kalmış'];
const KOM = [['resim yap kedi', /çiziyorum/], ['görsel oluştur: deniz kenarında kedi', /çiziyorum/], ['video yap: diz ağrısında 3 egzersiz', /./], ['video kedi yavrusu', /./], ['rota cizre', /rota haritada/], ['göster ayasofya', /görsellerini/], ['10 dakika sonra kamerayı aç', /Tamam/], ['yarın 9’da hava durumunu söyle', /Tamam/], ['5 dakika sonra durum raporu', /Tamam/], ['geçen ay gelir', /Kasım 2026/], ['bu ay geliri', /Aralık 2026/], ['geçen ayki gider', /Kasım 2026/]];
(async () => {
  const H = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '0' }, setup: async (c, p) => { await p.addInitScript(t => { const D = Date; class X extends D { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } } window.Date = X; }, Date.parse('2026-12-27T09:00:00Z')); } });
  await H.p.waitForTimeout(3500);
  const R = await H.p.evaluate(async ([T, DUZ, KOM]) => {
    window.open = () => null; const coz = async q => { items.splice(0, items.length); store.set('jobs', []); const j0 = jarvisJobs?.().length ?? 0; let c; try { c = jarvisYerelCoz(q).local; if (c?.then) c = await c; } catch (e) { c = '!!' + e.message; } await new Promise(r => setTimeout(r, 60)); document.getElementById('teklif')?.remove(); return { c: c == null ? null : String(c?.text || c), it: items.map(i => [i.due, i.text]), j: (jarvisJobs?.().length ?? 0) - j0 }; };
    window.jarvisJobs ||= () => []; const o = { t: [], d: [], k: [] }; for (const x of T) o.t.push(await coz(x[0])); for (const x of DUZ) o.d.push(await coz(x)); for (const x of KOM) o.k.push(await coz(x[0]));
    o.dialogs=[];
    for(const [questions,expected] of [
      [['25 gün sonra saat 09:15 hatırlatıcı oluştur','dişçi'],'2027-01-21T09:15'],
      [['2 gün sonra saat 09:15 hatırlatıcı oluştur','dişçi'],'2026-12-29T09:15'],
      [['yarın saat 03.15’e hatırlatıcı oluştur','dişçi'],'2026-12-28T03:15'],
      [['1 Ocak 2027 saat 10:00 hatırlatıcı oluştur','dişçi'],'2027-01-01T10:00'],
      [['haftaya salı 15:10 hatırlatıcı oluştur','dişçi'],'2026-12-29T15:10'],
      [['hatırlatıcı kur','dişçi','25 gün sonra saat 09:15'],'2027-01-21T09:15'],
      [['dişçi için hatırlatıcı kur','yarın saat 03:15'],'2026-12-28T03:15'],
      [['hatırlatıcı kur','dişçi','iptal et','yarın saat 09:00'],null],
      [['yarın saat 11’e hatırlatıcı oluştur','yarın saat 24:30 hatırlatıcı oluştur','dişçi'],null]
    ]) {
      const steps=[];
      for(const q of questions)steps.push(await coz(q));
      o.dialogs.push([questions,expected,steps]);
    }
    o.proof=[];
    const verify=(label,yes)=>o.proof.push([label,!!yes]);
    const act=async q=>{await window.jarvisYerelCoz(q).local;await new Promise(r=>setTimeout(r,20));};
    const reset=()=>{items=[];store.set('items',[]);window.jarvisMerkez.D.bekle=null;};
    const rows=()=>store.get('items',[]).map(i=>i.text+' '+i.due);
    for(const tail of ['hatırlatıcısını iptal et','hatırlatmasını sil']){
      const q='yarın 09:15 dişçi '+tail;
      reset();await act(q);
      verify(tail+' eşleşme yok',!rows().length);
      await act('yarın 09:15 dişçi hatırlat');await act(q);
      verify(tail+' onay öncesi',rows().length===1&&window.jarvisConfirmAnswer('hayır'));
      await new Promise(r=>setTimeout(r,0));verify(tail+' ret',rows().length===1);
      await act(q);verify(tail+' onay',window.jarvisConfirmAnswer('evet'));
      await new Promise(r=>setTimeout(r,0));verify(tail+' kalıcı silme',!rows().length);
    }
    reset();await act('yarın 09:15 dişçi hatırlat');await act('yarın 09:15 dişçi hatırlatmasını sil');
    items[0].mt++;window.jarvisConfirmAnswer('evet');await new Promise(r=>setTimeout(r,0));
    verify('eski onay geçersiz',rows().length===1);
    reset();await act('yarın 11’e hatırlatıcı oluştur');await act('yarın 12:00 olsun');
    verify('düzeltme başlık sayılmadı',!rows().length);
    await act('dişçi');verify('düzeltilen saat',rows().join()==='dişçi 2026-12-28T12:00');
    reset();const pair='bugün 15:30 ve yarın 16:30 toplantı hatırlat';
    await act(pair);await act(pair);
    verify('iki saat ve tekrar',rows().join()==='toplantı 2026-12-27T15:30,toplantı 2026-12-28T16:30');
    reset();await act('yarın 09:00 ile 10:00 arasında dişçi hatırlat');await act('11:00');
    verify('aralık dışı',!rows().length);await act('09:35');verify('aralık içi',rows().join()==='dişçi 2026-12-28T09:35');reset();
    reset();await act('yarın 10:00 toplantı hatırlat');await act('yarın 17:00 su iç hatırlat');
    await act('toplantı hatırlatmasını sil');
    verify('başlıkla silme diğerini korur',rows().join()==='su iç 2026-12-28T17:00');
    await act('saat 17:00 hatırlatmasını sil');
    verify('tek saatle silme',!rows().length);reset();
    const original=window.fetch;
    try{
      window.fetch=async()=>Response.json({workflow_runs:[{path:'.github/workflows/saturn-kapi.yml',event:'push',conclusion:'success'}]});
      verify('başka test kişisel bulut kanıtı sayılmaz',(await jarvisPlatform.cloudText()).includes('durum alınamadı'));
      window.fetch=async()=>Response.json({workflow_runs:[{path:'.github/workflows/saturn-watch.yml',event:'schedule',status:'completed',updated_at:new Date().toISOString(),conclusion:'success'}]});
      const status=await jarvisPlatform.cloudText();
      verify('zamanlayıcı teslim kanıtı sayılmaz',status.includes('iş akışı tamamlandı')&&status.includes('teslimi doğrulanmadı'));
    }finally{window.fetch=original;}
    o.noWrite = [];
    for(const v of ['oluşturmanı istemem','kur demedim','yapma','istemiyorum','kurmayın','kurmamı ister misin','kurmak istemiyorum','kurma lütfen']){
      const q='yarın 09:00 doktor hatırlatıcı '+v; o.noWrite.push([q,await coz(q)]);
    }
    for(const t of ['yarın saat 09:00','20 dakika sonra','yarın 09:00'])
      for(const v of ['hatırlatma','hatırlatma lütfen','hatırlatma sakın','hatırlatmanı istemiyorum','hatırlatmayın','hatırlatmayı iptal et','hatırlatmayı bırak','hatırlat demedim','hatırlatma yapma','hatırlatmanı istemem']){
        const q=t+' toplantıyı '+v; o.noWrite.push([q,await coz(q)]);
      }
    const q='yarın saat 09:15 toplantıyı hatırlat';
    await coz(q);
    o.duplicate=[jarvisYerelCoz(q).local,items.length,store.get('items',[]).length];
    o.invalid = [];
    for (const q of ['yarın saat 9.7','yarın saat 9:7','2027-02-29 saat 09:15','yarın saat 14:75','yarın saat 24:15','01.13.2027 saat 10:00','eksi beş dakika sonra','1 saat 70 dakika sonra'])
      o.invalid.push([q,await coz(q+' toplantıyı hatırlat')]);
    o.duz = ['parca modu', 'haftanın özeti', 'bu hafta nasıl geçti', 'ustbilis testi', 'ne yapabiliyorsun', 'bugünkü randevularım', 'kamerayı açar mısın'].filter(q => jarvisDuzCumle(q));
    o.gec = await coz('bugün 09:00 geçmiş iş hatırlat'); o.yok = await coz('30 şubat 10:00 kira hatırlat');
    /* boş/bozuk araç girdisi kayda geçmesin */ const dene = async (n, a) => { try { return String(await TOOLS[n].run(a, {})); } catch (e) { return 'HATA ' + e.message; } }; o.arac = {};
    for (const [n, a] of [['amac_ekle', []], ['proje', []], ['envanter', ['Eldiven', 'abc']], ['mimari_plan', []], ['sablon_secenek', []]]) o.arac[n] = await dene(n, a);
    patients.push({ id: 'zzt', ad: 'Zeki Deneme', seanslar: [] }); o.arac.vas = await dene('seans_ekle', ['Zeki Deneme', 'abc', 'x']); o.arac.vas2 = await dene('seans_ekle', ['Zeki Deneme', '4,5', 'x']); o.vas = patients.find(x => x.id === 'zzt').seanslar.map(s => s.vas); patients.splice(patients.findIndex(x => x.id === 'zzt'), 1);
    await dene('envanter', ['Eldiven', '12,5']); o.stok = await dene('envanter', []); return o;
  }, [T, DUZ, KOM]);
  for(const [name,pass] of R.proof)ok(name,pass);
  ok('ad tamlaması ve SATÜRN’e sorulan söz anlatma sayılmaz', !R.duz.length, R.duz);
  T.forEach((x, i) => { const r = R.t[i], t = s => String(s || '').toLocaleLowerCase('tr-TR'); ok(`“${x[0]}” → ${x[1]}`, r.it.length === 1 && r.it[0][0] === x[1] && t(r.it[0][1]) === x[2], r); });
  for(const [questions,expected,steps] of R.dialogs){
    const final=steps.at(-1).it;
    ok('taslak '+questions.join(' → '),steps.every(x=>!x.j)&&steps.slice(0,-1).every(x=>!x.it.length)&&
      (expected?final.length===1&&final[0][0]===expected&&final[0][1]==='dişçi':!final.length),steps);
  }
  for(const [q,r] of R.noWrite) ok('ret yeni görev kurmadı '+q,/değişiklik yapmadım/.test(r.c)&&!r.it.length&&!r.j,r);
  ok('aynı etkin hatırlatma ikinci kez yazılmadı',/zaten var/.test(R.duplicate[0])&&/09:15/.test(R.duplicate[0])&&R.duplicate[1]===1&&R.duplicate[2]===1,R.duplicate);
  for(const [q,r] of R.invalid)ok('geçersiz zaman reddedildi '+q,!r.it.length&&!r.j&&/Kurmadım/.test(r.c||''),r);
  ok('geçmiş saat sessizce yarına atılmaz, söylenir', !R.gec.it.length && /geçmiş|geçti/.test(R.gec.c || ''), R.gec); ok('olmayan tarih kurulmaz, söylenir', !R.yok.it.length && /tarih yok/.test(R.yok.c || ''), R.yok);
  DUZ.forEach((q, i) => ok(`sohbet cümlesi komut sayılmaz: “${q}”`, R.d[i].c === null && !R.d[i].it.length, R.d[i]));
  KOM.forEach((x, i) => ok(`komut hâlâ çalışır: “${x[0]}”`, R.k[i].c && x[1].test(R.k[i].c) && !/bunu mu demek/.test(R.k[i].c), R.k[i]));
  for (const [n, v] of Object.entries(R.arac)) if (!/^vas/.test(n)) ok(`${n}: boş/bozuk girdi kaydedilmez, anlaşılır neden`, !/undefined|NaN|kaydedildi|Cannot/.test(v), v);
  ok('ağrı puanı sayı değilse NaN yazılmaz, 4,5 okunur', !R.vas.some(v => Number.isNaN(v) || v === 'NaN') && R.vas.includes(4.5) && !R.vas.includes(null), R.vas); ok('stok 12,5 okunur', /Eldiven: 12.5/.test(R.stok) && !/NaN/.test(R.stok), R.stok);
  /* ay sonu: 31 Ocak’ta 3 aylık tahmin Şubat-Mart-Nisan olmalı */
  const H2 = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '0', ledger: [{ d: '2026-12-10', type: 'gelir', amt: 1000 }] }, setup: async (c, p) => { await p.addInitScript(t => { const D = Date; class X extends D { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } } window.Date = X; }, Date.parse('2027-01-31T09:00:00Z')); } });
  await H2.p.waitForTimeout(2500); const na = await H2.p.evaluate(async () => String(await TOOLS.nakit_akisi.run([]))); ok('nakit akışı ay sonunda ay atlamaz', /2027-02[\s\S]*2027-03[\s\S]*2027-04/.test(na) && !/2027-05/.test(na), na);
  ok('sayfa hatası yok', !H.errs.length, H.errs.slice(0, 3)); console.log(`\n${F ? F + ' HATA' : 'TÜMÜ GEÇTİ'}`); process.exit(F ? 1 : 0);
})();
