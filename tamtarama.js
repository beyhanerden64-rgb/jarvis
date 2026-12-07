'use strict';
/* SATÜRN 44.8 — TAM SİSTEM TARAMASI VE AKTİVASYON (sistemin içinde, kendi cihazında)
 *  “derin tarama” / “sistemi tara ve aktif et” → 1) modül varlığı  2) her modülün komutu doğru yere gidiyor mu (çakışma)  3) bütün motor/bölüm/özellik testleri (23 paket)
 *                            4) çalışma hataları (bekçi kaydı)  5) istem boyutları  6) depolama  7) arka plan işlerinin son çalışması → tek rapor, hatalar ayıklanmış
 *  “sistemi aktif et”      → arka plan özelliklerini açar (bildirim filtresi, hazır kartlar, yazarken öneri, rüya yetkileri) ve güvenli ilk işleri hemen çalıştırır
 *  Arka planda günde bir kez YALNIZ güvenli tarama (1,2,4,5,6,7) — test paketleri arka planda çalışmaz (onay/acil durdurmayı geçici değiştirenler var). */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('tarama.' + k, null) ?? d, set: (k, v) => store.set('tarama.' + k, v) };
  const later = (fn, msg) => { setTimeout(async () => { try { const t = await fn(); if (t) bubble('ai', t); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const ago = t => { if (!t) return 'hiç'; const h = (Date.now() - t) / 3600e3; return h < 1 ? Math.round(h * 60) + ' dk önce' : h < 48 ? Math.round(h) + ' sa önce' : Math.round(h / 24) + ' gün önce'; };

  const MODS = [['Omega', 'jarvisOmega'], ['Cortex', 'jarvisCortex'], ['Chronos', 'jarvisChronos'], ['Genesis', 'jarvisEvrim'], ['Aegis', 'jarvisAegis'], ['Hive', 'jarvisHiveMind'], ['Rüya', 'jarvisRuya'], ['Üstbiliş motoru', 'jarvisMetabilis'], ['Üstbiliş 131-140', 'jarvisUstbilis'], ['Algılama', 'jarvisAlgi'], ['Ses/iletişim', 'jarvisIletisim'], ['Cihaz', 'jarvisCihaz'], ['Bilim', 'jarvisKesif'], ['Bağışıklık', 'jarvisBagisiklik'], ['Kasa (şifreli)', 'jarvisKasa'], ['Üretken', 'jarvisInsa'], ['Öngörü', 'jarvisOngoru'], ['Yeni nesil', 'jarvisNesil'], ['Yaşam asistanı', 'jarvisYasam'], ['Zahmetsiz', 'jarvisKolay'], ['Temsilci', 'jarvisIkiz'], ['Canlı otonomi', 'jarvisCanli'], ['İkinci benlik', 'jarvisBenlik'], ['Zekâ orkestrası', 'jarvisOrkestra'], ['Mucit zekâ', 'jarvisMucit'], ['Refleks/Görünmez OS', 'jarvisRefleks'], ['Egemen zekâ/Güvence', 'jarvisEgemen'], ['Belge motoru/Dosya merkezi', 'jarvisBelge'], ['Platform köprüsü (iPhone/Windows)', 'jarvisPlatform'], ['Ön ekran medya/tarayıcı', 'jarvisMedya'], ['Olay-zaman grafiği', 'jarvisZaman'], ['Komuta merkezi', 'jarvisKomuta'], ['Bakım ve dayanıklılık', 'jarvisBakim'], ['Güvenli otonomi', 'jarvisOtonomi'], ['Bilişsel çekirdek', 'jarvisCekirdek'], ['Finans istihbaratı', 'jarvisFinans'], ['Üstün mimari', 'jarvisUstun'], ['Eller serbest', 'jarvisElsiz'], ['Omega/Hiper', 'jarvisHiper'], ['Nexus', 'jarvisNexus'], ['Harita/navigasyon', 'jarvisHarita'], ['Küresel görüş', 'jarvisKure'], ['Beden zekâsı', 'jarvisBeden'], ['Gelişmiş asistan', 'jarvisAsistan'], ['Beden zekâsı 2', 'jarvisBeden2'], ['Üst düzey kontrol', 'jarvisKontrol'], ['OpenClaw uyarlamaları', 'jarvisClaw'], ['Kurtarma ağı', 'jarvisKurtarma'], ['Komut bilgisi', 'jarvisKomutlar'], ['Görev ağı', 'jarvisGorev'], ['Bekçi', 'jarvisGuardian'], ['Öz-test', 'jarvisOzTest'], ['Piyasalar', 'jarvisMarkets'], ['Modeller', 'jarvisModels']];
  const PACKS = [['Onarım tatbikatı', () => window.jarvisOmega.drill()], ['Algılama', () => window.jarvisAlgi.selfCheck()], ['Ses', () => window.jarvisIletisim.voiceTest()], ['Cihaz', () => window.jarvisCihaz.deviceTest()], ['Bilim', () => window.jarvisKesif.scienceTest()], ['Güvenlik', () => window.jarvisBagisiklik.secTest()], ['Üretken', () => window.jarvisInsa.prodTest()], ['Üstbiliş 131-140', () => window.jarvisUstbilis.metaTest()], ['Proaktif', () => window.jarvisOngoru.proTest()], ['CORTEX', () => window.jarvisCortex.cortexTest()], ['CHRONOS', () => window.jarvisChronos.chronosTest()], ['GENESIS', () => window.jarvisEvrim.genesisTest()], ['AEGIS', () => window.jarvisAegis.aegisTest()], ['HIVE', () => window.jarvisHiveMind.hiveTest()], ['DREAM', () => window.jarvisRuya.dreamTest()], ['METACOGNITION', () => window.jarvisMetabilis.engineTest()], ['Yeni nesil (20)', () => window.jarvisNesil.testAll()], ['Yaşam (20)', () => window.jarvisYasam.testAll()], ['Zahmetsiz (20)', () => window.jarvisKolay.testAll()], ['Temsilci (15)', () => window.jarvisIkiz.testAll()], ['Canlı (10)', () => window.jarvisCanli.testAll()], ['İkinci benlik (10)', () => window.jarvisBenlik.testAll()], ['Zekâ orkestrası (10)', () => window.jarvisOrkestra.testAll()], ['Mucit zekâ (10)', () => window.jarvisMucit.testAll()], ['Refleks/Görünmez OS (10)', () => window.jarvisRefleks.testAll()], ['Egemen zekâ/Güvence (10)', () => window.jarvisEgemen.testAll()], ['Kritik algoritma güvencesi', () => window.jarvisEgemen.assureCore()], ['Belge motoru (PDF/Word/Excel/PowerPoint)', () => window.jarvisBelge.selfTest()], ['Platform köprüsü (20)', () => window.jarvisPlatform.audit()], ['Ön ekran medya/tarayıcı', () => window.jarvisMedya.selfTest()], ['Olay-zaman grafiği', () => window.jarvisZaman.selfTest()], ['Komuta merkezi (20 + 3 mod)', () => window.jarvisKomuta.selfTest()], ['Bakım ve dayanıklılık (15)', () => window.jarvisBakim.selfTest()], ['Güvenli otonomi (7 + defter)', () => window.jarvisOtonomi.selfTest()], ['Bilişsel çekirdek', () => window.jarvisCekirdek.selfTest()], ['Finans istihbaratı (30)', () => window.jarvisFinans.selfTest()], ['Üstün mimari (20)', () => window.jarvisUstun.selfTest()], ['Eller serbest (24)', () => window.jarvisElsiz.selfTest()], ['Omega/Hiper (120)', () => window.jarvisHiper.selfTest()], ['Nexus (20)', () => window.jarvisNexus.selfTest()], ['Harita/navigasyon', () => window.jarvisHarita.selfTest()], ['Küresel görüş (30)', () => window.jarvisKure.selfTest()], ['Beden zekâsı (45)', () => window.jarvisBeden.selfTest()], ['Gelişmiş asistan', () => window.jarvisAsistan.selfTest()], ['Beden zekâsı 2', () => window.jarvisBeden2.selfTest()], ['Üst düzey kontrol', () => window.jarvisKontrol.selfTest()], ['OpenClaw uyarlamaları', () => window.jarvisClaw.selfTest()], ['Kurtarma ağı', () => window.jarvisKurtarma.selfTest()], ['Komut bilgisi', () => window.jarvisKomutlar.selfTest()], ['Bekçi iç testleri', () => { const T = window.jarvisGuardian.selfTests(); return { ok: T.filter(t => t[1]).length, n: T.length, R: T.map(t => ({ ok: t[1], ad: t[0], k: t[2] || '' })) }; }], ['OMEGA öz-testi', () => window.jarvisOmega.selfTest()], ['Öz-test (~50)', async () => { const r = await window.jarvisOzTest.run(); return { ok: r.R.length - r.fail.length, n: r.R.length, R: r.fail.map(f => ({ ok: false, ad: f.grp + ': ' + f.name, k: f.err || '' })) }; }]];
  const ROUTES = [['kalıcı talimatlarım', /KALICI TALİMATLAR/], ['tuşlarım', /KLAVYE KISAYOLLARI/], ['eklem açıklığı raporu', /EKLEM AÇIKLIĞI|canlı eklem açısı ölç/], ['gelişmiş komutlar', /GELİŞMİŞ KOMUTLAR/], ['komut kataloğu', /KOMUT KATALOĞU/], ['beden zekası durumu', /HYPER VISION/], ['hata kaydı', /SON HATALAR|Kayıtlı hata yok/], ['omega durumu', /OMEGA/], ['muhakeme denetimi', /MUHAKEME|Denetlenecek/], ['dünya modeli', /DÜNYA MODELİM/], ['anayasa', /BİLİŞSEL ANAYASA/], ['ajanda', /DİJİTAL SEKRETER/], ['bildirim filtresi', /BİLDİRİM FİLTRESİ/], ['tasarruf fırsatları', /TASARRUF/], ['yarım işlerim', /KALDIĞIN YERDEN/], ['sessizlik durumu', /AKILLI SESSİZLİK/], ['alışkanlık örüntülerim', /ALIŞKANLIK/], ['dijital ikizim', /DİJİTAL İKİZİM/], ['bağlantılar', /BAĞLANTI ZEKÂSI/], ['gerçeklik modeli', /GERÇEKLİK MODELİ/], ['canlı kurallar', /CANLI DÜNYA KURALLARI/], ['kapalıyken ne çalışır', /KESİNTİSİZ OTONOMİ/], ['köprüler', /İŞLEM KÖPRÜLERİ/], ['ekranlarım', /CANLI EKRAN|Ekran yok/], ['stratejik öngörü', /STRATEJİK ÖNGÖRÜ/], ['zekâ evrimi', /ZEKÂ EVRİMİ/], ['kök neden analizi', /NEDENSEL ZEKÂ/], ['görünmeyeni keşfet', /GÖRÜNMEYENİ KEŞFETME/], ['arenam', /ARENA|Arena boş/], ['reflekslerim', /DİJİTAL REFLEKS/], ['hata aşısı', /HATA AŞISI/], ['yetenek dna', /YETENEK DNA/], ['görünmez os', /GÖRÜNMEZ İŞLETİM/], ['yaşayan bilgi ağı', /YAŞAYAN BİLGİ AĞI/], ['sürtünme analizi', /SÜRTÜNMESİZ ZEKÂ/], ['zekâ önbelleği', /ZEKÂ ÖNBELLEĞİ/], ['işlem garantisi', /İŞLEM GARANTİSİ/], ['uyumluluk raporu', /EVRENSEL UYUMLULUK/], ['ekosistem', /TEKNOLOJİ EKOSİSTEMİ/], ['siri kurulumu', /SİRİ VE KESTİRMELER/], ['bulut kurulumu', /BULUT KURULUMU/], ['bağlantı durumu', /BAĞLANTI —/], ['pencereler', /AÇIK PENCERELER|Açık pencere yok/], ['doğrulama raporu', /GERÇEK İŞLEM DOĞRULAMA/], ['aboneliklerim', /Abonelikler/], ['zaman çizelgesi', /OLAY-ZAMAN ÇİZELGESİ/], ['hata dnası', /HATA DNA’SI/], ['gölge sistem', /GÖLGE SİSTEM/], ['gelişim defteri', /GELİŞİM DEFTERİ/], ['kesintisiz zekâ', /KESİNTİSİZ ZEKÂ/], ['döngü günlüğü', /DÖNGÜ GÜNLÜĞÜ/], ['finans istihbaratı', /OTONOM KÜRESEL PİYASA İSTİHBARATI/], ['üstün mimari', /ÜSTÜN BİLİŞSEL MİMARİ/], ['görev sırası', /GÖREV BAĞIMLILIK MOTORU/], ['eller serbest durumu', /ELLER SERBEST MOD/], ['omega mimarisi', /OMEGA MİMARİSİ — 100 sistem/], ['hiper gerçek zamanlı', /HİPER GERÇEK ZAMANLI ZEKÂ/], ['nexus', /NEXUS — 20 teknoloji/], ['kayıtlı yerlerim', /KAYITLI YERLER|Kayıtlı yer yok/], ['kaynak durumu', /KÜRESEL VERİ KAYNAKLARI/], ['piyasa istihbaratını aç', /Otomatik piyasa izleme AÇIK/], ['çakışmalar', /ÇAKIŞMALAR|çakışan/], ['kurallarım', /OLAY \/ SENSÖR KURALLARI|Kural yok/], ['aktif mod', /moddayım|MODU/], ['yetkilerim', /İKİNCİ DİJİTAL BENLİK/], ['ajan karnesi', /AJAN KARNESİ/], ['rüya raporu', /RÜYA VE SİMÜLASYON/], ['yetenek haritam', /YETENEK HARİTAM/], ['kaynak bütçesi', /DİNAMİK KAYNAK/], ['kısa yollarım', /KISA YOLLAR/], ['eğitim', /EĞİTİM MOTORU/], ['belgelerim', /BELGE YÖNETİCİSİ/], ['merak soruları', /MERAK VE BİLGİ/], ['sistemi aktif et', null]];
  const BG = [['Arka plan tarama (bu modül)', () => S.get('son', null)?.t], ['Süpervizör denetimi', () => store.get('nesil.super', null)?.t], ['Zaman makinesi anlık görüntü', () => store.get('benlik.snapT', 0)], ['Bilişsel iyileştirme', () => store.get('metabilis.iyi', null)?.t], ['Rüya simülasyonu', () => store.get('ruya.at', 0)], ['Fikir fabrikası', () => { const d = store.get('kolay.fikirDay', null); return d ? Date.parse(d + 'T12:00') : 0; }], ['Hazır kart (komutsuz yardım)', () => store.get('kolay.sonKart', 0)], ['Otonom keşif', () => (store.get('nesil.kesifLog', []) || []).at(-1)?.t], ['Fırsat radarı', () => (store.get('yasam.radarLog', []) || []).at(-1)?.t], ['Öz-test (günlük)', () => store.get('oztest.last', null)?.t], ['Köprüler', () => (store.get('benlik.kopru', []) || []).length ? Date.now() : 0], ['Duyusal ağ ortak algı', () => store.get('egemen.algi', null)?.t], ['Kritik algoritma güvencesi', () => store.get('egemen.guvenceT', null)?.t], ['Ekosistem keşfi', () => store.get('egemen.ekoT', null)?.t]];

  const CENSUS = ['jarvisAkil', 'jarvisAnaliz', 'jarvisBilim', 'jarvisBilim2', 'jarvisBilimLab', 'jarvisBrain', 'jarvisBridge', 'jarvisDeha', 'jarvisEkler', 'jarvisExpert', 'jarvisForecast', 'jarvisGunluk', 'jarvisHizli', 'jarvisHub', 'jarvisImage', 'jarvisIrade', 'jarvisKahin', 'jarvisKarusel', 'jarvisKaynak', 'jarvisKlinik', 'jarvisKlinik2', 'jarvisLive', 'jarvisMerak', 'jarvisMimar', 'jarvisNews', 'jarvisNobet', 'jarvisPicks', 'jarvisPratik', 'jarvisPro', 'jarvisProaktif', 'jarvisResearch', 'jarvisResearch2', 'jarvisSentinel', 'jarvisSrc', 'jarvisStage', 'jarvisStudio', 'jarvisSync', 'jarvisUltra', 'jarvisUltron', 'jarvisUltronLife', 'jarvisUretken', 'jarvisUsta', 'jarvisVerim', 'jarvisVideo', 'jarvisWatch', 'jarvisWebResearch', 'jarvisYeni', 'jarvisZeki', 'jarvisZihin', 'jarvisE28', 'jarvisHA', 'jarvisToolHist', 'jarvisModelGate', 'jarvisBreaker'];
  const FLAGS = [['set.learn', 'kalıcı bilgileri öğrenme', '0'], ['refleks.acik', 'dijital refleksler'], ['egemen.acik', 'egemen zekâ'], ['set.bildirimFiltre', 'bildirim filtresi'], ['kolay.proaktif', 'komutsuz yardım'], ['set.onerTamamla', 'yazarken öneri'], ['set.ultronProactive', 'ULTRON proaktif'], ['set.ultronEvolve', 'ULTRON evrim'], ['set.picksAuto', 'haftalık seçim'], ['set.guardAuto', 'bekçi'], ['set.merakOn', 'merak']];
  const dormant = () => FLAGS.filter(([k, , def]) => String(store.get(k, null) ?? def ?? '1') === '0' || store.get(k, null) === false).map(f => f[1]);
  function scripts() { const E = performance.getEntriesByType('resource').filter(x => x.initiatorType === 'script' && /\.js(\?|$)/.test(x.name)); return { n: document.scripts.length, bad: E.filter(x => x.responseStatus >= 400).map(x => x.name.split('/').pop().split('?')[0]) }; }
  function safeScan() {
    const out = { t: Date.now(), mods: [], route: [], errs: [], bg: [], warn: [] };
    for (const [ad, w] of MODS) if (!window[w]) out.mods.push(ad);
    for (const w of CENSUS) if (!window[w]) out.mods.push(w.replace(/^jarvis/, ''));
    try { const sc = scripts(); out.scripts = sc.n; for (const b of sc.bad) out.mods.push('dosya yüklenemedi: ' + b); } catch {}
    out.dormant = dormant();
    for (const [q, re] of ROUTES) { if (!re) continue; let a; try { a = localCommand(q); } catch (e) { a = 'HATA ' + e.message; } if (!re.test(String(a ?? ''))) out.route.push(`“${q}” → ${short(String(a ?? '∅').replace(/\s+/g, ' '), 60)}`); }
    out.errs = (window.jarvisGuardian?.errors?.() || []).filter(e => Date.now() - e.last < 3 * DAY).map(e => `${e.mod}: ${short(e.msg, 90)} (${e.n}×, ${ago(e.last)})`);
    try { window.jarvisCurText = ''; out.live = instructions(true).length; if (out.live > 44000) out.warn.push(`Sesli konuşma istemi sınıra yakın (${out.live}/46000)`); } catch {}
    let ls = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls += k.length + (localStorage.getItem(k) || '').length; } out.ls = ls; if (ls > 4e6) out.warn.push(`Tarayıcı depolaması %${Math.round(ls / 5e4)} dolu — “yedek al” + eski kayıt temizliği önerilir`);
    out.tools = Object.keys(TOOLS).length;
    out.bg = BG.map(([ad, f]) => { let t = 0; try { t = f() || 0; } catch {} return { ad, t }; });
    out.ok = !out.mods.length && !out.route.length && !out.errs.length;
    S.set('son', { t: out.t, ok: out.ok, mods: out.mods.length, route: out.route.length, errs: out.errs.length });
    return out;
  }
  const safeText = o => `🩺 GÜVENLİ TARAMA — ${o.ok ? 'SORUN YOK ✓' : 'DİKKAT ⚠'}\n• Modüller: ${MODS.length + CENSUS.length - o.mods.length}/${MODS.length + CENSUS.length} yüklü${o.scripts ? ` (${o.scripts} dosya)` : ''}${o.mods.length ? ' — EKSİK: ' + o.mods.join(', ') : ''}\n• Komut yönlendirme: ${ROUTES.filter(r => r[1]).length - o.route.length}/${ROUTES.filter(r => r[1]).length} doğru${o.route.length ? '\n  ✗ ' + o.route.join('\n  ✗ ') : ''}\n• Çalışma hataları (3 gün): ${o.errs.length ? '\n  ✗ ' + o.errs.slice(0, 6).join('\n  ✗ ') : 'yok'}\n• Araç: ${o.tools} · sesli istem: ${o.live ?? '—'}/46000 · depolama: ${Math.round(o.ls / 1024)} KB\n• Kapalı özellikler: ${o.dormant?.length ? o.dormant.join(', ') + ' (“sistemi aktif et” açar)' : 'yok — hepsi aktif ✓'}${o.warn.length ? '\n⚠ ' + o.warn.join('\n⚠ ') : ''}\n• Arka plan işleri (son çalışma):\n${o.bg.map(b => `  ${b.t ? '✓' : '○'} ${b.ad}: ${ago(b.t)}`).join('\n')}${o.bg.some(b => !b.t) ? '\n  (○ = henüz koşulu oluşmadı: boşta kalma, veri ya da ilgi alanı/hedef gerekir; “sistemi aktif et” güvenli olanları hemen başlatır)' : ''}`;

  let running = false;
  async function fullScan(onStep) {
    if (running) throw Error('Tarama zaten sürüyor');
    running = true; const t0 = Date.now(), P = [];
    try {
      const safe = safeScan();
      for (const [ad, fn] of PACKS) {
        onStep?.(ad);
        try { const r = await Promise.race([fn(), new Promise((_, j) => setTimeout(() => j(Error('zaman aşımı (60 sn)')), 60000))]); P.push({ ad, ok: r.ok, n: r.n, bad: (r.R || []).map(x => Array.isArray(x) ? { ad: x[0], ok: x[1], k: x[2] } : x).filter(x => !x.ok).map(x => `${x.no ?? ''} ${x.ad || ''}${x.k ? ' — ' + short(x.k, 110) : ''}`.trim()) }); }
        catch (e) { P.push({ ad, ok: 0, n: 1, bad: ['paket çalışmadı: ' + e.message] }); }
      }
      const net = b => /internet|fetch|kamera yok|CDN|ağ|NetworkError|network|yüklenemedi/i.test(b);
      const real = P.flatMap(p => p.bad.filter(b => !net(b)).map(b => `${p.ad}: ${b}`)), env = P.flatMap(p => p.bad.filter(net).map(b => `${p.ad}: ${short(b, 80)}`));
      const tot = P.reduce((s, p) => s + p.n, 0), okc = P.reduce((s, p) => s + p.ok, 0);
      const R = { t: Date.now(), tot, okc, real: real.length, env: env.length, ms: Date.now() - t0 }; S.set('tam', R);
      const H = S.get('gecmis', []); H.push(R); S.set('gecmis', H.slice(-20));
      return { P, safe, real, env, R, text: `🔬 TAM SİSTEM TARAMASI — ${okc}/${tot} kontrol geçti · ${P.length} paket · ${Math.round(R.ms / 1000)} sn\n${P.map(p => `${p.ok === p.n ? '✓' : '✗'} ${p.ad} ${p.ok}/${p.n}`).join(' · ')}\n${real.length ? `\n🐞 AYIKLANAN GERÇEK HATALAR (${real.length}):\n${real.slice(0, 12).map(x => '• ' + x).join('\n')}` : '\n🐞 Gerçek (kod) hatası: YOK ✓'}${env.length ? `\n🌐 Ortam kaynaklı (internet/kamera/izin — hata değil): ${env.length}\n${env.slice(0, 5).map(x => '• ' + x).join('\n')}` : ''}\n\n${safeText(safe)}` };
    } finally { running = false; }
  }

  function activate() {
    const did = [];
    const on = (k, v, ad) => { if (store.get(k, null) !== v) { store.set(k, v); did.push(ad); } };
    on('set.bildirimFiltre', '1', 'akıllı bildirim filtresi'); on('kolay.proaktif', '1', 'komutsuz yardım (hazır kartlar)'); on('set.onerTamamla', '1', 'yazarken niyet önerisi');
    if (store.get('set.ruyaYetki', null)) { store.set('set.ruyaYetki', null); did.push('rüya simülasyon yetkileri (hepsi)'); }
    const run = [];
    const go = async (ad, fn) => { try { await fn(); run.push('✓ ' + ad); } catch (e) { run.push(`○ ${ad} (${short(e.message, 60)})`); } };
    return (async () => {
      await go('zaman makinesi ilk anlık görüntü', async () => { await window.jarvisBenlik.snapshot('aktivasyon'); store.set('benlik.snapT', Date.now()); });
      await go('dünya modeli eşitlendi', () => window.jarvisNesil.wmSync());
      await go('kişisel gerçeklik modeli kuruldu', () => window.jarvisIkiz.reality());
      await go('süpervizör denetimi', () => window.jarvisNesil.supervise(false));
      await go('kanıta dayalı öz değerlendirme', () => window.jarvisMetabilis.evidenceSelfEval());
      await go('bilişsel iyileştirme döngüsü', () => { if (!store.get('metabilis.iyi', null)?.t) window.jarvisMetabilis.improve(true); });
      await go('köprü/kural pompası', () => window.jarvisBenlik.pumpBridges());
      on('egemen.acik', '1', 'egemen zekâ');
      await go('işlem garantisi: yarım kalan işlem taraması', () => window.jarvisEgemen.recover());
      await go('duyusal ağ: ilk ortak algı (kamera/mikrofon açılmaz)', () => window.jarvisEgemen.senseNow());
      await go('kritik algoritmaların matematiksel güvencesi', async () => { const r = await window.jarvisEgemen.assureCore(); if (r.ok !== r.n) throw Error(`${r.n - r.ok} kural ihlali`); });
      await go('üretken ekosistem keşfi (kurulum senin onayınla)', () => window.jarvisEgemen.discover(false, 3));
      await go('güvenli tarama', () => safeScan());
      const L = S.get('aktif', []); L.push({ t: Date.now(), did: did.length }); S.set('aktif', L.slice(-10));
      return `⚡ SİSTEM AKTİF\n${did.length ? 'Açılanlar: ' + did.join(', ') : 'Tüm arka plan özellikleri zaten açıktı.'}\n${run.join('\n')}\nKoşula bağlı olanlar kendiliğinden çalışır: hazır kartlar ve fikirler boştayken, keşif/radar senin hedef ve ilgi alanlarınla (“keşif hedefi: …”, “ilgi alanım: …”), canlı kurallar ve köprüler sen kurunca.`;
    })();
  }

  setInterval(() => { try { const s = S.get('son', null); if (guest() || document.hidden || (s && Date.now() - s.t < DAY) || Date.now() - (window.__lastUserMsg || 0) < 10 * 60000) return; const o = safeScan(); if (!o.ok) note('🩺 Günlük güvenli tarama bir sorun buldu (“güvenli tarama”).'); } catch {} }, 60 * 60000);

  Object.assign(TOOLS, {
    derin_tarama: { d: 'derin_tarama — DERİN tarama: 24 iç test paketinin hepsi + komut çakışmaları + çalışma hataları (bekçinin “sistemi tara” veri kaynağı taramasından ayrı)', run: async () => (await fullScan()).text },
    sistemi_aktif_et: { d: 'sistemi_aktif_et — arka plan özelliklerini açar ve ilk işleri başlatır', run: async () => activate() }
  });
  TOOL_GROUPS.push([/derin tara|tüm testler|aktif et|hata ayıkla|ayıkla/i, /^(derin_tarama|sistemi_aktif_et)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').trim()).replace(/[?!.]+$/, '');
    if (guest()) return _lc(t0);
    if (/^(derin tarama|derin sistem taramasi|tum testleri calistir|hatalari bul ve ayikla|sistemi tara ve aktif et|tara ve aktif et|tum sistemi tara ve aktif et)$/.test(f)) {
      const both = /aktif/.test(f);
      return later(async () => { const r = await fullScan(ad => { try { setPhase?.('busy', '🔬 Taranıyor: ' + ad); } catch {} }); let t = r.text; if (both) t += '\n\n' + await activate(); try { setPhase?.('idle', ''); } catch {} return t; }, `🔬 Tam sistem taraması başladı (${PACKS.length} test paketi, ~1-2 dakika)${both ? ' — ardından sistem aktif edilecek' : ''}…`);
    }
    if (/^(guvenli tarama|hizli tarama|saglik taramasi)$/.test(f)) return safeText(safeScan());
    if (/^(sistemi aktif et|her seyi aktif et|tum ozellikleri ac|sistemi aktiflestir)$/.test(f)) return later(() => activate(), '⚡ Sistem aktif ediliyor…');
    if (/^(tarama gecmisi)$/.test(f)) { const H = S.get('gecmis', []); return H.length ? '🔬 TARAMA GEÇMİŞİ\n' + H.slice(-8).reverse().map(h => `• ${new Date(h.t).toLocaleString('tr-TR')}: ${h.okc}/${h.tot} · gerçek hata ${h.real} · ortam ${h.env}`).join('\n') : 'Henüz tam tarama yok.'; }
    return _lc(t0);
  };
  window.jarvisTarama = { safeScan, safeText, fullScan, activate, MODS, PACKS, ROUTES };
})();
