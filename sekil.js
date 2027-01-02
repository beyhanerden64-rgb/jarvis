'use strict';
/* SATÜRN 55.6 — KONU ŞEKİLLERİ + BÜYÜK RAKAM + KELİME ALTYAZISI (sesli cevap sırasında).
 * Fikir kaynağı: iayushch/jarvis-ai-react (LİSANS YOK → kod alınmadı; yalnız “ışık noktaları konuşulan şeye dönüşür” fikri). Buradaki kod özgün.
 * Kara haritası: Natural Earth 110m (kamu malı), 2,5° ızgaraya indirildi. Dış ağ/dosya yok; WebGL istemez (2B tuval) → her arka planla çalışır.
 * GERÇEKLİK: sütunlar yalnız cihazdaki gerçek kasa kayıtlarından çizilir (kayıt yoksa ₺ şekli); büyük rakam yalnız o an SÖYLENEN cümleden alınır.
 * 55.7: GÖREV HALKASI (araçların gerçek işlem kaydı), ONAY “?” + “ayrıntı”, uyarı, gün saati (gerçek randevular), CANLI mod altyazısı, ses kadranı, panel bağı.
 * Yalnız ses çalarken, sesli komutun aracı çalışırken ya da onay beklerken görünür, dokunuşu engellemez, susunca kaybolur. Komut: “konu şekillerini aç/kapat”, “konuşma altyazısını aç/kapat”. */
