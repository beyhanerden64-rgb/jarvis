'use strict';
/* SATÜRN 55.7 — RENK TAKIMLARI. Tek seçim bütün arayüzü boyar: paneller, yazılar, çizgiler ve konu şekilleri aynı değişkenleri okur.
 * Durum renkleri (dinleme/düşünme/onay/hata) DEĞİŞMEZ: onlar anlam taşır. Yalnız koyu temada uygulanır. Fikir: iayushch/jarvis-ai-react (lisanssız, kod alınmadı).
 * Komut: “renk takımını altın yap”, “renk takımları”, “renk takımını değiştir”, “renkleri normale döndür”. */
(() => {
  const T = { /* ana, açık ton, vurgu, zemin, zemin2 */
    turkuaz: ['Turkuaz', '#3fd6f0', '#a8f0ff', '#ffb547', '#03090d', '#06181f'], altin: ['Altın', '#f2b441', '#ffe0a0', '#7fd8ff', '#0b0702', '#1f1405'], zumrut: ['Zümrüt', '#38d996', '#a9f5d3', '#ffd166', '#020a07', '#062018'],
    mor: ['Mor', '#a08cff', '#d6cbff', '#ff9fd0', '#07050f', '#150f2c'], kizil: ['Kızıl', '#ff6a66', '#ffc4bd', '#ffd08a', '#0c0405', '#200a0d'], buz: ['Buz', '#b9d4ea', '#eaf5ff', '#8fd3ff', '#060a0f', '#111b27'] };
  const duz = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
  const secili = () => { const s = store.get('renk.takim', ''); return T[s] ? s : ''; }, B = document.body, AD = ['--holo', '--holo-2', '--amber', '--bg', '--bg2', '--line', '--line-2', '--steel', '--steel-soft', '--glass', '--glass-2', '--raised'];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), koyult = (h, k) => rgb(h).map(v => Math.round(v * k)).join(' ');
  function uygula() {
    const s = secili(), t = T[s]; if (!t || document.documentElement.dataset.theme === 'light') { AD.forEach(a => B.style.removeProperty(a)); return; }
    const [, a, a2, v, z, z2] = t, c = rgb(a).join(' ');
    [a, a2, v, z, z2, `rgb(${c} / .24)`, `rgb(${c} / .48)`, a, `rgb(${c} / .14)`, `rgb(${koyult(a, 0.1)} / .64)`, `rgb(${koyult(a, 0.14)} / .84)`, `rgb(${koyult(a, 0.2)} / .92)`].forEach((x, i) => B.style.setProperty(AD[i], x));
  }
  const css = document.createElement('style'); css.textContent = `
#renkDalga { position: fixed; left: 50%; top: 42%; width: 40px; height: 40px; margin: -20px; border-radius: 50%; z-index: 3; pointer-events: none; opacity: 0; border: 1.5px solid var(--rd, #fff); box-shadow: 0 0 18px var(--rd, #fff), inset 0 0 18px var(--rd, #fff); }
#renkDalga.git { animation: renkDalga .85s cubic-bezier(.3, 0, .6, 1); } @keyframes renkDalga { 0% { transform: scale(.4); opacity: .9; } 100% { transform: scale(60); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { #renkDalga.git { animation: none; } }`; document.head.append(css);
  const dalga = document.createElement('div'); dalga.id = 'renkDalga'; dalga.setAttribute('aria-hidden', 'true'); B.append(dalga);
  function sec(ad) { store.set('renk.takim', ad); dalga.style.setProperty('--rd', T[ad]?.[1] || '#fff'); dalga.classList.remove('git'); void dalga.offsetWidth; dalga.classList.add('git'); setTimeout(() => { uygula(); window.jarvisSekil?.renkYenile(); }, 260); }
  new MutationObserver(uygula).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); uygula();
  const liste = () => '🎨 RENK TAKIMLARI\n' + Object.entries(T).map(([k, t]) => `${k === secili() ? '●' : '○'} ${t[0]}`).join('\n') + '\n“Renk takımını altın yap” ya da “renkleri normale döndür” de.';
  const _lc = localCommand;
  localCommand = t => {
    const f = duz(t).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').replace(/ lutfen$/, '').trim(); let m;
    if (/^renk (takimlari|takimlarini goster|takimim)$/.test(f)) return liste();
    if (/^(renkleri|renk takimini) (normale|eski haline|varsayilana) (dondur|al|cevir)$/.test(f)) { sec(''); return '🎨 Renkler normale döndü.'; }
    if (/^renk takimini degistir$/.test(f)) { const K = Object.keys(T), k = K[(K.indexOf(secili()) + 1) % K.length]; sec(k); return `🎨 Renk takımı: ${T[k][0]}.`; }
    if ((m = f.match(/^(?:renk takimini|renk takimi|renkleri) (turkuaz|altin|zumrut|mor|kizil|buz) (?:yap|olsun|sec)$/))) { sec(m[1]); return `🎨 Renk takımı: ${T[m[1]][0]}.${document.documentElement.dataset.theme === 'light' ? ' Açık temadasın; koyu temaya geçince görünür.' : ''}`; }
    return _lc(t);
  };
  window.jarvisRenk = { T, sec, secili, uygula };
})();
