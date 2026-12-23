'use strict';
/* SATÜRN 51.0 — GÖZLEMEVİ (OMEGA X §7 Astronomi). Python araçları (Stellarium, Skyfield, Astropy, REBOUND) tarayıcıda çalışmaz; aynı işlevler
 * yayımlanmış bilimsel yöntemlerle SATÜRN’e yeniden yazıldı ve JPL Horizons ile karşılaştırılarak doğrulandı (Actions sınaması):
 *  • Gezegen konumu: JPL “Approximate Positions of the Planets” (E. M. Standish, Tablo 1; 1800–2050 için hata ~dakika-yayı) + Kepler denklemi.
 *  • Ay: düşük duyarlıklı ay teorisi (~0,5°). Yerel yıldız zamanı, ufuk koordinatları (yükseklik/azimut).
 *  • Gökyüzü haritası: Hipparcos tabanlı 1018 yıldız (kadir ≤ 4,6) + takımyıldız çizgileri — d3-celestial verisi (BSD-3, O. Frohn).
 *  • Uydu: CelesTrak TLE + SGP4 (satellite.js, MIT) → ISS’in GÖRÜNÜR geçişleri (gözlemci karanlıkta, uydu güneş ışığında).
 *  • Olay radarı: Ay evreleri, kavuşumlar, karşı konumlar, en büyük uzanımlar — hesaplanır, uydurulmaz.
 *  • Güneş etkinliği: NOAA SWPC (GOES X-ışını patlamaları + Kp). Ötegezegenler: NASA Exoplanet Archive (TAP).
 *  • Yörünge simülasyonu: Güneş + 8 gezegen N-cisim (leapfrog, simplektik) → enerji korunumu ve efemerise göre sapma raporlanır.
 * Belirsizlik her çıktıda yazılır. Gök fotoğrafı çözme (astrometry.net) ücretsiz API anahtarı gerektirdiği için eklenmedi. */
