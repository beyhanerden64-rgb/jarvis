'use strict';
/* SATÜRN 52.65 — PRISM EKLEM MOTORU: model gerçek eklem merkezleri etrafında hareket eder (kemik katı, kas/deri/bağ birlikte bükülür).
 * Eklem merkezleri BodyParts3D kemiklerinden hesaplanır: femur ve humerus başına küre oturtma (yarıçap ≈22,8 / 21,2 mm, uyum hatası <0,7 mm), diz/dirsek distal uç, omurga disk merkezleri.
 * Bükme: çift-kuaterniyon karışımı (180°’de büzülme yapmaz). Skapulohumeral ritim ≈2:1 (30°’den sonra). Kas boyu değişimi model geometrisinden TAHMİNDİR; kuvvet/EMG ölçümü değildir.
 * Kaslar kaynak modelde yalnız SAĞ tarafta var; solda kemik + deri hareket eder. Parmak kemikleri modelde yok. */
(() => {
  const AN = () => window.jarvisAnatomi; if (!AN()) return;
  const A = () => AN().A, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180, PN = () => performance.now();
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/[’'.,!?]/g, ' ').replace(/\s+/g, ' ').trim();

  /* ---------- 1 · SERBESTLİK DERECELERİ: + ve − yön, normal açıklık (AAOS ortalamaları; kaynaklar arası ±5–10° fark) ---------- */
  const DOF = {
    omuz: { fe: ['fleksiyon', 180, 'ekstansiyon', 60], ab: ['abdüksiyon', 180, 'addüksiyon', 30], ro: ['iç rotasyon', 70, 'dış rotasyon', 90] },
    dirsek: { fe: ['fleksiyon', 150, '', 0] }, onkol: { ro: ['pronasyon', 80, 'supinasyon', 80] }, elbilegi: { fe: ['fleksiyon', 80, 'ekstansiyon', 70] },
    kalca: { fe: ['fleksiyon', 120, 'ekstansiyon', 30], ab: ['abdüksiyon', 45, 'addüksiyon', 30], ro: ['iç rotasyon', 45, 'dış rotasyon', 45] },
    diz: { fe: ['fleksiyon', 135, '', 0] }, ayak: { fe: ['dorsifleksiyon', 20, 'plantar fleksiyon', 50], ro: ['inversiyon', 35, 'eversiyon', 15] },
    boyun: { fe: ['fleksiyon', 45, 'ekstansiyon', 45], ab: ['sağa eğilme', 45, 'sola eğilme', 45], ro: ['sağa rotasyon', 80, 'sola rotasyon', 80] },
    govde: { fe: ['fleksiyon', 80, 'ekstansiyon', 25], ab: ['sağa eğilme', 35, 'sola eğilme', 35], ro: ['sağa rotasyon', 30, 'sola rotasyon', 30] },
  };
  const AD = { omuz: 'Omuz', dirsek: 'Dirsek', onkol: 'Ön kol', elbilegi: 'El bileği', kalca: 'Kalça', diz: 'Diz', ayak: 'Ayak bileği', boyun: 'Boyun', govde: 'Gövde (bel)' };
  const ORTA = j => j === 'boyun' || j === 'govde';
  const poz = {}; const key = (j, d, s) => ORTA(j) ? `${j}|${d}` : `${j}|${d}|${s}`;
  const DINLENME = { onkol: -80 }; // anatomik duruş = tam supinasyon
  const get = (j, d, s) => poz[key(j, d, s)] ?? (d === 'ro' ? DINLENME[j] ?? 0 : 0);

  /* ---------- 2 · MATEMATİK (kuaterniyon + öteleme çerçevesi) ---------- */
  const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qv = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
  const eks = (ax, deg) => { const h = deg * RAD / 2, s = Math.sin(h), n = Math.hypot(...ax) || 1; return [ax[0] / n * s, ax[1] / n * s, ax[2] / n * s, Math.cos(h)]; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const BIRIM = { q: [0, 0, 0, 1], t: [0, 0, 0] };
  const etraf = (p, q) => ({ q, t: sub(p, qv(q, p)) }); // p etrafında dönme
  const carp = (a, b) => ({ q: qm(a.q, b.q), t: add(qv(a.q, b.t), a.t) });
  const uyg = (F, v) => add(qv(F.q, v), F.t);

  /* ---------- 3 · KEMİK → ÇERÇEVE ve AĞIRLIKLAR ---------- */
  const NECK = ['seventh', 'sixth', 'fifth', 'fourth', 'third'], BEL = ['fifth', 'fourth', 'third', 'second', 'first'];
  let R = null; // kurulu iskelet (loadAssets sonrası bir kez)
  const verts = P => { const p = P.pos0, o = P.c, n = p.length / 3, r = new Array(n); for (let i = 0; i < n; i++) r[i] = [p[i * 3] + o[0], p[i * 3 + 1] + o[1], p[i * 3 + 2] + o[2]]; return r; };
  function kureOturt(P, yon) { // baş merkezine yinelemeli en küçük kareler küresi (metre)
    const ym = Math.max(...P.map(p => p[1])), uc = P.filter(p => p[1] > ym - 0.06).reduce((a, p) => p[0] * yon > a[0] * yon ? p : a); let c = [uc[0] - yon * 0.022, uc[1], uc[2]], Rr = 0.024, hata = 1;
    for (let k = 0; k < 30; k++) {
      const S = P.filter(p => { const d = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]); return Math.abs(d - Rr) < Rr * 0.22 && (p[0] - c[0]) * yon > -Rr * 0.35 && p[1] > c[1] - Rr * 0.6; }); if (S.length < 15) break;
      const M = [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0]); for (const [x, y, z] of S) { const r = [2 * x, 2 * y, 2 * z, 1], d = x * x + y * y + z * z; for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) M[i][j] += r[i] * r[j]; M[i][4] += r[i] * d; } }
      for (let i = 0; i < 4; i++) { let m = i; for (let j = i; j < 4; j++) if (Math.abs(M[j][i]) > Math.abs(M[m][i])) m = j; [M[i], M[m]] = [M[m], M[i]]; for (let j = 0; j < 4; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let l = i; l < 5; l++) M[j][l] -= f * M[i][l]; } }
      const s = M.map((r, i) => r[4] / r[i]); c = s.slice(0, 3); Rr = clamp(Math.sqrt(s[3] + c[0] ** 2 + c[1] ** 2 + c[2] ** 2), 0.017, 0.032); hata = S.reduce((a, p) => a + Math.abs(Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - Rr), 0) / S.length;
    } return { c, R: Rr, hata };
  }
  const kutu = P => [0, 1, 2].map(k => { let a = 1e9, b = -1e9; for (const p of P) { if (p[k] < a) a = p[k]; if (p[k] > b) b = p[k]; } return (a + b) / 2; });
  function kemikCer(b, s) { // kemik parçası → çerçeve adı
    const Y = s === 'L' ? 'L' : 'R';
    if (/^(femur)$/.test(b)) return 'uyluk' + Y; if (b === 'patella') return 'patella' + Y; if (/^(tibia|fibula)$/.test(b)) return 'baldir' + Y;
    if (/talus|calcaneus|navicular|cuneiform|cuboid|metatarsal/.test(b)) return 'ayak' + Y; if (b === 'humerus') return 'kol' + Y; if (b === 'ulna') return 'ulna' + Y; if (b === 'radius') return 'radius' + Y;
    if (/scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate|metacarpal/.test(b)) return 'el' + Y; if (b === 'scapula') return 'skap' + Y; if (b === 'clavicle') return 'klav' + Y;
    if (/hip bone|sacrum/.test(b)) return 'b0'; let m; if ((m = b.match(/^(\w+) lumbar vertebra$/))) return 'b' + (BEL.indexOf(m[1]) + 1); if ((m = b.match(/^(\w+) cervical vertebra$/))) return 'n' + (NECK.indexOf(m[1]) + 1);
    if (b === 'axis') return 'n6'; if (b === 'atlas') return 'n7'; if (/frontal|occipital|sphenoid|mandible|temporal|parietal|zygomatic|maxilla/.test(b)) return 'n7';
    return 'b5'; // göğüs kafesi, torakal omurlar, sternum
  }
  function kur() {
    const a = A(); if (R && R.geo === a.geo) return R;
    const G = a.geo.map(g => ({ id: g.p.id, k: g.p.k, s: g.p.s, ad: g.p.ad, base: a.parts.find(P => P.id === g.p.id)?.base || fold(g.p.ad), c: g.c, pos0: new Float32Array(g.pos) }));
    const bul = (b, s) => G.find(g => g.base === b && (!s || g.s === s)), J = {}, olc = {};
    for (const [s, y] of [['R', 1], ['L', -1]]) {
      const fem = verts(bul('femur', s)), hum = verts(bul('humerus', s)), cl = verts(bul('clavicle', s)), dip = (P, h) => { const mi = Math.min(...P.map(p => p[1])); return P.filter(p => p[1] < mi + h); }, uc = (P, f) => { const S = [...P].sort((p, q) => (p[0] - q[0]) * f); return kutu(S.slice(0, Math.ceil(S.length * 0.06))); };
      const kf = kureOturt(fem, y), kh = kureOturt(hum, y); olc['femur' + s] = kf; olc['humerus' + s] = kh;
      const ra = verts(bul('radius', s)), ul = verts(bul('ulna', s)), ymx = P => Math.max(...P.map(p => p[1])), ust = (P, h) => { const m = ymx(P); return P.filter(p => p[1] > m - h); };
      J['kalca' + s] = kf.c; J['omuz' + s] = kh.c; J['diz' + s] = kutu(dip(fem, 0.045)); J['dirsek' + s] = kutu(dip(hum, 0.025)); J['ayak' + s] = kutu(verts(bul('talus', s))); J['bilek' + s] = kutu([...verts(bul('lunate', s)), ...verts(bul('scaphoid', s))]);
      J['sc' + s] = uc(cl, -y); J['ac' + s] = uc(cl, y); J['rbas' + s] = kutu(ust(ra, 0.012)); J['ualt' + s] = kutu(dip(ul, 0.012));
    }
    const disk = n => kutu(verts(bul(`intervertebral disk of ${n}`))); J.bel = BEL.map(n => disk(n + ' lumbar vertebra')); J.boyun = [...NECK.map(n => disk(n + ' cervical vertebra')), disk('axis'), kutu(verts(bul('atlas')))];
    J.boyun.push(add(J.boyun[6], [0, 0.012, 0])); J.boyun.splice(6, 1); // C1 düzeyi: atlas üstü
    // yumuşak doku: en yakın kemik kümelerine uzaklıkla ağırlık
    const KUME = {}; for (const g of G) if (g.k === 'kemik') { const f = kemikCer(g.base, g.s), grp = /^b\d/.test(f) ? 'govde' : f === 'n7' && g.base !== 'atlas' ? 'n7' : /^n/.test(f) ? 'govde' : f; (KUME[grp] ||= []).push(...verts(g)); }
    for (const k in KUME) { const n = KUME[k].length, hedef = k === 'govde' ? 800 : 220, adim = Math.max(1, Math.floor(n / hedef)); KUME[k] = KUME[k].filter((_, i) => i % adim === 0); }
    const YUK = [J.bel[0][1] - 0.025, ...J.bel.map((p, i) => i < 4 ? (p[1] + J.bel[i + 1][1]) / 2 : p[1] + 0.018)], NYUK = [J.boyun[0][1] - 0.02, ...J.boyun.map((p, i) => i < 6 ? (p[1] + J.boyun[i + 1][1]) / 2 : p[1])];
    const govdeW = (y, out, w) => { // yüksekliğe göre omurga çerçevesi: b0…b5 (=toraks) ve n1…n7
      const T = y < NYUK[0] ? YUK : NYUK, on = T === YUK ? 'b' : 'n'; let i = T.findIndex(h => h > y); if (i === 0) { out.push([T === YUK ? 'b0' : 'b5', w]); return; } if (i < 0) { out.push([T === YUK ? 'b5' : 'n7', w]); return; }
      const u = (y - T[i - 1]) / (T[i] - T[i - 1]), ad = j => on === 'n' && j === 0 ? 'b5' : on + j; out.push([ad(i - 1), w * (1 - u)], [ad(i), w * u]); };
    const CER = ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', ...['R', 'L'].flatMap(s => ['klav', 'skap', 'kol', 'ulna', 'radius', 'el', 'uyluk', 'patella', 'baldir', 'ayak'].map(x => x + s))], IX = Object.fromEntries(CER.map((c, i) => [c, i]));
    const grid = Object.fromEntries(Object.entries(KUME).map(([k, L]) => [k, Float32Array.from(L.flat())]));
    let yI = 0; const yakin = (F, x, y, z) => { let b = 1e9; for (let i = 0; i < F.length; i += 3) { const d = (F[i] - x) ** 2 + (F[i + 1] - y) ** 2 + (F[i + 2] - z) ** 2; if (d < b) { b = d; yI = i; } } return b; };
    let yuz = 1; /* deri yüzeyinin yönü modele göre ters olabilir: gövde ortasından dışa bakışla ölç */
    { const g = G.find(q => q.k === 'deri'), P = g && a.parts.find(q => q.id === g.id), nn = P && (P._n0 || P.mesh.geometry.attributes.normal.array); if (nn) { let t = 0; for (let i = 0; i < nn.length; i += 3) { const x = g.pos0[i] + g.c[0], y = g.pos0[i + 1] + g.c[1], z = g.pos0[i + 2] + g.c[2]; if (y > 1.0 && y < 1.25 && Math.abs(x) < 0.17) t += Math.sign(x * nn[i] + (z - 0.1) * nn[i + 2]); } yuz = t < 0 ? -1 : 1; } }
    for (const g of G) {
      const n = g.pos0.length / 3; g.wi = new Uint8Array(n * 4); g.ww = new Float32Array(n * 4);
      if (g.k === 'kemik') { const f = IX[kemikCer(g.base, g.s)]; g.kati = f; for (let i = 0; i < n; i++) { g.wi[i * 4] = f; g.ww[i * 4] = 1; } continue; }
      const bas = g.k === 'sinir' || /eyeball/.test(g.base), ic = g.k === 'organ' || g.k === 'damar', deri = g.k === 'deri', nrm = deri ? a.parts.find(P => P.id === g.id)?._n0 || a.parts.find(P => P.id === g.id)?.mesh.geometry.attributes.normal.array : null;
      for (let i = 0; i < n; i++) {
        const x = g.pos0[i * 3] + g.c[0], y = g.pos0[i * 3 + 1] + g.c[1], z = g.pos0[i * 3 + 2] + g.c[2]; let L = [];
        if (bas) L = [['n7', 1]]; else if (ic) govdeW(y, L, 1);
        else { const yan = g.s === 'R' ? 'R' : g.s === 'L' ? 'L' : x < 0 ? 'R' : 'L', S = []; for (const k in grid) { if (/[RL]$/.test(k) && !k.endsWith(yan)) continue; if (deri && /^patella/.test(k)) continue; let d = Math.max(yakin(grid[k], x, y, z), 1e-6); if (deri && nrm) { /* deri kendi kemiğinden DIŞA bakar; ters yöndeki komşu uzuv (uyluğun yanındaki el, koltuk altındaki kol) derisi değildir */ const F = grid[k], l = Math.sqrt(d), c = ((x - F[yI]) * nrm[i * 3] + (y - F[yI + 1]) * nrm[i * 3 + 1] + (z - F[yI + 2]) * nrm[i * 3 + 2]) / l * yuz; if (c < 0.25) d *= 1 + (0.25 - c) * 60; } S.push([k, d]); }
          S.sort((p, q) => p[1] - q[1]); const us = deri ? 3 : 2, d0 = S[0][1]; for (const [k, d] of S.slice(0, 3)) { const w = (d0 / d) ** us; if (w < 0.02) continue; if (k === 'govde') govdeW(y, L, w); else L.push([k, w]); } }
        L.sort((p, q) => q[1] - p[1]); L = L.slice(0, 4); const t = L.reduce((s, q) => s + q[1], 0); L.forEach(([k, w], j) => { g.wi[i * 4 + j] = IX[k]; g.ww[i * 4 + j] = w / t; });
      }
    }
    for (const g of G) if (g.k === 'deri') yumusat(g, CER.length, CER);
    for (const g of G) if (g.k === 'kas') yolKur(g);
    return (R = { geo: a.geo, G, J, IX, CER, olc, byId: new Map(G.map(g => [g.id, g])), yuz });
  }

  /* deri ağırlıklarını komşu köşelerle yumuşat: komşu uzva yapışan tek tük köşeler sivri çıkıntı yapmasın */
  function yumusat(g, nc, R0) {
    const idx = A().geo.find(q => q.p.id === g.id).idx, n = g.pos0.length / 3, kom = Array.from({ length: n }, () => new Set()), es = new Map(), ana = new Int32Array(n);
    for (let i = 0; i < n; i++) { const k = `${Math.round(g.pos0[i * 3] * 2000)},${Math.round(g.pos0[i * 3 + 1] * 2000)},${Math.round(g.pos0[i * 3 + 2] * 2000)}`; if (!es.has(k)) es.set(k, i); ana[i] = es.get(k); }
    /* sadeleştirmede el ile uyluk derisi birkaç üçgenle kaynamış: ön kol/el ↔ gövde/uyluk köprüsü kesilir */
    const uzuv = i => { const c = R0[g.wi[i * 4]]; return /^(ulna|radius|el)/.test(c) ? 1 : /^(b\d|uyluk)/.test(c) ? 2 : 0; }, U = new Uint8Array(n); for (let i = 0; i < n; i++) U[i] = uzuv(i);
    const kes = i => { const q = [U[idx[i]], U[idx[i + 1]], U[idx[i + 2]]]; return q.includes(1) && q.includes(2); }, yeni = []; for (let i = 0; i < idx.length; i += 3) if (!kes(i)) yeni.push(idx[i], idx[i + 1], idx[i + 2]); 
    { /* kesimden kopan küçük adacıkları at */ const ust = Int32Array.from(ana), bul = x => { while (ust[x] !== x) x = ust[x] = ust[ust[x]]; return x; }; for (let i = 0; i < yeni.length; i += 3) { const a = bul(ana[yeni[i]]); ust[bul(ana[yeni[i + 1]])] = a; ust[bul(ana[yeni[i + 2]])] = bul(a); } const say = new Map(); for (let i = 0; i < yeni.length; i += 3) { const k = bul(ana[yeni[i]]); say.set(k, (say.get(k) || 0) + 1); } const kal = []; for (let i = 0; i < yeni.length; i += 3) if (say.get(bul(ana[yeni[i]])) > 160) kal.push(yeni[i], yeni[i + 1], yeni[i + 2]); g.idx = new Uint16Array(kal); g.idx0 = idx; } g.kesik = (idx.length - yeni.length) / 3;
    for (let i = 0; i < idx.length; i += 3) { if (kes(i)) continue; const a = ana[idx[i]], b = ana[idx[i + 1]], c = ana[idx[i + 2]]; kom[a].add(b).add(c); kom[b].add(a).add(c); kom[c].add(a).add(b); }
    let W = new Float32Array(n * nc); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) W[i * nc + g.wi[i * 4 + j]] += g.ww[i * 4 + j];
    for (let t = 0; t < 5; t++) { const Y = new Float32Array(W); for (let i = 0; i < n; i++) { if (ana[i] !== i || !kom[i].size) continue; const m = 0.6 / kom[i].size; for (let c = 0; c < nc; c++) { let v = 0.4 * W[i * nc + c]; for (const q of kom[i]) v += m * W[q * nc + c]; Y[i * nc + c] = v; } } W = Y; }
    for (let i = 0; i < n; i++) { const L = []; for (let c = 0; c < nc; c++) { const v = W[ana[i] * nc + c]; if (v > 0.01) L.push([c, v]); } L.sort((p, q) => q[1] - p[1]); const S = L.slice(0, 4), t = S.reduce((a, q) => a + q[1], 0); for (let j = 0; j < 4; j++) { g.wi[i * 4 + j] = S[j]?.[0] ?? 0; g.ww[i * 4 + j] = S[j] ? S[j][1] / t : 0; } }
  }

  /* ---------- 4 · İLERİ KİNEMATİK ---------- */
  function cerceveler() {
    const J = R.J, F = {}, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
    const om = (j, n) => qm(eks(Y, -get(j, 'ro') / n), qm(eks(X, get(j, 'fe') / n), eks(Z, get(j, 'ab') / n)));
    F.b0 = BIRIM; const qb = om('govde', 5); J.bel.forEach((p, i) => { F['b' + (i + 1)] = carp(F['b' + i], etraf(p, qb)); });
    const T = F.b5, qn = om('boyun', 7); let o = T; J.boyun.forEach((p, i) => { o = F['n' + (i + 1)] = carp(o, etraf(p, qn)); });
    for (const s of ['R', 'L']) {
      const y = s === 'R' ? 1 : -1, fe = get('omuz', 'fe', s), ab = get('omuz', 'ab', s), sg = Math.max(0, Math.min(150, Math.max(fe, ab)) - 30) / 3; // skapula yukarı rotasyonu (ritim 2:1)
      F['klav' + s] = carp(T, etraf(J['sc' + s], eks(Z, -y * sg / 2))); F['skap' + s] = carp(F['klav' + s], etraf(J['ac' + s], eks(Z, -y * sg / 2)));
      const om0 = J['omuz' + s], qk = qm(qm(eks(X, -fe), eks(Z, -y * ab)), eks(sub(om0, J['dirsek' + s]), y * get('omuz', 'ro', s))), yeni = uyg(F['skap' + s], om0), q = qm(T.q, qk);
      F['kol' + s] = { q, t: sub(yeni, qv(q, om0)) };
      F['ulna' + s] = carp(F['kol' + s], etraf(J['dirsek' + s], eks(X, -get('dirsek', 'fe', s))));
      F['radius' + s] = carp(F['ulna' + s], etraf(J['rbas' + s], eks(sub(J['rbas' + s], J['ualt' + s]), y * (get('onkol', 'ro', s) + 80))));
      F['el' + s] = carp(F['radius' + s], etraf(J['bilek' + s], eks(X, -get('elbilegi', 'fe', s))));
      const kl = J['kalca' + s], dz = J['diz' + s], kf = get('diz', 'fe', s);
      F['uyluk' + s] = carp(F.b0, etraf(kl, qm(qm(eks(X, -get('kalca', 'fe', s)), eks(Z, -y * get('kalca', 'ab', s))), eks(sub(kl, dz), y * get('kalca', 'ro', s)))));
      F['baldir' + s] = carp(F['uyluk' + s], etraf(dz, eks(X, kf))); F['patella' + s] = carp(F['uyluk' + s], etraf(dz, eks(X, kf * 0.68)));
      F['ayak' + s] = carp(F['baldir' + s], etraf(J['ayak' + s], qm(eks(X, -get('ayak', 'fe', s)), eks(Z, y * get('ayak', 'ro', s)))));
    }
    return F;
  }
  const DQ = new Float64Array(33 * 8);
  function dqYaz(F) { R.CER.forEach((c, i) => { const { q, t } = F[c], o = i * 8; DQ[o] = q[0]; DQ[o + 1] = q[1]; DQ[o + 2] = q[2]; DQ[o + 3] = q[3]; DQ[o + 4] = 0.5 * (t[0] * q[3] + t[1] * q[2] - t[2] * q[1]); DQ[o + 5] = 0.5 * (-t[0] * q[2] + t[1] * q[3] + t[2] * q[0]); DQ[o + 6] = 0.5 * (t[0] * q[1] - t[1] * q[0] + t[2] * q[3]); DQ[o + 7] = -0.5 * (t[0] * q[0] + t[1] * q[1] + t[2] * q[2]); }); }
  function buk(g, i, out) { // i. köşe → dünya (model) konumu; out: [x,y,z, qx,qy,qz,qw]
    let x = 0, y = 0, z = 0, w = 0, a = 0, b = 0, c = 0, d = 0; for (let j = 0; j < 4; j++) { const k = g.ww[i * 4 + j]; if (!k) break; const o = g.wi[i * 4 + j] * 8; x += k * DQ[o]; y += k * DQ[o + 1]; z += k * DQ[o + 2]; w += k * DQ[o + 3]; a += k * DQ[o + 4]; b += k * DQ[o + 5]; c += k * DQ[o + 6]; d += k * DQ[o + 7]; }
    const n = 1 / (Math.hypot(x, y, z, w) || 1); x *= n; y *= n; z *= n; w *= n; a *= n; b *= n; c *= n; d *= n;
    const vx = g.pos0[i * 3] + g.c[0], vy = g.pos0[i * 3 + 1] + g.c[1], vz = g.pos0[i * 3 + 2] + g.c[2], ux = y * vz - z * vy + w * vx, uy = z * vx - x * vz + w * vy, uz = x * vy - y * vx + w * vz;
    out[0] = vx + 2 * (y * uz - z * uy) + 2 * (w * a - d * x + y * c - z * b); out[1] = vy + 2 * (z * ux - x * uz) + 2 * (w * b - d * y + z * a - x * c); out[2] = vz + 2 * (x * uy - y * ux) + 2 * (w * c - d * z + x * b - y * a); out[3] = x; out[4] = y; out[5] = z; out[6] = w;
  }

  /* ---------- 5 · KAS YOLU: uzun eksen boyunca 9 kesit merkezi → boy ---------- */
  function yolKur(g) {
    const n = g.pos0.length / 3, m = [0, 0, 0]; for (let i = 0; i < n * 3; i++) m[i % 3] += g.pos0[i] / n; const C = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const a = g.pos0[i * 3] - m[0], b = g.pos0[i * 3 + 1] - m[1], c = g.pos0[i * 3 + 2] - m[2]; C[0] += a * a; C[1] += a * b; C[2] += a * c; C[3] += b * b; C[4] += b * c; C[5] += c * c; }
    let v = [0.3, 1, 0.2]; for (let k = 0; k < 40; k++) { const u = [C[0] * v[0] + C[1] * v[1] + C[2] * v[2], C[1] * v[0] + C[3] * v[1] + C[4] * v[2], C[2] * v[0] + C[4] * v[1] + C[5] * v[2]], l = Math.hypot(...u) || 1; v = u.map(x => x / l); }
    const pr = new Float32Array(n); let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { const p = (g.pos0[i * 3] - m[0]) * v[0] + (g.pos0[i * 3 + 1] - m[1]) * v[1] + (g.pos0[i * 3 + 2] - m[2]) * v[2]; pr[i] = p; if (p < lo) lo = p; if (p > hi) hi = p; }
    g.bin = new Uint8Array(n); for (let i = 0; i < n; i++) g.bin[i] = Math.min(8, Math.floor((pr[i] - lo) / (hi - lo + 1e-9) * 9));
  }
  function boy(g, P9, N9) { let L = 0, o = null; for (let k = 0; k < 9; k++) { if (!N9[k]) continue; const c = [P9[k * 3] / N9[k], P9[k * 3 + 1] / N9[k], P9[k * 3 + 2] / N9[k]]; if (o) L += Math.hypot(c[0] - o[0], c[1] - o[1], c[2] - o[2]); o = c; } return L; }

  /* ---------- 6 · UYGULA ---------- */
  let gerilim = false, kirli = false, sonMs = 0; const oran = new Map(), tmp = new Float64Array(7), dinleyen = [];
  function uygula() {
    const a = A(); if (!a.open || !a.parts.length) return; const t0 = PN(); kur(); dqYaz(cerceveler());
    for (const P of a.parts) {
      const g = R.byId.get(P.id); if (!g) continue; const geo = P.mesh.geometry, pa = geo.attributes.position, na = geo.attributes.normal, n = g.pos0.length / 3; if (P._n0 === undefined) { P._n0 = new Float32Array(na.array); if (g.idx) { P._ix = [new a.T.BufferAttribute(g.idx0, 1), new a.T.BufferAttribute(g.idx, 1)]; } }
      if (P._ix) { const w = P._ix[acik().length ? 1 : 0]; if (geo.index !== w) geo.setIndex(w); }
      const P9 = g.bin && new Float64Array(27), N9 = g.bin && new Uint16Array(9);
      for (let i = 0; i < n; i++) { buk(g, i, tmp); const o = i * 3; pa.array[o] = tmp[0] - g.c[0]; pa.array[o + 1] = tmp[1] - g.c[1]; pa.array[o + 2] = tmp[2] - g.c[2];
        const x = tmp[3], y = tmp[4], z = tmp[5], w = tmp[6], nx = P._n0[o], ny = P._n0[o + 1], nz = P._n0[o + 2], tx = 2 * (y * nz - z * ny), ty = 2 * (z * nx - x * nz), tz = 2 * (x * ny - y * nx); na.array[o] = nx + w * tx + y * tz - z * ty; na.array[o + 1] = ny + w * ty + z * tx - x * tz; na.array[o + 2] = nz + w * tz + x * ty - y * tx;
        if (P9) { const b = g.bin[i]; P9[b * 3] += tmp[0]; P9[b * 3 + 1] += tmp[1]; P9[b * 3 + 2] += tmp[2]; N9[b]++; } }
      pa.needsUpdate = true; na.needsUpdate = true; geo.boundingSphere = null; geo.boundingBox = null; if (P9) { const l = boy(g, P9, N9); g.L0 ??= bosBoy(g); oran.set(P.id, l / g.L0); }
    }
    if (gerilim) renk(); sonMs = PN() - t0; for (const f of dinleyen) { try { f(); } catch {} }
  }
  function bosBoy(g) { const P9 = new Float64Array(27), N9 = new Uint16Array(9), n = g.pos0.length / 3; for (let i = 0; i < n; i++) { const b = g.bin[i]; for (let k = 0; k < 3; k++) P9[b * 3 + k] += g.pos0[i * 3 + k] + g.c[k]; N9[b]++; } return boy(g, P9, N9); }
  function renk() { const a = A(); for (const P of a.parts) if (P.k === 'kas') { P._renk0 ??= P.color; const r = oran.get(P.id) ?? 1, u = clamp((r - 1) / 0.18, -1, 1); const K = [0xb8, 0x46, 0x3f], H = u > 0 ? [0x2f, 0x7d, 0xff] : [0xff, 0xb0, 0x20], t = Math.abs(u); P.color = gerilim ? K.reduce((s, c, i) => s * 256 + Math.round(c + (H[i] - c) * t), 0) : P._renk0; } AN().applyLayers(); }
  const kasListe = (esik = 0.03) => { const a = A(); return a.parts.filter(P => P.k === 'kas' && oran.has(P.id)).map(P => ({ P, r: oran.get(P.id) - 1 })).filter(x => Math.abs(x.r) >= esik).sort((x, y) => Math.abs(y.r) - Math.abs(x.r)); };
  const sinir = (j, d) => DOF[j]?.[d];
  function ayar(j, d, s, v, hemen) { const D = sinir(j, d); if (!D) return null; const x = clamp(+v || 0, -D[3], D[1]); poz[key(j, d, s)] = x; if (hemen) { uygula(); } else kirli = true; return x; }
  function sifirla() { for (const k in poz) delete poz[k]; anim.length = 0; kirli = true; }
  function acik() { return Object.entries(poz).filter(([k, v]) => Math.abs(v - (/^onkol/.test(k) ? -80 : 0)) > 0.5); }

  /* ---------- 7 · CANLANDIRMA ---------- */
  const anim = [];
  function git(j, d, s, hedef, ms = 900) { const D = sinir(j, d); if (!D) return; const k = key(j, d, s); for (let i = anim.length; i--;) if (anim[i].k === k) anim.splice(i, 1); anim.push({ k, j, d, s, a: get(j, d, s), b: clamp(hedef, -D[3], D[1]), t: PN(), ms }); }
  function salla(j, d, s, uc, tur = 3) { const k = key(j, d, s); for (let i = anim.length; i--;) if (anim[i].k === k) anim.splice(i, 1); anim.push({ k, j, d, s, a: j === 'onkol' ? -80 : 0, b: uc, t: PN(), ms: 1500, tur }); }
  function kare() {
    const t = PN(); for (let i = anim.length; i--;) { const m = anim[i], u = (t - m.t) / m.ms; let e, bit = false; if (m.tur) { bit = u >= m.tur * 2; e = bit ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * u); } else { bit = u >= 1; const c = clamp(u, 0, 1); e = c * c * (3 - 2 * c); } poz[m.k] = m.a + (m.b - m.a) * e; kirli = true; if (bit) anim.splice(anim.indexOf(m), 1); }
    if (kirli) { kirli = false; uygula(); }
  }

  /* ---------- 8 · UZUV TUT-ÇEK (sönümlü en küçük kareler ters kinematik; fare, dokunma ve el) ---------- */
  const ZINCIR = { el: ['elbilegi', 'dirsek', 'omuz'], radius: ['dirsek', 'omuz'], ulna: ['dirsek', 'omuz'], kol: ['omuz'], skap: ['omuz'], klav: ['omuz'], ayak: ['diz', 'kalca'], baldir: ['diz', 'kalca'], patella: ['kalca'], uyluk: ['kalca'], n: ['boyun'], b: ['govde'] };
  let tut = null; const vur = (x, y) => { const a = A(), T = a.T, rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2(x * 2 - 1, -(y * 2 - 1)), a.cam); return rc.intersectObjects(a.parts.filter(P => P.pv.visible).map(P => P.mesh), false).find(h => a.clipY == null || h.point.y <= a.clip.constant + 1e-4); };
  const ekranda = (g, i) => { const a = A(), v = new a.T.Vector3(), o = tmp; buk(g, i, o); v.set(o[0] - a.center[0], o[1] - a.center[1], o[2] - a.center[2]); a.root.updateMatrixWorld(); v.applyMatrix4(a.root.matrixWorld).project(a.cam); return [v.x / 2 + 0.5, 0.5 - v.y / 2]; };
  function tutBasla(x, y) { const h = vur(x, y); if (!h) return false; const a = A(), P = a.byMesh.get(h.object); kur(); dqYaz(cerceveler()); const g = R.byId.get(P.id), i = h.face.a, c = R.CER[g.wi[i * 4]], tur = c.replace(/[RL0-9]+$/, ''), s = /[RL]$/.test(c) ? c.slice(-1) : (g.pos0[i * 3] + g.c[0] < 0 ? 'R' : 'L'); const Z = ZINCIR[tur]; if (!Z) return false;
    const D = Z.flatMap((j, n) => Object.keys(DOF[j]).filter(d => d !== 'ro' || ORTA(j)).map(d => ({ j, d, s, w: n ? 0.55 : 1 }))); tut = { g, i, D, s, ad: P.tr, h: ekranda(g, i) }; return P; }
  function tutCek(dx, dy) {
    if (!tut) return; tut.h = [tut.h[0] + dx, tut.h[1] + dy]; const asp = A().cam.aspect;
    for (let k = 0; k < 3; k++) { dqYaz(cerceveler()); const p = ekranda(tut.g, tut.i), e = [(tut.h[0] - p[0]) * asp, tut.h[1] - p[1]]; if (Math.hypot(...e) < 0.001) break;
      const Jm = tut.D.map(q => { const v = get(q.j, q.d, q.s); poz[key(q.j, q.d, q.s)] = v + 1; dqYaz(cerceveler()); const r = ekranda(tut.g, tut.i); poz[key(q.j, q.d, q.s)] = v; return [(r[0] - p[0]) * asp * q.w, (r[1] - p[1]) * q.w]; });
      let a = 2e-6, b = 0, c = 2e-6; for (const r of Jm) { a += r[0] * r[0]; b += r[0] * r[1]; c += r[1] * r[1]; } const det = a * c - b * b, u = [(c * e[0] - b * e[1]) / det, (a * e[1] - b * e[0]) / det];
      tut.D.forEach((q, n) => { const dv = clamp((Jm[n][0] * u[0] + Jm[n][1] * u[1]) * q.w, -14, 14); ayar(q.j, q.d, q.s, get(q.j, q.d, q.s) + dv); }); }
    kirli = true; const e = tut.D[0]; AN().status(`${ORTA(e.j) ? '' : e.s === 'R' ? 'Sağ ' : 'Sol '}${AD[e.j]}: ${metin(e.j, e.s)}`);
  }
  const metin = (j, s) => Object.entries(DOF[j]).map(([d, D]) => { const v = Math.round(get(j, d, s)); return v ? `${v > 0 ? D[0] : D[2]} ${Math.abs(v)}°` : ''; }).filter(Boolean).join(' · ') || '0°';

  /* ---------- 9 · KAMERADAN VÜCUT → MODEL (iki taraf; MediaPipe 3B nokta tahmini) ---------- */
  const KAM = { yum: {}, maks: {}, n: 0, t: 0 };
  function kamera(W, L) { // W: worldLandmarks (metre, y aşağı, z kameradan uzağa +)
    if (!W || W.length < 29) return false; const t = PN(), v = i => [W[i].x, -W[i].y, -W[i].z], gor = i => (L?.[i]?.visibility ?? W[i].visibility ?? 1) > 0.6, nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], de = r => Math.acos(clamp(r, -1, 1)) / RAD;
    if (![11, 12, 23, 24].every(gor)) return false; const ort = (a, b) => a.map((x, i) => (x + b[i]) / 2);
    const yuk = nrm(sub(ort(v(11), v(12)), ort(v(23), v(24)))), sag0 = sub(v(12), v(11)), sag = nrm(sub(sag0, yuk.map(x => x * dot(sag0, yuk)))), on = cr(sag, yuk).map(x => -x); // gövde eksenleri: yukarı, kişinin sağı, ön
    const yaz = (j, d, s, val) => { const D = DOF[j][d], k = key(j, d, s), a = clamp(val, -D[3], D[1]), o = KAM.yum[k], n = o == null ? a : o + (a - o) * (Math.abs(a - o) > 12 ? 0.5 : 0.22); KAM.yum[k] = n; poz[k] = n; const M = KAM.maks[k] ||= { a: 0, b: 0, na: 0 }; M.na++; if (M.na > 8) { M.a = Math.max(M.a, n); M.b = Math.max(M.b, -n); } };
    for (const [s, om, di, bi, ka, dz, ay] of [['R', 12, 14, 16, 24, 26, 28], ['L', 11, 13, 15, 23, 25, 27]]) {
      const dis = s === 'R' ? sag : sag.map(x => -x);
      const kol = (p, q, j, em) => { const u = nrm(sub(v(q), v(p))), a = -dot(u, yuk), o = dot(u, on), y = dot(u, dis), e = de(a); if (Math.hypot(o, y) < 0.12 && a > 0) { yaz(j, 'fe', s, 0); yaz(j, 'ab', s, 0); return; } const yon = Math.abs(o) / (Math.abs(o) + Math.abs(y)); if (yon > 0.6) { yaz(j, 'fe', s, o < 0 && e < 90 ? -e : e); yaz(j, 'ab', s, 0); } else { yaz(j, 'ab', s, y < 0 ? -e : e); yaz(j, 'fe', s, 0); } void em; };
      const aci = (p, q, r) => 180 - de(dot(nrm(sub(v(p), v(q))), nrm(sub(v(r), v(q)))));
      if (gor(om) && gor(di)) kol(om, di, 'omuz'); if (gor(om) && gor(di) && gor(bi)) yaz('dirsek', 'fe', s, aci(om, di, bi)); if (gor(ka) && gor(dz)) kol(ka, dz, 'kalca'); if (gor(ka) && gor(dz) && gor(ay)) yaz('diz', 'fe', s, aci(ka, dz, ay));
    }
    KAM.n++; KAM.t = t; kirli = true; return true;
  }

  /* ---------- 10 · PANELE BAĞLAN ---------- */
  const _panel = AN().panel; let bagli = null;
  function bagla() { const a = A(); if (!a?.open || !a.parts?.length || bagli === a.parts) return; bagli = a.parts; oran.clear(); gerilim = false; if (!(a.frameHooks ||= []).includes(kare)) a.frameHooks.push(kare);
    a.eklemTut = (x, y) => a.eklemModu ? tutBasla(x, y) : false; a.eklemCek = tutCek; a.eklemBirak = () => { tut = null; }; if (acik().length) kirli = true; }
  setInterval(bagla, 400); AN().panel = async o => { const r = await _panel(o); bagla(); return r; };
  const hazir = async () => { await AN().panel(); bagla(); kur(); return A(); };

  /* ---------- 11 · DİL: “sağ dizi 90 derece bük” ---------- */
  const EKL = [['ayak', /ayak bile[gk]i?\w*|\bayag\w*|\bayak\b/], ['elbilegi', /el bile[gk]i?\w*|bile[gk]\w*/], ['onkol', /on kol\w*/], ['omuz', /omuz\w*|omzu\w*|\bkolu\w*|\bkolum\w*|\bkol\b/], ['dirsek', /dirse[gk]\w*/], ['kalca', /kalca\w*|\bbaca[gk]\w*/], ['diz', /\bdiz\w*/], ['boyun', /boyn?u?n?\w*|\bbas\w*/], ['govde', /govde\w*|\bbel\w*/]];
  const YON = [['fe', 1, /dorsi ?fleks\w*|ayag\w* yukari/, 'ayak'], ['fe', -1, /plantar\w*|parmak ucu\w*/, 'ayak'], ['ro', 1, /inversiyon\w*|ice bas/, 'ayak'], ['ro', -1, /eversiyon\w*|disa bas/, 'ayak'], ['ro', 1, /pronasyon\w*|avuc\w* (asagi|yere)/, 'onkol'], ['ro', -1, /supinasyon\w*|avuc\w* (yukari|goge)/, 'onkol'],
    ['ab', 1, /saga (eg|yat)\w*/], ['ab', -1, /sola (eg|yat)\w*/], ['ro', 1, /saga (don|cevir)\w*/], ['ro', -1, /sola (don|cevir)\w*/], ['ro', 1, /ic rotasyon\w*|ice (don|cevir)\w*/], ['ro', -1, /dis rotasyon\w*|disa (don|cevir)\w*/], ['ab', 1, /abduks\w*|yana (ac|kaldir)\w*/], ['ab', -1, /adduks\w*|ice yaklastir\w*/], ['fe', -1, /ekstans\w*|geri\w* (gotur|kaldir|eg|at)\w*/], ['fe', 1, /fleks\w*|\bbuk\w*|one (kaldir|eg|uzat)\w*|\bkaldir\w*|\beg\w*/]];
  function coz(f) { const j = EKL.find(([, re]) => re.test(f))?.[0]; if (!j) return null; const y = YON.find(([d, , re, o]) => (!o || o === j) && DOF[j][d] && re.test(f)); if (!y) return null; const s = /\bsol\b/.test(f) ? 'L' : 'R', m = f.match(/(\d{1,3})\s*(?:derece|°)?/); const D = DOF[j][y[0]], mx = y[1] > 0 ? D[1] : D[3]; if (!mx) return null; return { j, d: y[0], yon: y[1], s, aci: m ? +m[1] : null, mx, ad: y[1] > 0 ? D[0] : D[2] }; }
  const kasMetin = () => { const L = kasListe(0.03), k = L.filter(x => x.r < 0).slice(0, 5), u = L.filter(x => x.r > 0).slice(0, 5), y = x => `${x.P.tr.replace(/^Sağ /, '')} %${Math.round(Math.abs(x.r) * 100)}`; return (k.length ? `\n• Kısalan (modelden, yaklaşık): ${k.map(y).join(', ')}` : '') + (u.length ? `\n• Uzayan / gerilen: ${u.map(y).join(', ')}` : ''); };
  async function hareketEt(h) { await hazir(); const v = Math.min(h.aci ?? h.mx, h.mx); git(h.j, h.d, h.s, v * h.yon); await new Promise(r => setTimeout(r, 1050)); const asti = h.aci != null && h.aci > h.mx;
    return `🦴 ${ORTA(h.j) ? '' : h.s === 'R' ? 'Sağ ' : 'Sol '}${AD[h.j].toLocaleLowerCase('tr-TR')} ${h.ad}: ${v}° (normal 0–${h.mx}°)${asti ? `\n⚠ ${h.aci}° normal sınırın üstünde; model ${h.mx}°’de durdu.` : ''}${h.s === 'R' || ORTA(h.j) ? kasMetin() : '\n• Modelde kaslar yalnız sağda; solda kemik ve deri hareket eder.'}`; }
  const later = (fn, msg) => { const gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) { window.jarvisGec?.bas?.(gk); bubble('ai', t); } } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''));
    if (f && f.length < 90 && !window.jarvisUltra?.guest?.()) try {
      if (/^(eklem(leri)? (modu|modunu)( ac)?|eklemleri (oynat|hareket ettir)|modeli hareket ettir)$/.test(f)) return later(async () => { (await hazir()).eklemModu = true; AN().status('eklem modu: kolu, bacağı, başı tut ve çek'); return '🦴 Eklem modu açık: kolu, bacağı ya da başı tutup çek (fare, parmak ya da elinle kıstırarak); eklemler doğal sınırlarında hareket eder.\nSesle: “sağ dizi 90 derece bük” · “sol kolu yana kaldır” · “kas gerilimini göster” · “eklemleri sıfırla”.'; }, '🦴 Eklem motoru hazırlanıyor…');
      if (/^eklem modu(nu)? kapat$/.test(f)) { A().eklemModu = false; return '🦴 Eklem modu kapandı; sürükleme yine modeli döndürür.'; }
      if (/^(eklemleri|pozu|modelin pozunu|durusu) (sifirla|duzelt)$|^anatomik (durus|pozisyon)$/.test(f)) { sifirla(); return '🦴 Model anatomik duruşa döndü.'; }
      if (/^kas (gerilimini|gerilimi|boyunu|gerginligini) (goster|ac)$/.test(f)) return later(async () => { await hazir(); gerilim = true; uygula(); renk(); return '🎨 Kas gerilimi: MAVİ = uzuyor/geriliyor, SARI = kısalıyor. Eklemi oynattıkça değişir. (Model geometrisinden yaklaşık; EMG ya da kuvvet ölçümü değildir.)' + kasMetin(); }, '🎨 Hesaplanıyor…');
      if (/^kas (gerilimini|gerilimi|boyunu|gerginligini) (kapat|gizle)$/.test(f)) { gerilim = false; if (A()?.parts?.length) renk(); return '🎨 Kas gerilimi renkleri kapandı.'; }
      const fiil = /(\d{1,3} ?derece|\bbuk|\bkaldir|\beg\b|\bdondur|\bcevir|\buzat|\bgotur|\byap\b|hareket ettir|oynat)/.test(f), h = fiil && !/(nerede|hangi|neden|agri|egzersiz|olc|modeli|tarafa bak|\?)/.test(f) && coz(f);
      if (h && (A()?.open || /derece|modelde|sag |sol /.test(f)) && !/^(kolay|bas(la|lat|ka|it|vur|ket|bakan))/.test(f)) return later(() => hareketEt(h), '🦴 Hareket ettiriliyor…');
    } catch (e) { console.warn('eklem', e); }
    return _lc(t0);
  };
  window.jarvisEklem = { DOF, AD, ORTA, poz, get, ayar, git, salla, sifirla, uygula, kasListe, kasMetin, coz, hazir, kamera, KAM, metin, dinle: f => dinleyen.push(f), gerilim: v => { gerilim = v; if (A()?.parts?.length) { uygula(); renk(); } }, gerilimAcik: () => gerilim, oran, vur, tutBasla, tutCek, birak: () => { tut = null; }, iskelet: () => kur(), sure: () => sonMs,
    aci: (diz, dirsek) => { if (!A()?.parts?.length) return; ayar('diz', 'fe', 'R', diz); ayar('dirsek', 'fe', 'R', dirsek); },
    nokta: (id, i) => { const g = R?.byId.get(id); if (!g) return null; buk(g, i, tmp); return [tmp[0], tmp[1], tmp[2]]; } };
})();
