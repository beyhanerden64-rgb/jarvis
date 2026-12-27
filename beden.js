'use strict';
/* SATÜRN 49.0 — BEDEN ZEKÂSI (HYPER VISION & BODY INTELLIGENCE’ın gerçekten yapılabilen kısmı)
 * Var olanı TEKRAR KURMAZ: elle nokta-işaretli postür + fotoğraf gonyometresi (yeni2), telefon eğimiyle gonyometre (ek27), VKİ ve klinik
 * ölçekler (research2), nesne/yüz/ortam algısı (algi), bölgesel egzersiz programları (yeni). Bunlara EKLENEN:
 *  • MediaPipe Pose (33 nokta, cihazda) ile OTOMATİK nokta bulma — fotoğraf ve canlı kamera; noktalar elle düzeltilebilir
 *  • ön/arka: omuz–pelvis–baş eğimi, gövde yana kayma, diz frontal düzlem açısı (valgus/varus); yan: yaklaşık KVA, baş önde mesafe,
 *    gövde eğimi, diz hiperekstansiyonu, çekül sapmaları; her açı için eklem açısı/ROM
 *  • BELİRSİZLİK MOTORU: (a) nokta görünürlüğü, (b) duyarlılık — her nokta boyun %1’i kadar oynatılınca açının değiştiği aralık (hesaplanır),
 *    (c) canlıda titreşim SS’si, (d) kişisel doğrulama: gonyometre değerinle karşılaştırmaların ortalama hatası (yalnız gerçekten girdiklerin)
 *  • KALİBRASYON: fotoğrafta bilinen uzunluk (örn. A4 = 29,7 cm) iki dokunuşla → cm (yalnız aynı düzlemde, TAHMİN etiketiyle)
 *  • CANLI EGZERSİZ KOÇU (squat, omuz abdüksiyonu): tekrar sayımı + sesli düzeltme; DENGE (tek ayak, 30 sn salınım); YÜRÜYÜŞ (adım/dk)
 *  • ÖLÇÜLEN vücut verisi (mezura/terazi/BİA cihazı) → VKİ, bel/kalça, bel/boy, ABD Donanması yağ % (±~4 puan; Hodgdon & Beckett 1984), YYKİ
 *  • boylamsal takip + karşılaştırma, ÜÇ AYRI BÖLÜMLÜ rapor (ölçülen / hesaplanan tahmin / ölçülemeyen), FİZYOVİTA hasta dosyasına
 *    yalnız fizyoterapist onayıyla kayıt; görüntü cihazda işlenir, SAKLANMAZ, yapay zekâya gönderilmez (yalnız sayılar; hasta baş harfle)
 * YAPILAMAYAN (dürüstçe): fotoğraftan kilo/kas/yağ/su, SMPL-X 3B gövde ağı, OpenSim kas-iskelet benzetimi, LiDAR (web’de yok),
 * Cobb açısı (röntgen gerekir), Q açısı (SIAS/patella noktası yok), ayak kemeri. */
