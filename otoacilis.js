'use strict';
/* SATÜRN 52.51 — OTOMATİK AÇILIŞ (Beyhan 16.12: “telefonu açtığım gibi istediğim her şeyi kendisi yapsın, her modül anında aktif olsun”)
 *  1 Sürüm başına arka plan uyandırma otonomi.js’de zaten var (wTry) — burada yeniden kurulmadı.
 *  2 Bir kez: “Satürn” uyandırma kelimesi açılır → uygulama açılınca dinler (tarayıcı ilk seferde mikrofon izni ister; iPhone’da ilk dokunuşta başlar).
 *  3 Konuşma sürerken otomatik kartlar araya girmez (jarvisMesgul).
 *  4 Truncgil bozuk JSON gönderirse sağlam kalemler kurtarılır (bozuk kalem uydurulmaz, atlanır).
 *  BİLEREK İZNE BAĞLI kalanlar (gizlilik / para / cihaz): benim adıma telefon araması, ekran hafızası, sohbeti dinle, Telegram bülteni, alkışla uyandırma, yerel model (PC).
 *  Komut: “otomatik açılış” → ne açık, ne neden izinli. */
(() => {
  const S = { get: (k, d) => store.get('oto.' + k, d), set: (k, v) => store.set('oto.' + k, v) };
  const VER = (document.currentScript?.src.match(/v=([\d.]+)/) || [])[1] || '?';
  const guest = () => !!window.jarvisUltra?.guest?.();
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).trim();

  /* ---- 4) Truncgil: bozuk JSON’dan sağlam kalemleri kurtar ---- */
  const _json = Response.prototype.json;
  Response.prototype.json = async function () {
    if (!/truncgil\.com/.test(this.url || '')) return _json.call(this);
    const t = await this.text();
    try { return JSON.parse(t); } catch (e) {
      const o = {}; for (const m of t.matchAll(/"([^"{}]{1,48})"\s*:\s*(\{[^{}]*\})/g)) { try { o[m[1]] = JSON.parse(m[2]); } catch {} }
      const d = t.match(/"Update_Date"\s*:\s*"([^"]*)"/); if (d) o.Update_Date = d[1];
      if (Object.keys(o).length < 3) throw e;
      o._kurtarildi = true; return o;
    }
  };

  /* ---- 3) konuşma sürüyor mu? ---- */
  let lastMe = 0;
  try { new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.classList?.contains('msg') && n.classList.contains('me')) lastMe = Date.now(); }).observe(document.body, { childList: true, subtree: true }); } catch {}
  window.jarvisMesgul = () => {
    try {
      return (typeof answering !== 'undefined' && answering) || (typeof phase !== 'undefined' && phase !== 'idle') ||
        (typeof recorder !== 'undefined' && recorder.active) || (typeof voiceSession !== 'undefined' && voiceSession.active) ||
        !!window.jarvisLive?.active?.() || (typeof player !== 'undefined' && player.speaking) || !!window.speechSynthesis?.speaking ||
        Date.now() - lastMe < 90000;
    } catch { return false; }
  };

  /* ---- 1+2) açılış ---- */
  const IZINLI = [
    ['Benim adıma telefon araması', 'gerçek kişiyi arar ve ücretlidir → her aramada onay', '“benim adıma aramayı aç”'],
    ['Ekran hafızası', 'ekranını okur (gizlilik)', '“ekran hafızasını aç”'],
    ['Sohbeti dinle / katıl', 'ortamdaki başkalarının konuşması (gizlilik)', '“sohbeti dinle”'],
    ['Sabah bülteni Telegram’a', 'dışarıya mesaj gönderir', '“sabah bültenini telegrama gönder”'],
    ['Alkışla uyandırma', 'mikrofonu sürekli açık tutar, pil', '“alkışla uyandırmayı aç”'],
    ['Yerel model (Ollama)', 'ofis PC’sinde Ollama gerektirir', '“yerel modeli aç”']
  ];
  let rapor = S.get('rapor', '');
  function wakeWord() {
    const s = document.getElementById('autoListen'); if (!s) return false;
    if (s.value !== '1') { s.value = '1'; s.dispatchEvent(new Event('change')); }
    store.set('set.autoListen', '1'); return true;
  }
  async function ac(zorla = false) {
    if (guest()) return 'Misafir modunda otomatik açılış çalışmaz.';
    const L = [];
    if (zorla || !S.get('v1', false)) { S.set('v1', true); if (wakeWord()) L.push('“Satürn” uyandırma kelimesi: açılınca dinler'); }
    /* sürüm başına arka plan uyandırma zaten otonomi.js’de (wTry, sen 3 dk boştayken) — burada tekrar kurulmaz; zorla istenirse onu çağırır */
    if (zorla) { try { const t = await window.jarvisOtonomi?.wake?.(false); const m = String(t || '').match(/Açılan kapalı özellik: ([^\n]*)/); L.push('arka plan: ' + (m ? m[1] : 'denetlendi')); } catch (e) { L.push('arka plan uyandırma: ' + e.message); } }
    if (!L.length) return '';
    rapor = `⚡ OTOMATİK AÇILIŞ (${new Date().toLocaleString('tr-TR')} · sürüm ${VER})\n• ` + L.join('\n• ');
    S.set('rapor', rapor); return rapor;
  }
  function durum() {
    const on = k => store.get(k, null);
    const ses = document.getElementById('talkMode')?.value === 'klasik' ? 'KLASİK' : 'CANLI (kota bitince kendiliğinden klasik)';
    const uy = document.getElementById('autoListen')?.value === '1';
    return `⚡ OTOMATİK AÇILIŞ — her açılışta kendiliğinden:\n• Konuşma: ${ses}\n• “Satürn” uyandırma kelimesi: ${uy ? 'AÇIK — uygulama açılınca dinler (iPhone’da ilk dokunuştan sonra)' : 'kapalı'}\n• Otonomi: ${on('set.autonomy') === '2' ? 'TAM' : 'dengeli'} · pilot, proaktif kartlar, bekçi, öğrenme, gelişim radarı, canlı veri akışları\n• Konuşma sürerken otomatik kartlar araya girmez\n\nBİLEREK SENİN İZNİNE BAĞLI (gizlilik, para veya dışarıya mesaj):\n` +
      IZINLI.map(([a, n, k]) => `• ${a} — ${n} → ${k}`).join('\n') + (rapor ? '\n\nSon açılış: ' + rapor.split('\n').slice(1).join(' ') : '');
  }
  setTimeout(() => { ac(false).catch(() => {}); }, 5000); /* 52.53: ekrana yazı basmaz (Beyhan: “gereksiz yazılar”); rapor “otomatik açılış” komutunda */

  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '');
    if (/^(otomatik acilis|otomatik acilis raporu|acilis raporu|neden aktive etmem gerekiyor|neden surekli aktive ediyorum)$/.test(f)) return durum();
    if (/^(otomatik acilisi (yeniden )?calistir|her seyi kendin ac)$/.test(f)) { setTimeout(() => ac(true).then(t => bubble('ai', t || durum())).catch(e => bubble('ai', '⚠ ' + e.message)), 30); return '⚡ Otomatik açılış çalıştırılıyor…'; }
    return _lc(t0);
  };
  window.jarvisOtoAcilis = { ac, durum, IZINLI, ver: VER };
})();