(() => {
  const S = { get: (k, d) => store.get('gok.' + k, null) ?? d, set: (k, v) => store.set('gok.' + k, v) };
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const D2R = Math.PI / 180, R2D = 180 / Math.PI, nrm = a => ((a % 360) + 360) % 360, sind = a => Math.sin(a * D2R), cosd = a => Math.cos(a * D2R);
  const fmtT = d => d.toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  const LOC = () => S.get('konum', { lat: 37.33, lon: 42.19, ad: 'Cizre' });

  /* ---------- efemeris (Standish 1800–2050 Tablo 1) ---------- */
  const EL = { // a e I L ϖ Ω ; oranlar / yüzyıl
    merkur: [[0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593], [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
    venus: [[0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255], [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418]],
    dunya: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0], [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0]],
    mars: [[1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891], [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
    jupiter: [[5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
    saturn: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], [-0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]],
    uranus: [[19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503], [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]],
    neptun: [[30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574], [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]],
  };
  const TRN = { merkur: 'Merkür', venus: 'Venüs', mars: 'Mars', jupiter: 'Jüpiter', saturn: 'Satürn', uranus: 'Uranüs', neptun: 'Neptün', ay: 'Ay', gunes: 'Güneş' };
  const jd = d => d.getTime() / 864e5 + 2440587.5, Tc = d => (jd(d) - 2451545) / 36525;
  function helio(p, d) { // J2000 ekliptik, AU
    const [e0, r] = EL[p], T = Tc(d), [a, e, I, L, w, O] = e0.map((v, i) => v + r[i] * T);
    let M = nrm(L - w); if (M > 180) M -= 360; const om = w - O, Mr = M * D2R; let E = Mr + e * Math.sin(Mr);
    for (let k = 0; k < 12; k++) E -= (E - e * Math.sin(E) - Mr) / (1 - e * Math.cos(E));
    const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const co = cosd(om), so = sind(om), cO = cosd(O), sO = sind(O), cI = cosd(I), sI = sind(I);
    return [(co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp, (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp, (so * sI) * xp + (co * sI) * yp];
  }
  const EPS = 23.43928;
  const ecl2eq = ([x, y, z]) => [x, y * cosd(EPS) - z * sind(EPS), y * sind(EPS) + z * cosd(EPS)];
  const radec = v => { const r = Math.hypot(...v); return { ra: nrm(Math.atan2(v[1], v[0]) * R2D), dec: Math.asin(v[2] / r) * R2D, r }; };
  function moonEcl(d) { const n = jd(d) - 2451545, L = nrm(218.316 + 13.176396 * n), M = nrm(134.963 + 13.064993 * n), F = nrm(93.272 + 13.229350 * n), D = nrm(297.850 + 12.190749 * n), Ms = nrm(357.529 + 0.98560028 * n);
    const lon = L + 6.289 * sind(M) + 1.274 * sind(2 * D - M) + 0.658 * sind(2 * D) + 0.214 * sind(2 * M) - 0.186 * sind(Ms), lat = 5.128 * sind(F), km = 385001 - 20905 * cosd(M); const au = km / 149597870.7;
    return [au * cosd(lat) * cosd(lon), au * cosd(lat) * sind(lon), au * sind(lat)]; }
  // J2000 ekliptik → (isteğe bağlı) tarihin ekliptiği: genel presesyon 1,39697°/yüzyıl (gökyüzü/ufuk için); JPL ile kıyas J2000’de yapılır
  const prec = (v, d) => { const pA = 1.396971 * Tc(d), c = cosd(pA), s2 = sind(pA); return [v[0] * c - v[1] * s2, v[0] * s2 + v[1] * c, v[2]]; };
  function geoEcl(p, d) { const E = helio('dunya', d); if (p === 'gunes') return E.map(v => -v); if (p === 'ay') return moonEcl(d); const P = helio(p, d); return P.map((v, i) => v - E[i]); }
  function geo(p, d, j2000 = false) { const v = geoEcl(p, d); return radec(ecl2eq(j2000 || p === 'ay' ? v : prec(v, d))); }
  const gmst = d => nrm(280.46061837 + 360.98564736629 * (jd(d) - 2451545));
  function altaz(ra, dec, d, L = LOC()) { const H = nrm(gmst(d) + L.lon - ra), sa = sind(L.lat) * sind(dec) + cosd(L.lat) * cosd(dec) * cosd(H), alt = Math.asin(sa) * R2D; const az = nrm(Math.atan2(sind(H), cosd(H) * sind(L.lat) - Math.tan(dec * D2R) * cosd(L.lat)) * R2D + 180); return { alt, az }; }
  const sep = (a, b) => Math.acos(Math.max(-1, Math.min(1, sind(a.dec) * sind(b.dec) + cosd(a.dec) * cosd(b.dec) * cosd(a.ra - b.ra)))) * R2D;
  const YON = az => ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'][Math.round(az / 45) % 8];
  function moonPhase(d) { const s = geo('gunes', d), m = geo('ay', d), el = sep(s, m), k = (1 - cosd(el)) / 2; const wax = nrm(m.ra - s.ra) < 180; return { aydinlik: k, el, wax, ad: k < 0.03 ? 'Yeni Ay' : k > 0.97 ? 'Dolunay' : k < 0.47 ? (wax ? 'Hilal (büyüyen)' : 'Hilal (küçülen)') : k < 0.53 ? (wax ? 'İlk dördün' : 'Son dördün') : (wax ? 'Şişkin (büyüyen)' : 'Şişkin (küçülen)') }; }

  /* ---------- gece görünür gökyüzü özeti ---------- */
  function tonight(d0 = new Date()) {
    const L = LOC(), h = (d0.getUTCHours() + 3) % 24; // TSİ = UTC+3
    const when = h >= 18 || h < 5 ? d0 : new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth(), d0.getUTCDate(), 18, 0)); // bu akşam 21:00 TSİ
    const rows = ['merkur', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun', 'ay'].map(p => { const g = geo(p, when), h = altaz(g.ra, g.dec, when), el = sep(g, geo('gunes', when)); return { p, ...h, el, r: g.r }; });
    const vis = rows.filter(r => r.alt > 8 && r.el > 15);
    const mp = moonPhase(when), s = altaz(geo('gunes', when).ra, geo('gunes', when).dec, when);
    return `🔭 GÖKYÜZÜ — ${L.ad} (${L.lat.toFixed(2)}°K ${L.lon.toFixed(2)}°D) · ${fmtT(when)}${s.alt > -6 ? ' (henüz alacakaranlık)' : ''}\n` + (vis.length ? vis.sort((a, b) => b.alt - a.alt).map(r => `• ${TRN[r.p]}: ${YON(r.az)} yönünde, ufuktan ${r.alt.toFixed(0)}° yüksekte (az ${r.az.toFixed(0)}°)${r.p === 'ay' ? ` — ${mp.ad}, %${Math.round(mp.aydinlik * 100)} aydınlık` : ` · Güneş’ten ${r.el.toFixed(0)}° uzak`}`).join('\n') : '• Ufkun üstünde rahat görülebilen gezegen yok.') + `\nAy: ${mp.ad} (%${Math.round(mp.aydinlik * 100)}).\nDoğruluk: gezegenler ~0,1° (JPL ile sınandı), Ay ~0,5°. Harita: “gökyüzü haritası”.`;
  }

  /* ---------- olay radarı ---------- */
  function events(days = 30, d0 = new Date()) {
    const out = [], P = ['merkur', 'venus', 'mars', 'jupiter', 'saturn'], step = 3600e3;
    let prev = null;
    for (let t = d0.getTime(); t < d0.getTime() + days * 864e5; t += step) {
      const d = new Date(t), s = geo('gunes', d), m = geo('ay', d), se = geoEcl('gunes', d), me = geoEcl('ay', d), el = nrm((Math.atan2(me[1], me[0]) - Math.atan2(se[1], se[0])) * R2D), cur = { el, sep: {}, elong: {} };
      for (const p of P) { const g = geo(p, d); cur.sep[p] = sep(m, g); cur.elong[p] = sep(g, s); }
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) cur.sep[P[i] + '|' + P[j]] = sep(geo(P[i], d), geo(P[j], d));
      if (prev) {
        for (const [q, ad] of [[0, 'Yeni Ay'], [90, 'İlk dördün'], [180, 'Dolunay'], [270, 'Son dördün']]) { const a = nrm(prev.el - q + 180) - 180, b = nrm(cur.el - q + 180) - 180; if (a < 0 && b >= 0) out.push({ t: d, k: '🌙', m: ad }); }
        for (const k of Object.keys(cur.sep)) { const lim = k.includes('|') ? 2 : 4; if (prev.prev && prev.sep[k] < prev.prev.sep[k] && prev.sep[k] <= cur.sep[k] && prev.sep[k] < lim) { const names = k.split('|').map(x => TRN[x]); out.push({ t: new Date(t - step), k: '✨', m: `${names.length > 1 ? names.join(' – ') : 'Ay – ' + names[0]} kavuşumu (${prev.sep[k].toFixed(1)}°)` }); } }
        for (const p of P) { if (prev.prev && prev.elong[p] > prev.prev.elong[p] && prev.elong[p] >= cur.elong[p]) { if (['mars', 'jupiter', 'saturn'].includes(p) && prev.elong[p] > 170) out.push({ t: new Date(t - step), k: '🪐', m: `${TRN[p]} karşı konumda — yılın en parlak/en iyi gözlem zamanı` }); else if (['merkur', 'venus'].includes(p)) out.push({ t: new Date(t - step), k: '🌅', m: `${TRN[p]} en büyük uzanımda (${prev.elong[p].toFixed(1)}°) — gözlem için en iyi zaman` }); } }
      }
      cur.prev = prev ? { sep: prev.sep, elong: prev.elong } : null; prev = cur;
    }
    out.sort((a, b) => a.t - b.t);
    return `🗓 GÖK OLAYLARI RADARI — önümüzdeki ${days} gün (hesaplanmış)\n` + (out.map(e => `${e.k} ${fmtT(e.t)} — ${e.m}`).join('\n') || '• Bu aralıkta öne çıkan olay yok.') + '\nZaman belirsizliği: Ay olayları ±2 saat, kavuşumlar ±1 saat. Tutulma ve meteor yağmurları bu listede yok (ayrı katalog gerekir).';
  }

  /* ---------- gökyüzü haritası (stereografik, başucu merkezde) ---------- */
  let CAT = null;
  async function catalog() { if (CAT) return CAT; CAT = await (await fetch('gok/gokyuzu.json')).json(); return CAT; }
  async function skyPanel(when = new Date()) {
    const C = await catalog(); document.querySelector('.gokov')?.remove();
    const box = el('div', { class: 'camera gokov', style: 'z-index:63' }), cv = el('canvas', { style: 'width:min(92vw,80vh);height:min(92vw,80vh);border-radius:50%;background:radial-gradient(#0a1a33,#02050c)' }), info = el('div', { class: 'algiStat' }), row = el('div', { class: 'row' });
    let t = when.getTime(); const draw = () => {
      const d = new Date(t), N = cv.width = cv.height = Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)), g = cv.getContext('2d'), R = N / 2 - 4, cx = N / 2, cy = N / 2;
      const proj = (ra, dec) => { const h = altaz(ra, dec, d); if (h.alt < -1) return null; const r = R * Math.tan((90 - h.alt) * D2R / 2) / Math.tan(45 * D2R); return [cx - r * sind(h.az), cy - r * cosd(h.az), h]; };
      if (N < 16) return; /* 54.2.0: tuval henüz boyutsuz (gizli/yerleşmemiş) → yarıçap eksi olur, arc() hata atar; çizimi atla */
      g.clearRect(0, 0, N, N); g.strokeStyle = 'rgba(87,211,255,.25)'; for (const a of [30, 60]) { const r = R * Math.tan((90 - a) * D2R / 2); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(155,233,255,.8)'; g.font = `${14 * N / 800 + 6}px sans-serif`; g.textAlign = 'center'; [['K', 0], ['D', 90], ['G', 180], ['B', 270]].forEach(([s, az]) => g.fillText(s, cx - (R - 14) * sind(az), cy - (R - 14) * cosd(az) + 5));
      g.strokeStyle = 'rgba(120,170,255,.28)'; g.lineWidth = 1; for (const L of C.cizgi) { g.beginPath(); let pen = false; for (const [ra, dec] of L) { const p = proj(ra, dec); if (!p) { pen = false; continue; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } g.stroke(); }
      for (const [ra, dec, m, nm] of C.yildiz) { const p = proj(ra, dec); if (!p) continue; const r = Math.max(0.6, (5 - m) * N / 900); g.fillStyle = `rgba(255,255,255,${Math.min(1, 0.35 + (5 - m) / 5)})`; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); if (nm && m < 1.6) { g.fillStyle = 'rgba(200,220,255,.75)'; g.font = `${10 * N / 800 + 5}px sans-serif`; g.fillText(nm, p[0], p[1] - r - 3); } }
      const COLP = { merkur: '#c9c0b0', venus: '#fff3c4', mars: '#ff7a50', jupiter: '#f2d6a2', saturn: '#e6cf8a', uranus: '#9fe8e8', neptun: '#7aa0ff', ay: '#ffffff', gunes: '#ffd040' }, shown = [];
      for (const p of ['gunes', 'ay', 'merkur', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun']) { const q = geo(p, d), pp = proj(q.ra, q.dec); if (!pp) continue; shown.push(TRN[p]); g.fillStyle = COLP[p]; g.beginPath(); g.arc(pp[0], pp[1], (p === 'ay' || p === 'gunes' ? 9 : 5) * N / 800 + 2, 0, 7); g.fill(); g.fillStyle = COLP[p]; g.font = `bold ${12 * N / 800 + 6}px sans-serif`; g.fillText(TRN[p], pp[0], pp[1] - 12 * N / 800 - 6); }
      info.textContent = `${LOC().ad} · ${fmtT(d)} · ufkun üstünde: ${shown.join(', ') || '—'} · yıldızlar: Hipparcos (d3-celestial, BSD-3)`;
    };
    const B = (t2, fn) => el('button', { class: 'btn', onclick: () => { fn(); draw(); } }, t2);
    row.append(B('−1 sa', () => t -= 3600e3), B('Şimdi', () => t = Date.now()), B('+1 sa', () => t += 3600e3), B('+1 gün', () => t += 864e5), el('button', { class: 'btn', onclick: () => box.remove() }, 'Kapat'));
    box.append(cv, info, row); document.body.append(box); setTimeout(draw, 30); addEventListener('resize', draw);
    return '🌌 Gökyüzü haritası açıldı (başucu ortada, kuzey yukarıda). Saat düğmeleriyle ileri/geri al.';
  }

  /* ---------- uydular (ISS) ---------- */
  let SAT = null;
  async function satlib() { if (SAT) return SAT; SAT = await import('https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+esm'); return SAT; }
  async function tle(cat = 25544) { const k = 'tle' + cat, c = S.get(k, null); if (c && Date.now() - c.t < 6 * 3600e3) return c.l; const r = await fetch(`https://celestrak.org/NORAD/elements/gp.php?CATNR=${cat}&FORMAT=TLE`); if (!r.ok) throw Error('CelesTrak HTTP ' + r.status); const L = (await r.text()).trim().split(/\r?\n/).map(s => s.trim()); if (L.length < 3) throw Error('TLE alınamadı'); S.set(k, { t: Date.now(), l: L }); return L; }
  function sunEci(d) { const g = geo('gunes', d); return [cosd(g.dec) * cosd(g.ra), cosd(g.dec) * sind(g.ra), sind(g.dec)]; }
  async function passes(hours = 48, cat = 25544, d0 = new Date()) {
    const sat = await satlib(), L = await tle(cat), rec = sat.twoline2satrec(L[1], L[2]), Lc = LOC(), obs = { latitude: Lc.lat * D2R, longitude: Lc.lon * D2R, height: 0.4 };
    const out = []; let cur = null;
    for (let t = d0.getTime(); t < d0.getTime() + hours * 3600e3; t += 20e3) {
      const d = new Date(t), pv = sat.propagate(rec, d); if (!pv.position) continue; const gm = sat.gstime(d), ecf = sat.eciToEcf(pv.position, gm), la = sat.ecfToLookAngles(obs, ecf), el2 = la.elevation * R2D;
      const sunAlt = altaz(geo('gunes', d).ra, geo('gunes', d).dec, d).alt, s = sunEci(d), p = pv.position, dot = p.x * s[0] + p.y * s[1] + p.z * s[2], perp = Math.hypot(p.x - dot * s[0], p.y - dot * s[1], p.z - dot * s[2]), lit = dot > 0 || perp > 6371;
      if (el2 > 10) { const v = sunAlt < -6 && lit; if (!cur) cur = { start: d, max: el2, maxT: d, azS: la.azimuth * R2D, vis: v }; else { if (el2 > cur.max) { cur.max = el2; cur.maxT = d; } cur.vis = cur.vis || v; } cur.end = d; cur.azE = la.azimuth * R2D; }
      else if (cur) { out.push(cur); cur = null; }
    }
    if (cur) out.push(cur);
    return { L, list: out };
  }
  async function issText() {
    const { L, list } = await passes(48); const vis = list.filter(p => p.vis);
    const age = (() => { const y = +('20' + L[1].slice(18, 20)), doy = +L[1].slice(20, 32); return (Date.now() - (Date.UTC(y, 0, 1) + (doy - 1) * 864e5)) / 864e5; })();
    return `🛰 ISS GEÇİŞLERİ — ${LOC().ad}, önümüzdeki 48 saat (ufuktan >10°)\n` + (list.length ? list.slice(0, 8).map(p => `${p.vis ? '👁 GÖRÜNÜR' : '· görünmez (gündüz/gölgede)'} ${fmtT(p.start)} → ${fmtT(p.end).slice(-5)} · en yüksek ${p.max.toFixed(0)}° · ${YON(p.azS)} → ${YON(p.azE)}`).join('\n') : '• Geçiş yok.') + `\n${vis.length ? vis.length + ' görünür geçiş.' : 'Görünür geçiş yok.'} Kaynak: CelesTrak TLE (yaş ${age.toFixed(1)} gün) + SGP4; zaman belirsizliği ~±1 dk.`;
  }
  async function issNow(d0) { const sat = await satlib(), L = await tle(25544), rec = sat.twoline2satrec(L[1], L[2]), d = d0 instanceof Date ? d0 : new Date(), pv = sat.propagate(rec, d), gd = sat.eciToGeodetic(pv.position, sat.gstime(d)); const lat = gd.latitude * R2D, lon = gd.longitude * R2D, v = Math.hypot(pv.velocity.x, pv.velocity.y, pv.velocity.z); return `🛰 ISS ŞU AN: ${lat.toFixed(1)}° ${lat >= 0 ? 'K' : 'G'}, ${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'D' : 'B'} · yükseklik ${gd.height.toFixed(0)} km · hız ${(v * 3600).toFixed(0)} km/sa (SGP4).`; }

  /* ---------- güneş etkinliği + ötegezegen ---------- */
  async function solar() {
    const J = async u => { const r = await fetch(u); if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); };
    let fl = []; try { fl = await J('https://services.swpc.noaa.gov/json/goes/primary/xray-flares-7-day.json'); } catch {}
    let xr = null; try { const a = await J('https://services.swpc.noaa.gov/json/goes/primary/xrays-1-day.json'); xr = a.filter(x => x.energy === '0.1-0.8nm').at(-1); } catch {}
    const cls = f => f >= 1e-4 ? 'X' + (f / 1e-4).toFixed(1) : f >= 1e-5 ? 'M' + (f / 1e-5).toFixed(1) : f >= 1e-6 ? 'C' + (f / 1e-6).toFixed(1) : f >= 1e-7 ? 'B' + (f / 1e-7).toFixed(1) : 'A';
    const big = fl.filter(f => /^[MX]/.test(f.max_class || ''));
    let kp = ''; try { kp = (await window.jarvisDunya.space()).split('\n')[0]; } catch {}
    if (!xr && !fl.length) throw Error('NOAA SWPC verisine ulaşılamadı.');
    return `☀ GÜNEŞ ETKİNLİĞİ (NOAA SWPC, GOES — canlı)\n• Anlık X-ışını akısı: ${xr ? cls(xr.flux) + ' sınıfı' : '—'} (${xr ? String(xr.time_tag).replace('T', ' ').slice(0, 16) + ' UTC' : ''})\n• Son 7 gün M/X patlaması: ${big.length ? big.slice(-6).map(f => `${f.max_class} (${String(f.max_time || f.begin_time).slice(0, 16).replace('T', ' ')})`).join(', ') : 'yok'}\n${kp ? '• ' + kp.replace(/^🌌 /, '') : ''}`;
  }
  async function exoplanet(q) {
    const name = q.replace(/'/g, ''), sql = `select pl_name,hostname,pl_rade,pl_bmasse,pl_orbper,pl_eqt,disc_year,sy_dist,discoverymethod from ps where default_flag=1 and (upper(pl_name) like upper('%${name}%') or upper(hostname) like upper('%${name}%'))`;
    const U = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?format=json&query=' + encodeURIComponent(sql); let L, via = 'doğrudan';
    try { const ac = new AbortController(), to = setTimeout(() => ac.abort(), 15000); const r = await fetch(U, { signal: ac.signal }).finally(() => clearTimeout(to)); if (!r.ok) throw Error('HTTP ' + r.status); L = await r.json(); }
    catch (e) { if (!window.jarvisSrc?.jinaJ) throw Error('NASA Exoplanet Archive’a ulaşılamadı (' + e.message + ')'); L = await window.jarvisSrc.jinaJ(U, 25000); via = 'r.jina.ai geçidi (arşiv tarayıcıya CORS izni vermiyor)'; }
    if (!Array.isArray(L)) throw Error('NASA arşivi beklenmeyen yanıt verdi.');
    if (!L.length) return `“${q}” için kayıtlı ötegezegen bulunamadı (NASA Exoplanet Archive).`;
    const f = (v, d = 1) => v == null ? '—' : (+v).toLocaleString('tr-TR', { maximumFractionDigits: d });
    return `🪐 ÖTEGEZEGENLER — “${q}” (${L.length}) · NASA Exoplanet Archive\n` + L.slice(0, 10).map(p => `• ${p.pl_name}: yarıçap ${f(p.pl_rade, 2)} R⊕ · kütle ${f(p.pl_bmasse, 2)} M⊕ · yörünge ${f(p.pl_orbper, 2)} gün · denge sıc. ${f(p.pl_eqt, 0)} K · uzaklık ${f(p.sy_dist, 1)} pc · ${p.disc_year} (${p.discoverymethod})`).join('\n') + `\n“—”: arşivde ölçüm yok. Erişim: ${via}.`;
  }

  /* ---------- N-cisim yörünge simülasyonu (leapfrog) ---------- */
  const GM = { gunes: 2.959122082855911e-4, merkur: 4.9125e-11, venus: 7.2435e-10, dunya: 8.9970e-10, mars: 9.5495e-11, jupiter: 2.8253e-7, saturn: 8.4597e-8, uranus: 1.2920e-8, neptun: 1.5244e-8 }; // AU³/gün²
  function nbody(days = 365, d0 = new Date(), dt = 0.25) {
    const B = Object.keys(GM), pos = B.map(b => b === 'gunes' ? [0, 0, 0] : helio(b, d0)), vel = B.map(b => b === 'gunes' ? [0, 0, 0] : (() => { const a = helio(b, new Date(d0.getTime() - 432e5)), c = helio(b, new Date(d0.getTime() + 432e5)); return a.map((v, i) => c[i] - v); })());
    let tot = 0; const mv = [0, 0, 0]; B.forEach((b, i) => { tot += GM[b]; for (let k = 0; k < 3; k++) mv[k] += GM[b] * vel[i][k]; }); for (let i = 0; i < B.length; i++) for (let k = 0; k < 3; k++) vel[i][k] -= mv[k] / tot; // kütle merkezi durgun
    const acc = () => B.map((_, i) => { const a = [0, 0, 0]; B.forEach((bj, j) => { if (i === j) return; const d = [0, 1, 2].map(k => pos[j][k] - pos[i][k]), r = Math.hypot(...d), f = GM[bj] / (r * r * r); for (let k = 0; k < 3; k++) a[k] += f * d[k]; }); return a; });
    const energy = () => { let E = 0; B.forEach((b, i) => { E += 0.5 * GM[b] * (vel[i][0] ** 2 + vel[i][1] ** 2 + vel[i][2] ** 2); for (let j = i + 1; j < B.length; j++) E -= GM[b] * GM[B[j]] / Math.hypot(...[0, 1, 2].map(k => pos[j][k] - pos[i][k])); }); return E; };
    const E0 = energy(); let a = acc(); const n = Math.round(days / dt);
    for (let s = 0; s < n; s++) { for (let i = 0; i < B.length; i++) for (let k = 0; k < 3; k++) { vel[i][k] += 0.5 * dt * a[i][k]; pos[i][k] += dt * vel[i][k]; } a = acc(); for (let i = 0; i < B.length; i++) for (let k = 0; k < 3; k++) vel[i][k] += 0.5 * dt * a[i][k]; }
    const E1 = energy(), d1 = new Date(d0.getTime() + days * 864e5), iS = 0, iE = B.indexOf('dunya'), eph = helio('dunya', d1), sim = pos[iE].map((v, k) => v - pos[iS][k]), err = Math.hypot(...sim.map((v, k) => v - eph[k])) * 149597870.7;
    return { days, dt, n, dE: Math.abs((E1 - E0) / E0), errKm: err, simDist: Math.hypot(...sim) };
  }

  /* ---------- konum ---------- */
  async function useHere() { const p = await new Promise((res, rej) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000, maximumAge: 6e5 }) : rej(Error('konum yok'))); S.set('konum', { lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3), ad: 'bulunduğun yer' }); return `📍 Gözlem konumu güncellendi (${p.coords.latitude.toFixed(2)}, ${p.coords.longitude.toFixed(2)}).`; }

  /* ---------- komutlar ---------- */
  const PN2 = { merkur: 'merkur', venus: 'venus', mars: 'mars', jupiter: 'jupiter', saturn: 'saturn', uranus: 'uranus', neptun: 'neptun', ay: 'ay', gunes: 'gunes' };
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/[.!?]+$/, ''); let m;
    if (/^(gokyuzu|bu gece gokyuzunde ne var|bu gece hangi gezegenler gorunur|gece gokyuzu|gokyuzu durumu|gezegenler nerede)$/.test(f)) return tonight();
    if (/^(gokyuzu haritasi|yildiz haritasi|gok haritasi)( ac| goster)?$/.test(f)) return later(skyPanel, '🌌 Yıldız kataloğu yükleniyor…');
    if ((m = f.match(/^(merkur|venus|mars|jupiter|saturn|uranus|neptun|ay|gunes)( gezegeni)? (nerede|simdi nerede|konumu|gorunur mu)$/))) { const p = PN2[m[1]], d = new Date(), g = geo(p, d), h = altaz(g.ra, g.dec, d); return `${TRN[p]}: ${h.alt > 0 ? `ufkun ${h.alt.toFixed(0)}° üstünde, ${YON(h.az)} (az ${h.az.toFixed(0)}°)` : `şu an ufkun altında (${h.alt.toFixed(0)}°)`} · RA ${(g.ra / 15).toFixed(2)} sa, Dek ${g.dec.toFixed(1)}° · uzaklık ${p === 'ay' ? (g.r * 149597870.7).toFixed(0) + ' km' : g.r.toFixed(3) + ' AU'} (${LOC().ad}). Belirsizlik ${p === 'ay' ? '~0,5°' : '~0,1°'}.`; }
    if (/^(ay evresi|ay ne durumda|ayin evresi|bu gece ay)$/.test(f)) { const p = moonPhase(new Date()); return `🌙 ${p.ad} — %${Math.round(p.aydinlik * 100)} aydınlık (Güneş–Ay uzanımı ${p.el.toFixed(0)}°).`; }
    if ((m = f.match(/^(gok olaylari|astronomi olaylari|gokyuzu olaylari|olay radari)( (\d{1,3}) gun)?$/))) return later(() => events(m[3] ? Math.min(+m[3], 120) : 30), '🗓 Hesaplanıyor…');
    if (/^(iss ne zaman gececek|iss gecisleri|uzay istasyonu ne zaman gececek|uydu gecisleri|iss gorunur mu)$/.test(f)) return later(issText, '🛰 TLE alınıyor, geçişler hesaplanıyor…');
    if (/^(iss nerede|uzay istasyonu nerede|iss simdi nerede)$/.test(f)) return later(issNow, '🛰 Hesaplanıyor…');
    if (/^(gunes aktivitesi|gunes patlamasi var mi|gunes patlamalari|gunes etkinligi)$/.test(f)) return later(solar, '☀ NOAA verisi alınıyor…');
    if ((m = raw.match(/^(?:ötegezegen|otegezegen|exoplanet)\s*:\s*(.{2,40})$/i))) return later(() => exoplanet(m[1].trim()), '🪐 NASA arşivi sorgulanıyor…');
    if ((m = f.match(/^yorunge simulasyonu( (\d{1,5}) gun)?$/))) return later(() => { const r = nbody(m[2] ? Math.min(+m[2], 3650) : 365); return `🪐 N-CİSİM YÖRÜNGE SİMÜLASYONU (Güneş + 8 gezegen, leapfrog, Δt ${r.dt} gün, ${r.n} adım, ${r.days} gün)\n• Enerji korunum hatası: ${r.dE.toExponential(2)} (simplektik yöntem — küçük olmalı)\n• Dünya’nın simülasyon sonundaki konumu efemeristen ${r.errKm.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} km sapıyor (Ay ve göreliliğin ihmali + başlangıç hızının sayısal türevi kaynaklı)\n• Dünya–Güneş uzaklığı ${r.simDist.toFixed(4)} AU`; }, '🪐 Simülasyon çalışıyor…');
    if (/^(gozlem konumumu guncelle|konumumu gokyuzu icin kullan)$/.test(f)) return later(useHere, '📍 Konum alınıyor…');
    if (/^(gozlemevi|astronomi komutlari|gozlemevi testi)$/.test(f)) return /testi$/.test(f) ? later(async () => (await selfTest()).text, '🔭 Sınanıyor…') : HELP;
    return _lc(t0);
  };
  const HELP = `🔭 GÖZLEMEVİ KOMUTLARI
“bu gece gökyüzünde ne var” · “gökyüzü haritası” · “Mars nerede” · “ay evresi” · “gök olayları 60 gün”
“ISS ne zaman geçecek” · “ISS nerede” · “güneş aktivitesi” · “ötegezegen: TRAPPIST-1” · “yörünge simülasyonu 365 gün” · “gözlem konumumu güncelle”`;

  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('Dünya–Güneş: günberi 2026-01-03 ≈ 0,9833 AU, günöte 2026-07-06 ≈ 1,0166 AU', () => { const a = Math.hypot(...helio('dunya', new Date('2026-01-03T17:00Z'))), b = Math.hypot(...helio('dunya', new Date('2026-07-06T17:00Z'))); return { ok: Math.abs(a - 0.98330) < 0.0005 && Math.abs(b - 1.01664) < 0.0005, k: `${a.toFixed(5)} / ${b.toFixed(5)}` }; });
    await T('Güneş 2026 Mart ekinoksunda (20 Mart 14:46 UTC) Dek ≈ 0°', () => { const g = geo('gunes', new Date('2026-03-20T14:46Z')); return { ok: Math.abs(g.dec) < 0.05, k: `Dek ${g.dec.toFixed(3)}°` }; });
    await T('Kepler: Jüpiter yörünge yarıçapı 4,95–5,46 AU', () => { const r = Math.hypot(...helio('jupiter', new Date())); return { ok: r > 4.94 && r < 5.47, k: r.toFixed(3) + ' AU' }; });
    await T('N-cisim: 1 yılda enerji hatası < 1e-6', () => { const r = nbody(365); return { ok: r.dE < 1e-6 && r.errKm < 5e6, k: `ΔE ${r.dE.toExponential(1)} · Dünya sapması ${Math.round(r.errKm).toLocaleString('tr-TR')} km` }; });
    await T('yıldız kataloğu', async () => { const C = await catalog(); return { ok: C.yildiz.length > 900 && C.yildiz.some(s => s[3] === 'Sirius'), k: `${C.yildiz.length} yıldız · ${C.cizgi.length} çizgi` }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🔭 GÖZLEMEVİ TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  window.jarvisGok = { helio, geo, geoEcl, altaz, sep, moonPhase, tonight, events, skyPanel, passes, issText, issNow, solar, exoplanet, nbody, catalog, LOC, jd, gmst, selfTest };
})();