(() => {
  const S = { get: (k, d) => store.get('beden.' + k, d ?? null), set: (k, v) => store.set('beden.' + k, v) };
  const NOW = () => Date.now(), R2D = 180 / Math.PI;
  const guest = () => !!window.jarvisUltra?.guest?.();
  const short = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const nf = (x, d = 1) => (x == null || !isFinite(x)) ? '—' : Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: d });
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const findP = q => (q && typeof findPatient === 'function' ? findPatient(q) : null);
  const nm = p => (typeof aiName === 'function' ? aiName(p) : p.ad);
  const M = () => S.get('olcum', {}) || {}, inc = k => { const m = M(); m[k] = (m[k] || 0) + 1; S.set('olcum', m); };

  /* ================= MOTOR (MediaPipe Pose, cihazda) ================= */
  const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
  const MODEL = { heavy: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task', lite: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', full: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task' };
  const timeout = (p, ms, what) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(Error(what + ' zaman aşımı (internet yavaş olabilir)')), ms))]);
  const ENG = { lm: {}, mode: {}, err: '', fake: null, info: '' };
  async function engine(kind = 'full') {
    if (ENG.fake) return ENG.fake;
    if (ENG.lm[kind]) return ENG.lm[kind];
    try {
      const m = await timeout(import(CDN + '/vision_bundle.mjs'), 40000, 'görüntü motoru'), fs = await m.FilesetResolver.forVisionTasks(CDN + '/wasm');
      const mk = delegate => m.PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MODEL[kind], delegate }, runningMode: 'IMAGE', numPoses: 1, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
      let dlg = 'GPU'; const d = await timeout(mk('GPU').catch(() => { dlg = 'CPU'; return mk('CPU'); }), 60000, 'beden modeli');
      ENG.mode[kind] = 'IMAGE'; ENG.info = `MediaPipe Pose ${kind} · ${dlg}`;
      const setMode = async x => { if (ENG.mode[kind] !== x) { await d.setOptions({ runningMode: x }); ENG.mode[kind] = x; } };
      ENG.lm[kind] = { info: ENG.info, detect: async src => { const vid = src instanceof HTMLVideoElement; await setMode(vid ? 'VIDEO' : 'IMAGE'); const r = vid ? d.detectForVideo(src, performance.now()) : d.detect(src); const L = r?.landmarks?.[0]; return L ? { lm: L.map(p => ({ x: p.x, y: p.y, z: p.z, v: p.visibility ?? 1 })), world: r.worldLandmarks?.[0] || null } : null; } };
      ENG.err = ''; return ENG.lm[kind];
    } catch (e) { ENG.err = e.message; throw Error('Beden modeli yüklenemedi (' + e.message + '). İlk kullanımda ~6–10 MB indirilir; internetini kontrol et.'); }
  }

  /* ================= GEOMETRİ (saf, test edilir) ================= */
  const P = (lm, i, W, H) => lm[i] ? { x: lm[i].x * W, y: lm[i].y * H, v: lm[i].v ?? 1 } : null;
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: Math.min(a.v, b.v) });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function angle3(a, b, c) { const v1 = [a.x - b.x, a.y - b.y], v2 = [c.x - b.x, c.y - b.y]; const n = Math.hypot(...v1) * Math.hypot(...v2); if (!n) return NaN; return Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / n))) * R2D; }
  /* eğim: kişinin SOL noktası (a) aşağıdaysa +; görüntüde y aşağı doğru artar */
  const tilt = (a, b) => Math.atan2(a.y - b.y, Math.abs(a.x - b.x)) * R2D;
  const IDX = { burun: 0, solGoz: 2, sagGoz: 5, solKulak: 7, sagKulak: 8, solOmuz: 11, sagOmuz: 12, solDirsek: 13, sagDirsek: 14, solBilek: 15, sagBilek: 16, solKalca: 23, sagKalca: 24, solDiz: 25, sagDiz: 26, solAyakBilegi: 27, sagAyakBilegi: 28, solTopuk: 29, sagTopuk: 30, solAyakUcu: 31, sagAyakUcu: 32 };
  const EDGES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [29, 31], [27, 31], [28, 30], [30, 32], [28, 32], [7, 11], [8, 12]];
  /* diz frontal düzlem açısı: 180 − kalça-diz-ayak bileği iç açısı; diz orta hatta yakınsa VALGUS, uzaksa VARUS */
  function fppa(hip, knee, ank, midX) {
    const inner = angle3(hip, knee, ank), dev = 180 - inner;
    const xl = hip.x + (ank.x - hip.x) * (knee.y - hip.y) / ((ank.y - hip.y) || 1e-9);
    const medial = Math.abs(knee.x - midX) < Math.abs(xl - midX);
    return { dev, tip: dev < 0.5 ? 'nötr' : medial ? 'valgus' : 'varus' };
  }
  function sideOf(lm) { const s = i => (lm[i]?.v ?? 0); const L = [7, 11, 23, 25, 27].reduce((a, i) => a + s(i), 0), Rr = [8, 12, 24, 26, 28].reduce((a, i) => a + s(i), 0); return L >= Rr ? 'sol' : 'sağ'; }

  /* duruş metrikleri: her biri {k, ad, deger, birim, sinif, aciklama, nokta[]} */
  function metrics(lm, W, H, view = 'ön') {
    const g = i => P(lm, i, W, H), out = [];
    const add = (k, ad, deger, birim, nokta, aciklama, sinif = '2B ölçüm') => out.push({ k, ad, deger, birim, nokta, aciklama, sinif, v: Math.min(...nokta.map(i => lm[i]?.v ?? 0)) });
    if (view === 'ön' || view === 'arka') {
      const sh = tilt(g(11), g(12)), pv = tilt(g(23), g(24)), hd = tilt(g(7), g(8));
      const lr = x => x > 0 ? 'sol aşağıda' : x < 0 ? 'sağ aşağıda' : 'düz';
      add('omuz', 'Omuz eğimi', sh, '°', [11, 12], lr(sh)); add('pelvis', 'Pelvis eğimi (kalça noktaları)', pv, '°', [23, 24], lr(pv)); add('bas', 'Baş yana eğimi (kulaklar)', hd, '°', [7, 8], lr(hd));
      const msh = mid(g(11), g(12)), mhp = mid(g(23), g(24)), sw = dist(g(11), g(12)) || 1;
      const shift = (msh.x - mhp.x) / sw * 100;
      add('kayma', 'Gövde yana kayma (omuz ortası–kalça ortası)', shift, '% omuz gen.', [11, 12, 23, 24], Math.abs(shift) < 3 ? 'ortada' : 'kayma var');
      for (const [ad, h, k, a] of [['sol', 23, 25, 27], ['sağ', 24, 26, 28]]) { const r = fppa(g(h), g(k), g(a), mhp.x); add('fppa_' + ad, `Diz frontal açı (${ad})`, r.dev, '°', [h, k, a], r.tip); }
    } else {
      const s = sideOf(lm), I = s === 'sol' ? { e: 7, sh: 11, h: 23, k: 25, a: 27, f: 31 } : { e: 8, sh: 12, h: 24, k: 26, a: 28, f: 32 };
      const e = g(I.e), sh = g(I.sh), h = g(I.h), k = g(I.k), a = g(I.a), nose = g(0);
      const fwd = Math.sign((nose.x - e.x) || 1); /* yüzün baktığı yön (+x / −x) */
      const kva = Math.atan2(sh.y - e.y, Math.abs(e.x - sh.x)) * R2D;
      add('kva', 'Yaklaşık KVA (kulak–omuz, yatayla)', kva, '°', [I.e, I.sh], 'C7 yerine omuz noktası: klinik KVA normlarıyla birebir karşılaştırılamaz; aynı kişide takip içindir');
      const trunk = dist(sh, h) || 1;
      add('basOnde', 'Baş önde (kulağın omuzun önündeliği)', (e.x - sh.x) * fwd / trunk * 100, '% gövde boyu', [I.e, I.sh, I.h], '+ önde / − geride');
      add('govde', 'Gövde eğimi (kalça→omuz, dikeyle)', Math.atan2((sh.x - h.x) * fwd, h.y - sh.y) * R2D, '°', [I.sh, I.h], '+ öne / − geriye');
      const inner = angle3(h, k, a), xl = h.x + (a.x - h.x) * (k.y - h.y) / ((a.y - h.y) || 1e-9), behind = (k.x - xl) * fwd < 0;
      add('diz', 'Diz (yan): hiperekstansiyon(+)/fleksiyon(−)', behind ? 180 - inner : -(180 - inner), '°', [I.h, I.k, I.a], behind ? 'diz geride (rekurvatum yönü)' : 'diz önde/bükük');
      const bh = Math.abs(a.y - e.y) || 1;
      for (const [nk, n, i] of [['kulak', e, I.e], ['omuz', sh, I.sh], ['kalca', h, I.h], ['diz', k, I.k]]) add('cekul_' + nk, `Çekül: ${nk} (ayak bileğine göre)`, (n.x - a.x) * fwd / bh * 100, '% boy', [i, I.a], '+ önde / − geride');
    }
    return out;
  }
  /* eklem açıları (klinik karşılığa çevrilmiş) */
  const JOINTS = [
    ['Dirsek fleksiyonu (sol)', [11, 13, 15], x => 180 - x], ['Dirsek fleksiyonu (sağ)', [12, 14, 16], x => 180 - x],
    ['Omuz elevasyonu (sol; gövde–kol)', [23, 11, 13], x => x], ['Omuz elevasyonu (sağ; gövde–kol)', [24, 12, 14], x => x],
    ['Kalça fleksiyonu (sol)', [11, 23, 25], x => 180 - x], ['Kalça fleksiyonu (sağ)', [12, 24, 26], x => 180 - x],
    ['Diz fleksiyonu (sol)', [23, 25, 27], x => 180 - x], ['Diz fleksiyonu (sağ)', [24, 26, 28], x => 180 - x],
    ['Ayak bileği (sol; diz–bilek–ayak ucu)', [25, 27, 31], x => x], ['Ayak bileği (sağ)', [26, 28, 32], x => x],
  ];
  function joints(lm, W, H) { return JOINTS.map(([ad, [a, b, c], f]) => ({ ad, deger: f(angle3(P(lm, a, W, H), P(lm, b, W, H), P(lm, c, W, H))), v: Math.min(lm[a]?.v ?? 0, lm[b]?.v ?? 0, lm[c]?.v ?? 0), nokta: [a, b, c] })); }

  /* BELİRSİZLİK: her ilgili nokta, boyun %1’i kadar 8 yöne oynatılır → açının en çok sapması (± derece). Hesaplanır, uydurulmaz. */
  function sensitivity(lm, W, H, view, key, pct = 0.01) {
    const ys = lm.filter(p => (p.v ?? 1) > 0.3).map(p => p.y * H), bodyH = (Math.max(...ys) - Math.min(...ys)) || H;
    const base = metrics(lm, W, H, view).find(m => m.k === key); if (!base || !isFinite(base.deger)) return null;
    let worst = 0; const d = bodyH * pct;
    for (const i of base.nokta) for (let q = 0; q < 8; q++) {
      const ang = q * Math.PI / 4, L2 = lm.map(p => ({ ...p })); L2[i] = { ...L2[i], x: L2[i].x + Math.cos(ang) * d / W, y: L2[i].y + Math.sin(ang) * d / H };
      const m2 = metrics(L2, W, H, view).find(m => m.k === key); if (m2 && isFinite(m2.deger)) worst = Math.max(worst, Math.abs(m2.deger - base.deger));
    }
    return worst;
  }
  const visTag = v => v >= 0.8 ? 'iyi' : v >= 0.5 ? 'orta' : 'ZAYIF';
  /* MODEL KARARLILIĞI (test-zamanı çeşitleme): görüntü ±4° döndürülüp %70 küçültülerek YENİDEN algılanır; noktalar ters dönüşümle asıl
   * görüntüye taşınır ve her ölçüm yeniden hesaplanır → yarı-aralık = ± kararlılık. Gerçek fotoğraf sınamasında (Actions) büyük hata veren
   * ölçümleri bu değer işaretledi; nokta duyarlılığından farklı olarak modelin kendi tutarsızlığını ölçer. */
  async function stability(eng, src, W, H, view, base) {
    const runs = [base]; 
    for (const [deg, sc] of [[4, 1], [-4, 1], [0, 0.7]]) {
      const a = deg / R2D, w = W * sc, h = H * sc, cw = Math.ceil(Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))), ch = Math.ceil(Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)));
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cw, ch); x.translate(cw / 2, ch / 2); x.rotate(a); x.drawImage(src, -w / 2, -h / 2, w, h);
      let r = null; try { r = await eng.detect(cv); } catch {} if (!r) continue;
      const ca = Math.cos(-a), sa = Math.sin(-a);
      runs.push(r.lm.map(p => { const px = p.x * cw - cw / 2, py = p.y * ch - ch / 2; return { ...p, x: ((px * ca - py * sa) / sc + W / 2) / W, y: ((px * sa + py * ca) / sc + H / 2) / H }; }));
    }
    const out = {}; if (runs.length < 3) return out;
    const all = runs.map(L => metrics(L, W, H, view));
    for (const m of all[0]) { const v = all.map(A => A.find(x => x.k === m.k)?.deger).filter(isFinite); if (v.length >= 3) out[m.k] = (Math.max(...v) - Math.min(...v)) / 2; }
    out._n = runs.length; return out;
  }
  const personalErr = () => { const C = S.get('dogrulama', []) || []; if (C.length < 3) return null; const e = C.map(c => Math.abs(c.kamera - c.gonyo)); return { n: C.length, mae: e.reduce((a, b) => a + b, 0) / e.length, max: Math.max(...e) }; };

  /* ================= ÖLÇÜLEN VÜCUT VERİSİ → hesaplanan tahminler ================= */
  function anthro(x) {
    const out = { olculen: [], hesap: [], olculemez: [] }, h = x.boy, w = x.kilo, erkek = x.cins === 'erkek', kadin = x.cins === 'kadın';
    for (const [k, ad, b] of [['boy', 'Boy', 'cm'], ['kilo', 'Kilo (terazi)', 'kg'], ['bel', 'Bel çevresi', 'cm'], ['kalca', 'Kalça çevresi', 'cm'], ['boyun', 'Boyun çevresi', 'cm']]) if (x[k]) out.olculen.push(`${ad}: ${nf(x[k])} ${b}`);
    for (const [k, ad, b] of [['biaYag', 'Yağ (BİA cihazı)', '%'], ['biaKas', 'Kas kütlesi (BİA cihazı)', 'kg'], ['biaSu', 'Vücut suyu (BİA cihazı)', '%']]) if (x[k] != null) out.olculen.push(`${ad}: ${nf(x[k])} ${b} — cihazın kendi tahminidir; su/yemek/egzersize duyarlı`);
    if (h && w) { const bmi = w / (h / 100) ** 2; out.hesap.push({ k: 'vki', ad: 'VKİ', deger: bmi, metin: `VKİ ${nf(bmi)} kg/m² (${bmi < 18.5 ? 'zayıf' : bmi < 25 ? 'normal' : bmi < 30 ? 'fazla kilolu' : 'obez'} — DSÖ; kas kütlesini ayırt etmez)` }); }
    if (x.bel && x.kalca) { const r = x.bel / x.kalca, lim = erkek ? 0.9 : kadin ? 0.85 : null; out.hesap.push({ k: 'bko', ad: 'Bel/kalça', deger: r, metin: `Bel/kalça ${nf(r, 2)}${lim ? (r >= lim ? ` (≥${nf(lim, 2)}: DSÖ’ye göre artmış metabolik risk)` : ` (<${nf(lim, 2)})`) : ' (cinsiyet girilmedi: eşik yorumlanmadı)'}` }); }
    if (x.bel && h) { const r = x.bel / h; out.hesap.push({ k: 'bbo', ad: 'Bel/boy', deger: r, metin: `Bel/boy ${nf(r, 2)} (${r >= 0.5 ? '≥0,5: artmış risk' : '<0,5'})` }); }
    let bf = null;
    if ((erkek && x.bel && x.boyun && h) || (kadin && x.bel && x.kalca && x.boyun && h)) {
      const i = c => c / 2.54; /* formül inç ile */
      bf = erkek ? 86.010 * Math.log10(i(x.bel) - i(x.boyun)) - 70.041 * Math.log10(i(h)) + 36.76 : 163.205 * Math.log10(i(x.bel) + i(x.kalca) - i(x.boyun)) - 97.684 * Math.log10(i(h)) - 78.387;
      out.hesap.push({ k: 'yag', ad: 'Yağ % (ABD Donanması formülü)', deger: bf, metin: `Yağ ≈ %${nf(bf)} (±~4 puan; Hodgdon & Beckett 1984 doğrulamalarında standart hata ~4; zayıflarda fazla, yüksek yağda düşük tahmin eğilimli)` });
      if (w) { const fm = w * bf / 100, ffm = w - fm, ffmi = ffm / (h / 100) ** 2; out.hesap.push({ k: 'yykı', ad: 'Yağsız kütle', deger: ffm, metin: `Yağ kütlesi ≈ ${nf(fm)} kg · yağsız kütle ≈ ${nf(ffm)} kg · YYKİ ≈ ${nf(ffmi)} (tahminden türetildi; hatası yağ % hatasını taşır)` }); }
    } else out.olculemez.push(`Yağ % formülü için gerekli: cinsiyet + boy + bel + boyun${kadin ? ' + kalça' : ' (+ kadında kalça)'}`);
    if (!w) out.olculemez.push('Kilo: yalnız terazi ile — fotoğraftan ölçülemez');
    out.olculemez.push('Kas kütlesi / vücut suyu: fotoğraftan ölçülemez (BİA, DXA gerekir)');
    return { ...out, bf };
  }
  function parseAnthro(t) {
    const f = fold(t), n = re => { const m = f.match(re); return m ? parseFloat(m[1].replace(',', '.')) : undefined; };
    return { boy: n(/boy(?:um)?\s*:?\s*(\d{3}(?:[.,]\d)?)/), kilo: n(/kilo(?:m)?\s*:?\s*(\d{2,3}(?:[.,]\d)?)/), bel: n(/bel\s*:?\s*(\d{2,3}(?:[.,]\d)?)/), kalca: n(/kalca\s*:?\s*(\d{2,3}(?:[.,]\d)?)/), boyun: n(/boyun\s*:?\s*(\d{2}(?:[.,]\d)?)/),
      biaYag: n(/(?:bia\s+)?yag\s*:?\s*%?\s*(\d{1,2}(?:[.,]\d)?)/), biaKas: n(/kas\s*:?\s*(\d{2,3}(?:[.,]\d)?)/), biaSu: n(/su\s*:?\s*%?\s*(\d{2}(?:[.,]\d)?)/),
      cins: /\b(erkek|bay)\b/.test(f) ? 'erkek' : /\b(kadin|bayan)\b/.test(f) ? 'kadın' : undefined };
  }

  /* ================= KAYIT (boylamsal) ================= */
  const kayit = () => S.get('kayit', []) || [];
  function save(rec) { const K = kayit(); K.push({ t: NOW(), ...rec }); S.set('kayit', K.slice(-300)); return K.length; }
  function compare(kim = 'ben', tur) {
    const K = kayit().filter(r => r.kim === kim && (!tur || r.tur === tur)); if (K.length < 2) return `📈 Karşılaştırma için en az 2 kayıt gerekli (şu an ${K.length}).`;
    const [a, b] = K.slice(-2), rows = [];
    for (const [k, v] of Object.entries(b.deger || {})) { const o = a.deger?.[k]; if (typeof v === 'number' && typeof o === 'number') rows.push(`• ${k}: ${nf(o)} → ${nf(v)} (${v - o >= 0 ? '+' : ''}${nf(v - o)})`); }
    return `📈 ${b.tur} karşılaştırma (${new Date(a.t).toLocaleDateString('tr-TR')} → ${new Date(b.t).toLocaleDateString('tr-TR')})\n${rows.join('\n') || 'ortak sayısal alan yok'}\nNot: 2B kamera ölçümlerinde değişim, duyarlılık aralığından (±) küçükse gerçek değişim sayılmaz.`;
  }

  /* ================= RAPOR (3 bölüm) ================= */
  function report(kim = 'ben') {
    const K = kayit().filter(r => r.kim === kim), last = tur => K.filter(r => r.tur === tur).slice(-1)[0];
    const pos = ['postür-ön', 'postür-arka', 'postür-yan'].map(last).filter(Boolean), an = last('vücut'), rom = last('rom');
    const A = [], E = [], X = new Set(['Kilo, kas, yağ ve su oranı fotoğraftan ölçülemez', 'Cobb açısı (skolyoz derecesi) — röntgen gerekir', 'Q açısı — SİAS ve patella merkezi kamera noktası değil', 'Ayak kemeri / pronasyon — ayak tabanı görünmez', 'SMPL-X 3B gövde ağı, OpenSim kas-iskelet benzetimi, LiDAR — bu web uygulamasında yok']);
    if (an) { const r = anthro(an.girdi || {}); A.push(...r.olculen); E.push(...r.hesap.map(h => h.metin)); r.olculemez.forEach(x => X.add(x)); }
    for (const p of pos) A.push(`${p.tur} (${new Date(p.t).toLocaleDateString('tr-TR')}, 2B kamera): ` + (p.ozet || []).map(o => `${o.ad} ${nf(o.deger)}${o.birim}${o.pm != null ? ` ±${nf(o.pm)}` : ''}${o.guvenilmez ? ' (GÜVENİLMEZ)' : ''}`).join(' · '));
    if (rom) A.push(`Eklem açıları (${new Date(rom.t).toLocaleDateString('tr-TR')}, canlı kamera, en büyük/en küçük): ` + Object.entries(rom.deger || {}).slice(0, 8).map(([k, v]) => `${k} ${nf(v, 0)}°`).join(' · '));
    const pe = personalErr();
    return `📋 BEDEN RAPORU — ${kim === 'ben' ? 'Beyhan' : kim}\nA) ÖLÇÜLEN (mezura/terazi/cihaz + 2B kamera ölçümü):\n${A.map(x => '• ' + x).join('\n') || '• kayıt yok'}\nB) HESAPLANAN TAHMİN (formül; hata payıyla):\n${E.map(x => '• ' + x).join('\n') || '• yok (önce “vücut ölçümü: boy … kilo … bel … boyun … erkek/kadın”)'}\nC) ÖLÇÜLEMEYEN / DOĞRULANAMAYAN:\n${[...X].map(x => '• ' + x).join('\n')}\nGüvenilirlik: 2B kamera açıları kameranın kişiye dik ve bel hizasında olmasını varsayar; ± değerleri nokta duyarlılığından hesaplandı.${pe ? ` Kişisel doğrulama: ${pe.n} gonyometre karşılaştırmasında ortalama hata ${nf(pe.mae)}° (en çok ${nf(pe.max)}°).` : ' Kişisel doğrulama yok (“kamera açısı 42 gonyometre 45 diz” ile ekle).'}\nTarama amaçlıdır; klinik muayene ve görüntülemenin yerini tutmaz.`;
  }

  /* ================= GÖRÜNTÜ: parlaklık iyileştirme (geometri DEĞİŞMEZ) ================= */
  function enhanced(img) {
    const W = img.naturalWidth || img.videoWidth || img.width, H = img.naturalHeight || img.videoHeight || img.height;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H);
    let sum = 0, n = 0; try { const d = x.getImageData(0, 0, W, H).data; for (let i = 0; i < d.length; i += 4 * 97) { sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++; } } catch {}
    const lum = n ? sum / n : 128; if (lum >= 70) return { src: c, W, H, lum, fix: false };
    const k = Math.min(2.5, 110 / Math.max(lum, 10)); x.filter = `brightness(${k}) contrast(1.1)`; x.drawImage(img, 0, 0, W, H); x.filter = 'none';
    return { src: c, W, H, lum, fix: true };
  }

  /* ================= ARAYÜZ ================= */
  function draw(cv, lm, W, H, hi = []) {
    const x = cv.getContext('2d'); x.lineWidth = Math.max(2, W / 300);
    for (const [a, b] of EDGES) { if (!lm[a] || !lm[b]) continue; x.strokeStyle = (lm[a].v < 0.5 || lm[b].v < 0.5) ? 'rgba(255,107,107,.8)' : 'rgba(87,211,255,.9)'; x.beginPath(); x.moveTo(lm[a].x * W, lm[a].y * H); x.lineTo(lm[b].x * W, lm[b].y * H); x.stroke(); }
    lm.forEach((p, i) => { if (i < 11 && ![0, 7, 8].includes(i)) return; x.fillStyle = hi.includes(i) ? '#ffb547' : p.v < 0.5 ? '#ff6b6b' : '#9be9ff'; x.beginPath(); x.arc(p.x * W, p.y * H, Math.max(3, W / 160), 0, 7); x.fill(); });
  }
  function panel(start = 'foto') {
    document.querySelector('.bdnov')?.remove();
    const st = { lm: null, W: 0, H: 0, img: null, view: 'ön', cal: null, calPts: [], stream: null, live: false, ex: null, sel: null };
    const box = el('div', { class: 'camera bdnov', style: 'z-index:60;overflow:auto' }), card = el('div', { class: 'sfcard', style: 'width:min(96vw,820px);max-height:94vh;overflow:auto;background:var(--glass-2);border:1px solid var(--line-2);padding:12px' });
    const out = el('pre', { class: 'muted', id: 'bdnOut', style: 'white-space:pre-wrap;font:12.5px var(--f-mono);margin:6px 0' }, 'Fotoğraf: kişi ayakta, tüm vücut kadrajda, kamera bel hizasında ve DİK. Görüntü bu cihazda işlenir, saklanmaz, yapay zekâya gönderilmez.');
    const cv = el('canvas', { id: 'bdnCv', style: 'max-width:100%;max-height:60vh;display:block;margin:0 auto;touch-action:none' });
    const vid = el('video', { playsInline: true, muted: true, autoplay: true, style: 'display:none' });
    const viewSel = el('select', { id: 'bdnView' }, new Option('Önden', 'ön'), new Option('Arkadan', 'arka'), new Option('Yandan', 'yan'));
    const pIn = el('input', { id: 'bdnHasta', placeholder: 'Hasta (kaydetmek için; boşsa kendin)', style: 'min-width:180px' });
    const consent = el('input', { type: 'checkbox', id: 'bdnOnam' });
    const file = el('input', { type: 'file', accept: 'image/*', hidden: true });
    const close = () => { stopLive(); box.remove(); };
    const fit = (W, H) => { cv.width = W; cv.height = H; };
    async function analyzeImage(img) {
      out.textContent = '🔎 Noktalar aranıyor…'; const e = enhanced(img); st.img = img; st.W = e.W; st.H = e.H; fit(e.W, e.H);
      const eng = await engine(S.get('model', 'full')); const r = await eng.detect(e.src); inc('foto');
      cv.getContext('2d').drawImage(img, 0, 0, e.W, e.H);
      if (!r) { st.lm = null; out.textContent = '✗ Kişi bulunamadı. Tüm vücut kadrajda, iyi ışıkta tekrar dene.'; return; }
      st.lm = r.lm; out.textContent = '🔎 Model kararlılığı ölçülüyor (3 ek algılama)…'; st.stab = await stability(eng, e.src, e.W, e.H, st.view, r.lm.map(p => ({ ...p }))); st.stabView = st.view; render(e.fix ? `ℹ Görüntü karanlıktı (ort. parlaklık ${Math.round(e.lum)}): algılama için YALNIZ parlaklık/kontrast artırıldı; geometri değişmedi.` : '');
    }
    function render(extra = '') {
      if (!st.lm) return; const x = cv.getContext('2d'); if (st.img) x.drawImage(st.img, 0, 0, st.W, st.H); draw(cv, st.lm, st.W, st.H, st.sel != null ? [st.sel] : []);
      const ms = metrics(st.lm, st.W, st.H, st.view), js = joints(st.lm, st.W, st.H);
      const stab = st.stabView === st.view ? st.stab || {} : {};
      const rows = ms.map(m => { const pm = sensitivity(st.lm, st.W, st.H, st.view, m.k); m.pm = pm; const k = stab[m.k]; m.kar = k; const bad = k != null && (m.birim === '°' ? k > 2.5 : k > 4); m.guvenilmez = bad || m.v < 0.5; return `• ${m.ad}: ${nf(m.deger)}${m.birim === '°' ? '°' : ' ' + m.birim}${pm != null ? ` ±${nf(pm)}` : ''}${k != null ? ` · kararlılık ±${nf(k)}` : ''} — ${m.aciklama} · görünürlük ${visTag(m.v)}${bad ? ' · ⚠ GÜVENİLMEZ (model tutarsız: noktayı elle düzelt ya da yeniden çek)' : ''}`; });
      st.last = ms;
      out.textContent = `🧍 OTOMATİK DURUŞ (${st.view}, ${ENG.info || 'motor'}) — [2B KAMERA ÖLÇÜMÜ]\n${rows.join('\n')}\nEklem açıları: ${js.filter(j => j.v >= 0.5).map(j => `${j.ad} ${nf(j.deger, 0)}°`).join(' · ') || '—'}\n± = noktaların boyun %1’i kadar oynamasıyla değişebildiği en büyük aralık; kararlılık = görüntü ±4° döndürülüp küçültülerek yeniden algılandığında ölçümün yarı-aralığı (ikisi de hesaplandı).${st.cal ? `\nKalibrasyon: 1 cm = ${nf(st.cal, 2)} piksel (yalnız ölçek; derinlik farkı hatası içerir) · omuz genişliği ≈ ${nf(dist(P(st.lm, 11, st.W, st.H), P(st.lm, 12, st.W, st.H)) / st.cal)} cm [TAHMİN]` : ''}\nYanlış nokta? Noktaya dokun, sonra doğru yere dokun.${extra ? '\n' + extra : ''}`;
    }
    /* elle düzeltme + kalibrasyon dokunuşları */
    cv.addEventListener('pointerdown', ev => {
      if (!st.lm || st.live) return; const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      if (st.calMode) { st.calPts.push({ x: x * st.W, y: y * st.H }); if (st.calPts.length === 2) { const len = parseFloat(String(calLen.value).replace(',', '.')) || 29.7; st.cal = dist(st.calPts[0], st.calPts[1]) / len; st.calMode = false; st.calPts = []; inc('kalibrasyon'); render('📏 Kalibre edildi.'); } else out.textContent = '📏 İkinci uca dokun.'; return; }
      if (st.sel == null) { let best = -1, bd = 1e9; st.lm.forEach((p, i) => { if (i < 11 && ![0, 7, 8].includes(i)) return; const d = Math.hypot((p.x - x) * r.width, (p.y - y) * r.height); if (d < bd) { bd = d; best = i; } }); if (bd < 28) { st.sel = best; render(`✋ Seçildi: ${Object.keys(IDX).find(k => IDX[k] === best) || best} — doğru yere dokun.`); } }
      else { st.lm[st.sel] = { ...st.lm[st.sel], x, y, v: 1, elle: true }; st.sel = null; st.stab = null; inc('elleDuzeltme'); render('✓ Nokta elle düzeltildi (görünürlük “elle” = 1).'); }
    });
    const calLen = el('input', { id: 'bdnCalLen', value: '29,7', style: 'width:60px', title: 'bilinen uzunluk (cm)' });
    file.onchange = () => { const f = file.files[0]; file.value = ''; if (!f) return; const im = new Image(); im.onload = () => analyzeImage(im).catch(e => out.textContent = '⚠ ' + e.message); im.src = URL.createObjectURL(f); };
    viewSel.onchange = () => { st.view = viewSel.value; render(); };
    async function saveIt() {
      if (!st.last) return note('Önce bir analiz yap.');
      const ozet = st.last.map(m => ({ k: m.k, ad: m.ad, deger: +nf(m.deger).replace(',', '.'), birim: m.birim === '°' ? '°' : ' ' + m.birim, pm: m.pm != null ? +m.pm.toFixed(1) : null, kar: m.kar != null ? +m.kar.toFixed(1) : null, guvenilmez: !!m.guvenilmez }));
      const deger = Object.fromEntries(st.last.map(m => [m.k, +m.deger.toFixed(1)]));
      const q = pIn.value.trim(), p = findP(q);
      if (q && !p) return note(`“${q}” adlı hasta bulunamadı.`);
      if (p) {
        if (!consent.checked) return note('Hasta dosyasına kayıt için “hasta onamı alındı” kutusunu işaretle.');
        const ok = await confirmAction(`Fizyoterapist onayı: ${nm(p)} için otomatik postür ölçümü (${st.view}) FİZYOVİTA hasta dosyasına kaydedilsin mi? (Görüntü kaydedilmez, yalnız sayılar.)`);
        if (!ok) return note('Kaydedilmedi.');
        (p.olcumler ||= []).push({ t: NOW(), tur: 'postur', gorunum: st.view, oto: true, rapor: ozet.map(o => `${o.ad}: ${nf(o.deger)}${o.birim}${o.pm != null ? ' ±' + nf(o.pm) : ''}${o.guvenilmez ? ' (GÜVENİLMEZ)' : ''}`).join('\n') }); p.olcumler = p.olcumler.slice(-200); if (typeof savePatients === 'function') savePatients();
        save({ kim: p.ad, tur: 'postür-' + st.view, deger, ozet }); inc('hastaKayit'); note(`✓ ${nm(p)} dosyasına kaydedildi (fizyoterapist onaylı).`);
      } else { save({ kim: 'ben', tur: 'postür-' + st.view, deger, ozet }); note('✓ Kişisel beden kaydına eklendi.'); }
    }
    /* ---------- canlı kamera: eklem açısı / egzersiz koçu / denge / yürüyüş ---------- */
    const exSel = el('select', { id: 'bdnEx' }, new Option('Canlı eklem açısı (ROM)', 'rom'), new Option('Squat koçu', 'squat'), new Option('Omuz abdüksiyonu koçu', 'abd'), new Option('Tek ayak denge (30 sn)', 'denge'), new Option('Yürüyüş (adım/dk, yandan)', 'yuru')); for (const [k, v] of Object.entries(EXTRA)) exSel.append(new Option(v.ad, k));
    let raf = 0, lastSay = 0;
    const say = t => { if (NOW() - lastSay < 3500) return; lastSay = NOW(); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'tr-TR'; speechSynthesis.speak(u); } catch {} };
    function stopLive() { st.live = false; cancelAnimationFrame(raf); try { st.stream?.getTracks().forEach(t => t.stop()); } catch {} st.stream = null; vid.srcObject = null; }
    async function startLive() {
      stopLive(); out.textContent = '🎥 Kamera açılıyor…';
      try { st.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: S.get('kamera', 'user'), width: { ideal: 960 } }, audio: false }); } catch (e) { out.textContent = '✗ Kamera açılamadı: ' + e.message + ' (tarayıcı iznini kontrol et)'; return; }
      vid.srcObject = st.stream; await vid.play().catch(() => {}); const eng = await engine('lite').catch(e => { out.textContent = '⚠ ' + e.message; return null; }); if (!eng) return stopLive();
      st.live = true; st.img = null; const kind = exSel.value; st.ex = EXTRA[kind] ? EXTRA[kind].make() : coach(kind); inc('canli_' + kind);
      const loop = async () => {
        if (!st.live) return;
        if (vid.readyState >= 2) { const W = vid.videoWidth, H = vid.videoHeight; if (cv.width !== W) fit(W, H); const x = cv.getContext('2d'); x.drawImage(vid, 0, 0, W, H); try { const r = await eng.detect(vid); if (r) { draw(cv, r.lm, W, H); const fb = st.ex.step(r.lm, W, H, performance.now()); out.textContent = fb.text; if (fb.say) say(fb.say); } } catch {} }
        raf = requestAnimationFrame(loop);
      };
      loop();
    }
    async function stopAndSave() { const ex = st.ex; stopLive(); if (!ex) return; const s = ex.summary(); out.textContent = s.text; if (s.deger) { save({ kim: findP(pIn.value.trim())?.ad || 'ben', tur: s.tur, deger: s.deger }); } }
    const B = (t, fn, id) => el('button', { type: 'button', class: 'btn', ...(id ? { id } : {}), onclick: fn }, t);
    card.append(el('h4', {}, '🧍 BEDEN ZEKÂSI — otomatik duruş · eklem açısı · egzersiz koçu'),
      el('div', { class: 'row' }, viewSel, B('📷 Fotoğraf seç/çek', () => file.click(), 'bdnFoto'), B('📏 Kalibre et', () => { if (!st.lm) return note('Önce fotoğraf analizi.'); st.calMode = true; st.calPts = []; out.textContent = `📏 Bilinen uzunluğun (${calLen.value} cm) bir ucuna dokun.`; }), calLen, el('span', { class: 'muted' }, 'cm')),
      el('div', { class: 'row' }, exSel, B('🎥 Canlı başlat', startLive, 'bdnLive'), B('⏹ Bitir', stopAndSave, 'bdnStop')),
      el('div', { class: 'row' }, pIn, el('label', { class: 'muted' }, consent, ' hasta onamı alındı'), B('💾 Kaydet', saveIt, 'bdnSave'), B('Kapat', close)), file, vid, cv, out);
    box.append(card); box.onclick = e => { if (e.target === box) close(); }; document.body.append(box);
    if (start === 'canli') setTimeout(startLive, 50);
    window.jarvisBeden._st = st; window.jarvisBeden._analyze = analyzeImage; window.jarvisBeden._render = render;
    return box;
  }

  /* ---------- canlı mantık (saf: kare kare nokta alır; test edilebilir) ---------- */
  const EXTRA = {}; /* beden2 vb. ek koç türleri: { ad, make() → {step, summary} } */
  function coach(kind) {
    const jit = {}, rom = {}, push = (k, v) => { (jit[k] ||= []).push(v); if (jit[k].length > 30) jit[k].shift(); if (isFinite(v)) { const r = rom[k] ||= { min: v, max: v }; r.min = Math.min(r.min, v); r.max = Math.max(r.max, v); } };
    const sd = a => { if (!a || a.length < 5) return null; const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
    let reps = 0, down = false, faults = {}, t0 = null, sway = [], touch = null, steps = 0, sepPrev = 0, sepSign = 0, kmax = 0;
    const fault = (k, msg) => { faults[k] = (faults[k] || 0) + 1; return msg; };
    return {
      step(lm, W, H, t) {
        t0 ??= t; const js = joints(lm, W, H), g = i => P(lm, i, W, H);
        for (const j of js) if (j.v >= 0.5) push(j.ad, j.deger);
        if (kind === 'rom') return { text: '📐 CANLI EKLEM AÇILARI [2B]\n' + js.filter(j => j.v >= 0.5).map(j => `${j.ad}: ${nf(j.deger, 0)}° (en az ${nf(rom[j.ad]?.min, 0)} · en çok ${nf(rom[j.ad]?.max, 0)})${sd(jit[j.ad]) != null ? ` · titreşim SS ${nf(sd(jit[j.ad]))}°` : ''}`).join('\n') };
        if (kind === 'squat') {
          const kL = 180 - angle3(g(23), g(25), g(27)), kR = 180 - angle3(g(24), g(26), g(28)), k = Math.max(kL, kR), midX = mid(g(23), g(24)).x;
          const vL = fppa(g(23), g(25), g(27), midX), vR = fppa(g(24), g(26), g(28), midX), trunk = Math.abs(Math.atan2(mid(g(11), g(12)).x - mid(g(23), g(24)).x, mid(g(23), g(24)).y - mid(g(11), g(12)).y) * R2D);
          let msg = '';
          if (k > 70 && !down) down = true;
          if (down && k < 20) { down = false; reps++; msg = `${reps}`; }
          if (down && ((vL.tip === 'valgus' && vL.dev > 10) || (vR.tip === 'valgus' && vR.dev > 10))) msg = fault('valgus', 'Dizlerini dışarı it, ayak uçlarıyla aynı hizada tut');
          else if (down && trunk > 45) msg = fault('govde', 'Göğsünü dik tut');
          return { say: msg, text: `🏋 SQUAT KOÇU [2B]\nTekrar: ${reps} · diz fleksiyonu ${nf(k, 0)}° · gövde ${nf(trunk, 0)}°\nDiz frontal: sol ${vL.tip} ${nf(vL.dev, 0)}° · sağ ${vR.tip} ${nf(vR.dev, 0)}°\n${msg ? '🔊 ' + msg : ''}\nKamera önden, tüm vücut kadrajda.` };
        }
        if (kind === 'abd') {
          const aL = angle3(g(23), g(11), g(13)), aR = angle3(g(24), g(12), g(14)), a = Math.max(aL, aR), lean = tilt(g(11), g(12));
          let msg = ''; if (a > 140 && !down) { down = true; } if (down && a < 40) { down = false; reps++; msg = `${reps}`; }
          if (a > 60 && Math.abs(lean) > 10) msg = fault('kompansasyon', 'Gövdeni yana eğme, omzunu kulağına çekme');
          return { say: msg, text: `🙆 OMUZ ABDÜKSİYONU [2B]\nTekrar: ${reps} · sol ${nf(aL, 0)}° · sağ ${nf(aR, 0)}° · omuz eğimi ${nf(lean, 0)}°\n${msg ? '🔊 ' + msg : ''}` };
        }
        if (kind === 'denge') {
          const sec = (t - t0) / 1000, h = mid(g(23), g(24)), sw = dist(g(11), g(12)) || 1; sway.push({ x: h.x / sw, y: h.y / sw });
          const both = Math.abs(g(27).y - g(28).y) < sw * 0.12; if (sec > 2 && both && touch == null) touch = sec;
          return { say: sec >= 30 && !this.doneSaid ? (this.doneSaid = true, 'Süre doldu') : '', text: `🦩 TEK AYAK DENGE [2B · TAHMİN]\nSüre ${nf(sec, 0)} / 30 sn · ${touch != null ? `ayak ${nf(touch, 1)}. sn’de yere değdi` : 'ayak havada'}\nKalça salınımı SS: ${nf(sd(sway.map(p => p.x)) * 100)}% omuz genişliği` };
        }
        if (kind === 'yuru') {
          const sep = g(27).x - g(28).x, s = Math.sign(sep); if (s && sepSign && s !== sepSign && Math.abs(sep - sepPrev) > 0) steps++; if (s) sepSign = s; sepPrev = sep;
          const kL = 180 - angle3(g(23), g(25), g(27)), kR = 180 - angle3(g(24), g(26), g(28)); kmax = Math.max(kmax, kL, kR); const min = (t - t0) / 60000;
          return { text: `🚶 YÜRÜYÜŞ [2B · TAHMİN]\nAdım: ${steps} · kadans ${min > 0.1 ? nf(steps / min, 0) : '…'} adım/dk · en büyük diz fleksiyonu ${nf(kmax, 0)}°\nKamera YANDAN; kişi kadrajı boydan geçmeli ya da yürüme bandında.` };
        }
        return { text: '' };
      },
      summary() {
        const deger = {}; for (const [k, r] of Object.entries(rom)) { deger[k + ' en çok'] = +r.max.toFixed(0); deger[k + ' en az'] = +r.min.toFixed(0); }
        const fl = Object.entries(faults).map(([k, n]) => `${k} ${n}`).join(', ');
        if (kind === 'squat' || kind === 'abd') return { tur: 'egzersiz-' + kind, deger: { tekrar: reps, ...Object.fromEntries(Object.entries(faults).map(([k, n]) => ['hata_' + k, n])) }, text: `✓ ${kind === 'squat' ? 'Squat' : 'Omuz abdüksiyonu'}: ${reps} tekrar · düzeltme: ${fl || 'yok'}` };
        if (kind === 'denge') return { tur: 'denge', deger: { sure: +(touch ?? Math.min(30, sway.length / 30)).toFixed(1), salinim: +(sd(sway.map(p => p.x)) * 100 || 0).toFixed(2) }, text: `✓ Denge: ${touch != null ? `ayak ${nf(touch, 1)}. sn’de değdi` : '30 sn tamamlandı'} · salınım SS ${nf(sd(sway.map(p => p.x)) * 100)}% [TAHMİN]` };
        if (kind === 'yuru') return { tur: 'yürüyüş', deger: { adim: steps, dizMax: +kmax.toFixed(0) }, text: `✓ Yürüyüş: ${steps} adım · en büyük diz fleksiyonu ${nf(kmax, 0)}° [TAHMİN]` };
        return { tur: 'rom', deger, text: '✓ Canlı eklem açıları kaydedildi:\n' + Object.entries(rom).map(([k, r]) => `• ${k}: ${nf(r.min, 0)}°–${nf(r.max, 0)}°`).join('\n') };
      },
      _state: () => ({ reps, faults, steps, touch }),
    };
  }

  /* ================= 45 MADDELİK DÜRÜST HARİTA ================= */
  const MAP45 = [
    ['Nesne tanıma', 'v', 'algi: “ne görüyorsun” (EfficientDet, cihazda)'], ['Malzeme tanıma', 'k', 'yalnız yapay zekâ görsel yorumu; ölçüm değil'], ['3B yeniden yapılandırma', 'x', 'tek kamerayla güvenilir metrik 3B yok'], ['Metrik derinlik', 'x', 'LiDAR/derinlik sensörü web’e açık değil'],
    ['Görsel arama', 'k', 'görsel → yapay zekâ yorumu + web araması (kesin eşleşme değil)'], ['OCR', 'v', 'mevcut belge/metin okuma'], ['Mikro detay', 'k', 'yakın çekim + yapay zekâ yorumu'], ['Nesne takibi', 'v', 'algi canlı mod'], ['Mekânsal algı', 'k', 'algi oda tarama (yaklaşık)'],
    ['Tüm vücut poz (33 nokta)', 'v', 'beden: MediaPipe Pose, fotoğraf + canlı'], ['3B gövde ağı (SMPL-X)', 'x', 'model ve lisans web uygulamasına uygun değil'], ['Postür ön/arka/yan', 'v', 'beden: otomatik + elle düzeltme; yeni2: elle'], ['Omurga hizası', 'k', 'yalnız yüzey göstergeleri (omuz/pelvis/gövde kayması); Cobb açısı röntgen ister'],
    ['Omuz simetrisi', 'v', 'omuz eğimi ± duyarlılıkla'], ['Pelvis hizası', 'v', 'kalça noktaları (SİAS değil) — yaklaşık'], ['Diz valgus/varus', 'v', 'frontal düzlem diz açısı (FPPA)'], ['Ayak analizi', 'x', 'ayak tabanı/kemer kamerada ölçülemez'],
    ['Eklem açısı / ROM', 'v', 'canlı en az/en çok + titreşim; ek27 telefon eğimi; yeni2 fotoğraf'], ['Yürüyüş analizi', 'k', 'adım sayısı/kadans ve diz fleksiyonu (2B tahmin)'], ['Denge', 'k', 'tek ayak süresi + kalça salınımı (2B tahmin)'], ['Hareket kalitesi', 'k', 'squat/abdüksiyon kompansasyon uyarıları'],
    ['OpenSim', 'x', 'masaüstü kas-iskelet benzetimi; tarayıcıda yok'], ['Canlı sesli egzersiz düzeltme', 'v', 'squat + omuz abdüksiyonu koçu, tekrar sayımı'], ['Boylamsal takip', 'v', '“beden karşılaştır”'],
    ['Antropometri', 'v', 'mezura ölçüleri girilir'], ['Teraziden kilo', 'k', 'terazi değeri girilir (fotoğraftan kilo ÖLÇÜLEMEZ)'], ['VKİ', 'v', 'ölçülen boy/kilodan'], ['Vücut yağ % (hata payıyla)', 'k', 'ABD Donanması formülü ±~4 puan; fotoğraftan değil'],
    ['Kas kütlesi / BİA', 'k', 'BİA cihaz değeri girilir, “cihaz tahmini” etiketiyle'], ['Vücut suyu', 'k', 'yalnız BİA cihaz değeri'], ['Vücut oranları', 'k', 'kalibrasyonla segment uzunluğu (aynı düzlem, tahmin)'], ['Bel/kalça, bel/boy', 'v', 'ölçülen çevrelerden'],
    ['Kas simetrisi', 'x', 'kas hacmi kamerayla ölçülemez'], ['Dijital beden ikizi', 'k', 'sayısal kayıt + zaman serisi; 3B ikiz değil'], ['Otomatik görüntü hattı', 'v', 'fotoğraf → nokta → ölçüm → rapor'], ['Anatomiyi bozmayan iyileştirme', 'v', 'yalnız parlaklık/kontrast; geometri değişmez'],
    ['Kalibrasyon', 'v', 'bilinen uzunluk (A4 29,7 cm) iki dokunuş'], ['Sensör füzyonu', 'k', 'kamera + telefon eğimi (ek27) ayrı ölçer; birleşik füzyon yok'], ['Gerçek zamanlı kaplama', 'v', 'iskelet + açı kaplaması'], ['Bilimsel doğrulama', 'k', 'gonyometre karşılaştırma kaydı → kişisel hata; dış klinik doğrulama yok'],
    ['Belirsizlik motoru', 'v', 'görünürlük + duyarlılık ± + titreşim + kişisel hata'], ['Otomatik klinik rapor', 'v', '“beden raporu”: ölçülen / tahmin / ölçülemeyen'], ['Fizyovita entegrasyonu', 'v', 'hasta dosyasına yalnız fizyoterapist onayı + hasta onamıyla'], ['Gizlilik', 'v', 'görüntü cihazda; saklanmaz; yapay zekâya gitmez'], ['Tek fotoğraftan kilo/kas/yağ/su', 'x', 'bilimsel olarak ölçülemez — yapılmadı'],
  ];
  const mapText = () => { const c = k => MAP45.filter(x => x[1] === k).length; return `🧍 HYPER VISION & BEDEN ZEKÂSI — 45 madde (dürüst durum)\n✓ çalışıyor ${c('v')} · ◐ sınırlı/tahmin ${c('k')} · ✗ mümkün değil ${c('x')}\n` + MAP45.map((x, i) => `${i + 1}. ${{ v: '✓', k: '◐', x: '✗' }[x[1]]} ${x[0]} — ${x[2]}`).join('\n'); };

  /* ================= ÖZ-SINAMA (bilinen geometriyle) ================= */
  function synth(o = {}) { /* önden duran kişi: kişinin solu görüntünün sağında */
    const L = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, v: 0.99 })), s = (i, x, y) => { L[i] = { x, y, v: 0.99 }; };
    const sh = o.omuz || 0, d = Math.tan(sh / R2D) * 0.2; /* omuz eğimi derecesi */
    s(0, 0.5, 0.12); s(7, 0.55, 0.12); s(8, 0.45, 0.12); s(2, 0.52, 0.11); s(5, 0.48, 0.11);
    s(11, 0.6, 0.25 + d / 2); s(12, 0.4, 0.25 - d / 2); s(13, 0.63, 0.4); s(14, 0.37, 0.4); s(15, 0.64, 0.52); s(16, 0.36, 0.52);
    s(23, 0.56, 0.52); s(24, 0.44, 0.52); const kv = o.valgus || 0; s(25, 0.56 - kv, 0.72); s(26, 0.44 + kv, 0.72); s(27, 0.56, 0.92); s(28, 0.44, 0.92);
    s(29, 0.56, 0.94); s(30, 0.44, 0.94); s(31, 0.57, 0.96); s(32, 0.43, 0.96); return L;
  }
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('açı: 90° ve 180°', () => { const a = angle3({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 }), b = angle3({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }); return { ok: Math.abs(a - 90) < 1e-6 && Math.abs(b - 180) < 1e-6, k: `${nf(a)}° · ${nf(b)}°` }; });
    await T('bilinen 8° omuz eğimi geri ölçülür', () => { const m = metrics(synth({ omuz: 8 }), 1000, 1000, 'ön').find(x => x.k === 'omuz'); return { ok: Math.abs(m.deger - 8) < 0.2 && /sol aşağıda/.test(m.aciklama), k: `${nf(m.deger, 2)}° ${m.aciklama}` }; });
    await T('valgus/varus yönü doğru', () => { const v = metrics(synth({ valgus: 0.03 }), 1000, 1000, 'ön').find(x => x.k === 'fppa_sol'), w = metrics(synth({ valgus: -0.03 }), 1000, 1000, 'ön').find(x => x.k === 'fppa_sol'); return { ok: v.aciklama === 'valgus' && w.aciklama === 'varus' && v.deger > 5, k: `${v.aciklama} ${nf(v.deger)}° · ${w.aciklama} ${nf(w.deger)}°` }; });
    await T('belirsizlik: duyarlılık hesaplanır', () => { const pm = sensitivity(synth({ omuz: 5 }), 1000, 1000, 'ön', 'omuz'); return { ok: pm > 0.5 && pm < 10, k: `omuz ±${nf(pm)}°` }; });
    await T('ABD Donanması yağ % (erkek: 178/92/39 → ~%22)', () => { const r = anthro({ boy: 178, kilo: 80, bel: 92, boyun: 39, cins: 'erkek' }); return { ok: r.bf > 18 && r.bf < 26 && r.hesap.some(h => h.k === 'vki'), k: `%${nf(r.bf)} · ${r.hesap.length} hesap` }; });
    await T('ölçülemeyen değer uydurulmaz', () => { const r = anthro({ boy: 170 }); return { ok: r.bf == null && r.olculemez.some(x => /Kilo/.test(x)) && !r.hesap.some(h => h.k === 'yag'), k: r.olculemez.length + ' ölçülemez' }; });
    await T('squat koçu tekrar sayar', () => { const c = coach('squat'); const st = (deg, t) => { const L = synth(), a = deg / R2D; L[23] = { x: 0.56 + 0.2 * Math.sin(a), y: 0.72 - 0.2 * Math.cos(a), v: .99 }; L[24] = { x: 0.44 - 0.2 * Math.sin(a), y: 0.72 - 0.2 * Math.cos(a), v: .99 }; L[27] = { x: 0.56, y: 0.92, v: .99 }; L[28] = { x: 0.44, y: 0.92, v: .99 }; L[25] = { x: 0.56, y: 0.72, v: .99 }; L[26] = { x: 0.44, y: 0.72, v: .99 }; return c.step(L, 1000, 1000, t); }; let t = 0; for (let r = 0; r < 3; r++) { st(5, t += 100); st(95, t += 100); st(95, t += 100); st(5, t += 100); } return { ok: c._state().reps === 3, k: c._state().reps + ' tekrar' }; });
    await T('45 madde haritası', () => ({ ok: MAP45.length === 45, k: mapText().split('\n')[1] }));
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🧍 BEDEN ZEKÂSI TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= araçlar + komutlar ================= */
  TOOLS.beden_analizi = { d: 'beden_analizi|foto veya canli — otomatik duruş (postür) analizi, canlı eklem açısı, egzersiz koçu, denge, yürüyüş panelini açar (görüntü cihazda işlenir)', run: ([k]) => { panel(/canl/i.test(k || '') ? 'canli' : 'foto'); return 'Beden zekâsı paneli açıldı.'; } };
  TOOLS.vucut_olcumu = { d: 'vucut_olcumu|boy 178 kilo 80 bel 92 kalça 100 boyun 39 erkek — ölçülen değerlerden VKİ, bel/kalça, bel/boy, yağ % (formül, hata payıyla)', run: ([t]) => { const x = parseAnthro(t || ''); const r = anthro(x); return [...r.olculen, ...r.hesap.map(h => h.metin), ...r.olculemez.map(o => 'ölçülemez: ' + o)].join('\n'); } };
  TOOLS.beden_raporu = { d: 'beden_raporu|hasta adı (boş: kendin) — ölçülen / tahmin / ölçülemeyen ayrımlı beden raporu', run: ([q]) => { const p = findP(q); return report(p ? p.ad : 'ben'); } };
  TOOL_GROUPS.push([/duruş|durus|postür|postur|beden|vücut|vucut|squat|egzersiz koç|eklem açısı|rom|yağ oran|yag oran|bel çevre|denge|yürüyüş|yuruyus/i, /^(beden_analizi|vucut_olcumu|beden_raporu)$/]);
  const _tp = toolsPrompt; toolsPrompt = () => _tp() + '\nBEDEN: kamerayla otomatik duruş/eklem açısı/egzersiz koçu → beden_analizi; ölçülen boy/kilo/çevre → vucut_olcumu; rapor → beden_raporu. Fotoğraftan kilo/kas/yağ/su ÖLÇÜLEMEZ, asla tahmin uydurma.';

  /* yeni2’nin elle postür panelinde “otomatik” kısayolu (var olanı yeniden kurmadan bağlar) */
  new MutationObserver(() => { const c = document.querySelector('.satov .sfcard'); if (c && /Postür analizi/.test(c.querySelector('h4')?.textContent || '') && !c.querySelector('.bdnLink')) c.querySelector('.row')?.append(el('button', { type: 'button', class: 'btn bdnLink', onclick: () => { document.querySelector('.satov')?.remove(); panel('foto'); } }, '🤖 Otomatik nokta bul')); }).observe(document.body, { childList: true });

  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, '').replace(/[?!.]+$/, ''), f = fold(raw); let m;
    if (/^(beden analizi|beden zekasi|otomatik durus analizi|otomatik postur analizi|kamerayla durus analizi|vucut analizi)$/.test(f)) { panel('foto'); return '🧍 Beden zekâsı açıldı: “📷 Fotoğraf” ile otomatik duruş, “🎥 Canlı” ile eklem açısı/egzersiz koçu.'; }
    if (/^(canli eklem acisi|kamerayla eklem acisi|egzersiz kocu|squat kocu|omuz kocu|kamerayla denge testi|yuruyus analizi)$/.test(f)) { const b = panel('foto'); const s = b.querySelector('#bdnEx'); s.value = /squat/.test(f) ? 'squat' : /omuz/.test(f) ? 'abd' : /denge/.test(f) ? 'denge' : /yuruyus/.test(f) ? 'yuru' : /egzersiz/.test(f) ? 'squat' : 'rom'; return `🎥 ${s.selectedOptions[0].text} hazır — “🎥 Canlı başlat”a dokun (kamera izni gerekir).`; }
    if ((m = f.match(/^vucut olcumu\s*:?\s*(.+)$/)) || (/\bboy\s*\d{3}/.test(f) && /\b(bel|kilo|boyun)\s*\d/.test(f) && /^(olcum|olculerim|vucut)/.test(f))) {
      const x = parseAnthro(m ? m[1] : f); if (!x.boy && !x.kilo && !x.bel) return '⚖ Örnek: “vücut ölçümü: boy 178 kilo 80 bel 92 kalça 100 boyun 39 erkek” (BİA cihazın varsa: “… bia yağ 22 kas 35 su 55”).';
      const r = anthro(x); save({ kim: 'ben', tur: 'vücut', girdi: x, deger: Object.fromEntries([...r.hesap.map(h => [h.k, +h.deger.toFixed(2)]), ...['boy', 'kilo', 'bel', 'kalca', 'boyun'].filter(k => x[k]).map(k => [k, x[k]])]) }); inc('vucut');
      return `⚖ VÜCUT ÖLÇÜMÜ\nÖLÇÜLEN:\n${r.olculen.map(x => '• ' + x).join('\n')}\nHESAPLANAN TAHMİN:\n${r.hesap.map(h => '• ' + h.metin).join('\n') || '• yok'}\nÖLÇÜLEMEZ:\n${r.olculemez.map(x => '• ' + x).join('\n')}`;
    }
    if ((m = f.match(/^beden raporu\s*(.*)$/))) { const p = findP(m[1]); if (m[1] && !p) return `“${m[1]}” adlı hasta bulunamadı.`; return report(p ? p.ad : 'ben'); }
    if ((m = f.match(/^beden karsilastir\s*(.*)$/))) { const p = findP(m[1]); return compare(p ? p.ad : 'ben'); }
    if ((m = f.match(/^kamera acisi\s*(\d+(?:[.,]\d)?)\s*(?:derece)?\s*gonyometre\s*(\d+(?:[.,]\d)?)\s*(.*)$/))) { const C = S.get('dogrulama', []) || []; C.push({ t: NOW(), kamera: parseFloat(m[1].replace(',', '.')), gonyo: parseFloat(m[2].replace(',', '.')), eklem: m[3] || '' }); S.set('dogrulama', C.slice(-100)); const pe = personalErr(); return `✓ Doğrulama kaydı eklendi (${C.length}).${pe ? ` Kişisel ortalama hata: ${nf(pe.mae)}° (en çok ${nf(pe.max)}°, ${pe.n} karşılaştırma).` : ' En az 3 karşılaştırmada ortalama hata gösterilir.'}`; }
    if (/^(beden zekasi durumu|hyper vision durumu|hyper vision|beden zekasi haritasi)$/.test(f)) return mapText();
    if (/^(beden zekasi testi|beden testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧍 Sınanıyor…');
    return _lc(t0);
  };

  window.jarvisBeden = { EXTRA, S, panel, stability, metrics, joints, angle3, fppa, tilt, sensitivity, anthro, parseAnthro, coach, report, compare, save, kayit, mapText, MAP45, selfTest, synth, engine, IDX, _setEngine: f => { ENG.fake = f; }, info: () => ({ motor: ENG.info, hata: ENG.err }) };
})();
