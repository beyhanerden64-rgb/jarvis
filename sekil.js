'use strict';
/* SATÜRN 55.6 — KONU ŞEKİLLERİ + BÜYÜK RAKAM + KELİME ALTYAZISI (sesli cevap sırasında).
 * Fikir kaynağı: iayushch/jarvis-ai-react (LİSANS YOK → kod alınmadı; yalnız “ışık noktaları konuşulan şeye dönüşür” fikri). Buradaki kod özgün.
 * Kara haritası: Natural Earth 110m (kamu malı), 2,5° ızgaraya indirildi. Dış ağ/dosya yok; WebGL istemez (2B tuval) → her arka planla çalışır.
 * GERÇEKLİK: sütunlar yalnız cihazdaki gerçek kasa kayıtlarından çizilir (kayıt yoksa ₺ şekli); büyük rakam yalnız o an SÖYLENEN cümleden alınır.
 * Yalnız ses çalarken görünür, dokunuşu engellemez, susunca kaybolur. Komut: “konu şekillerini aç/kapat”, “konuşma altyazısını aç/kapat”. */
(() => {
  const S = { get: (k, d) => store.get('sekil.' + k, null) ?? d, set: (k, v) => store.set('sekil.' + k, v) };
  const duz = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/î/g, 'i');
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;

  /* ---------- konu ---------- */
  const SEHIR = { cizre: [42.2, 37.3], sirnak: [42.5, 37.5], istanbul: [29, 41], ankara: [32.9, 39.9], izmir: [27.1, 38.4], antalya: [30.7, 36.9], diyarbakir: [40.2, 37.9], mardin: [40.7, 37.3], van: [43.4, 38.5], hatay: [36.2, 36.2], adana: [35.3, 37], malatya: [38.3, 38.4], kahramanmaras: [36.9, 37.6], gaziantep: [37.4, 37.1], erzurum: [41.3, 39.9], trabzon: [39.7, 41], bursa: [29.1, 40.2], konya: [32.5, 37.9], londra: [-0.1, 51.5], berlin: [13.4, 52.5], paris: [2.3, 48.9], tokyo: [139.7, 35.7], japonya: [138, 36.5], endonezya: [113, -2], sili: [-71, -33], 'new york': [-74, 40.7], dubai: [55.3, 25.2], bagdat: [44.4, 33.3], erbil: [44, 36.2], duhok: [43, 36.9] };
  const BOLGE = [['boyun', /\b(boyun|boynu|servikal)/], ['omuz', /\b(omuz|omzu|rotator)/], ['dirsek', /\b(dirsek|dirseg|tenisci)/], ['el', /\b(el bileg|bilegi?niz|karpal|parmak|parmag)/], ['bel', /\b(bel|beli|belin|belde|lomber|bel fitigi|disk)\b/], ['sirt', /\b(sirt|omurga|skolyoz|torakal|kifoz)/], ['kalca', /\b(kalca|siyatik|piriformis)/], ['diz', /\b(diz|dizi|dizin|dizde|dizler\w*|menisk\w*|patell\w*)\b/], ['ayak', /\b(ayak|ayag|topuk|topug|asil tendon)/], ['bas', /\b(bas agri|migren|kafa travma)/]];
  function konu(metin) {
    const f = duz(metin); if (!f) return null; let m;
    if (/\b(gelir|gider|kasa|ciro|kazanc|tahsilat)\w*/.test(f) && !/\b(gelir misin|akla gelir|aklina gelir|gelirsen|gelirse|giderek|gider misin)\b/.test(f)) return { ad: 'kasa', tur: /\bgider/.test(f) && !/\bgelir/.test(f) ? 'gider' : 'gelir' };
    if ((m = f.match(/\b(bitcoin|btc|kripto|ethereum|dolar|euro|altin|borsa|bist)\w*/))) return { ad: 'para', simge: /bitcoin|btc|kripto/.test(m[1]) ? '₿' : /ethereum/.test(m[1]) ? 'Ξ' : /dolar/.test(m[1]) ? '$' : /euro/.test(m[1]) ? '€' : /altin/.test(m[1]) ? 'Au' : '₺' };
    if (/\b(deprem|sarsinti|artci)\w*|\bhava (durumu|sicakligi|nasil|bugun|yarin)|\b(sicaklik|yagis|yagmur|kar yagisi|firtina|ruzgar)\w*|\d+ derece\b|\b(ucaklar|gemiler|uydular)\b|\bdunya harita/.test(f)) {
      const yer = Object.keys(SEHIR).filter(s => new RegExp('\\b' + s).test(f)); if (!yer.length && !/deprem|sarsinti|artci|ucak|gemi|uydu|harita/.test(f)) yer.push('cizre');
      return { ad: 'dunya', yer: yer.slice(0, 4), tur: /deprem|sarsinti|artci/.test(f) ? 'deprem' : 'hava' };
    }
    const b = BOLGE.find(([, r]) => r.test(f));
    if (b && /\b(agri|egzersiz|kas|eklem|fitik|fitig|tedavi|germe|hareket|sinir|kemik|tendon|bag|fizik|rehabilitasyon|kirik|ameliyat|sendrom|muayene|menisk|siyatik|skolyoz|omurga|hasta)\w*/.test(f)) return { ad: 'insan', bolge: b[0] };
    if (/\b(anatomi|insan vucudu|vucudun|iskelet|kas sistemi|hemipleji|inme|felc|serebral palsi|durus bozuklug|postur)\w*/.test(f)) return { ad: 'insan', bolge: '' };
    if (/\b(alarm|zamanlayici)\w*|^saat \d|\bsaat su an|\bsu an saat/.test(f)) return { ad: 'saat' };
    return null;
  }
  const bitti = s => /^\s*(✓|✅)/.test(String(s || '')) || /\b(kaydettim|kaydedildi|eklendi|ekledim|tamamlandi|tamamladim|olusturuldu|gonderildi)\b/.test(duz(s).slice(0, 90));

  /* ---------- rakam: yalnız söylenen cümledeki birimli sayı ---------- */
  const RAKAM = /(yüzde\s+\d+(?:[.,]\d+)?)|((?:büyüklüğü|büyüklüğünde|büyüklük)\s+\d[.,]\d)|(\d[\d.,]*\d|\d)\s*(bin|milyon|milyar)?\s*(₺|lira|TL|\$|dolar|euro|avro|derece|hasta|seans|randevu|görev|kilometre|km|dakika|adım|puan|gram|büyüklüğünde)(?![a-zçğıöşü]{4,})/giu;
  function rakamlar(metin) {
    return [...String(metin || '').matchAll(RAKAM)].map(m => {
      let v; if (m[1]) v = '%' + m[1].replace(/\D*([\d.,]+).*/u, '$1'); else if (m[2]) v = m[2].match(/\d[.,]\d/)[0];
      else { const b = m[5].toLocaleLowerCase('tr-TR'), n = m[3] + (m[4] ? ' ' + m[4] : ''); v = /₺|lira|tl/.test(b) ? n + ' ₺' : /\$|dolar/.test(b) ? n + ' $' : /euro|avro/.test(b) ? n + ' €' : b === 'derece' ? n + '°' : /büyüklüğünde/.test(b) ? n : n + ' ' + m[5]; }
      return { v, i: m.index };
    });
  }

  /* ---------- şekiller: nokta başına x,y,z + renk (0 ana · 1 vurgu · 2 tamam) + parlaklık ---------- */
  const N = () => innerWidth < 700 ? 2200 : 3400;
  const uret = (n, f) => { const A = new Float32Array(n * 5); for (let i = 0; i < n; i++) A.set(f(i, i / n), i * 5); return A; };
  const r = Math.random, isaret = () => r() < 0.5 ? -1 : 1;
  const sutun = (n, D) => { const M = Math.max(...D), g = 0.13, ara = 2.1 / D.length, top = D.map(v => 0.06 + 1.7 * v / M), pay = top.map(h => h + 0.35), T = pay.reduce((a, b) => a + b, 0);
    return uret(n, () => { let t = r() * T, k = 0; while ((t -= pay[k]) > 0 && k < D.length - 1) k++; const h = top[k], son = k === D.length - 1, q = r(), x = (k - (D.length - 1) / 2) * ara; let p;
      if (q < 0.35) p = r() < 0.5 ? [(r() * 2 - 1) * g, h, isaret() * g] : [isaret() * g, h, (r() * 2 - 1) * g]; else if (q < 0.75) p = [isaret() * g, r() * h, isaret() * g]; else p = r() < 0.5 ? [(r() * 2 - 1) * g, r() * h, isaret() * g] : [isaret() * g, r() * h, (r() * 2 - 1) * g];
      return [x + p[0], p[1] - 0.95, p[2], son ? 1 : 0, (q < 0.75 ? 0.55 : 0.22) + 0.4 * p[1] / h]; }); };
  const KARA = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPCf//8HAAAAAAAAAAAAAAAAyPzz//8A4AAAAAADAAAAAACAlAnw//8AAAAAB4AfAAAAAADAAywA/P8AAABgAP4fAAEAAQIAPvYH+H8AAABguP//7x8A4P//K9wc+B8AgH+g1///////z////z98+AMC4L/8////////AP///684+AAB8P7///////9/wP///wMGcAAAfP7//////38fgAf+/wd+AAAAfP7//////wEBAAH4/x9+AABAKP//////f8ABAADw/3//AQCw+P///////8AAAADg////AwDA/////////wAAAADA//8vBwDA/////////wAAAADA//8/AACA/6/v////fwAAAADA//8PAACA1wf3////PwIAAADA//8HAADwYW/P////DwEAAACA//8DAADwQPnP//9/BAEAAACA//8DAAAAD+D/////yAAAAAAA/v8BAADgD8D/////IAAAAAAA+n8AAADwf9f/////AQAAAAAA/IMAAADw///3////AQAAAAAA8IEAAAD8/7/P////AAAAAAAA4AEAAAD8/79/+P9/AQAAAAAAwBEAAAD+/3//8OcHAAAAAAAAwBsYAAD8/39/4MMLAAAAAAAAAB4AAAD+//8e4IEHAQAAAAAAAHAAAAD+//8HwIAPAwAAAAAAAAAUAAD8//8JwIAGAAAAAAAAAID+AAD4//8PAIAABAAAAAAAAAD+AQDw/f8PAAEBAAAAAAAAAAD+DwAA8P8HAIBhAAAAAAAAAAD/DwAA8P8DAABzAAAAAAAAAAD/PwAA8P8BAABzMQAAAAAAAAD//wEA8P8AAAACwQMAAAAAAAD//wMA4P8AAAAEgAcAAAAAAAD//wMA4P8AAACABQEAAAAAAAD+/wEA4P8AAAAAAAAAAAAAAAD+/wAA4P8IAAAAMAAAAAAAAAD4/wAA4P8MAAAAfgIAAAAAAADw/wAA4D8MAAAA/gcAAAAAAADw/wAA4D8GAADA/w8AAAAAAADwPwAAwD8GAADg/w8AAAAAAADwHwAAwB8AAADg/x8AAAAAAAD4DwAAgB8AAADA/x8AAAAAAAD4DwAAgA8AAADA/x8AAAAAAAD4BwAAgAMAAADAwx8AAAAAAAD4AQAAAAAAAAAAAA8AAAAAAAD4AAAAAAAAAAAAAARAAAAAAAA8AAAAAAAAAAAAAAQgAAAAAAA4AAAAAAAAAAAAAAAQAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAMAQAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAABAAAAAAABgAAAiAAAAAAAAAAAgAAAAACD+j////x8AAAAAAAB8AACg////5/////8PAACAgP/9AAD+//////////8HAMD///8PAMD///////////8BgPz///8BcPz///////////8HAPz///8fAP7///////////8AAPj///////////////////8P////////////////////////////////////////////////';
  let karaL = null; const kara = () => karaL || (karaL = (() => { const b = atob(KARA), L = []; for (let y = 0; y < 72; y++) for (let x = 0; x < 144; x++) { const k = y * 144 + x; if (b.charCodeAt(k >> 3) >> (k & 7) & 1) L.push([-180 + (x + 0.5) * 2.5, 90 - (y + 0.5) * 2.5]); } return L.filter(p => p[1] > -62 && r() < Math.cos(p[1] * Math.PI / 180) + 0.15); })());
  const kn = (lo, la, R) => { const a = lo * Math.PI / 180, b = la * Math.PI / 180; return [Math.cos(b) * Math.sin(a) * R, Math.sin(b) * R, Math.cos(b) * Math.cos(a) * R]; };
  const dunya = (n, yer) => { const K = kara(), P = yer.map(y => SEHIR[y]); return uret(n, (i, t) => {
    if (P.length && t < 0.16) { const p = P[i % P.length], u = r(); if (u < 0.45) return [...kn(p[0], p[1], 1.05 + r() * 0.5), 1, 0.9]; const a = r() * TAU, d = 3 + (i % 3) * 3; return [...kn(p[0] + Math.cos(a) * d / Math.cos(p[1] * Math.PI / 180), p[1] + Math.sin(a) * d, 1.06), 1, 0.75 - (i % 3) * 0.18]; }
    if (t < 0.24) { const a = r() * TAU; return [Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0, 3, 0.35]; } /* 3 = dönmeyen dış halka */
    const p = K[(i * 7919) % K.length]; return [...kn(p[0], p[1], 1.05), 0, 0.85]; }); };
  const cift = (ax, ay, bx, by, ra, rb, d = 0.8) => [[ax, ay, bx, by, ra, rb, d], [-ax, ay, -bx, by, ra, rb, d]];
  const GOVDE = [[0, 1.08, 0, 0.98, 0.001, 0.001, 1], [0, 0.86, 0, 0.76, 0.06, 0.07, 1], [0, 0.7, 0, 0.42, 0.27, 0.215, 0.55], [0, 0.42, 0, 0.12, 0.215, 0.19, 0.6], [0, 0.12, 0, -0.08, 0.19, 0.225, 0.62],
    ...cift(0.31, 0.65, 0.4, 0.27, 0.082, 0.058), ...cift(0.4, 0.27, 0.47, -0.08, 0.056, 0.038), ...cift(0.47, -0.1, 0.49, -0.24, 0.042, 0.022, 0.5), ...cift(0.125, -0.1, 0.145, -0.56, 0.115, 0.075), ...cift(0.145, -0.56, 0.15, -1.03, 0.075, 0.042), ...cift(0.15, -1.06, 0.19, -1.12, 0.045, 0.055)];
  const EKLEM = { bas: [[0, 1, 0.19]], boyun: [[0, 0.8, 0.13]], omuz: [[0.31, 0.64, 0.14], [-0.31, 0.64, 0.14]], dirsek: [[0.4, 0.27, 0.1], [-0.4, 0.27, 0.1]], el: [[0.48, -0.14, 0.12], [-0.48, -0.14, 0.12]], sirt: [[0, 0.5, 0.17]], bel: [[0, 0.14, 0.17]], kalca: [[0.15, -0.08, 0.13], [-0.15, -0.08, 0.13]], diz: [[0.145, -0.56, 0.12], [-0.145, -0.56, 0.12]], ayak: [[0.16, -1.07, 0.12], [-0.16, -1.07, 0.12]] };
  const insan = (n, bolge) => { const al = GOVDE.map(p => (Math.hypot(p[2] - p[0], p[3] - p[1]) + 0.06) * (p[4] + p[5])); al[0] = 0.075; const T = al.reduce((a, b) => a + b, 0), E = EKLEM[bolge] || [];
    return uret(n, (i, u) => {
      if (E.length && u < 0.12) { const e = E[i % E.length], a = r() * TAU, c = r() * 2 - 1, s = Math.sqrt(1 - c * c), R = e[2] * (0.9 + 0.2 * r()); return [e[0] + s * Math.cos(a) * R, e[1] + c * R, s * Math.sin(a) * R, 1, 0.95]; }
      let t = r() * T, k = 0; while ((t -= al[k]) > 0 && k < GOVDE.length - 1) k++; if (!k) { const a = r() * TAU, c = r() * 2 - 1, s = Math.sqrt(1 - c * c); return [s * Math.cos(a) * 0.115, 1 + c * 0.155, s * Math.sin(a) * 0.13, bolge === 'bas' ? 1 : 0, 0.4 + 0.5 * s * Math.abs(Math.cos(a))]; } /* baş: kapalı elipsoit */
      const [ax, ay, bx, by, ra, rb, d] = GOVDE[k], q = r(), a = r() * TAU, R = ra + (rb - ra) * q, L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L, w = Math.cos(a) * R;
      const x = ax + (bx - ax) * q + nx * w, y = ay + (by - ay) * q + ny * w; return [x, y, Math.sin(a) * R * d, E.some(e => Math.hypot(x - e[0], y - e[1]) < e[2]) ? 1 : 0, 0.4 + 0.5 * Math.abs(Math.cos(a))]; }); };
  const yaziNokta = s => { const c = document.createElement('canvas'); c.width = c.height = 72; const g = c.getContext('2d', { willReadFrequently: true }); g.font = `700 ${s.length > 1 ? 40 : 56}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 36, 39); const d = g.getImageData(0, 0, 72, 72).data, L = []; for (let i = 0; i < 5184; i++) if (d[i * 4 + 3] > 120) L.push([(i % 72 - 36) / 36, (36 - Math.floor(i / 72)) / 36]); return L.length ? L : [[0, 0]]; };
  const para = (n, s) => { const L = yaziNokta(s); return uret(n, (i, t) => { if (t < 0.5) { const p = L[Math.floor(r() * L.length)]; return [p[0] * 0.95 + (r() - 0.5) * 0.03, p[1] * 0.95 + (r() - 0.5) * 0.03, isaret() * 0.07, 1, 0.8]; } const a = r() * TAU, k = t < 0.85 ? 1 : 0.86; return [Math.cos(a) * k, Math.sin(a) * k, k === 1 ? (r() - 0.5) * 0.2 : isaret() * 0.09, 0, 0.75]; }); };
  const saat = n => { const d = new Date(), dk = d.getMinutes() / 60 * TAU, sa = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * TAU; return uret(n, (i, t) => { if (t < 0.45) { const a = r() * TAU; return [Math.sin(a), Math.cos(a), (r() - 0.5) * 0.12, 0, 0.7]; } if (t < 0.65) { const k = i % 12, a = k / 12 * TAU, R = 0.78 + r() * (k % 3 ? 0.08 : 0.16); return [Math.sin(a) * R + (r() - 0.5) * 0.02, Math.cos(a) * R, 0, 0, 0.9]; } const uzun = t < 0.85, a = uzun ? dk : sa, R = r() * (uzun ? 0.7 : 0.46); return [Math.sin(a) * R + (r() - 0.5) * 0.035, Math.cos(a) * R + (r() - 0.5) * 0.035, 0.05, 1, 0.9]; }); };
  const tik = n => uret(n, (i, t) => { if (t < 0.35) { const a = r() * TAU; return [Math.cos(a), Math.sin(a), (r() - 0.5) * 0.08, 2, 0.6]; } const u = r() * 1.86, b = u < 0.6, q = b ? u / 0.6 : (u - 0.6) / 1.26, x = b ? -0.5 + 0.36 * q : -0.14 + 0.7 * q, y = b ? 0.02 - 0.42 * q : -0.4 + 0.82 * q; return [x + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.12, (r() - 0.5) * 0.12, 2, 0.95]; });
  const BASLIK = { gelir: 'GELİR · SON 6 AY', gider: 'GİDER · SON 6 AY', para: 'PİYASA', deprem: 'DEPREM', hava: 'HAVA', saat: 'SAAT', tik: 'TAMAM' };
  const aylar = tur => { const L = store.get('ledger', []) || [], d = new Date(), O = []; for (let k = 5; k >= 0; k--) { const x = new Date(d.getFullYear(), d.getMonth() - k, 1), a = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`; O.push(L.filter(y => y.type === tur && String(y.d || '').startsWith(a)).reduce((s, y) => s + (+y.amt || 0), 0)); } return O; };
  function sekilYap(k) {
    const n = N();
    if (k.ad === 'kasa') { const D = aylar(k.tur); return D.some(v => v > 0) ? { A: sutun(n, D), ad: 'kasa', bas: BASLIK[k.tur], don: 0.45, egim: 0.32, gercek: D } : { A: para(n, '₺'), ad: 'para', bas: 'KASA', don: 0.5, egim: 0 }; }
    if (k.ad === 'dunya') { const p = SEHIR[k.yer[0]]; return { A: dunya(n, k.yer), ad: 'dunya', bas: BASLIK[k.tur] + (k.yer[0] ? ' · ' + k.yer[0].toLocaleUpperCase('tr-TR') : ''), don: 0.25, egim: p ? p[1] * 0.8 * Math.PI / 180 : 0.35, yon: p ? -p[0] * Math.PI / 180 : -0.6 }; }
    if (k.ad === 'insan') return { A: insan(n, k.bolge), ad: 'insan', bas: k.bolge ? { bas: 'BAŞ', boyun: 'BOYUN', omuz: 'OMUZ', dirsek: 'DİRSEK', el: 'EL BİLEĞİ', sirt: 'SIRT', bel: 'BEL', kalca: 'KALÇA', diz: 'DİZ', ayak: 'AYAK' }[k.bolge] : 'VÜCUT', don: 0.6, egim: 0.05 };
    if (k.ad === 'para') return { A: para(n, k.simge), ad: 'para', bas: BASLIK.para, don: 0.5, egim: 0 };
    if (k.ad === 'saat') return { A: saat(n), ad: 'saat', bas: BASLIK.saat, don: 0.3, egim: 0 };
    return { A: tik(n), ad: 'tik', bas: BASLIK.tik, don: 0.3, egim: 0 };
  }

  /* ---------- görünüm ---------- */
  const css = document.createElement('style'); css.id = 'sekilCss';
  css.textContent = `
#sekil { position: fixed; inset: 0; z-index: 3; pointer-events: none; opacity: 0; visibility: hidden; transition: opacity .45s, visibility 0s .45s; }
#sekil.acik { opacity: 1; visibility: visible; transition: opacity .3s; }
#sekil .perde { position: absolute; inset: 0; opacity: 0; transition: opacity .5s; background: radial-gradient(78% 58% at 50% 40%, rgb(2 6 12 / .93) 45%, rgb(2 6 12 / .6) 78%, transparent); }
#sekil.sahne .perde { opacity: 1; }
#sekil canvas { position: absolute; left: 0; top: 0; }
#sekil .yazi { position: absolute; left: 14px; right: 14px; bottom: 100px; display: grid; justify-items: center; gap: 6px; text-align: center; }
#sekil .bas { font: 600 11px var(--f-mono, monospace); letter-spacing: .2em; color: rgb(190 214 232 / .85); }
#sekil .rakam { font: 700 clamp(38px, 11vw, 62px)/1.05 var(--f-display, system-ui); color: #fff; text-shadow: 0 0 22px var(--holo, #57d3ff); font-variant-numeric: tabular-nums; animation: sekilGel .35s ease-out; }
#sekil .rakam:empty, #sekil .bas:empty, #sekil .soz:empty { display: none; }
#sekil .soz { max-width: min(680px, 100%); font: 600 clamp(18px, 5vw, 24px)/1.4 var(--f-body, system-ui); color: rgb(226 238 248 / .5); background: rgb(3 8 14 / .72); border-radius: 12px; padding: 7px 14px; overflow-wrap: anywhere; }
#sekil .soz span.d { color: #fff; } #sekil .soz span.s { color: var(--amber, #ffb547); text-shadow: 0 0 14px rgb(255 181 71 / .55); }
body.sekilSoz .center > .caption { visibility: hidden !important; }
body.sekilSahne .center > :not(.confirmbar) { opacity: 0 !important; }
@keyframes sekilGel { from { transform: scale(.8); opacity: 0; } }
@media (min-width: 900px) { #sekil .perde { background: radial-gradient(600px 420px at 50% 40%, rgb(2 6 12 / .93) 45%, rgb(2 6 12 / .6) 78%, transparent); } }
@media (prefers-reduced-motion: reduce) { #sekil .rakam { animation: none; } }`;
  document.head.append(css);
  const kat = el('div', { id: 'sekil', 'aria-hidden': 'true' }), cv = document.createElement('canvas'), basEl = el('div', { class: 'bas' }), rakEl = el('div', { class: 'rakam' }), sozEl = el('div', { class: 'soz' });
  kat.append(el('div', { class: 'perde' }), cv, el('div', { class: 'yazi' }, basEl, rakEl, sozEl)); document.body.append(kat);
  const yaziEl = kat.lastChild, g = cv.getContext('2d');
  let W = 0, Hh = 0, dpr = 1, mx = 0, my = 0, R = 100;
  function yerles() {
    const c = document.getElementById('composer')?.getBoundingClientRect(), alt = c && c.height > 0 && c.top > innerHeight * 0.4 ? c.top - 12 : innerHeight - 92;
    yaziEl.style.bottom = Math.max(12, innerHeight - alt) + 'px'; W = innerWidth; Hh = innerHeight; dpr = Math.min(devicePixelRatio || 1, W < 700 ? 1.5 : 1.25);
    cv.width = W * dpr; cv.height = Hh * dpr; cv.style.width = W + 'px'; cv.style.height = Hh + 'px';
    const ust = 96, altS = alt - Math.max(150, yaziEl.offsetHeight + 10); mx = W / 2; my = (ust + altS) / 2; R = Math.max(70, Math.min(W * 0.36, (altS - ust) / 2.5, 230));
  }
  addEventListener('resize', () => { if (kat.classList.contains('acik')) yerles(); });

  let hedef = null, kimlik = '', A0 = null, morf = 1, raf = 0, son = 0, don = 0, egim = 0, tz = null, soz = null, bosta = 0, kare = 0;
  const E = [0, 1, 2, 3], ease = t => t * t * (3 - 2 * t);
  const renkler = () => { const h = getComputedStyle(document.documentElement).getPropertyValue('--holo').trim(), b = document.body.classList.contains('ultron') ? '#ff7a6b' : h || '#6ed7ff'; return [b, '#ffc45e', '#5affaa', b]; };
  let RENK = null;
  function sekilGoster(k) {
    if (!S.get('on', true)) return; const id = JSON.stringify(k); if (id === kimlik && kat.classList.contains('sahne')) return;
    const y = sekilYap(k), n = y.A.length / 5, once = hedef && kat.classList.contains('sahne') && hedef.A.length === y.A.length;
    A0 = new Float32Array(n * 3); for (let i = 0; i < n; i++) { if (once) { const e = ease(Math.min(1, morf)); for (let j = 0; j < 3; j++) A0[i * 3 + j] = A0eski(i, j, e); } else { const a = r() * TAU, z = r() * 2 - 1, s = Math.sqrt(1 - z * z), q = 0.25 + 0.2 * r(); A0[i * 3] = s * Math.cos(a) * q; A0[i * 3 + 1] = z * q; A0[i * 3 + 2] = s * Math.sin(a) * q; } }
    hedef = y; eskiA0 = A0; kimlik = id; morf = az ? 1 : 0; tz = E.map(c => { const L = []; for (let i = 0; i < n; i++) if (y.A[i * 5 + 3] === c) L.push(i); return L; }); RENK = renkler();
    if (!once) { don = 0; egim = y.egim; } basEl.textContent = y.bas; kat.classList.add('acik', 'sahne'); document.body.classList.add('sekilSahne'); yerles(); basla();
  }
  let eskiA0 = null; const A0eski = (i, j, e) => eskiA0[i * 3 + j] + (hedef.A[i * 5 + j] - eskiA0[i * 3 + j]) * e;
  function ciz(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh); if (!hedef || !kat.classList.contains('sahne')) return;
    const lv = Math.max(0, Math.min(1, window.jarvisLevelNow?.() || 0)); morf = Math.min(1, morf + dt / 0.95); don += dt; egim += (hedef.egim - egim) * Math.min(1, dt * 3);
    const yaw = (hedef.yon || 0) + (az ? 0 : Math.sin(don * 0.55) * hedef.don), cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(egim), sx = Math.sin(egim), B = hedef.A, bk = R * (1 + lv * 0.05), pt = W < 700 ? 1.9 : 2.1;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.16 + lv * 0.2; const gr = g.createRadialGradient(mx, my, 0, mx, my, R * 1.6); gr.addColorStop(0, RENK[hedef.ad === 'tik' ? 2 : 0]); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.fillRect(mx - R * 1.6, my - R * 1.6, R * 3.2, R * 3.2);
    /* yansıtıcı halkalar */ g.strokeStyle = RENK[hedef.ad === 'tik' ? 2 : 0]; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.5 - i * 0.13; g.lineWidth = 3 - i * 0.7; g.setLineDash([[10, 5], [22, 8], [3, 4]][i]); g.lineDashOffset = (i % 2 ? 1 : -1) * don * 14; g.beginPath(); g.ellipse(mx, my + R * 1.2, R * (0.62 + i * 0.17), R * (0.12 + i * 0.035), 0, 0, TAU); g.stroke(); } g.setLineDash([]);
    g.globalCompositeOperation = 'lighter';
    for (const c of E) { const L = tz[c]; if (!L.length) continue; g.fillStyle = RENK[c];
      for (const i of L) { const e = ease(Math.max(0, Math.min(1, morf * 1.4 - (i % 17) / 42))), k = i * 5; let x = A0[i * 3] + (B[k] - A0[i * 3]) * e, y = A0[i * 3 + 1] + (B[k + 1] - A0[i * 3 + 1]) * e, z = A0[i * 3 + 2] + (B[k + 2] - A0[i * 3 + 2]) * e;
        if (c !== 3) { const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y1 = y * cx - z1 * sx; z = z1 * cx + y * sx; x = x1; y = y1; }
        const p = 4.2 / (4.2 - z), a = B[k + 4] * (hedef.ad === 'dunya' && c !== 3 && z < 0 ? 0.13 : 0.62 + 0.38 * z) * (0.85 + lv * 0.4); if (a <= 0.03) continue;
        g.globalAlpha = a > 1 ? 1 : a; const q = pt * p * (c === 1 ? 1.15 : 1); g.fillRect(mx + x * bk * p - q / 2, my - y * bk * p - q / 2, q, q); } }
    g.globalAlpha = 1; kare++;
  }

  /* ---------- kelime altyazısı ---------- */
  function sozBasla(metin, sure) {
    const K = [], P = []; let at = 0, i = 0, sf = 0; for (const m of String(metin).matchAll(/\S+/g)) { const w = m[0]; K.push({ w, c: m.index, at, sf: sf }); at += 0.1 + w.length * 0.058 + (/[.!?:;]$/.test(w) ? 0.32 : /,$/.test(w) ? 0.16 : 0); if (++i >= 11 || (i >= 5 && /[.!?;:,]$/.test(w))) { sf++; i = 0; } }
    const hiz = sure > 0.4 ? sure / at : 1 / Math.max(0.6, Number(window.jarvisHiz?.()) || 1); for (const k of K) k.at *= hiz;
    soz = { K, R: rakamlar(metin).map(x => ({ v: x.v, k: Math.max(0, K.findLastIndex(q => q.c <= x.i)) })), t0: performance.now(), n: -1, sf: -1, rk: -1 };
  }
  function sozCiz(now) {
    if (!soz) return; const t = (now - soz.t0) / 1000; let n = soz.n; while (n + 1 < soz.K.length && soz.K[n + 1].at <= t) n++; if (n === soz.n) return; soz.n = n; const k = soz.K[n];
    if (S.get('soz', true)) { if (k.sf !== soz.sf) { soz.sf = k.sf; sozEl.replaceChildren(...soz.K.flatMap((x, i) => x.sf === k.sf ? [Object.assign(document.createElement('span'), { textContent: x.w, id: '' }), ' '] : [])); soz.bas = soz.K.findIndex(x => x.sf === k.sf); }
      [...sozEl.children].forEach((s, i) => { s.className = i + soz.bas < n ? 'd' : i + soz.bas === n ? 's' : ''; }); }
    if (kat.classList.contains('sahne')) { const x = soz.R.findLast(q => q.k <= n); if (x && rakEl.textContent !== x.v) { rakEl.replaceWith(rakEl); rakEl.textContent = x.v; } }
  }
  /* tarayıcı sesi kelime sınırını bildirirse altyazı tam ona oturur */
  const sinir = c => { if (!soz || !(c >= 0)) return; const n = soz.K.findLastIndex(q => q.c <= c); if (n >= 0) soz.t0 = performance.now() - soz.K[n].at * 1000 - 1; };

  function dongu(now) {
    raf = requestAnimationFrame(dongu); const dt = Math.min(0.05, (now - son) / 1000); if (window.jarvisEco && now - son < 45) return; son = now; if (document.hidden) return;
    sozCiz(now); ciz(dt); const ko = typeof phase === 'string' && phase === 'speaking' && !document.querySelector('.confirmbar'); if (ko) bosta = 0; else if (!bosta) bosta = now; else if (now - bosta > 1300) kapat();
  }
  const basla = () => { if (!raf) { son = performance.now(); raf = requestAnimationFrame(dongu); } };
  function kapat() { cancelAnimationFrame(raf); raf = 0; bosta = 0; soz = null; hedef = null; kimlik = ''; ilk = true; kat.classList.remove('acik', 'sahne'); document.body.classList.remove('sekilSahne', 'sekilSoz'); setTimeout(() => { if (!raf) { sozEl.replaceChildren(); rakEl.textContent = basEl.textContent = ''; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); } }, 460); }

  let ilk = true;
  function konusma(metin, sure) {
    try {
      if (document.querySelector('.confirmbar')) return; const F = document.getElementById('feed');
      const ai = [...(F?.querySelectorAll('.msg.ai') || [])].at(-1)?.querySelector('span:not(.who)')?.textContent || '', ben = [...(F?.querySelectorAll('.msg.me') || [])].at(-1)?.querySelector('span:not(.who)')?.textContent || '';
      let k = null; if (ilk && bitti(ai) && duz(ai).includes(duz(metin).slice(0, 12))) k = { ad: 'tik' }; k ||= konu(metin) || (ilk && window.__turAktif !== false ? konu(ben) : null); ilk = false; bosta = 0;
      if (k) { rakEl.textContent = ''; sekilGoster(k); }
      const eski = document.querySelector('.center > .caption'), linkli = !!eski?.querySelector('.src'), sahne = kat.classList.contains('sahne');
      sozBasla(metin, sure); if (S.get('soz', true) && (sahne || !linkli)) { document.body.classList.add('sekilSoz'); kat.classList.add('acik'); if (!sahne) yerles(); } else if (!sahne) { soz = null; return; }
      basla();
    } catch (e) { try { window.jarvisSorun?.yaz('konu şekli', e.message); } catch {} kapat(); }
  }
  addEventListener('jarvis-speech', e => { const s = +window.jarvisSesSure || 0; window.jarvisSesSure = 0; konusma(e.detail, s); });

  const _lc = localCommand;
  localCommand = t => {
    const f = duz(t).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim(); let m;
    if ((m = f.match(/^(?:konu sekillerini|konu sekilleri|sekil degistirmeyi) (ac|kapat)$/))) { S.set('on', m[1] === 'ac'); if (m[1] !== 'ac') kapat(); return m[1] === 'ac' ? '✨ Konu şekilleri açık: konuşurken kasa sütuna, hava ve deprem dünyaya, ağrı ve egzersiz insan vücuduna dönüşür.' : '✨ Konu şekilleri kapalı.'; }
    if ((m = f.match(/^(?:konusma|kelime) altyazi(?:sini|si|yi)? (ac|kapat)$/))) { S.set('soz', m[1] === 'ac'); if (m[1] !== 'ac') { sozEl.replaceChildren(); document.body.classList.remove('sekilSoz'); } return m[1] === 'ac' ? '💬 Konuşma altyazısı açık: okuduğum kelime ekranda parlar.' : '💬 Konuşma altyazısı kapalı.'; }
    return _lc(t);
  };
  window.jarvisSekil = { konu, rakamlar, konusma, sinir, kapat, durum: () => ({ acik: kat.classList.contains('acik'), sahne: kat.classList.contains('sahne') ? hedef?.ad : '', bas: basEl.textContent, rakam: rakEl.textContent, soz: sozEl.textContent.trim(), simdi: sozEl.querySelector('.s')?.textContent || '', gercek: hedef?.gercek || null, kare, calisiyor: !!raf, kutu: { mx, my, R } }) };
})();