(() => {
  const S = { get: (k, d) => store.get('sekil.' + k, d ?? null), set: (k, v) => store.set('sekil.' + k, v) };
  const duz = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/î/g, 'i');
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;

  /* ---------- konu ---------- */
  const SEHIR = { cizre: [42.2, 37.3], sirnak: [42.5, 37.5], istanbul: [29, 41], ankara: [32.9, 39.9], izmir: [27.1, 38.4], antalya: [30.7, 36.9], diyarbakir: [40.2, 37.9], mardin: [40.7, 37.3], van: [43.4, 38.5], hatay: [36.2, 36.2], adana: [35.3, 37], malatya: [38.3, 38.4], kahramanmaras: [36.9, 37.6], gaziantep: [37.4, 37.1], erzurum: [41.3, 39.9], trabzon: [39.7, 41], bursa: [29.1, 40.2], konya: [32.5, 37.9], londra: [-0.1, 51.5], berlin: [13.4, 52.5], paris: [2.3, 48.9], tokyo: [139.7, 35.7], japonya: [138, 36.5], endonezya: [113, -2], sili: [-71, -33], 'new york': [-74, 40.7], dubai: [55.3, 25.2], bagdat: [44.4, 33.3], erbil: [44, 36.2], duhok: [43, 36.9] };
  const BOLGE = [['boyun', /\b(boyun|boynu|servikal)/], ['omuz', /\b(omuz|omzu|rotator)/], ['dirsek', /\b(dirsek|dirseg|tenisci)/], ['el', /\b(el bileg|bilegi?niz|karpal|parmak|parmag)/], ['bel', /\b(bel|beli|belin|belde|lomber|bel fitigi|disk)\b/], ['sirt', /\b(sirt|omurga|skolyoz|torakal|kifoz)/], ['kalca', /\b(kalca|siyatik|piriformis)/], ['diz', /\b(diz|dizi|dizin|dizde|dizler\w*|menisk\w*|patell\w*)\b/], ['ayak', /\b(ayak|ayag|topuk|topug|asil tendon)/], ['bas', /\b(bas agri|migren|kafa travma)/]];
  function konu(metin) {
    const f = duz(metin); if (!f) return null; let m;
    /* “ağrı gelir geçer”, “3 hasta gelir” fiildir: para bağlamı ister */
    const para1 = /\b(lira|tl|kasa|toplam|net|kayd\w*|kayit\w*|aylik|gunluk|haftalik|bu ay|gecen ay|bu hafta|yuzde)\b/.test(f), gl = /\b(gelirin|gelirimiz|gelirim|gelirler)\b/.test(f) || (/\bgelir\b/.test(f) && para1), gd = /\b(giderin|giderimiz|giderim|giderler)\b/.test(f) || (/\bgider\b/.test(f) && para1);
    if (gl || gd || /\bkasa(da|dan|nin|ya|yi|n)?\b|\b(ciro|kazanc|tahsilat)\w*/.test(f)) return { ad: 'kasa', tur: gd && !gl ? 'gider' : 'gelir' };
    if ((m = f.match(/\b(bitcoin|btc|kripto|ethereum|dolar|euro|borsa|bist)\w*/)) || (m = /\b(gram|ceyrek|ons|yarim) altin|\baltin(in)? (fiyat|gram|ons|lira|\d|yuksel|dus|kac)/.test(f) ? [0, 'altin'] : null)) return { ad: 'para', simge: /bitcoin|btc|kripto/.test(m[1]) ? '₿' : /ethereum/.test(m[1]) ? 'Ξ' : /dolar/.test(m[1]) ? '$' : /euro/.test(m[1]) ? '€' : m[1] === 'altin' ? 'Au' : '₺' };
    if (/\b(deprem|sarsinti|artci)\w*|\bhava (durumu|sicakligi|nasil|bugun|yarin)|\b(sicaklik|yagis|yagmur|kar yagisi|firtina|ruzgar)\w*|\b(ucaklar|gemiler|uydular)\b|\bdunya harita/.test(f) || (/\d+ derece\b/.test(f) && (/\b(hava|hissed|gece|gunduz|en yuksek|en dusuk)/.test(f) || (Object.keys(SEHIR).some(s => new RegExp('\\b' + s).test(f)) && !/\b(buk|egil|acis|kaldir|dondur|firin|isit)/.test(f))))) { /* “30 derece bük” egzersizdir, “180 derece ısıt” fırındır */
      const yer = Object.keys(SEHIR).filter(s => new RegExp('\\b' + s).test(f)); if (!yer.length && !/deprem|sarsinti|artci|ucak|gemi|uydu|harita/.test(f)) yer.push('cizre');
      return { ad: 'dunya', yer: yer.slice(0, 4), tur: /deprem|sarsinti|artci/.test(f) ? 'deprem' : 'hava' };
    }
    const b = BOLGE.find(([, r]) => r.test(f));
    if (b && /\b(agri|egzersiz|kas|eklem|fitik|fitig|tedavi|germe|hareket|sinir|kemik|tendon|bag|fizik|rehabilitasyon|kirik|ameliyat|sendrom|muayene|menisk|siyatik|skolyoz|omurga|hasta)\w*/.test(f)) return { ad: 'insan', bolge: b[0] };
    if (/\b(anatomi|insan vucudu|vucudun|iskelet|kas sistemi|hemipleji|inme(?=$| (?:gecir|sonra|hasta|rehab|riski))|felc|serebral palsi|durus bozuklug|postur)\w*/.test(f)) return { ad: 'insan', bolge: '' };
    if (/\b(randevu|ajanda|takvim|toplanti|gorevlerin|gorevin|gorevin)\w*/.test(f)) return { ad: 'gun', gun: /\byarin\b/.test(f) ? 1 : /\b(obur gun|haftaya|gelecek|pazartesi|sali|carsamba|persembe|cuma|cumartesi|pazar|dun|gecen)\b/.test(f) ? null : 0 };
    if (/\b(alarm|zamanlayici)\w*|^saat \d|\bsaat su an|\bsu an saat/.test(f)) return { ad: 'saat' };
    return null;
  }
  const bitti = s => /^\s*(✓|✅)/.test(String(s || '')) || /\b(kaydettim|kaydedildi|eklendi|ekledim|tamamlandi|tamamladim|olusturuldu|gonderildi)\b/.test(duz(s).slice(0, 90));

  /* ---------- rakam: yalnız söylenen cümledeki birimli sayı ---------- */
  const RAKAM = /(?:(?<![\p{L}\d])(eksi\s+|-))?(?:(yüzde\s+\d+(?:[.,]\d+)?)|((?:büyüklüğü|büyüklüğünde|büyüklük)\s+\d[.,]\d)|(\d[\d.,]*\d|\d)\s*(bin|milyon|milyar)?\s*(₺|lira|TL|\$|dolar|euro|avro|derece|hasta|seans|randevu|görev|kilometre|km|dakika|adım|puan|gram|büyüklüğünde)(?![a-zçğıöşü]{4,}))/giu;
  function rakamlar(metin) {
    return [...String(metin || '').matchAll(RAKAM)].map(m => {
      let v; if (m[2]) v = '%' + m[2].replace(/\D*([\d.,]+).*/u, '$1'); else if (m[3]) v = m[3].match(/\d[.,]\d/)[0];
      else { const b = m[6].toLocaleLowerCase('tr-TR'), n = m[4] + (m[5] ? ' ' + m[5] : ''); v = /₺|lira|tl/.test(b) ? n + ' ₺' : /\$|dolar/.test(b) ? n + ' $' : /euro|avro/.test(b) ? n + ' €' : b === 'derece' ? n + '°' : /büyüklüğünde/.test(b) ? n : n + ' ' + m[6]; }
      return { v: (m[1] ? '−' : '') + v, i: m.index };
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
  const para = (n, s, rg = 1) => { const L = yaziNokta(s); return uret(n, (i, t) => { if (t < 0.5) { const p = L[Math.floor(r() * L.length)]; return [p[0] * 0.95 + (r() - 0.5) * 0.03, p[1] * 0.95 + (r() - 0.5) * 0.03, isaret() * 0.07, rg, 0.8]; } const a = r() * TAU, k = t < 0.85 ? 1 : 0.86; return [Math.cos(a) * k, Math.sin(a) * k, k === 1 ? (r() - 0.5) * 0.2 : isaret() * 0.09, rg === 4 ? 4 : 0, 0.75]; }); };
  const saat = (n, L = []) => { const d = new Date(), dk = d.getMinutes() / 60 * TAU, sa = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * TAU; return uret(n, (i, t) => { if (L.length && t < 0.16) { const [h, d2] = L[i % L.length].split(':').map(Number), a = (h % 12 + d2 / 60) / 12 * TAU, u = r() * TAU, q = 0.075 * Math.sqrt(r()); return [Math.sin(a) * 1.14 + Math.cos(u) * q, Math.cos(a) * 1.14 + Math.sin(u) * q, 0, 1, 1]; } /* gerçek randevu saatleri */ if (t < 0.45) { const a = r() * TAU; return [Math.sin(a), Math.cos(a), (r() - 0.5) * 0.12, 0, 0.7]; } if (t < 0.65) { const k = i % 12, a = k / 12 * TAU, R = 0.78 + r() * (k % 3 ? 0.08 : 0.16); return [Math.sin(a) * R + (r() - 0.5) * 0.02, Math.cos(a) * R, 0, 0, 0.9]; } const uzun = t < 0.85, a = uzun ? dk : sa, R = r() * (uzun ? 0.7 : 0.46); return [Math.sin(a) * R + (r() - 0.5) * 0.035, Math.cos(a) * R + (r() - 0.5) * 0.035, 0.05, 1, 0.9]; }); };
  const tik = n => uret(n, (i, t) => { if (t < 0.35) { const a = r() * TAU; return [Math.cos(a), Math.sin(a), (r() - 0.5) * 0.08, 2, 0.6]; } const u = r() * 1.86, b = u < 0.6, q = b ? u / 0.6 : (u - 0.6) / 1.26, x = b ? -0.5 + 0.36 * q : -0.14 + 0.7 * q, y = b ? 0.02 - 0.42 * q : -0.4 + 0.82 * q; return [x + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.12, (r() - 0.5) * 0.12, 2, 0.95]; });
  const parcaAci = (k, n) => [k / n * TAU + 0.05, (k + 1) / n * TAU - 0.05];
  const gorevSekli = (n, A) => uret(n, (i, t) => { if (t < 0.2) { const a = r() * TAU, z = r() * 2 - 1, s = Math.sqrt(1 - z * z); return [s * Math.cos(a) * 0.34, z * 0.34, s * Math.sin(a) * 0.34, 0, 0.7]; } const k = i % A, [a0, a1] = parcaAci(k, A), a = a0 + r() * (a1 - a0), R = [0.78, 0.98][i % 5 < 2 ? 0 : 1] + (r() - 0.5) * (i % 5 < 2 ? 0.04 : 0.1); return [Math.sin(a) * R, Math.cos(a) * R, (r() - 0.5) * 0.14, 1, 0.5]; });
  const gunSaat = ek => { if (ek == null) return []; try { const d = new Date(Date.now() + ek * 864e5), g = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T`; return [...new Set(items.filter(i => i.kind === 'task' && !i.done && String(i.due || '').startsWith(g)).map(i => i.due.slice(11, 16)))].sort().slice(0, 12); } catch { return []; } };
  const BASLIK = { gelir: 'GELİR · SON 6 AY', gider: 'GİDER · SON 6 AY', para: 'PİYASA', deprem: 'DEPREM', hava: 'HAVA', saat: 'SAAT', tik: 'TAMAM' };
  const aylar = tur => { const L = store.get('ledger', []) || [], d = new Date(), O = []; for (let k = 5; k >= 0; k--) { const x = new Date(d.getFullYear(), d.getMonth() - k, 1), a = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`; O.push(L.filter(y => y.type === tur && String(y.d || '').startsWith(a)).reduce((s, y) => s + (+y.amt || 0), 0)); } return O; };
  function sekilYap(k) {
    const n = N();
    if (k.ad === 'kasa') { const D = aylar(k.tur); return D.some(v => v > 0) ? { A: sutun(n, D), ad: 'kasa', bas: BASLIK[k.tur], don: 0.45, egim: 0.32, gercek: D } : { A: para(n, '₺'), ad: 'para', bas: 'KASA', don: 0.5, egim: 0 }; }
    if (k.ad === 'dunya') { const p = SEHIR[k.yer[0]]; return { A: dunya(n, k.yer), ad: 'dunya', bas: BASLIK[k.tur] + (k.yer[0] ? ' · ' + k.yer[0].toLocaleUpperCase('tr-TR') : ''), don: 0.25, egim: p ? p[1] * 0.8 * Math.PI / 180 : 0.35, yon: p ? -p[0] * Math.PI / 180 : -0.6 }; }
    if (k.ad === 'insan') return { A: insan(n, k.bolge), ad: 'insan', bas: k.bolge ? { bas: 'BAŞ', boyun: 'BOYUN', omuz: 'OMUZ', dirsek: 'DİRSEK', el: 'EL BİLEĞİ', sirt: 'SIRT', bel: 'BEL', kalca: 'KALÇA', diz: 'DİZ', ayak: 'AYAK' }[k.bolge] : 'VÜCUT', don: 0.6, egim: 0.05 };
    if (k.ad === 'para') return { A: para(n, k.simge), ad: 'para', bas: BASLIK.para, don: 0.5, egim: 0 };
    if (k.ad === 'gun') { const L = gunSaat(k.gun); return { A: saat(n, L), ad: 'gun', bas: L.length ? `${k.gun ? 'YARIN' : 'BUGÜN'} · ${L.length} KAYITLI SAAT` : k.gun === 1 ? 'YARIN' : 'AJANDA', don: 0.25, egim: 0, gercek: L }; }
    if (k.ad === 'gorev') return { A: gorevSekli(n, k.n), ad: 'gorev', bas: 'ARAÇLAR ÇALIŞIYOR', don: 0.3, egim: 0.12 };
    if (k.ad === 'soru' || k.ad === 'uyari' || k.ad === 'iptal') return { A: para(n, { soru: '?', uyari: '!', iptal: '✕' }[k.ad], k.ad === 'soru' ? 1 : 4), ad: k.ad, bas: { soru: 'ONAY BEKLİYOR', uyari: 'DİKKAT', iptal: 'İPTAL EDİLDİ' }[k.ad], don: 0.3, egim: 0 };
    if (k.ad === 'saat') return { A: saat(n), ad: 'saat', bas: BASLIK.saat, don: 0.3, egim: 0 };
    return { A: tik(n), ad: 'tik', bas: BASLIK.tik, don: 0.3, egim: 0 };
  }

  /* ---------- görünüm ---------- */
  const css = document.createElement('style'); css.id = 'sekilCss';
  css.textContent = `
#sekil { position: fixed; inset: 0; z-index: 3; pointer-events: none; opacity: 0; visibility: hidden; transition: opacity .45s, visibility 0s .45s; }
#sekil.kesik:not(.acik) { opacity: 0; visibility: hidden; transition: none; }
#sekil.acik { opacity: 1; visibility: visible; transition: opacity .3s; }
#sekil .perde { position: absolute; inset: 0; opacity: 0; transition: opacity .5s; background: radial-gradient(78% 58% at 50% 40%, rgb(2 6 12 / .93) 45%, rgb(2 6 12 / .6) 78%, transparent); }
#sekil.sahne .perde { opacity: 1; }
#sekil canvas { position: absolute; left: 0; top: 0; }
#sekil .yazi { position: absolute; left: 14px; right: 14px; bottom: 100px; display: grid; justify-items: center; gap: 6px; text-align: center; }
#sekil .bas { font: 600 11px var(--f-mono, monospace); letter-spacing: .2em; color: rgb(190 214 232 / .85); }
#sekil .rakam { font: 700 clamp(38px, 11vw, 62px)/1.05 var(--f-display, system-ui); color: #fff; filter: drop-shadow(0 0 12px var(--holo, #57d3ff)); font-variant-numeric: tabular-nums; animation: sekilGel .35s ease-out; }
body.sade .confirmbar { margin-top: calc(44px + env(safe-area-inset-top, 0px)); } /* durum etiketi onay sorusunun üstüne biniyordu */
#sekil.onay { z-index: 1; } #sekil.onay .yazi { display: none; }
#sekil .tk { display: inline-block; height: 1.05em; overflow: hidden; vertical-align: bottom; } #sekil .tk > span { display: block; transition: transform .7s cubic-bezier(.2, .8, .2, 1); } #sekil .tk b { display: block; height: 1.05em; font-weight: inherit; }
#sekil .ad { display: inline-block; margin: 0 6px; } #sekil .ad[data-d=ok] { color: #9df5c8; } #sekil .ad[data-d=bad] { color: #ffb3a8; } #sekil .ad[data-d=run] { color: #fff; }
.card.sekilBag { border-color: var(--amber, #ffb547) !important; box-shadow: 0 0 22px rgb(255 181 71 / .3) !important; }
#sekil .rakam:empty, #sekil .bas:empty, #sekil .soz:empty { display: none; }
#sekil .soz { max-width: min(680px, 100%); font: 600 clamp(18px, 5vw, 24px)/1.4 var(--f-body, system-ui); color: rgb(226 238 248 / .5); background: rgb(3 8 14 / .72); border-radius: 12px; padding: 7px 14px; overflow-wrap: anywhere; }
#sekil .soz span.d { color: #fff; } #sekil .soz span.s { color: var(--amber, #ffb547); text-shadow: 0 0 14px rgb(255 181 71 / .55); }
body.sekilSoz .center > .caption { visibility: hidden !important; }
body.sekilSahne .center > :not(.confirmbar) { opacity: 0 !important; }
@keyframes sekilGel { from { transform: scale(.8); opacity: 0; } }
@media (min-width: 900px) { #sekil .perde { background: radial-gradient(600px 420px at 50% 40%, rgb(2 6 12 / .93) 45%, rgb(2 6 12 / .6) 78%, transparent); } }
@media (prefers-reduced-motion: reduce) { #sekil .rakam { animation: none; } #sekil .tk > span { transition: none; } }`;
  document.head.append(css);
  const kat = el('div', { id: 'sekil', 'aria-hidden': 'true' }), cv = document.createElement('canvas'), basEl = el('div', { class: 'bas' }), rakEl = el('div', { class: 'rakam' }), sozEl = el('div', { class: 'soz' });
  kat.append(el('div', { class: 'perde' }), cv, el('div', { class: 'yazi' }, basEl, rakEl, sozEl)); document.body.append(kat);
  const yaziEl = kat.lastChild, g = cv.getContext('2d');
  let W = 0, Hh = 0, dpr = 1, mx = 0, my = 0, R = 100;
  function yerles() {
    const c = document.getElementById('composer')?.getBoundingClientRect(), ob = onay ? document.querySelector('.confirmbar')?.getBoundingClientRect() : null, alt = ob?.height ? ob.top - 10 : c && c.height > 0 && c.top > innerHeight * 0.4 ? c.top - 12 : innerHeight - 92;
    yaziEl.style.bottom = Math.max(12, innerHeight - alt) + 'px'; W = innerWidth; Hh = innerHeight; dpr = Math.min(devicePixelRatio || 1, W < 700 ? 1.5 : 1.25);
    cv.width = W * dpr; cv.height = Hh * dpr; cv.style.width = W + 'px'; cv.style.height = Hh + 'px';
    const ustte = ob?.height && ob.top < innerHeight * 0.35, ust = ustte ? ob.bottom + 14 : ob?.height ? Math.min(96, alt * 0.25) : 96, altS = ustte ? innerHeight - 110 : ob?.height ? alt : alt - Math.max(150, yaziEl.offsetHeight + 10); /* sade telefonda onay kutusu üstte: şekil altına iner */ mx = W / 2; my = (ust + altS) / 2; R = Math.max(34, Math.min(W * 0.36, (altS - ust) / 2.62, 230)); bagKur();
  }
  /* bilgisayarda ilgili panele ışık bağı: yalnız panel gerçekten görünürken */
  let bag = null; const BAGLI = { dunya: ['KÜRESEL KONUM'], gun: ['SIRADAKİ', 'SİSTEM'], saat: ['SIRADAKİ', 'SİSTEM'], gorev: ['AJANLAR'] };
  function bagKur() {
    bag?.kart.classList.remove('sekilBag'); bag = null; if (!hedef || W < 900 || document.body.classList.contains('sade')) return; const H4 = [...document.querySelectorAll('.hud .card > h4')];
    for (const ad of BAGLI[hedef.ad] || []) { const k = H4.find(h => h.textContent.startsWith(ad))?.closest('.card'), b = k?.getBoundingClientRect(); if (!b || b.width < 40 || b.top < 0 || b.top + 30 > innerHeight || (b.right > mx - R && b.left < mx + R)) continue; const sol = b.right < mx; bag = { kart: k, ad, x: sol ? b.right : b.left, y: Math.min(b.top + b.height / 2, innerHeight - 20), yon: sol ? -1 : 1 }; k.classList.add('sekilBag'); break; }
  }
  addEventListener('resize', () => { if (kat.classList.contains('acik')) yerles(); });

  let hedef = null, kimlik = '', A0 = null, morf = 1, raf = 0, son = 0, don = 0, egim = 0, tz = null, soz = null, bosta = 0, kare = 0;
  let sok = 1, glitch = 0, sabit = 0, onay = false, px = 0, py = 0; const KAD = new Float32Array(96);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  const E = [0, 1, 2, 3, 4], ease = t => t * t * (3 - 2 * t);
  const renkler = () => { const h = getComputedStyle(document.body).getPropertyValue('--holo').trim(), b = document.body.classList.contains('ultron') && !document.body.style.getPropertyValue('--holo') ? '#ff7a6b' : h || '#6ed7ff'; return [b, '#ffc45e', '#5affaa', b, '#ff5b4d']; };
  let RENK = null; const grupla = () => { const A = hedef.A; tz = E.map(c => { const L = []; for (let i = 0; i < A.length / 5; i++) if (A[i * 5 + 3] === c) L.push(i); return L; }); };
  function sekilGoster(k) {
    kat.classList.remove('kesik');
    if (!S.get('on', true)) return; const id = JSON.stringify(k); if (id === kimlik && kat.classList.contains('sahne')) return; if (document.body.classList.contains('sekilSahne') === false) kat.classList.add('acik');
    const y = sekilYap(k), n = y.A.length / 5, once = hedef && kat.classList.contains('sahne') && hedef.A.length === y.A.length;
    A0 = new Float32Array(n * 3); for (let i = 0; i < n; i++) { if (once) { const e = ease(Math.min(1, morf)); for (let j = 0; j < 3; j++) A0[i * 3 + j] = A0eski(i, j, e); } else { const a = r() * TAU, z = r() * 2 - 1, s = Math.sqrt(1 - z * z), q = 0.25 + 0.2 * r(); A0[i * 3] = s * Math.cos(a) * q; A0[i * 3 + 1] = z * q; A0[i * 3 + 2] = s * Math.sin(a) * q; } }
    hedef = y; eskiA0 = A0; kimlik = id; morf = az ? 1 : 0; grupla(); RENK = renkler(); sok = y.ad === 'tik' ? 0 : 1; glitch = !az && (y.ad === 'uyari' || y.ad === 'iptal') ? 0.5 : 0;
    if (!once) { don = 0; egim = y.egim; } basEl.textContent = y.bas; kat.classList.add('acik', 'sahne'); document.body.classList.add('sekilSahne'); yerles(); basla();
  }
  let eskiA0 = null; const A0eski = (i, j, e) => eskiA0[i * 3 + j] + (hedef.A[i * 5 + j] - eskiA0[i * 3 + j]) * e;
  function ciz(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh); if (!hedef || !kat.classList.contains('sahne')) return;
    const lv = Math.max(0, Math.min(1, window.jarvisLevelNow?.() || 0)); morf = Math.min(1, morf + dt / 0.95); don += dt; egim += (hedef.egim + (az ? 0 : py * 0.12) - egim) * Math.min(1, dt * 3); sok = Math.min(1, sok + dt / 1.1); glitch = Math.max(0, glitch - dt); const ana = RENK[hedef.ad === 'tik' ? 2 : hedef.ad === 'uyari' || hedef.ad === 'iptal' ? 4 : hedef.ad === 'soru' ? 1 : 0];
    const yaw = (hedef.yon || 0) + (az ? 0 : Math.sin(don * 0.55) * hedef.don + px * 0.18), cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(egim), sx = Math.sin(egim), B = hedef.A, bk = R * (1 + lv * 0.05), pt = W < 700 ? 1.9 : 2.1;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.16 + lv * 0.2; const gr = g.createRadialGradient(mx, my, 0, mx, my, R * 1.6); gr.addColorStop(0, ana); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.fillRect(mx - R * 1.6, my - R * 1.6, R * 3.2, R * 3.2);
    /* yansıtıcı halkalar */ g.strokeStyle = ana; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.5 - i * 0.13; g.lineWidth = 3 - i * 0.7; g.setLineDash([[10, 5], [22, 8], [3, 4]][i]); g.lineDashOffset = (i % 2 ? 1 : -1) * don * 14; g.beginPath(); g.ellipse(mx, my + R * 1.2, R * (0.62 + i * 0.17), R * (0.12 + i * 0.035), 0, 0, TAU); g.stroke(); } g.setLineDash([]);
    /* ses kadranı: gerçek ses düzeyinin son 1,5 saniyesi, tepeden iki yana akar */ KAD.copyWithin(1, 0, 95); KAD[0] = lv; g.lineWidth = 1.4; g.globalAlpha = 0.55; g.beginPath(); for (let i = 0; i < 96; i++) { const a = i / 96 * TAU, q = KAD[Math.min(i, 96 - i)], r0 = R * 1.24, r1 = r0 + R * (0.018 + q * 0.1), sa = Math.sin(a), ca = -Math.cos(a); g.moveTo(mx + sa * r0, my + ca * r0); g.lineTo(mx + sa * r1, my + ca * r1); } g.stroke();
    if (sok < 1) { g.globalAlpha = (1 - sok) * 0.8; g.lineWidth = 2.5; g.beginPath(); g.arc(mx, my, R * (0.9 + ease(sok) * 2), 0, TAU); g.stroke(); }
    if (bag) { const x0 = mx + bag.yon * R * 1.36, dy = bag.y - my, y0 = my + Math.max(-R * 0.5, Math.min(R * 0.5, dy * 0.4)), xb = x0 + (bag.x - x0) * 0.4; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xb, y0); g.lineTo(xb + (bag.x - xb) * 0.5, bag.y); g.lineTo(bag.x, bag.y); g.globalAlpha = 0.4; g.stroke(); g.strokeStyle = RENK[1]; g.globalAlpha = 0.9; g.lineWidth = 2; g.setLineDash([5, 17]); g.lineDashOffset = -don * 46; g.stroke(); g.setLineDash([]); }
    g.globalCompositeOperation = 'lighter';
    for (const c of E) { const L = tz[c]; if (!L.length) continue; g.fillStyle = RENK[c];
      for (const i of L) { const e = ease(Math.max(0, Math.min(1, morf * 1.4 - (i % 17) / 42))), k = i * 5; let x = A0[i * 3] + (B[k] - A0[i * 3]) * e, y = A0[i * 3 + 1] + (B[k + 1] - A0[i * 3 + 1]) * e, z = A0[i * 3 + 2] + (B[k + 2] - A0[i * 3 + 2]) * e;
        if (c !== 3) { if (glitch > 0) x += (Math.floor((y + 2) * 9) % 3 - 1) * glitch * 0.35; const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y1 = y * cx - z1 * sx; z = z1 * cx + y * sx; x = x1; y = y1; }
        const p = 4.2 / (4.2 - z), a = B[k + 4] * (hedef.ad === 'dunya' && c !== 3 && z < 0 ? 0.13 : 0.62 + 0.38 * z) * (0.85 + lv * 0.4); if (a <= 0.03) continue;
        g.globalAlpha = a > 1 ? 1 : a; const q = pt * p * (c === 1 ? 1.15 : 1) * (hedef.ad === 'gorev' ? 1.25 : 1); g.fillRect(mx + x * bk * p - q / 2, my - y * bk * p - q / 2, q, q); } }
    g.globalAlpha = 1; kare++;
  }

  /* ---------- kelime altyazısı ---------- */
  const sureOf = w => 0.1 + w.length * 0.058 + (/[.!?:;]$/.test(w) ? 0.32 : /,$/.test(w) ? 0.16 : 0);
  /* metin → kelimeler (zaman + satır), söylenen rakamlar, cümle cümle konular. Rakam yalnız KENDİ cümlesinin konusuyla gösterilir (gelir rakamı “hava” başlığı altında kalmasın). */
  function cozumle(metin, onceki = [], simdi = 0) {
    const K = []; let at = 0, i = 0, sf = 0; for (const m of metin.matchAll(/\S+/g)) { const w = m[0], e = onceki[K.length]; at = e ? e.at : Math.max(at, onceki.length ? simdi : 0); K.push({ w, c: m.index, at, sf }); at += sureOf(w); if (++i >= 11 || (i >= 5 && /[.!?;:,]$/.test(w))) { sf++; i = 0; } }
    const kel = c => Math.max(0, K.findLastIndex(q => q.c <= c)), T = []; let b = 0; const ekle = (i, c, k) => { if (T.length) T.at(-1).son = Math.min(T.at(-1).son, i); T.push({ i, son: i + c.length, k: kel(i + c.length - c.trimStart().length), konu: k }); };
    for (const c of metin.match(/[\s\S]*?(?:[.!?]+(?=\s|$)|$)/g) || []) { if (!c) continue; const P = c.match(/[\s\S]*?(?:,(?=\s)|$)/g).filter(Boolean), X = P.map(konu), F = new Set(X.filter(Boolean).map(x => JSON.stringify(x)));
      if (F.size > 1) { let q = b, son = ''; P.forEach((p, i) => { const id = X[i] && JSON.stringify(X[i]); if (id && id !== son) { son = id; ekle(q, c.slice(q - b), X[i]); } q += p.length; }); } /* “gelirin 5.000, giderin 2.000”: her rakam kendi başlığında */
      else { const k = konu(c); if (k) ekle(b, c, k); } b += c.length; }
    return { K, T, R: rakamlar(metin).map(x => ({ v: x.v, i: x.i, k: kel(x.i) })), top: at };
  }
  function sozBasla(metin, sure, ilkKonu) {
    const c = cozumle(metin), hiz = sure > 0.4 ? sure / c.top : 1 / Math.max(0.6, Number(typeof opt === 'function' && opt('rate')) || 1); for (const k of c.K) k.at *= hiz;
    if (ilkKonu && (ilkKonu.ad === 'tik' || ilkKonu.ad === 'uyari' || !c.T.length)) { c.T = c.T.filter(t => t.i > 0); c.T.unshift({ i: 0, son: c.T[0]?.i ?? metin.length, k: 0, konu: ilkKonu }); }
    soz = { ...c, t0: performance.now(), n: -1, sf: -1, ti: -1 };
  }
  function rakYaz(v) { if (rakEl.dataset.v === v) return; rakEl.dataset.v = v; if (!v) { rakEl.replaceChildren(); return; }
    const T = []; rakEl.replaceChildren(...[...v].map(c => { if (!/\d/.test(c)) return document.createTextNode(c); const b = document.createElement('span'), i = document.createElement('span'); b.className = 'tk'; for (let d = 0; d < 10; d++) { const x = document.createElement('b'); x.textContent = d; i.append(x); } b.append(i); T.push([i, +c]); return b; }));
    void rakEl.offsetWidth; for (const [i, d] of T) i.style.transform = `translateY(${-d * 10}%)`; }
  function sozCiz(now) {
    if (!soz) return; const t = (now - soz.t0) / 1000; let n = soz.n; while (n + 1 < soz.K.length && soz.K[n + 1].at <= t) n++; if (n === soz.n) return; soz.n = n; const k = soz.K[n];
    const ti = soz.T.findLastIndex(q => q.k <= n); if (ti !== soz.ti && ti >= 0) { soz.ti = ti; if (S.get('on', true)) { const id = JSON.stringify(soz.T[ti].konu); if (id !== kimlik) rakYaz(''); sekilGoster(soz.T[ti].konu); } }
    if (S.get('soz', true)) { if (k.sf !== soz.sf) { soz.sf = k.sf; sozEl.replaceChildren(...soz.K.flatMap(x => x.sf === k.sf ? [Object.assign(document.createElement('span'), { textContent: x.w }), ' '] : [])); soz.bas = soz.K.findIndex(x => x.sf === k.sf); }
      [...sozEl.children].forEach((s, i) => { s.className = i + soz.bas < n ? 'd' : i + soz.bas === n ? 's' : ''; }); }
    const T = soz.T[ti]; if (T && kat.classList.contains('sahne')) { const x = soz.R.findLast(q => q.k <= n && q.i >= T.i && q.i < T.son); if (x) rakYaz(x.v); }
  }
  /* CANLI mod: model sesiyle birlikte metni parça parça gelir (“Ciz” + “re’de”); birikimli metin yeniden çözülür, eski kelimelerin zamanı korunur */
  let cMetin = '', cYeni = true, cK = [], cT0 = 0;
  const canliSon = () => { cYeni = true; }; /* live.js: model turu bitti ya da kesildi → sıradaki metin yeni cevaptır. Ses boşluğu tur sonu SAYILMAZ (kelime yutuluyordu) */
  function canli(ek) {
    try {
      if (!ek || onay || (!S.get('on', true) && !S.get('soz', true))) return; if (cYeni) { cYeni = false; cMetin = ''; cK = []; cT0 = performance.now(); if (soz || hedef) { soz = null; sahneSil(); basEl.textContent = ''; rakYaz(''); } gorev = null; } cMetin += ek;
      const c = cozumle(cMetin.trimStart(), cK, (performance.now() - cT0) / 1000); if (!c.K.length) return; cK = c.K; soz = { ...c, t0: cT0, n: -1, sf: -1, ti: -1 }; bosta = 0; ekranAc(); sozCiz(performance.now()); basla();
    } catch (e) { kapat(); }
  }
  /* tarayıcı sesi kelime sınırını bildirirse altyazı tam ona oturur */
  const sinir = c => { if (!soz || !(c >= 0)) return; const n = soz.K.findLastIndex(q => q.c <= c); if (n >= 0) soz.t0 = performance.now() - soz.K[n].at * 1000 - 1; };

  function dongu(now) {
    raf = requestAnimationFrame(dongu); const dt = Math.min(0.05, (now - son) / 1000); if (window.jarvisEco && now - son < 45) return; son = now; if (document.hidden) return;
    sozCiz(now); ciz(dt); const bar = !!document.querySelector('.confirmbar'), ses = typeof phase === 'string' && phase === 'speaking';
    const isle = gorev?.acik && (bar || gorev.canli && Date.now() - gorev.z < 45000 || (typeof phase === 'string' && phase === 'thinking')); /* tur durdurulduysa asılı araç ekranı tutmaz */
    if ((ses && !bar) || onay || isle || now < sabit) bosta = 0; else if (!bosta) bosta = now; else if (now - bosta > 1300 || (bar && !onay)) kapat();
  }
  const basla = () => { if (!raf) { son = performance.now(); raf = requestAnimationFrame(dongu); } };
  function sahneSil() { hedef = null; kimlik = ''; bagKur(); kat.classList.remove('sahne'); document.body.classList.remove('sekilSahne'); }
  function kapat(aninda = false) {
    clearTimeout(sesKapanis); sesKapanis = 0;
    cancelAnimationFrame(raf); raf = 0; bosta = 0; sabit = 0; soz = null; sahneSil(); ilk = true; onay = false; gorev = null;
    kat.classList.toggle('kesik', aninda === true); kat.classList.remove('acik', 'onay'); document.body.classList.remove('sekilSahne', 'sekilSoz');
    const temizle = () => { if (!raf) { sozEl.replaceChildren(); rakYaz(''); basEl.textContent = ''; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); } };
    if (aninda === true) temizle(); else setTimeout(temizle, 460);
  }
  // Ses oturumunun durması, ekranın bir sonraki animasyon karesine bağımlı kalmasın.
  let sesKapanis = 0;
  function sesDurum(p, onceki, msg) {
    if (p === 'speaking') { clearTimeout(sesKapanis); sesKapanis = 0; return; }
    if (p !== 'idle' && onceki !== 'speaking') return;
    const metin = soz;
    const guvenli = () => !!metin && soz === metin && !onay && !gorev && sabit <= performance.now() && !document.querySelector('.confirmbar') && phase !== 'speaking';
    if (!guvenli()) return;
    clearTimeout(sesKapanis); sesKapanis = 0;
    if (p === 'idle' && msg !== 'Yanıt tamamlandı.') { kapat(true); return; }
    // Doğal bitişte kısa okuma süresi korunur; düşük FPS'de de kapanır.
    sesKapanis = setTimeout(() => { sesKapanis = 0; if (guvenli()) kapat(true); }, 1800);
  }

  let ilk = true, gorev = null, sonSesTuru = null;
  // Bir sonraki ilgisiz ses, önceki onay sorusunun yankı süresini uzatmamalı.
  let okumalar = [];
  const sadeSes = t => ' ' + duz(String(t || '')).replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim() + ' ';
  function yankiMi(f) {
    const simdi = performance.now();
    okumalar = okumalar.filter(x=>x.bitis>simdi);
    return okumalar.some(x=>x.soz.includes(' '+f+' '));
  }
  function ekranAc() { kat.classList.remove('kesik'); const e = document.querySelector('.center > .caption'); if (S.get('soz', true) && !e?.querySelector('.src')) { document.body.classList.add('sekilSoz'); } if (!kat.classList.contains('acik')) { kat.classList.add('acik'); yerles(); } }
  function konusma(metin, sure) {
    try {
      if (onay || document.querySelector('.confirmbar')) return; const F = document.getElementById('feed'), son1 = q => [...(F?.querySelectorAll(q) || [])].at(-1)?.querySelector('span:not(.who)')?.textContent || '';
      // Yeni okuma önceki konuyu devralmasın. Aynı okumanın parçaları birlikte kalır.
      const tur = typeof voiceSession === 'undefined' ? null : voiceSession?.generation;
      if (tur != null && tur !== sonSesTuru) {
        sonSesTuru = tur;
        if (soz || hedef) { soz = null; sahneSil(); basEl.textContent = ''; rakYaz(''); sozEl.replaceChildren(); }
        ilk = true;
      }
      const ai = son1('.msg.ai'), ilkMi = ilk; ilk = false; bosta = 0; cYeni = true; if (hedef && /^(gorev|soru|tik|iptal)$/.test(hedef.ad)) { sahneSil(); basEl.textContent = ''; rakYaz(''); } gorev = null;
      const kendi = ilkMi && duz(ai).includes(duz(metin).slice(0, 12)), k = kendi && /^\s*(⚠|❌)/.test(ai) ? { ad: 'uyari' } : kendi && bitti(ai) ? { ad: 'tik' } : ilkMi ? konu(son1('.msg.me')) : null;
      sozBasla(metin, sure, k); const sahne = kat.classList.contains('sahne') || (S.get('on', true) && soz.T.length), linkli = !!document.querySelector('.center > .caption .src');
      if (!sahne && (!S.get('soz', true) || linkli)) { soz = null; return; } if (!S.get('soz', true)) sozEl.replaceChildren(); ekranAc(); sozCiz(performance.now()); /* ilk kareyi bekleme: yavaş cihazda şekil geç geliyordu */ basla();
    } catch (e) { try { window.jarvisSorun?.yaz('konu şekli', e.message); } catch {} kapat(); }
  }

  /* ---------- görev halkası: sesli komutun araçları; durum işlem kaydından (logOp/updateOp) gelir, tahmin yok ---------- */
  const adi = x => String(x || '').replace(/^pc · /, 'bilgisayar ').replace(/_/g, ' ');
  // Düşük kare hızında sonucun ekranda kalma süresini bir sonraki kareden başlatma.
  function gorevSonu(G) {
    if(gorev!==G || !G.goster)return;
    const until=performance.now()+900,scene=hedef;
    sabit=until;
    if(scene?.ad!=='gorev')return;
    const closeIfIdle=()=>{
      if(gorev!==G || G.acik || hedef!==scene || onay || sabit!==until || document.querySelector('.confirmbar'))return;
      if(typeof phase==='string' && phase==='speaking')return;
      const wait=until+1300-performance.now();
      if(wait>0){setTimeout(closeIfIdle,Math.ceil(wait));return}
      kapat();
    };
    setTimeout(closeIfIdle,2200);
  }
  function gorevCiz() {
    const G = gorev; if (!G?.goster || onay) return; if (hedef?.ad !== 'gorev' || G.cizilen !== G.n) { G.cizilen = G.n; sekilGoster({ ad: 'gorev', n: G.n, z: G.z }); }
    if (hedef?.ad !== 'gorev') return; const D = Array.from({ length: G.n }, (_, i) => G.L[i]?.d || 'run'), A = hedef.A, B = A.length / 5;
    for (let i = 0; i < B; i++) { if (i / B < 0.2) continue; const d = D[i % G.n], b = i * 5; A[b + 3] = d === 'ok' ? 2 : d === 'bad' ? 4 : 1; A[b + 4] = d === 'run' ? 0.45 : 0.95; /* bekleyen = vurgu rengi: ULTRON kırmızısında hata sanılmasın */ if (d === 'bad' && !G.kay?.has(i % G.n)) { A[b] *= 1.12; A[b + 1] *= 1.12; } }
    (G.kay ||= new Set()); D.forEach((d, i) => d === 'bad' && G.kay.add(i)); grupla(); const say = D.filter(d => d !== 'run').length; rakYaz(`${say} / ${G.n}`); const kotu = D.filter(d => d === 'bad').length; if (say === G.n) basEl.textContent = kotu ? `BİTTİ · ${kotu} HATA` : D.includes('hazir') ? 'HAZIR · DOKUNMAN GEREKİYOR' : 'BİTTİ';
    sozEl.replaceChildren(...G.L.slice(0, G.n).map(o => { const e = document.createElement('span'); e.className = 'ad'; e.dataset.d = o.d; e.textContent = `${o.d === 'ok' ? '✓' : o.d === 'bad' ? '✗' : o.d === 'hazir' ? '◷' : '…'} ${adi(o.ad)}`; return e; })); if (!kat.classList.contains('acik')) kat.classList.add('acik'); yerles();
  }
  const DUR = { 'başarılı': 'ok', 'başarısız': 'bad', 'iptal': 'bad' };
  try { const _lo = logOp; logOp = function (ad) { const e = _lo.apply(this, arguments); try { if (gorev?.acik && e && !/^__/.test(ad) && gorev.L.length < gorev.n) { gorev.L.push({ e, ad, d: DUR[e.status] || 'run' }); gorevCiz(); } } catch {} return e; };
    const _uo = updateOp; updateOp = function (e, st) { const x = _uo.apply(this, arguments); try { const o = gorev?.acik && gorev.L.find(q => q.e === e || q.e?.id === e?.id); if (o) { o.d = DUR[st] || 'hazir'; /* “beklemede” ile biten iş Beyhan'ın dokunuşunu bekler: ✓ değil */ gorevCiz(); } } catch {} return x; }; } catch {}
  const _rt = window.jarvisRunTools;
  if (_rt) window.jarvisRunTools = async (calls, ctx) => {
    if (!(ctx?.voiceTurn || ctx?.canli) || !S.get('on', true) || gorev?.acik) return _rt(calls, ctx); const G = gorev = { n: calls.length, L: [], acik: true, z: Date.now(), goster: false, canli: !!ctx.canli };
    const zm = setTimeout(() => { if (gorev === G && G.acik) { G.goster = true; gorevCiz(); basla(); } }, G.canli ? 150 : 380); /* çabuk biten araç ekranı yakıp söndürmesin */
    let c; try { c = await _rt(calls, ctx); return c; } finally { clearTimeout(zm); if (gorev === G) { if(G.L.some(o=>o.d==='hazir')&&!G.goster){G.goster=true;basla();} /* kayda hiç girmeyen araç (yok/engelli): sonucu cevaptan okunur, halka yarım kalmaz */ for (const x of calls) { const ad = String(x).split('|')[0].trim(); if (G.L.length < G.n && !G.L.some(o => duz(o.ad) === duz(ad) || duz(o.ad).startsWith(duz(ad) + ' '))) G.L.push({ ad, d: new RegExp('^' + ad.replace(/[^\\p{L}\\d_ ]/gu, '.') + ': (BAŞARISIZ|ENGELLENDİ|İPTAL)', 'm').test(c?.text || '') || !c ? 'bad' : String(c.text||'').split('\n').some(l=>l.startsWith(ad+': BAŞARILI —'))?'ok':'hazir' }); } try { gorevCiz(); } catch {} } G.acik = false; gorevSonu(G); }
  };

  /* ---------- onay: “?” şekli, “ayrıntı”, sonuçta ✓ / ✕ ---------- */
  let onaySoz = null;
  function ayrinti() {
    if (!onaySoz) return; const { soru, say } = onaySoz, S1 = duz(soru);
    /* yalnız SORULAN işin kaydı: aynı anda bekleyen başka riskli iş anlatılmasın */
    const op = (typeof opLog !== 'undefined' ? opLog : []).find(o => { const ad = duz(o.tool).replace(/^pc · /, ''); return o.status === 'beklemede' && Date.now() - o.t < 180000 && (S1.startsWith(ad) || S1.includes('“' + ad + '”')) && S1.includes(duz(o.args).slice(0, 30).trim()); });
    // Kalıcı günlükte mesaj gövdesi yok. Yalnız ekrandaki onay sorusundan, bu işlem için göster.
    const detay=op?.kapali && /^mesaj_gonder\s/i.test(soru) && !/parola|şifre|sifre|token|cookie|bearer|api[_ -]?key|https?:|\d{6}/i.test(soru)
      ? String(soru).replace(/^mesaj_gonder\s+/i,'').slice(0,140) : op?.args;
    const T = op && typeof TOOLS !== 'undefined' ? TOOLS[op.tool] : null, m = `Yapılacak iş: ${op ? adi(op.tool) : adi(soru)}${detay ? '\nBilgiler: ' + detay : ''}${T?.d ? '\nAraç: ' + String(T.d).slice(0, 220) : ''}\nHenüz hiçbir şey yapılmadı, kararını bekliyorum.`;
    onaySoz.okunan += ' ' + duz(m); try { bubble('ai', 'ℹ AYRINTI\n' + m); if (typeof say === 'function') say(m); } catch {}
  }
  function sonucGoster(v) { try { if (document.querySelector('.confirmbar')) return; soz = null; sozEl.replaceChildren(); rakYaz(''); sekilGoster({ ad: v ? 'tik' : 'iptal', z: Date.now() }); basEl.textContent = v ? 'ONAYLANDI' : 'İPTAL EDİLDİ'; sabit = performance.now() + 900; setTimeout(() => { if (gorev?.acik && !onay) gorevCiz(); }, 900); } catch {} }
  if (typeof confirmAction === 'function') { const _ca = confirmAction; confirmAction = (soru, say) => {
    const p = _ca(soru, say); let bitti1 = false, gosterildi = false; /* cevabın kendisine dokunulmaz: p aynen döner, görsel yan iş hata verse de onayı etkilemez */
    const zm = setInterval(() => { try { const bar = document.querySelector('.confirmbar'); if (bitti1 || !bar || onaySoz || !bar.textContent.includes(String(soru).slice(0, 40))) return; clearInterval(zm); gosterildi = true;
      onaySoz = { soru, say, okunan: duz(soru) }; if (!bar.querySelector('.ayr')) { const d = document.createElement('button'); d.type = 'button'; d.className = 'ayr'; d.textContent = 'Ayrıntı'; d.onclick = ayrinti; (bar.querySelector('div') || bar).append(d); }
      if (S.get('on', true)) { onay = true; soz = null; sozEl.replaceChildren(); rakYaz(''); kat.classList.add('onay'); sekilGoster({ ad: 'soru', q: String(soru).slice(0, 40) }); basla(); } } catch { clearInterval(zm); } }, 60);
    const son = v => { bitti1 = true; clearInterval(zm); if (!gosterildi) return; onaySoz = null; if (onay) { onay = false; kat.classList.remove('onay'); setTimeout(() => sonucGoster(v), 90); } };
    Promise.resolve(p).then(son, () => son(false)); return p;
  }; }
  const _cv = window.jarvisConfirmAnswer;
  if (_cv) window.jarvisConfirmAnswer = t => {
    const f = duz(t).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    /* YANKI: Satürn soruyu/ayrıntıyı okurken hoparlörden duyulan söz onay sayılmaz (ret her zaman geçer). Okuma bitince “evet” ve düğmeler her an çalışır. */
    if (f && document.querySelector('.confirmbar') && yankiMi(f) && !/(^| )(hayir|iptal|vazgec|dur|yapma|istemiyorum|onaylama)( |$)/.test(f)) return false;
    if (_cv(t)) return true; if (onaySoz && document.querySelector('.confirmbar') && /^(ayrinti|detay|neden|ne yapacaksin|acikla|anlat)/.test(f)) { ayrinti(); return true; } return false; };
  addEventListener('jarvis-speech', e => { const s = +window.jarvisSesSure || 0; const simdi=performance.now();
    okumalar=okumalar.filter(x=>x.bitis>simdi);
    okumalar.push({soz:sadeSes(e.detail),bitis:simdi+(s>0 && Number.isFinite(s) ? s : String(e.detail).length*0.085)*1000+1200}); window.jarvisSesSure = 0; konusma(e.detail, s); });

  const _lc = localCommand;
  localCommand = t => {
    const f = duz(t).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim(); let m;
    if ((m = f.match(/^(?:konu sekillerini|konu sekilleri|sekil degistirmeyi) (ac|kapat)$/))) { S.set('on', m[1] === 'ac'); if (m[1] !== 'ac') kapat(); return m[1] === 'ac' ? '✨ Konu şekilleri açık: konuşurken kasa sütuna, hava ve deprem dünyaya, ağrı ve egzersiz insan vücuduna dönüşür.' : '✨ Konu şekilleri kapalı.'; }
    if ((m = f.match(/^(?:konusma|kelime) altyazi(?:sini|si|yi)? (ac|kapat)$/))) { S.set('soz', m[1] === 'ac'); if (m[1] !== 'ac') { sozEl.replaceChildren(); document.body.classList.remove('sekilSoz'); } return m[1] === 'ac' ? '💬 Konuşma altyazısı açık: okuduğum kelime ekranda parlar.' : '💬 Konuşma altyazısı kapalı.'; }
    return _lc(t);
  };
  window.jarvisSekil = { renkYenile: () => { if (hedef) RENK = renkler(); }, konu, rakamlar, konusma, canli, canliSon, sinir, kapat, sesDurum, durum: () => ({ evre: [typeof phase === 'string' ? phase : '', !!gorev?.acik, onay, sabit > performance.now()], acik: kat.classList.contains('acik'), sahne: kat.classList.contains('sahne') ? hedef?.ad : '', bas: basEl.textContent, renkler: RENK, adim: hedef?.ad === 'gorev' ? [...new Set(E.filter(c => c && tz[c].length))] : null, rakam: rakEl.dataset.v || '', bag: bag?.ad || '', soz: sozEl.textContent.trim(), simdi: sozEl.querySelector('.s')?.textContent || '', gercek: hedef?.gercek || null, kare, calisiyor: !!raf, kutu: { mx, my, R } }) };
})();
