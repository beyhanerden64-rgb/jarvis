'use strict';
/* SATÜRN 47.0 — FİNANS ÇEKİRDEĞİ (saf matematik; tarayıcıda ve GitHub bulut çalıştırıcısında AYNI kod)
 * Veri getirmez, ağ kullanmaz: yalnız verilen fiyat serilerini işler → test edilebilir, tekrarlanabilir.
 * İlke: kanıt yoksa SESSİZ (işlem yok). Olasılıklar ileriye dönük testle (walk-forward) kalibre edilir; anlamlı beceri yoksa
 * taban orana büzülür. Hiçbir yerde kesinlik/garanti üretilmez. Otomatik alım-satım YOKTUR (yalnız sanal işlem). */
(function (G) {
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const std = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const logit = p => Math.log(clamp(p, 1e-4, 1 - 1e-4) / (1 - clamp(p, 1e-4, 1 - 1e-4)));
  const sig = x => 1 / (1 + Math.exp(-x));
  const q = (a, p) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
  const pctRank = (a, v) => a.length ? a.filter(x => x <= v).length / a.length : 0.5;
  function rng(seed = 42) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const normal = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const studentT = (r, df) => { let c = 0; for (let i = 0; i < df; i++) { const z = normal(r); c += z * z; } return normal(r) / Math.sqrt(c / df) / Math.sqrt(df / (df - 2)); };
  const normCdf = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };

  /* ---------- göstergeler ---------- */
  const rets = c => c.slice(1).map((x, i) => Math.log(x / c[i]));
  const sma = (a, n, e = a.length) => mean(a.slice(Math.max(0, e - n), e));
  function rsi(c, e = c.length, p = 14) { let g = 0, l = 0; for (let i = Math.max(1, e - p); i < e; i++) { const d = c[i] - c[i - 1]; d > 0 ? g += d : l -= d; } return l === 0 ? (g === 0 ? 50 : 100) : 100 - 100 / (1 + g / l); }
  function atr(S, e = S.c.length, p = 14) { const a = []; for (let i = Math.max(1, e - p); i < e; i++) a.push(Math.max(S.h[i] - S.l[i], Math.abs(S.h[i] - S.c[i - 1]), Math.abs(S.l[i] - S.c[i - 1]))); return mean(a) || S.c[e - 1] * 0.02; }
  const bbw = (c, e = c.length, n = 20) => { const w = c.slice(Math.max(0, e - n), e), m = mean(w); return m ? 4 * std(w) / m : 0; };
  const er = (c, e = c.length, n = 20) => { const s = Math.max(0, e - n); let path = 0; for (let i = s + 1; i < e; i++) path += Math.abs(c[i] - c[i - 1]); return path ? Math.abs(c[e - 1] - c[s]) / path : 0; }; /* Kaufman verim oranı: trend gücü */
  function cmf(S, e = S.c.length, n = 20) { let mfv = 0, vol = 0; for (let i = Math.max(0, e - n); i < e; i++) { const r = S.h[i] - S.l[i]; if (r > 0) mfv += ((S.c[i] - S.l[i]) - (S.h[i] - S.c[i])) / r * S.v[i]; vol += S.v[i]; } return vol ? mfv / vol : 0; }
  function obvSlope(S, e = S.c.length, n = 20) { let o = 0; const a = []; for (let i = Math.max(1, e - n); i < e; i++) { o += S.c[i] > S.c[i - 1] ? S.v[i] : S.c[i] < S.c[i - 1] ? -S.v[i] : 0; a.push(o); } const vm = mean(S.v.slice(Math.max(0, e - n), e)) || 1; return a.length > 1 ? (a.at(-1) - a[0]) / (vm * a.length) : 0; }
  const vz = (v, e = v.length, n = 30) => { const w = v.slice(Math.max(0, e - n - 1), e - 1), s = std(w); return s ? (v[e - 1] - mean(w)) / s : 0; };

  /* ---------- 24 VERİ BÜTÜNLÜĞÜ ---------- */
  function integrity(S, o = {}) {
    const P = [], n = S.c?.length || 0, now = o.now || Date.now(), step = o.stepMs || 864e5;
    if (n < (o.minLen || 120)) P.push(`geçmiş kısa (${n} mum)`);
    if (S.c?.some(x => !(x > 0) || !isFinite(x))) P.push('sıfır/negatif/geçersiz fiyat');
    if (S.t?.length) { const age = now - S.t.at(-1); if (age > (o.maxAge || step * (o.stock ? 4.2 : 2.2))) P.push(`veri ESKİ (${Math.round(age / 36e5)} saat)`); const dt = S.t.slice(1).map((t, i) => t - S.t[i]).filter(d => d > 0).sort((a, b) => a - b), md = dt[dt.length >> 1] || step; if (dt.some(d => d > md * (o.stock ? 6 : 3.5))) P.push('veride boşluk'); }
    if (n > 30) { /* 48.3: sıçramanın kendisi std'yi şişirip kendini gizliyordu (maskeleme) → dayanıklı σ (MAD), son 60 getiride 20σ+ = veri hatası şüphesi */ const r = rets(S.c), w = r.slice(-250), md = q(w, 0.5), s = 1.4826 * q(w.map(x => Math.abs(x - md)), 0.5), big = r.slice(-60).filter(x => Math.abs(x - md) > 20 * s).length; if (s && big) P.push(`${big} aşırı sıçrama (20σ+, dayanıklı ölçüm)`); const flat = S.c.slice(-20).every(x => x === S.c.at(-1)); if (flat) P.push('fiyat donmuş (20 mum aynı)'); }
    if (o.ref && S.c?.length) { const d = Math.abs(S.c.at(-1) / o.ref - 1); if (d > (o.refTol || 0.02)) P.push(`kaynaklar çelişiyor (%${(d * 100).toFixed(1)} fark)`); }
    return { ok: !P.length, P };
  }

  /* ---------- 9 REJİM ---------- */
  function regime(c, e = c.length) {
    if (e < 210) return { ad: 'belirsiz (kısa veri)', kod: 'x', volPct: 0.5 };
    const p = c[e - 1], m50 = sma(c, 50, e), m200 = sma(c, 200, e), r = rets(c.slice(0, e)), vols = []; for (let i = Math.max(21, r.length - 365); i <= r.length; i++) vols.push(std(r.slice(i - 20, i)));
    const vp = pctRank(vols, vols.at(-1)), t = er(c, e, 60);
    const kod = vp > 0.9 ? 'v' : p > m200 && m50 > m200 && t > 0.15 ? 'b' : p < m200 && m50 < m200 && t > 0.15 ? 'a' : 'y';
    return { kod, ad: { v: 'YÜKSEK OYNAKLIK', b: 'BOĞA', a: 'AYI', y: 'YATAY' }[kod], volPct: vp, trend: t, uzak200: p / m200 - 1 };
  }

  /* ---------- 15 KIRILIM ---------- */
  function breakout(S, e = S.c.length) {
    if (e < 140) return { kod: 'x', ad: 'veri kısa' };
    const W = []; for (let i = e - 120; i <= e; i++) W.push(bbw(S.c, i));
    const sq = pctRank(W, W.at(-1)), hi20 = Math.max(...S.h.slice(e - 21, e - 1)), v = vz(S.v, e, 30), p = S.c[e - 1], m = sma(S.c, 20, e), up = m + 2 * std(S.c.slice(e - 20, e));
    if (p > hi20 && v > 1.5) return { kod: 'k', ad: 'KIRILIM (20 günlük zirve + hacim)', sq, v };
    if (sq < 0.2 && v > 0.5 && p > m && p > up - (up - m) * 0.5) return { kod: 'e', ad: 'ERKEN KIRILIM ADAYI (sıkışma + artan hacim)', sq, v };
    if (sq < 0.2) return { kod: 's', ad: 'sıkışma (yön belirsiz)', sq, v };
    return { kod: 'n', ad: 'kırılım yok', sq, v };
  }

  /* ---------- 4/5 KURUMSAL AKIŞ + AKILLI PARA (doğrulanabilir borsa verisinden vekil ölçüler) ---------- */
  function flow(S, e = S.c.length) {
    const cm = cmf(S, e), ob = obvSlope(S, e), pr = S.c[e - 1] / S.c[Math.max(0, e - 21)] - 1, K = [];
    let tb = null; if (S.tb?.length) { const r = i => S.v[i] ? S.tb[i] / S.v[i] : 0.5, a = [], b = []; for (let i = Math.max(0, e - 90); i < e; i++) (i >= e - 7 ? a : b).push(r(i)); const s = std(b); tb = s ? (mean(a) - mean(b)) / s : 0; }
    const big = []; for (let i = Math.max(1, e - 20); i < e; i++) if (vz(S.v, i + 1, 60) > 2) big.push(Math.sign(S.c[i] - S.c[i - 1]));
    let skor = 0; skor += clamp(cm * 4, -1, 1); skor += clamp(ob * 2, -1, 1); if (tb != null) skor += clamp(tb / 2, -1, 1); skor += clamp(mean(big.length ? big : [0]), -1, 1);
    const div = ob > 0.15 && pr < 0.02 ? 'BİRİKİM uyumsuzluğu (fiyat yatay/düşerken hacim alıcı tarafta)' : ob < -0.15 && pr > -0.02 ? 'DAĞITIM uyumsuzluğu (fiyat yükselirken hacim satıcı tarafta)' : '';
    if (div) K.push(div); if (tb != null && Math.abs(tb) > 1.5) K.push(`piyasa alıcı oranı ${tb > 0 ? 'yükseldi' : 'düştü'} (z=${tb.toFixed(1)})`); if (big.length) K.push(`20 günde ${big.length} büyük hacimli gün (${big.filter(x => x > 0).length} yukarı)`);
    return { skor, durum: skor > 1 ? 'BİRİKİM' : skor < -1 ? 'DAĞITIM' : 'nötr', cmf: cm, obv: ob, taker: tb, notlar: K };
  }

  /* ---------- 16 MANİPÜLASYON KALKANI ---------- */
  function manipulation(S, m = {}, e = S.c.length) {
    const F = [], c = S.c;
    if (m.quoteVol24 != null && m.quoteVol24 < (m.minLiq || 5e6)) F.push({ ciddi: true, ad: `düşük likidite (24s hacim ${(m.quoteVol24 / 1e6).toFixed(1)} M$)` });
    for (let i = Math.max(5, e - 12); i < e; i++) { const r5 = c[i] / c[i - 5] - 1; if (r5 > 0.5 && c[e - 1] < Math.max(...c.slice(i - 5, e)) * 0.8) { F.push({ ciddi: true, ad: 'pompala-boşalt örüntüsü (5 günde +%50, ardından sert dönüş)' }); break; } }
    const z = vz(S.v, e, 60), r1 = Math.abs(c[e - 1] / c[e - 2] - 1); if (z > 4 && r1 < 0.01) F.push({ ciddi: false, ad: 'fiyatsız hacim patlaması (sahte hacim şüphesi)' });
    if (S.n?.length && S.n[e - 1]) { const sz = S.n.slice(Math.max(0, e - 60), e).map((n, j) => S.v[Math.max(0, e - 60) + j] / Math.max(1, n)), zz = std(sz.slice(0, -1)) ? (sz.at(-1) - mean(sz.slice(0, -1))) / std(sz.slice(0, -1)) : 0; if (Math.abs(zz) > 5) F.push({ ciddi: false, ad: `ortalama işlem büyüklüğü olağandışı (z=${zz.toFixed(1)})` }); }
    let wick = 0; for (let i = Math.max(0, e - 5); i < e; i++) { const body = Math.abs(c[i] - (S.o?.[i] ?? c[i])), up = S.h[i] - Math.max(c[i], S.o?.[i] ?? c[i]); if (up > 3 * Math.max(body, c[i] * 0.002)) wick++; } if (wick >= 3) F.push({ ciddi: false, ad: 'tekrarlayan uzun üst fitiller (satış baskısı/tuzak)' });
    if (m.spread != null && m.spread > 0.005) F.push({ ciddi: true, ad: `geniş alış-satış makası (%${(m.spread * 100).toFixed(2)})` });
    if (m.spoof) F.push({ ciddi: false, ad: 'emir defterinde kaybolan büyük duvar (sahte emir şüphesi)' });
    return { temiz: !F.some(f => f.ciddi), F };
  }

  /* ---------- 13 EMİR DEFTERİ ---------- */
  function orderbook(d, prev) {
    if (!d || !Array.isArray(d.bids) || !Array.isArray(d.asks)) return null;
    const bids = (d.bids || []).map(([p, q]) => [+p, +q]), asks = (d.asks || []).map(([p, q]) => [+p, +q]); if (!bids.length || !asks.length) return null;
    const mid = (bids[0][0] + asks[0][0]) / 2, spread = (asks[0][0] - bids[0][0]) / mid, within = (L, f) => L.filter(([p]) => Math.abs(p / mid - 1) <= f).reduce((s, [p, q]) => s + p * q, 0);
    const b1 = within(bids, 0.01), a1 = within(asks, 0.01), imb = (b1 - a1) / ((b1 + a1) || 1), sizes = [...bids, ...asks].map(([p, q]) => p * q).sort((a, b) => a - b), med = sizes[sizes.length >> 1] || 1;
    const walls = [...bids.map(x => ['alış', ...x]), ...asks.map(x => ['satış', ...x])].filter(([, p, qq]) => p * qq > 8 * med).map(([y, p, qq]) => ({ yon: y, fiyat: p, tutar: p * qq }));
    let spoof = false; if (prev?.walls?.length) spoof = prev.walls.some(w => w.tutar > 20 * med && !walls.some(x => x.yon === w.yon && Math.abs(x.fiyat / w.fiyat - 1) < 0.001));
    return { mid, spread, derinlik1: b1 + a1, dengesizlik: imb, baski: imb > 0.2 ? 'ALIŞ baskısı' : imb < -0.2 ? 'SATIŞ baskısı' : 'dengeli', walls: walls.slice(0, 6), spoof };
  }

  /* ---------- 3/29/22 AJANLAR + İLERİYE DÖNÜK (walk-forward) KALİBRASYON ---------- */
  /* Her ajan bir “ham skor” üretir (yalnız o güne kadarki veri). Skor → olasılık eşlemesi o varlığın GEÇMİŞİNDE ileriye dönük öğrenilir:
   * ilk yarıda lojistik uyum, ikinci (görülmemiş) yarıda puanlama. Beceri anlamlı değilse olasılık taban orana büzülür, güven 0. */
  const AGENTS = {
    teknik: (S, e) => { const c = S.c, p = c[e - 1], m20 = sma(c, 20, e), m50 = sma(c, 50, e), m200 = sma(c, Math.min(200, e), e), r = rsi(c, e); return 0.8 * Math.sign(p - m50) + 0.6 * Math.sign(m50 - m200) + 0.5 * Math.tanh((p / m20 - 1) * 20) + 0.4 * (r > 70 ? -1 : r < 30 ? 1 : (r - 50) / 40); },
    istatistik: (S, e) => { const r = rets(S.c.slice(0, e)), s = std(r.slice(-60)) || 1e-9, m5 = r.slice(-5).reduce((a, b) => a + b, 0), m20 = r.slice(-20).reduce((a, b) => a + b, 0), z = (S.c[e - 1] - sma(S.c, 20, e)) / (std(S.c.slice(e - 20, e)) || 1); return 0.5 * m20 / (s * Math.sqrt(20)) + 0.3 * m5 / (s * Math.sqrt(5)) - 0.25 * Math.tanh(z / 2); },
    davranis: (S, e, X) => { const r = rsi(S.c, e), fg = X?.fng?.(S.t?.[e - 1]); let s = (50 - r) / 25; if (fg != null) s += (50 - fg) / 25; return s; },
    makro: (S, e, X) => { if (!X?.macro) return null; const m = X.macro(S.t?.[e - 1]); return m == null ? null : m; },
    akis: (S, e) => flow(S, e).skor,
    temel: () => null, /* ücretsiz, güvenilir temel veri yok → ajan çekimser (dürüst) */
    benzer: (S, e) => knnScore(S, e) /* makine öğrenmesi: çok değişkenli lojistik regresyon (6 özellik, kayan yeniden eğitim) */
  };
  /* 4 ML: geçmişte bugüne en çok benzeyen 25 an (5/20/60 g getiri, oynaklık, RSI, 50g ortalamaya uzaklık) → sonraki 5 mumda yükseliş oranı.
   * Sızıntı yok: komşular yalnız sonucu e anında BİLİNEN mumlardan (j ≤ e−6) seçilir. */
  const KNN = new WeakMap();
  function featAt(S, j) { const c = S.c; if (j < 61) return null; const r = (a, b) => Math.log(c[a] / c[b]); let v = 0; for (let i = j - 19; i < j; i++) v += r(i, i - 1) ** 2; return [r(j - 1, j - 6), r(j - 1, j - 21), r(j - 1, j - 61), Math.sqrt(v / 19), rsi(c, j) / 100, c[j - 1] / sma(c, 50, j) - 1]; }
  function knnScore(S, e) { /* 4 ML: çok değişkenli lojistik regresyon, genişleyen pencere, 20 mumda bir yeniden eğitim (yalnız sonucu bilinen geçmişle) */
    let F0 = KNN.get(S); if (!F0 || F0.n !== S.c.length) { const f = Array.from({ length: S.c.length + 1 }, (_, j) => featAt(S, j)), ok = f.filter(Boolean), m = [0, 1, 2, 3, 4, 5].map(d => mean(ok.map(x => x[d]))), sd = [0, 1, 2, 3, 4, 5].map(d => std(ok.map(x => x[d])) || 1); F0 = { n: S.c.length, f: f.map(x => x && x.map((v, d) => (v - m[d]) / sd[d])), w: new Map() }; KNN.set(S, F0); }
    const q0 = F0.f[e]; if (!q0) return null; const key = Math.floor(e / 20) * 20;
    let w = F0.w.get(key); if (!w) { const X = [], Y = []; for (let j = 61; j <= key - 6; j++) { const x = F0.f[j]; if (x) { X.push(x); Y.push(S.c[j + 4] > S.c[j - 1] ? 1 : 0); } } if (X.length < 100) return null; w = Array(7).fill(0); for (let it = 0; it < 150; it++) { const g = Array(7).fill(0); for (let i = 0; i < X.length; i++) { let z = w[0]; for (let k = 0; k < 6; k++) z += w[k + 1] * X[i][k]; const d = sig(z) - Y[i]; g[0] += d; for (let k = 0; k < 6; k++) g[k + 1] += d * X[i][k]; } for (let k = 0; k < 7; k++) w[k] -= 0.3 * g[k] / X.length + (k ? 0.003 * w[k] : 0); } F0.w.set(key, w); }
    let z = w[0]; for (let k = 0; k < 6; k++) z += w[k + 1] * q0[k]; return sig(z) - 0.5;
  }

  function fitLogit(X, Y) { let a = 0, b = 0; for (let it = 0; it < 300; it++) { let ga = 0, gb = 0; for (let i = 0; i < X.length; i++) { const p = sig(a + b * X[i]), d = p - Y[i]; ga += d; gb += d * X[i]; } a -= 0.5 * ga / X.length + 0.001 * a; b -= 0.5 * gb / X.length + 0.01 * b; } return [a, b]; }
  function walkForward(S, H, fn, X, o = {}) {
    const n = S.c.length, start = Math.max(o.warm || 210, n - (o.span || 700)), xs = [], ys = [], idx = [];
    for (let e = start; e <= n - H; e++) { const s = fn(S, e, X); if (s == null || !isFinite(s)) continue; xs.push(s); ys.push(S.c[e - 1 + H] > S.c[e - 1] ? 1 : 0); idx.push(e); }
    const base = ys.length ? mean(ys) : 0.5, cur = fn(S, n, X);
    if (xs.length < 80 || cur == null || !isFinite(cur)) return { p: base, base, guven: 0, beceri: 0, n: xs.length, pval: 1, ham: cur, cekimser: cur == null };
    const half = xs.length >> 1, [a, b] = fitLogit(xs.slice(0, half), ys.slice(0, half));
    /* bağımsızlık için H adım atlayarak puanla (örtüşen vadeler şişirmesin) */
    let bs = 0, bb = 0, hit = 0, k = 0; const bTest = mean(ys.slice(0, half)), D = [];
    for (let i = half; i < xs.length; i += Math.max(1, H)) { const p = sig(a + b * xs[i]), e1 = (p - ys[i]) ** 2, e0 = (bTest - ys[i]) ** 2; bs += e1; bb += e0; D.push(e0 - e1); hit += (p > 0.5) === (ys[i] === 1) ? 1 : 0; k++; }
    /* Diebold–Mariano: modelin Brier hatası taban orandan anlamlı derecede düşük mü (eşli, örtüşmesiz örnekler) */
    const skill = bb ? 1 - bs / bb : 0, acc = k ? hit / k : 0.5, sd = std(D), z = k > 2 && sd ? mean(D) / (sd / Math.sqrt(k)) : 0, pval = 1 - normCdf(z);
    const [a2, b2] = fitLogit(xs, ys), raw = sig(a2 + b2 * cur), guven = skill > 0 && pval < 0.1 ? clamp(skill * 4, 0, 1) : 0;
    const oos = []; for (let i = half; i < xs.length; i++) oos.push({ e: idx[i], p: sig(a + b * xs[i]) }); /* yalnız İLK yarıyla eğitilmiş modelin, görmediği günlerdeki tahminleri */
    return { p: base + (raw - base) * guven, base, guven, beceri: skill, isabet: acc, n: k, pval, ham: cur, oos, bTest };
  }
  function ensemble(R, W = {}) {
    const act = Object.entries(R).filter(([, r]) => r && r.guven > 0), base = mean(Object.values(R).filter(Boolean).map(r => r.base)) || 0.5;
    if (!act.length) return { p: base, base, katilan: 0, oy: { yukari: 0, asagi: 0 } };
    /* ajanlar ilişkili olabilir (teknik ↔ istatistik): log-odds sapmalarının AĞIRLIKLI ORTALAMASI alınır, uyum için yalnız ılımlı artırım (en çok ×1.5) */
    let dev = 0, ws = 0; for (const [k, r] of act) { const w = (W[k] ?? 1) * r.guven; dev += w * (logit(r.p) - logit(r.base)); ws += w; }
    const same = act.filter(([, r]) => Math.sign(r.p - r.base) === Math.sign(dev)).length, boost = 1 + Math.min(0.5, 0.125 * Math.max(0, same - 1));
    const p = sig(logit(base) + (ws ? dev / ws : 0) * boost);
    return { p: clamp(p, 0.02, 0.98), base, katilan: act.length, oy: { yukari: act.filter(([, r]) => r.p > r.base + 0.02).length, asagi: act.filter(([, r]) => r.p < r.base - 0.02).length } };
  }
  /* 21 uyarlamalı ağırlık: çözülmüş tahminlerden çarpımsal ağırlık güncellemesi (Brier ile) */
  function adaptWeights(W, rec, eta = 2) { const out = { ...W }; for (const k of Object.keys(rec.ajan || {})) { const pk = rec.ajan[k]; if (pk == null) continue; const br = (pk - rec.sonuc) ** 2, brB = (rec.base - rec.sonuc) ** 2; out[k] = clamp((out[k] ?? 1) * Math.exp(eta * (brB - br)), 0.2, 3); } return out; }

  /* ---------- 7 BAYES ---------- */
  function bayes(prior, obs) { /* prior: {a,b}; obs: [{y:0/1}] → Beta sonrası */ let a = prior.a, b = prior.b; for (const o of obs) o.y ? a++ : b++; const m = a / (a + b), sd = Math.sqrt(a * b / ((a + b) ** 2 * (a + b + 1))); return { a, b, ort: m, alt: clamp(m - 1.645 * sd, 0, 1), ust: clamp(m + 1.645 * sd, 0, 1) }; }

  /* ---------- 8 MONTE CARLO (blok önyükleme + oynaklık ölçekleme) ---------- */
  function monteCarlo(c, H, o = {}) {
    const r = rets(c).slice(-(o.look || 750)), N = o.n || 5000, R = rng(o.seed || 7), blk = o.blk || 5, cur = std(r.slice(-20)), hv = std(r) || 1e-9, sc = clamp(cur / hv, 0.5, 2.5), p0 = c.at(-1);
    const end = [], mdd = [], hitT = { t: 0, s: 0 }, T = o.target, Sl = o.stop;
    for (let k = 0; k < N; k++) {
      let lp = 0, pk = 0, dd = 0, done = false;
      for (let s = 0; s < H;) { const j = Math.floor(R() * Math.max(1, r.length - blk)); for (let b = 0; b < blk && s < H; b++, s++) { lp += (o.tail ? studentT(R, 3) * hv : r[j + b]) * sc; pk = Math.max(pk, lp); dd = Math.min(dd, lp - pk); if (!done && T && p0 * Math.exp(lp) >= T) { hitT.t++; done = true; } if (!done && Sl && p0 * Math.exp(lp) <= Sl) { hitT.s++; done = true; } } }
      end.push(Math.exp(lp) - 1); mdd.push(Math.exp(dd) - 1);
    }
    const e05 = q(end, 0.05), loss = end.filter(x => x <= e05);
    return { pUp: end.filter(x => x > 0).length / N, q05: q(end, 0.05), q10: q(end, 0.1), q25: q(end, 0.25), q50: q(end, 0.5), q75: q(end, 0.75), q90: q(end, 0.9), var95: -q(end, 0.05), cvar95: -mean(loss), mddMed: q(mdd, 0.5), mdd95: q(mdd, 0.05), pHedef: T ? hitT.t / N : null, pStop: Sl ? hitT.s / N : null, n: N, olcek: sc };
  }

  /* ---------- 18 RİSK + seviye planı ---------- */
  function plan(S, H, pUp, o = {}) {
    /* stop/hedef VADEYE göre ölçeklenir: vade oynaklığı σ_H = σ·√H. 4 stop genişliği (0.75–1.5 σ_H) 2000'er senaryoyla denenir;
     * hedef = 2 × risk. “Hedefe önce ulaşma ≥ %30 ve stoptan olası” koşulunu sağlayanlardan beklenen net getirisi en yüksek olan seçilir. */
    const p = S.c.at(-1), a = atr(S), sd = std(rets(S.c).slice(-250)) || 0.02, sH = p * sd * Math.sqrt(H), cost = o.cost ?? 0.002, entry = [p - 0.25 * Math.min(a, sH), p + 0.15 * Math.min(a, sH)];
    let best = null;
    for (const m of [0.75, 1, 1.25, 1.5]) { const stop = p - m * sH, tgt = p + 2 * m * sH, mc = monteCarlo(S.c, H, { n: 2000, target: tgt, stop, seed: 3 }), risk = (p - stop) / p, gain = (tgt - p) / p, ev = mc.pHedef * gain - mc.pStop * risk + (1 - mc.pHedef - mc.pStop) * mc.q50 - cost, ok = mc.pHedef >= 0.3 && mc.pHedef > mc.pStop; if (!best || (ok && !best.ok) || (ok === best.ok && ev > best.ev)) best = { m, stop, tgt, ev, ok }; }
    const stop = best.stop, tgt = best.tgt, mc = monteCarlo(S.c, H, { n: o.n || 5000, target: tgt, stop, seed: 11 }), risk = (p - stop) / p, gain = (tgt - p) / p, rr = gain / risk;
    const pT = mc.pHedef, pS = mc.pStop, ev = pT * gain - pS * risk + (1 - pT - pS) * (mc.q50) - cost, kelly = clamp(pUp - (1 - pUp) / rr, 0, 1);
    return { fiyat: p, giris: entry, stop, hedef: tgt, rr, risk, kazanc: gain, pHedef: pT, pStop: pS, ev, kelly, kelly4: kelly / 4, mc, atr: a, sigmaH: sH / p, stopKat: best.m };
  }

  /* ---------- 19 SİYAH KUĞU ---------- */
  const SHOCK = { kripto: [['2020 Mart likidite çöküşü', -0.5], ['2022 FTX çöküşü', -0.25], ['ani likidite kaybı (boşluklu düşüş)', -0.3]], hisse: [['2008 küresel kriz', -0.45], ['2020 Mart çöküşü', -0.34], ['savaş/jeopolitik şok', -0.1]], emtia: [['2020 petrol çöküşü', -0.6], ['savaş şoku (arz)', 0.3], ['talep çöküşü', -0.25]], altin: [['2013 altın çöküşü', -0.15], ['2020 Mart nakit kıtlığı', -0.12], ['jeopolitik kaçış', 0.08]], doviz: [['kur şoku', -0.15], ['merkez bankası müdahalesi', -0.05], ['risk kaçışı', 0.1]] };
  function blackSwan(cls, pl, c) {
    /* zarar-kes düşüş SIRASINDA dolar; kayma: 7/24 piyasada (kripto) şokun ~%30'u (en çok %20), gece boşluğu olan piyasalarda ~%25'i (en çok %12) */
    const L = (SHOCK[cls] || SHOCK.hisse).map(([ad, s]) => { const slip = cls === 'kripto' ? Math.min(0.2, Math.abs(s) * 0.3) : Math.min(0.12, Math.abs(s) * 0.25), exit = s < 0 ? Math.max(pl.fiyat * (1 + s), pl.stop * (1 - slip)) : pl.fiyat * (1 + s); const kayip = exit / pl.fiyat - 1; return { ad, sok: s, kayip, planKati: kayip < 0 ? -kayip / pl.risk : 0 }; });
    const ft = monteCarlo(c, 5, { tail: true, n: 3000, seed: 5 }), boslukRiski = L.reduce((m, x) => Math.max(m, x.planKati), 0);
    return { L, kuyrukVar95: ft.var95, kuyruk: ft, enKotu: Math.min(...L.map(x => x.kayip)), boslukKati: boslukRiski };
  }

  /* ---------- 14 VARLIKLAR ARASI İLİŞKİ ---------- */
  function corr(a, b) { const n = Math.min(a.length, b.length); if (n < 20) return null; const x = a.slice(-n), y = b.slice(-n), mx = mean(x), my = mean(y); let s = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { s += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? s / Math.sqrt(sx * sy) : null; }
  function alignByDay(A, B) { const d = t => Math.floor(t / 864e5), mb = new Map(B.t.map((t, i) => [d(t), B.c[i]])), xa = [], xb = []; for (let i = 0; i < A.t.length; i++) { const v = mb.get(d(A.t[i])); if (v) { xa.push(A.c[i]); xb.push(v); } } return [xa, xb]; }
  function crossAsset(M) { const K = Object.keys(M), out = []; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const [a, b] = alignByDay(M[K[i]], M[K[j]]); if (a.length < 120) continue; const ra = rets(a), rb = rets(b), c90 = corr(ra.slice(-90), rb.slice(-90)), c365 = corr(ra.slice(-365), rb.slice(-365)); out.push({ a: K[i], b: K[j], c90, c365, deg: c90 != null && c365 != null ? c90 - c365 : 0 }); } return out.sort((x, y) => Math.abs(y.deg) - Math.abs(x.deg)); }

  /* ---------- 6 KUANTUM-ESİNLİ OPTİMİZASYON (benzetilmiş tavlama; klasik algoritma) ---------- */
  function anneal(RS, o = {}) {
    const n = RS.length; if (!n) return null; const R = rng(o.seed || 9), T0 = 1, mx = o.max || 0.4, lam = o.lam ?? 2, L = Math.min(...RS.map(r => r.length));
    const port = w => { const pr = []; for (let t = 0; t < L; t++) { let s = 0; for (let i = 0; i < n; i++) s += w[i] * RS[i][RS[i].length - L + t]; pr.push(s); } const m = mean(pr), sd = std(pr) || 1e-9, p05 = q(pr, 0.05), cv = -mean(pr.filter(x => x <= p05)); return { f: m / sd - lam * cv, m, sd, cv }; };
    const norm = w => { let s = w.reduce((a, b) => a + b, 0) || 1; w = w.map(x => x / s); if (n * mx < 1) return w; for (let k = 0; k < 60; k++) { const over = w.reduce((a, x) => a + Math.max(0, x - mx), 0); if (over < 1e-12) break; const free = w.filter(x => x < mx).reduce((a, b) => a + b, 0); w = w.map(x => x >= mx ? mx : free ? x + over * x / free : x); } return w; }; /* 48.3: tavan (max) eskiden 5 turda tam sağlanmıyordu (%60 sınırı %60,6 oluyordu) → taşan pay sınır altındakilere orantılı dağıtılır */
    let w = norm(Array(n).fill(1)), cur = port(w), best = { w, ...cur };
    for (let it = 0; it < (o.iter || 3000); it++) { const T = T0 * (1 - it / (o.iter || 3000)) + 1e-3, i = Math.floor(R() * n), cand = norm(w.map((x, k) => k === i ? Math.max(0, x + (R() - 0.5) * 0.2) : x)), c2 = port(cand); if (c2.f > cur.f || R() < Math.exp((c2.f - cur.f) / T)) { w = cand; cur = c2; if (c2.f > best.f) best = { w: cand, ...c2 }; } }
    return best;
  }

  /* ---------- 17 KARŞIT ANALİZ ---------- */
  function adversary(S, x) {
    const A = [], r = rsi(S.c), e = S.c.length;
    if (r > 72) A.push({ g: 2, ad: `aşırı alım (RSI ${r.toFixed(0)})` });
    if (x.flow?.durum === 'DAĞITIM') A.push({ g: 2, ad: 'hacim dağıtım gösteriyor' });
    if (x.rejim?.kod === 'a') A.push({ g: 2, ad: 'ayı rejimi: yükseliş tahmini trende karşı' });
    if (x.rejim?.kod === 'v') A.push({ g: 1, ad: 'yüksek oynaklık: zarar-kes erken tetiklenebilir' });
    if (x.plan?.pStop > 0.45) A.push({ g: 2, ad: `simülasyonda önce stop olasılığı %${(x.plan.pStop * 100).toFixed(0)}` });
    if (x.makroSkor != null && x.makroSkor < -0.5) A.push({ g: 1, ad: 'makro rüzgâr ters (dolar/faiz/VIX)' });
    const up = S.c[e - 1] > S.c[e - 6], vdown = sma(S.v, 5) < sma(S.v, 20) * 0.8; if (up && vdown) A.push({ g: 1, ad: 'yükseliş azalan hacimle (zayıf katılım)' });
    if (x.ens && x.ens.oy.asagi >= 2) A.push({ g: 2, ad: `${x.ens.oy.asagi} bağımsız ajan düşüş görüyor` });
    const puan = A.reduce((s, a) => s + a.g, 0);
    return { A, puan, veto: puan >= 4 };
  }

  /* Wilson güven aralığı (isabet oranı için, küçük örneklem dürüstlüğü) */
  const wilson = (k, n, z = 1.645) => { if (!n) return { alt: 0, ust: 1, oran: null }; const p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), w = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return { oran: p, alt: (c - w) / d, ust: (c + w) / d }; };

  /* ---------- 11/14 BİLİMSEL PERFORMANS DENETİMİ: bütün sinyal kuralının ÖRNEKLEM DIŞI geçmiş testi (maliyetler düşülerek) ----------
   * Ajanların görmediği günlerdeki olasılıkları birleştirilir; eşiği geçen her gün sanal işleme dönüştürülür (giriş = kapanış, stop = 2 ATR,
   * hedef = 2 × risk, süre = vade). Vadeler örtüşmesin diye işlem sonrası vade kadar beklenir. Sonuç: gerçek isabet, Wilson alt sınırı, net getiri. */
  function oosBacktest(S, H, ajan, o = {}) {
    const W = o.W || {}, act = Object.entries(ajan).filter(([, r]) => r && r.guven > 0 && r.oos?.length); if (act.length < 2) return { n: 0, neden: 'yeterli bağımsız model yok' };
    const by = new Map(); for (const [k, r] of act) for (const z of r.oos) { if (!by.has(z.e)) by.set(z.e, []); by.get(z.e).push([k, z.p, r.bTest ?? r.base, r.guven]); }
    const cost = o.cost ?? 0.002, pMin = o.pMin || 0.58, out = []; let next = 0;
    for (const e of [...by.keys()].sort((a, b) => a - b)) {
      if (e < next || e + H > S.c.length) continue; const L = by.get(e); if (L.length < Math.min(3, act.length)) continue;
      let dev = 0, ws = 0, base = mean(L.map(x => x[2])); for (const [k, p, b, g] of L) { const w = (W[k] ?? 1) * g; dev += w * (logit(p) - logit(b)); ws += w; }
      const pe = sig(logit(base) + (ws ? dev / ws : 0)), up = L.filter(x => x[1] > x[2] + 0.02).length; if (pe < pMin || up < Math.min(3, act.length)) continue;
      const en = S.c[e - 1], sdE = std(rets(S.c.slice(Math.max(0, e - 251), e))) || 0.02, st = en * (1 - sdE * Math.sqrt(H)), tg = en + 2 * (en - st); /* canlı planla aynı ölçek: 1 σ_H stop, 2 σ_H hedef */ let ex = S.c[Math.min(S.c.length - 1, e - 1 + H)], why = 'süre';
      for (let i = e; i < Math.min(S.c.length, e + H); i++) { if (S.l[i] <= st) { ex = st * 0.999; why = 'stop'; break; } if (S.h[i] >= tg) { ex = tg; why = 'hedef'; break; } }
      out.push({ e, net: ex / en - 1 - cost, why }); next = e + H;
    }
    const n = out.length, k = out.filter(x => x.net > 0).length, w = wilson(k, n), ortNet = n ? mean(out.map(x => x.net)) : 0;
    let eq = 1, pk = 1, mdd = 0; for (const x of out) { eq *= 1 + x.net * 0.1; pk = Math.max(pk, eq); mdd = Math.min(mdd, eq / pk - 1); }
    return { n, isabet: w.oran, alt: w.alt, ust: w.ust, ortNet, toplam: eq - 1, mdd, stop: out.filter(x => x.why === 'stop').length };
  }

  /* ---------- 3 NEDENSEL ZEKÂ (istatistiksel ayrıştırma): hareketin ne kadarı piyasa geneli, makro (dolar/faiz) ve varlığa özgü ----------
   * Son 250 günde regresyon: r = a + b1·piyasa + b2·dolar + b3·faiz + e. Büyük hareket günü katkılar ayrılır. Nedensellik KANITI değildir;
   * haberle eşleşen özgün kısım “olası neden” olarak sunulur. */
  function ols(X, y) { const k = X[0].length, A = Array.from({ length: k }, () => Array(k + 1).fill(0)); for (let i = 0; i < y.length; i++) for (let a = 0; a < k; a++) { for (let b = 0; b < k; b++) A[a][b] += X[i][a] * X[i][b]; A[a][k] += X[i][a] * y[i]; } for (let a = 0; a < k; a++) A[a][a] += 1e-8; for (let c = 0; c < k; c++) { let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < k; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j <= k; j++) A[r][j] -= f * A[c][j]; } } return A.map((r, i) => r[k] / r[i]); }
  function attribution(A, F) { /* A: varlık {t,c}; F: {ad:{t,c}} faktörler */
    const d = t => Math.floor(t / 864e5), maps = Object.fromEntries(Object.entries(F).map(([k, s]) => [k, new Map(s.t.map((t, i) => [d(t), s.c[i]]))])), keys = Object.keys(F), rows = [];
    for (let i = 1; i < A.t.length; i++) { const a = d(A.t[i]), b = d(A.t[i - 1]), x = keys.map(k => { const u = maps[k].get(a), v = maps[k].get(b); return u && v ? Math.log(u / v) : null; }); if (x.some(v => v == null)) continue; rows.push({ t: A.t[i], y: Math.log(A.c[i] / A.c[i - 1]), x }); }
    const R = rows.slice(-251, -1); if (R.length < 120) return null; const beta = ols(R.map(r => [1, ...r.x]), R.map(r => r.y)), fit = R.map(r => beta[0] + r.x.reduce((s, v, j) => s + v * beta[j + 1], 0)), res = R.map((r, i) => r.y - fit[i]), sy = std(R.map(r => r.y)), r2 = 1 - (std(res) ** 2) / (sy ** 2 || 1);
    const ev = rows.slice(-10).filter(r => Math.abs(r.y) > 2 * sy).map(r => { const parts = keys.map((k, j) => [k, beta[j + 1] * r.x[j]]), sys = parts.reduce((s, p) => s + p[1], 0); return { t: r.t, hareket: Math.exp(r.y) - 1, parca: parts.map(([k, v]) => [k, v]), ozgun: r.y - beta[0] - sys }; });
    return { beta: Object.fromEntries(keys.map((k, j) => [k, beta[j + 1]])), r2, olaylar: ev };
  }

  /* ---------- 12 SERMAYE KALKANI: emir defterinden fiyat kayması (belirli tutarda alımın ortalama maliyeti) ---------- */
  function slippage(book, notional) { const asks = (book.asks || []).map(([p, q]) => [+p, +q]); if (!asks.length) return null; let left = notional, cost = 0, qty = 0; for (const [p, q] of asks) { const take = Math.min(left, p * q); cost += take; qty += take / p; left -= take; if (left <= 0) break; } if (left > 0) return { yeterli: false, kayma: null }; const avg = cost / qty; return { yeterli: true, kayma: avg / asks[0][0] - 1 }; }

  /* ---------- 25/26/27 KAPI: yalnız güçlü + doğrulanmış aday geçer; yoksa SESSİZ ---------- */
  function gate(x, o = {}) {
    const N = [], koru = x.rejim?.kod === 'a' || x.rejim?.kod === 'v', pMin = (o.pMin || 0.58) + (koru ? 0.04 : 0), rrMin = (o.rrMin || 2) + (koru ? 0.5 : 0);
    if (!x.butunluk.ok) N.push('veri bütünlüğü: ' + x.butunluk.P.join(', '));
    if (!x.manip.temiz) N.push('manipülasyon kalkanı: ' + x.manip.F.filter(f => f.ciddi).map(f => f.ad).join(', '));
    if (x.ens.katilan < 3) N.push(`yalnız ${x.ens.katilan} ajan anlamlı beceri gösterdi (en az 3 bağımsız analiz gerekir)`);
    else if (x.ens.oy.yukari < 3) N.push(`yükselişte birleşen bağımsız ajan sayısı ${x.ens.oy.yukari} (<3)`);
    if (x.ens.p < pMin) N.push(`kalibre yükseliş olasılığı %${(x.ens.p * 100).toFixed(0)} < eşik %${(pMin * 100).toFixed(0)}${koru ? ' (sermaye koruma modu)' : ''}`);
    if (x.plan.rr < rrMin) N.push(`risk-getiri ${x.plan.rr.toFixed(2)} < ${rrMin}`);
    if (!(x.plan.ev > 0)) N.push('simülasyonda beklenen net getiri ≤ 0');
    if (x.plan.pHedef != null && (x.plan.pHedef < (o.pHedefMin || 0.3) || x.plan.pHedef <= x.plan.pStop)) N.push(`hedefe önce ulaşma olasılığı %${Math.round(x.plan.pHedef * 100)} (stop önce %${Math.round(x.plan.pStop * 100)}) — gerçekçi olmayan hedef`);
    if (x.karsit.veto) N.push('karşıt analiz veto: ' + x.karsit.A.map(a => a.ad).join('; '));
    if (x.kugu.boslukKati > (o.bosluk || 4)) N.push(`siyah kuğu: boşluklu düşüşte kayıp planlanan riskin ${x.kugu.boslukKati.toFixed(1)} katı`);
    if (x.kalib && x.kalib.n >= 20 && x.kalib.ece > 0.15) N.push(`geçmiş sinyaller kötü kalibre (ECE ${x.kalib.ece.toFixed(2)}) → güven düşürüldü`);
    /* 11 KESKİN SİNYAL FİLTRESİ: aynı kuralın görülmemiş geçmişteki gerçek başarısı kanıtlanmalı */
    if (x.oos) { const b = x.oos, nMin = o.oosN || 8; if (!(b.n >= nMin)) N.push(`örneklem dışı geçmiş testte yalnız ${b.n || 0} sinyal (en az ${nMin} gerekir) — başarı kanıtlanamıyor`); else { if (!(b.ortNet > 0)) N.push(`örneklem dışı testte maliyet sonrası ortalama getiri ${(b.ortNet * 100).toFixed(2)}% ≤ 0`); if (b.isabet < (o.oosP || 0.55)) N.push(`örneklem dışı isabet %${Math.round(b.isabet * 100)} < %${Math.round((o.oosP || 0.55) * 100)}`); if (b.alt < (o.oosAlt || 0.4)) N.push(`isabetin %90 güven alt sınırı %${Math.round(b.alt * 100)} (az örneklem → kanıt zayıf)`); } }
    if (x.kapali) N.push('bu model/vade canlı sanal işlemlerde başarısız oldu → DEVRE DIŞI');
    if (x.kaynak && x.kaynak.ok === false) N.push('bağımsız ikinci kaynak doğrulaması: ' + x.kaynak.neden);
    if (x.portfoy && x.portfoy.ok === false) N.push('sermaye kalkanı (portföy): ' + x.portfoy.neden);
    return { gec: !N.length, N, koru };
  }

  /* ---------- 23 KALİBRASYON ---------- */
  function calibration(R) { const done = R.filter(r => r.sonuc === 0 || r.sonuc === 1); if (!done.length) return { n: 0, brier: null, ece: null, bins: [] }; const bins = []; for (let b = 0; b < 10; b++) { const s = done.filter(r => Math.min(9, Math.floor(r.p * 10)) === b); if (s.length) bins.push({ ar: `${b * 10}-${b * 10 + 10}%`, n: s.length, tahmin: mean(s.map(r => r.p)), gercek: mean(s.map(r => r.sonuc)) }); } const ece = bins.reduce((a, x) => a + x.n * Math.abs(x.tahmin - x.gercek), 0) / done.length; return { n: done.length, brier: mean(done.map(r => (r.p - r.sonuc) ** 2)), ece, bins }; }

  /* ---------- 28 SANAL İŞLEM ---------- */
  const COST = { kripto: { kom: 0.001, kay: 0.0008 }, hisse: { kom: 0.0005, kay: 0.0005 }, emtia: { kom: 0.0005, kay: 0.0007 }, altin: { kom: 0.0005, kay: 0.0005 }, doviz: { kom: 0.0002, kay: 0.0002 } };
  function paperOpen(sig, t = Date.now()) { const C = COST[sig.sinif] || COST.hisse, giris = sig.fiyat * (1 + C.kay); return { id: sig.sym + '@' + t, sym: sig.sym, ad: sig.ad, sinif: sig.sinif, t, giris, stop: sig.stop, hedef: sig.hedef, bitis: t + sig.vadeMs, p: sig.p, base: sig.base, ajan: sig.ajan, durum: 'açık' }; }
  function paperResolve(tr, bars) { /* bars: [{t,h,l,c}] işlem sonrası */ const C = COST[tr.sinif] || COST.hisse; let exit = null, neden = ''; for (const b of bars) { if (b.t <= tr.t) continue; if (b.l <= tr.stop) { exit = tr.stop * (1 - C.kay * 2); neden = 'stop'; break; } if (b.h >= tr.hedef) { exit = tr.hedef * (1 - C.kay); neden = 'hedef'; break; } if (b.t >= tr.bitis) { exit = b.c * (1 - C.kay); neden = 'süre doldu'; break; } } if (exit == null) return tr; const net = exit / tr.giris - 1 - 2 * C.kom; return { ...tr, durum: 'kapandı', neden, cikis: exit, net, sonuc: net > 0 ? 1 : 0, kapanis: Date.now() }; }
  function paperStats(T) { const k = T.filter(t => t.durum === 'kapandı'); let eq = 1, pk = 1, mdd = 0; const curve = []; for (const t of [...k].sort((a, b) => a.kapanis - b.kapanis)) { eq *= 1 + t.net * 0.1; pk = Math.max(pk, eq); mdd = Math.min(mdd, eq / pk - 1); curve.push(eq); } return { acik: T.filter(t => t.durum === 'açık').length, kapali: k.length, isabet: k.length ? k.filter(t => t.net > 0).length / k.length : null, yanlis: k.length ? k.filter(t => t.neden === 'stop').length / k.length : null, ortNet: k.length ? mean(k.map(t => t.net)) : null, toplam: eq - 1, mdd, curve }; }

  /* ---------- 20 VADELER ---------- */
  const HORIZ = [['1 saat', 1, 'h'], ['4 saat', 4, 'h'], ['12 saat', 12, 'h'], ['24 saat', 24, 'h'], ['48 saat', 48, 'h'], ['72 saat', 72, 'h'], ['7 gün', 7, 'd'], ['30 gün', 30, 'd'], ['90 gün', 90, 'd']];

  /* ---------- tam aday analizi (bir varlık, bir vade) ---------- */
  function analyze(S, o = {}) {
    const H = o.H || 7, X = o.X || {}, cls = o.sinif || 'hisse', butunluk = integrity(S, { stock: o.stock ?? cls !== 'kripto', stepMs: o.stepMs, now: o.now, ref: o.ref, minLen: o.minLen });
    const ajan = {}; for (const [k, fn] of Object.entries(AGENTS)) { const r = walkForward(S, H, fn, X, { span: o.span }); ajan[k] = r.cekimser ? null : r; }
    const ens = ensemble(ajan, o.W), tavan = o.kalib && o.kalib.n >= 50 && o.kalib.ece < 0.05 ? 0.9 : 0.8; /* sahte kesinlik yok: canlı sicil kanıtlayana kadar en çok %80 */
    ens.ham = ens.p; ens.p = clamp(ens.p, 1 - tavan, tavan); ens.tavan = tavan;
    const rejim = regime(S.c), kir = breakout(S), akis = flow(S), manip = manipulation(S, o.meta || {}), pl = plan(S, H, ens.p, { cost: (COST[cls] || COST.hisse).kom * 2 }), kugu = blackSwan(cls, pl, S.c);
    const oos = oosBacktest(S, H, ajan, { W: o.W, cost: (COST[cls] || COST.hisse).kom * 2 + (COST[cls] || COST.hisse).kay * 2 });
    const makroSkor = X.macro ? X.macro(S.t?.at(-1)) : null, karsit = adversary(S, { flow: akis, rejim, plan: pl, makroSkor, ens });
    const x = { butunluk, ajan, ens, rejim, kir, flow: akis, manip, plan: pl, kugu, karsit, makroSkor, kalib: o.kalib, oos, kapali: !!o.kapali };
    x.kapi = gate(x, o.esik); return x;
  }

  /* ---------- bildirim metni (9 alan + gerekçe) ---------- */
  const f2 = v => v >= 1000 ? v.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) : v >= 1 ? v.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : v.toLocaleString('tr-TR', { maximumFractionDigits: 6 });
  const pc = v => (v >= 0 ? '+' : '') + (v * 100).toFixed(1) + '%';
  function alertText(a, x, vadeAd) {
    const p = x.plan, aj = Object.entries(x.ajan).filter(([, r]) => r && r.guven > 0).map(([k, r]) => `${k} %${(r.p * 100).toFixed(0)} (ileriye dönük test isabeti %${(r.isabet * 100).toFixed(0)}, n=${r.n})`);
    return `📈 ${a.ad} — ${f2(p.fiyat)} ${a.birim || ''}\n• Alım potansiyeli: ${pc(p.kazanc)} (hedefe kadar)\n• Olası giriş aralığı: ${f2(p.giris[0])} – ${f2(p.giris[1])}\n• Yükseliş olasılığı (kalibre): %${(x.ens.p * 100).toFixed(0)} (taban oran %${(x.ens.base * 100).toFixed(0)}${x.ens.ham > x.ens.tavan ? `; üst sınır %${Math.round(x.ens.tavan * 100)} — canlı sicil kanıtlayana kadar` : ''})\n• Beklenen zaman aralığı: ${vadeAd}\n• Hedef fiyat: ${f2(p.hedef)} · hedefe önce ulaşma olasılığı %${(p.pHedef * 100).toFixed(0)}\n• Zarar durdurma: ${f2(p.stop)} (${pc(-p.risk)})\n• Tahmini risk-getiri: 1 : ${p.rr.toFixed(1)} · beklenen net getiri ${pc(p.ev)} (5000 senaryo)\n` +
      `• Doğrulanmış başarı (görülmemiş geçmiş veri, maliyet sonrası): ${x.oos?.n ? `${x.oos.n} sinyalde isabet %${Math.round(x.oos.isabet * 100)} (%90 güven %${Math.round(x.oos.alt * 100)}–%${Math.round(x.oos.ust * 100)}) · ortalama net ${pc(x.oos.ortNet)}` : 'yok'}\n` +
      `• Gerekçe: ${aj.join('; ')} · rejim ${x.rejim.ad} · ${x.kir.ad} · akış ${x.flow.durum}${x.flow.notlar.length ? ' (' + x.flow.notlar[0] + ')' : ''} · %95 riske maruz değer ${pc(-p.mc.var95)} · siyah kuğu en kötü ${pc(x.kugu.enKotu)}\n` +
      `• Karşıt görüş: ${x.karsit.A.map(z => z.ad).join('; ') || 'güçlü karşı kanıt yok'}\nBilgi amaçlıdır, kesinlik yoktur; otomatik işlem yapılmaz. Pozisyon boyutu: sermayenin en fazla %${Math.min(1, x.plan.kelly4 * 100).toFixed(1)}’i riske.`;
  }

  G.FinansCore = { normCdf, pctRank, studentT, wilson, oosBacktest, attribution, ols, slippage, knnScore, mean, std, q, rng, normal, rets, sma, rsi, atr, bbw, er, cmf, obvSlope, integrity, regime, breakout, flow, manipulation, orderbook, AGENTS, walkForward, ensemble, adaptWeights, bayes, monteCarlo, plan, blackSwan, crossAsset, alignByDay, corr, anneal, adversary, gate, calibration, COST, paperOpen, paperResolve, paperStats, HORIZ, analyze, alertText, logit, sig };
})(typeof window !== 'undefined' ? window : globalThis);
