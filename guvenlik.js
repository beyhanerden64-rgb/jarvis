'use strict';
/* SATÜRN 52.62 — GÜVENLİK KALKANI (Beyhan 2026-12-21: “güvenlik ve siber saldırılara karşı daha savunulabilir kıl”).
 * SATÜRN istemci tarafı bir PWA; en büyük saldırı yüzeyi, dışarıdan gelen metnin (yol tarifi, okunan sayfa, haber,
 * arama sonucu) HTML olarak sayfaya basılmasıdır → XSS. Bu modül ortak bir temizleyici verir ve dış-içerik basan
 * yerler bundan geçirilir. Zaten güvenli olan yollar (sohbet balonu textContent, Gemini anahtarının başlıkta gitmesi,
 * ağsız kod kum havuzu) DEĞİŞTİRİLMEDİ. jarvisSafe erken yüklenir ki harita/okuyucu çalışınca hazır olsun. */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KOTU_ETIKET = /^(script|style|iframe|object|embed|link|meta|base|form|svg|math|template|noscript)$/i;
  const URL_OK = v => { const s = String(v).trim().replace(/[\u0000-\u001f]/g, '').toLowerCase(); return !/^(javascript|data|vbscript|file):/.test(s) || /^data:image\/(png|jpe?g|gif|webp|svg\+xml);/.test(s); };
  /* Dış kaynaklı HTML’i DOM üzerinden temizler: tehlikeli etiketleri, on* olay özniteliklerini ve
   * javascript:/vbscript:/data: (görsel dışı) bağlantıları söker. Script ASLA çalışmaz (template içeriği yürütülmez). */
  function clean(html) {
    const t = document.createElement('template');
    t.innerHTML = String(html ?? '');
    const gez = document.createTreeWalker(t.content, NodeFilter.SHOW_ELEMENT);
    const sil = [];
    for (let n = gez.nextNode(); n; n = gez.nextNode()) {
      if (KOTU_ETIKET.test(n.tagName)) { sil.push(n); continue; }
      for (const a of [...n.attributes]) {
        const ad = a.name.toLowerCase();
        if (ad.startsWith('on') || ad === 'srcdoc' || ad === 'xlink:href' || ad === 'formaction') n.removeAttribute(a.name);
        else if ((ad === 'href' || ad === 'src' || ad === 'action' || ad === 'data' || ad === 'poster') && !URL_OK(a.value)) n.removeAttribute(a.name);
        else if (ad === 'style' && /expression|url\s*\(|javascript:/i.test(a.value)) n.removeAttribute(a.name);
      }
    }
    for (const n of sil) n.remove();
    return t.innerHTML;
  }
  const setHTML = (el, html) => { if (el) el.innerHTML = clean(html); return el; };
  window.jarvisSafe = { esc, clean, setHTML, urlOk: URL_OK };
})();
