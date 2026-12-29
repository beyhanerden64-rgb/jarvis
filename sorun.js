'use strict';
/* SATÜRN 55.5.0 — SORUN GÜNLÜĞÜ. Cevap/ses/dinleme aksayınca nedeni CİHAZDA kalıcı tutulur (kara kutu yalnız bellekteydi, uygulama kapanınca kayboluyordu).
 * Yalnız olay türü, kısa neden, sürüm ve saat yazılır; konuşma metni YAZILMAZ. Komutlar: “sorun günlüğü”, “sorun günlüğünü temizle”. */
(() => {
  const K = 'sorun.gunluk', AZAMI = 60, oku = () => { const L = store.get(K, []); return Array.isArray(L) ? L : []; };
  const surum = (() => { try { return ([...document.scripts].map(s => s.src.match(/sorun\.js\?v=([\d.]+)/)?.[1]).find(Boolean)) || ''; } catch { return ''; } })();
  function yaz(tur, neden) {
    try {
      const L = oku(), n = String(neden || '').replace(/https?:\/\/\S+/g, '(adres)').replace(/[\w-]{20,}/g, '***').slice(0, 140), s = L.at(-1);
      if (s && s.tur === tur && s.neden === n && Date.now() - s.t < 60000) { s.n = (s.n || 1) + 1; s.t = Date.now(); } else L.push({ t: Date.now(), tur, neden: n, v: surum });
      store.set(K, L.slice(-AZAMI));
    } catch {}
  }
  function rapor() {
    const L = oku(); if (!L.length) return '✅ SORUN GÜNLÜĞÜ boş: bu cihazda cevap, ses ya da dinleme aksaması kaydedilmedi.';
    const say = {}; for (const x of L) say[x.tur] = (say[x.tur] || 0) + (x.n || 1);
    const ua = navigator.userAgent, cihaz = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : 'bilgisayar';
    return `📋 SORUN GÜNLÜĞÜ (${cihaz} · sürüm ${surum})\n${Object.entries(say).sort((a, b) => b[1] - a[1]).map(([k, v]) => `• ${k}: ${v} kez`).join('\n')}\n\nSon olaylar:\n${L.slice(-15).reverse().map(x => `• ${new Date(x.t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · ${x.tur} · ${x.neden}${x.n > 1 ? ` (${x.n} kez)` : ''}${x.v && x.v !== surum ? ' · v' + x.v : ''}`).join('\n')}\n\nBu metni kopyalayıp Claude'a gönder.`;
  }
  const _lc = localCommand;
  localCommand = t => {
    const f = fold(String(t || '')).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
    if (f === 'hata gunlugu') return [window.jarvisKurtarma?.errorReport?.(), rapor()].filter(Boolean).join('\n\n');
    if (/^(sorun gunlugu|sorun gunlugunu (goster|ac)|son sorunlar)$/.test(f)) return rapor();
    if (/^(sorun|hata) gunlugunu (temizle|sil)$/.test(f)) { return store.set(K, []) ? '🧹 Sorun günlüğü temizlendi.' : 'Sorun günlüğü temizlenemedi.'; }
    return _lc(t);
  };
  window.jarvisSorun = { yaz, rapor, oku };
})();
