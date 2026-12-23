// CI (54.5.0): GÜNDELİK SÖYLEYİŞLER — 150 günlük komutla ölçülen hatalar. Her satır kullanıcının gerçek yolu (yerelCoz) üzerinden sınanır.
// Kapsam: tek harf yazım hatası (eksik/yer değiştirmiş), gündelik eşleme (alarm, haber, piyasa…), ZIT ANLAM (“aç” deyince kapatma),
// adsız hasta kaydı, KDV oranı/tutar karışması, soru cümlesinin komut sanılması. SAHTE Gemini: gerçek cihaz testi DEĞİLDİR.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 200))); };
const D = [ // [söylenen, beklenen (RegExp) | null = yerel komut çalışmamalı (yapay zekâya gider), yasak (RegExp, isteğe bağlı)]
  ['taarımı denetle', /^🔎/], ['önmli günler', /önemli gün/i], ['calı modu aç', /Canlı moda/, /kapat/i], ['canli modu aç', null, /kapat/i],
  ['valrıklarım ne kadar', /Varlık/], ['hava nsıl', /Hava/], ['notlarımı göstr', /not/i], ['müzk aç', /▶|🎵/],
  ['bugün ne yapsam', null, /yaptım/], ['canlı modu kapat', /kapat|kapalı/i],
  ['haberleri göster', /Haber/, /görsellerini/], ['beni sabah 7de uyandır', /07:00/], ['yarın sabah 7 için alarm kur', /07:00/], ['akşam 8e alarm kur', /20:00/],
  ['100 doları tl ye çevir', /💱/], ['bist 100 ne durumda', /Borsa/], ['meditasyon başlat', /Nefes/], ['yağmur sesi aç', /🎵/],
  ['hataları bul', /sistemlerin/], ['e posta yaz', /E-posta/], ['egzersiz programı hazırla', /Hangi bölge/],
  ['piyasaları göster', /Piyasa panosu/], ['kripto piyasasını göster', /Kripto önde/], ['borsayı göster', /Piyasa panosu/],
  ['hasta kaydı aç', /Randevular/], ['yeni hasta ekle', /adını/, /kaydediliyor/], ['bugün randevularım ne', /Randevular/], ['hatırlatıcılarımı göster', /hatırlatma/i],
  ['yüzde 18 kdv hesapla 1500', /1\.770/], ['1500 tl ye yüzde 18 kdv', /1\.770/], ['1500 kdv 18', /1\.770/],
];
(async () => {
  for (let i = 0; i < D.length; i += 10) {
    const H = await open({ reply: () => 'YZ-CEVABI' });
    const R = await H.p.evaluate(async L => { window.open = () => null; const o = []; for (const v of L) { let r = ''; try { r = String(window.jarvisYerelCoz(v).local ?? ''); } catch (e) { r = 'HATA ' + e.message; } o.push(r); await new Promise(z => setTimeout(z, 60)); } return o; }, D.slice(i, i + 10).map(x => x[0]));
    D.slice(i, i + 10).forEach(([v, bek, yasak], j) => { const r = R[j]; const yerelYok = !r || /^🤔/.test(r);
      ok(`“${v}”`, (bek ? bek.test(r) : yerelYok) && !(yasak && yasak.test(r)), r || '(yerel yok → YZ)'); });
    if (H.errs.length) ok('sayfa hatası yok', false, H.errs.join(' | '));
    await H.b.close();
  }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
