// CI (54.5.0): GÜNDELİK SÖYLEYİŞLER — 150 günlük komutla ölçülen hatalar. Her satır kullanıcının gerçek yolu (yerelCoz) üzerinden sınanır.
// Kapsam: tek harf yazım hatası (eksik/yer değiştirmiş), gündelik eşleme (alarm, haber, piyasa…), ZIT ANLAM (“aç” deyince kapatma),
// adsız hasta kaydı, KDV oranı/tutar karışması, soru cümlesinin komut sanılması. SAHTE Gemini: gerçek cihaz testi DEĞİLDİR.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 200))); };
const D = [ // [söylenen, beklenen (RegExp) | null = yerel komut çalışmamalı (yapay zekâya gider), yasak (RegExp, isteğe bağlı)]
  ['taarımı denetle', /^🔎/], ['önmli günler', /önemli gün/i], ['calı modu aç', /Canlı moda/, /kapat/i], ['canli modu aç', null, /kapat/i],
  ['valrıklarım ne kadar', /Varlık/], ['hava nsıl', /Hava/], ['notlarımı göstr', /not/i], ['müzk aç', /▶|🎵/],
  ['bugün ne yapsam', null, /yaptım/], ['canlı modu kapat', /kapat|kapalı/i],
  ['haberleri göster', /Haber/, /görsellerini/], ['beni sabah 7de uyandır', /07:00 için alarm/], ['yarın sabah 7 için alarm kur', /07:00 için alarm/], ['akşam 8e alarm kur', /20:00 için alarm/],
  // 54.6 (inceleme bulguları): gerçek alarm kurulmalı (hatırlatma değil), gece saatleri doğru, noktalı dakika / tutar
  ['gece 11de beni uyandır', /23:00 için alarm/], ['gece 12de uyandır', /00:00 için alarm/], ['gece 2de alarm kur', /02:00 için alarm/], ['saat 7.30da beni uyandır', /07:30 için alarm/],
  ['1.500 doları tl ye çevir', /💱/], ["100 doları TL'ye çevir", /💱/],
  ['oyun oyna', null, /Parça/], ['borsa fiyatları neden düştü', null], ['kripto fiyatları düşecek mi', null], ['piyasa panosu nedir', null], ['hisse', null, /Piyasa panosu/],
  ['bunun anatomisi', null, /bunun anatomisi/], ['yüzde 18 kdv dahil 1180', /1\.000.*180|180.*1\.000/], ['hasta kayıtlarımı göster', /hasta/i, /Randevular/],
  ['alarmı silme', /^Sayaç ve hatırlatmalarda değişiklik yapmadım\.$/, /iptal|sildim/i], ['kamerayı açma', /yapmıyorum/], ['bu akşam ne yapsam', null],
  ['100 doları tl ye çevir', /💱/], ['bist 100 ne durumda', /Borsa/], ['meditasyon başlat', /Nefes/], ['yağmur sesi aç', /🎵/],
  ['hataları bul', /sistemlerin/], ['e posta yaz', /E-posta/], ['egzersiz programı hazırla', /Hangi bölge/],
  ['piyasaları göster', /Piyasa panosu/], ['kripto piyasasını göster', /Kripto önde/], ['borsayı göster', /Piyasa panosu/],
  ['hasta kaydı aç', /hasta/i, /Randevular/], ['yeni hasta ekle', /adını/, /kaydediliyor/], ['bugün randevularım ne', /Randevular/], ['hatırlatıcılarımı göster', /hatırlatma/i],
  ['yüzde 18 kdv hesapla 1500', /1\.770/], ['1500 tl ye yüzde 18 kdv', /1\.770/], ['1500 kdv 18', /1\.770/],
];
(async () => {
  for (let i = 0; i < D.length; i += 10) {
    const H = await open({ reply: () => 'YZ-CEVABI' });
    const R = await H.p.evaluate(async L => { window.open = () => null; const o = []; for (const v of L) { const verify=v==='alarmı silme'; if(verify){startTimer(420000,'alarm A');startTimer(480000,'alarm B');} const state=()=>JSON.stringify([timers.map(t=>[t.id,t.end,t.label]),store.get('sayaclar',[]),store.get('jobs',[])]); const before=verify?state():null; let r = ''; try { r = String(window.jarvisYerelCoz(v).local ?? ''); } catch (e) { r = 'HATA ' + e.message; } o.push(r); await new Promise(z => setTimeout(z, 60)); if(verify){if(before!==state() || timers.length<2)throw Error('Sayaç veya görev değişti');timers.slice(-2).forEach(t=>cancelTimer(t.id));} } return o; }, D.slice(i, i + 10).map(x => x[0]));
    D.slice(i, i + 10).forEach(([v, bek, yasak], j) => { const r = R[j]; const yerelYok = !r || /^🤔/.test(r);
      ok(`“${v}”`, (bek ? bek.test(r) : yerelYok) && !(yasak && yasak.test(r)), r || '(yerel yok → YZ)'); });
    if (H.errs.length) ok('sayfa hatası yok', false, H.errs.join(' | '));
    await H.b.close();
  }
  { const H = await open({ reply: () => 'YZ-CEVABI' });
    const y = await H.p.evaluate(async () => { for (const [k, v] of [['freellmKey', 'FLK-GIZLI-1'], ['vsKey', 'VSK-GIZLI-2']]) localStorage.setItem('jarvisapp.set.' + k, JSON.stringify(v));
      await window.jarvisZeki.dailyBackup(true);
      const all = await new Promise(r => { const q = indexedDB.open('saturn-yedek', 1); q.onsuccess = () => { const g = q.result.transaction('g').objectStore('g').getAll(); g.onsuccess = () => r(JSON.stringify(g.result)); }; });
      await think('Hemen bir filim aç!'); const me = [...document.querySelectorAll('.msg.me')].pop()?.textContent || '';
      return { sizdi: /FLK-GIZLI|VSK-GIZLI/.test(all), me }; });
    const yat = await H.p.evaluate(() => { const f = window.jarvisE29.isPicksAsk; return { hayir: ['bugün kendimi biraz yorgun hissediyorum, ne önerirsin?', 'telefon önerir misin', 'iyi bir fonksiyon öner', 'kötü hissettim ne önerirsin', 'bugün iyi hissetmiyorum ne önerirsin'].filter(f), evet: ['bana 3 hisse öner', 'hangi kripto alayım', 'altın almalı mıyım', 'borsada ne alsam', 'bitcoin alsam mı', 'dogecoin alsam mı', 'fonlarda ne alsam'].filter(x => !f(x)) }; });
    ok('“hissediyorum / telefon / fonksiyon” yatırım analistine gitmez', !yat.hayir.length, yat.hayir.join(' | '));
    ok('gerçek yatırım istekleri yine analiste gider', !yat.evet.length, yat.evet.join(' | '));
    ok('günlük yedeğe FreeLLMAPI / VoiceStudio anahtarı girmez', !y.sizdi, 'yedekte anahtar var');
    ok('balonda kullanıcının kendi sözü kalır (düzeltilmiş metin değil)', /Hemen bir filim aç!/.test(y.me), y.me);
    await H.b.close(); }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });

