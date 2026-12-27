'use strict';
/* SATÜRN 52.30 — OTONOM PİLOT (varsayılan AÇIK). Beyhan bir şey söylemeden, uygulama açıkken sürekli:
 *  • her 10 dk: otonom onarım (sez → teşhis → güvenli düzelt → sağlık puanıyla doğrula, puan düşerse geri al) + hata bağışıklığı
 *  • ses: doğal ses düşükse yerel Türkçe ses hazır tutulur; takılı kalan konuşma/“düşünüyorum” ekranı çözülür
 *  • bağlantı: internet gelince veri şeritleri, haberler ve bekleyen işler yenilenir
 *  • güncelleme: yeni Satürn sürümü varsa sen boştayken (2 dk dokunmadıysan, konuşmuyorken) kendiliğinden yüklenir
 *  • yüklenemeyen modül/dosya görülürse çekirdek yeniden indirilip boşta yenilenir
 *  • günlük: kapalı kalmış otonom özellikler bir kez uyandırılır, yaşam optimizasyonu (tekrarlanan işlere kısa yol) uygulanır
 *  • proaktif öneri taraması sürer (klinik, kasa, piyasa, hava, bilgisayar…)
 *  Yaptığı her şey PİLOT GÜNLÜĞÜ'ne yazılır; sabah raporunda “dün kendiliğinden düzelttiklerim” olarak söylenir. Konuşma/sohbet akışını bölmez.
 *  Komutlar: “otonom durum / pilot günlüğü”, “otonom pilot kapat / aç”, “şimdi kendini kontrol et”. Acil durdurma (AEGIS) açıksa hiçbir şey yapmaz. */
(() => {
  const S = { get: (k, d) => store.get('pilot.' + k, d ?? null), set: (k, v) => store.set('pilot.' + k, v) };
  const MIN = 60e3, on = () => S.get('acik', true) && !store.get('omega.estop', null) && !window.jarvisUltra?.guest?.();
  const T = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);
  let lastAct = Date.now(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  const idle = ms => Date.now() - lastAct > ms && Date.now() - (window.__lastUserMsg || 0) > ms && !(typeof answering !== 'undefined' && answering) && !window.jarvisLive?.active?.() && !(window.speechSynthesis?.speaking);
  const LOG = () => S.get('gunluk', []);
  const log = (ne, sonuc = '') => { const L = LOG(); L.push({ t: Date.now(), ne, sonuc }); S.set('gunluk', L.slice(-80)); };

  async function cycle(neden) {
    if (!on() || cycle.busy || document.hidden) return; cycle.busy = true;
    try {
      /* 1 otonom onarım (bakım teşhisi dahil) — yalnız gerçek düzeltme varsa günlüğe */
      const r = String(await T(window.jarvisOtonomi?.autoRepair?.(), 30000) || '');
      const m = r.match(/Güvenli düzeltmeler: ([^\n]+)/), bul = r.match(/Bulunan sorun: ([^\n]+)/);
      if (m && !/gerek kalmadı/.test(m[1])) log('kendi kendine onarım', m[1].slice(0, 220));
      else if (bul && !/^yok/.test(bul[1])) log('sorun izleniyor', bul[1].slice(0, 160));
      if (/GERİ ALINDI/.test(r)) log('onarım geri alındı', 'sağlık puanı düştüğü için');
      /* 2 ses */
      try { const p = typeof player !== 'undefined' ? player : null; if (p && (p.lastError || !p.natural) && window.jarvisYerelSes && !window.jarvisYerelSes.ready) { await T(window.jarvisYerelSes.load(), 60000); if (window.jarvisYerelSes.ready) log('ses', 'doğal ses sorunlu → yerel Türkçe ses hazırlandı'); } } catch {}
      /* 3 yüklenemeyen dosya/modül → çekirdeği yenile */
      try { const x = window.jarvisTarama?.safeScan?.(); const bad = (x?.mods || []).filter(s => /yüklenemedi/.test(s)); if (bad.length) { log('eksik dosya', bad.slice(0, 3).join(', ') + ' → yeniden indirilecek'); S.set('yenile', true); const reg = await navigator.serviceWorker?.getRegistration?.(); reg?.update?.(); } } catch {}
      /* 4 güncelleme */
      try { const reg = await navigator.serviceWorker?.getRegistration?.(); await T(reg?.update?.(), 8000); if (reg?.waiting || S.get('yenile', false)) S.set('yenile', true); } catch {}
      /* 5 günde bir: uyandırma + yaşam optimizasyonu */
      const d = new Date().toDateString();
      if (S.get('gun', '') !== d && idle(3 * MIN)) { S.set('gun', d);
        try { const w = String(await T(window.jarvisOtonomi?.wake?.(navigator.onLine !== false), 60000) || ''); const a = w.match(/Açılan kapalı özellik: ([^\n]+)/); if (a && !/^yok/.test(a[1])) log('kapalı özellikler açıldı', a[1].slice(0, 200)); } catch {}
        try { const o = window.jarvisOtonomi?.lifeOpt?.(true); const k = o?.text?.match(/Kısa yol kuruldu: ([^\n]+)/); if (k) log('tekrarlanan işlere kısa yol', k[1]); } catch {} }
      /* 6 proaktif tarama */
      try { await T(window.jarvisProaktif?.tick?.(), 20000); } catch {}
      S.set('son', { t: Date.now(), neden });
    } finally { cycle.busy = false; }
    /* güncelleme boşta uygulanır */
    if (S.get('yenile', false) && idle(2 * MIN)) { S.set('yenile', false); log('güncelleme', 'yeni sürüm boştayken yüklendi'); try { const reg = await navigator.serviceWorker?.getRegistration?.(); reg?.waiting?.postMessage?.({ type: 'SKIP_WAITING' }); } catch {} setTimeout(() => location.reload(), 600); }
  }
  setTimeout(() => cycle('açılış'), 45000);
  setInterval(() => { if (S.get('max', false) || Date.now() - (S.get('son', {}).t || 0) >= 10 * MIN - 5000) cycle(S.get('max', false) ? '5 dk' : '10 dk'); }, 5 * MIN);
  addEventListener('online', () => { log('bağlantı', 'internet geri geldi → veriler yenileniyor'); try { window.jarvisNews?.fetchCat?.('son', { force: true })?.catch?.(() => {}); } catch {} setTimeout(() => cycle('internet geldi'), 5000); });
  let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (hid && Date.now() - hid > 30 * MIN) setTimeout(() => cycle('geri dönüş'), 6000); });

  /* sabah raporuna “dün kendiliğinden yaptıklarım” */
  const ozet = (since) => { const L = LOG().filter(x => x.t >= since && !/sorun izleniyor/.test(x.ne)); return L.length ? `Bu arada senden habersiz şunları hallettim: ${[...new Set(L.map(x => x.ne + (x.sonuc ? ' (' + x.sonuc.slice(0, 80) + ')' : '')))].slice(0, 4).join('; ')}.` : ''; };
  try { const G = window.jarvisGunaydin; if (G?.build && !G.__pilot) { G.__pilot = true; const b0 = G.build; G.build = async () => { const r = await b0(); const o = ozet(S.get('raporT', Date.now() - 864e5)); S.set('raporT', Date.now()); if (o) r.text = r.text.replace(/(Kliniğe rota, nöbetçi eczane)/, o + ' $1'); return r; }; } } catch {}


  /* 52.34: MAKSİMUM OTONOMİ (Beyhan 14.12 istedi) — tüm otonom katmanlar en üst seviyede. Geri ALINAMAYAN işler (silme, para, başkasına mesaj,
     bilgisayarı kapatma/yeniden başlatma, program kurma) her seviyede onayını ister; bu sınır kod içindedir, Satürn kendisi kaldıramaz. */
  function maxOtonom(on = true) {
    const set = (k, v) => { store.set(k, v); try { const id = k.replace(/^set\./, ''), e = document.getElementById(id); if (e && 'value' in e) e.value = v; } catch {} };
    if (on) {
      try { localCommand('tam otonom'); } catch {}
      set('set.autonomy', '2'); set('set.otonomYetki', 'genis'); set('set.proLevel', 'cok'); set('set.zihin', '2'); set('set.fullDisk', '1');
      store.set('sz.konus', true); S.set('acik', true); S.set('max', true);
      try { document.getElementById('fullDisk')?.onchange?.(); } catch {}
      log('maksimum otonomi', 'tüm katmanlar en üst seviyede');
      setTimeout(() => cycle('maksimum otonomi'), 800);
      return '🚀 MAKSİMUM OTONOMİ AÇIK\n✓ Otonomi seviyesi: TAM YETKİ — geri alınabilir her işi sormadan yaparım\n✓ Yetki alanı: geniş (iç kayıtlar + akıllı ev)\n✓ Otonom pilot: 5 dk’da bir kendi kendine kontrol + onarım\n✓ Proaktif: ÇOK (günde 12 öneri, gece 22–08 sessiz) · kendiliğinden konuşma açık\n✓ Zihin/otonom görevler: en üst · bilgisayarda tüm disklere erişim\n✓ Kapalı kalmış her otonom özellik açıldı, yetenek keşfi + gelişim radarı açık\n🔒 Yine de onayını isterim: silme, para/ödeme, başkasına mesaj, bilgisayarı kapatma/yeniden başlatma, program kurma.\nGeri almak için: “otonomiyi normale al”.';
    }
    S.set('max', false); set('set.autonomy', '1'); set('set.otonomYetki', 'kayit'); try { localCommand('otonomiyi normale al'); } catch {}
    return '⚖ Otonomi dengeli seviyeye alındı (pilot 10 dk, riskli işlerde onay).';
  }
  /* 52.36: Beyhan (14.12 16:39) “önceki gibi aktif çalışan ve konuşan” istedi → bir kez: Gemini sesi yokken ANINDA telefonun akıcı Türkçe sesi
     (yerel model yavaş ve zorlama geliyordu → yalnız telefon sesi yoksa), isim şartı KAPALI (her cümleye cevap), sürekli sohbet AÇIK
     (cevaptan sonra mikrofon kendiliğinden açılır), kendiliğinden konuşma açık. Sonra Beyhan'ın seçimi geçerli. */
  try { if (!store.get('canli.v1', false)) { store.set('canli.v1', true);
    store.set('set.deviceFallback', '1'); const e = document.getElementById('deviceFallback'); if (e) e.value = '1';
    store.set('yerelses.yedek', 'yelda'); store.set('odak.isim', false); store.set('set.continuous', true); store.set('sz.konus', true);
    try { if (typeof continuous !== 'undefined') continuous = true; } catch {} } } catch {}
  if (!store.get('pilot.max.v1', false) && !window.jarvisUltra?.guest?.()) { store.set('pilot.max.v1', true); setTimeout(() => { try { maxOtonom(true); } catch {} }, 4000); }
  const durum = () => { const s = S.get('son', null), L = LOG().slice(-12).reverse(); let sp = ''; try { sp = window.jarvisOtonomi?.scoreLine?.(window.jarvisOtonomi.score()) || ''; } catch {}
    return `🤖 OTONOM PİLOT — ${on() ? 'AÇIK' : 'KAPALI'}${s ? ` · son kontrol ${new Date(s.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} (${s.neden})` : ''}\n• Sağlık: ${sp || '—'}\n• Her 10 dk: onarım + teşhis, ses, eksik dosya, güncelleme, proaktif öneriler · günde bir: kapalı özellikleri açma + kısa yollar\n${L.length ? 'Son yaptıklarım:\n' + L.map(x => `• ${new Date(x.t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} ${x.ne}${x.sonuc ? ' — ' + x.sonuc : ''}`).join('\n') : 'Henüz müdahale gerektiren bir şey olmadı.'}`; };
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
    if (/^(maksimum otonom|maksimum otonomi|max otonom|en ust seviye otonom|en ust otonom|otonomiyi maksimuma cikar|serbestligi maksimuma cikar|tum yetkiyi ac|ust seviye otonom)$/.test(f)) return maxOtonom(true);
    if (/^(otonomiyi normale al|otonomiyi azalt|tam otonomu kapat|maksimum otonomu kapat)$/.test(f) && S.get('max', false)) { const r = maxOtonom(false); return r; }
    if (/^(otonom durum|otonom pilot|pilot durumu|pilot gunlugu|otonom gunluk|ne yaptin|kendi kendine ne yaptin)$/.test(f)) return durum();
    if (/^(otonom pilot|otonom mod|otonom) (kapat|kapali|durdur)$/.test(f)) { S.set('acik', false); return '🤖 Otonom pilot KAPALI. Açmak için “otonom pilot aç”.'; }
    if (/^(otonom pilot|otonom mod|otonom) (ac|acik|baslat)$/.test(f)) { S.set('acik', true); setTimeout(() => cycle('elle açıldı'), 500); return '🤖 Otonom pilot AÇIK: sorunları kendim bulup düzelteceğim, sana sonra söyleyeceğim.'; }
    if (/^(simdi kendini kontrol et|kendini kontrol et|sistemi kontrol et|kendini onar)$/.test(f)) { setTimeout(async () => { await cycle('elle'); bubble('ai', durum()); }, 10); return '🤖 Kontrol ediliyor…'; }
    return _lc(t0);
  };
  window.jarvisPilot = { cycle, durum, log, LOG, maxOtonom };
})();
