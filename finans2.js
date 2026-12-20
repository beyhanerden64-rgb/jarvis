'use strict';
/* SATÜRN 52.23 — FİNANS 2: listeden tarayıcıda ÜCRETSİZ ve GERÇEK veriyle çalışabilen, SATÜRN'de henüz OLMAYAN dört yetenek (kod kopyalanmadı, yöntemler yeniden yazıldı):
 *  1 DeFi + LİKİDİTE RADARI (DefiLlama açık API, anahtarsız): toplam TVL ve 1/7/30 gün değişimi, en büyük zincirler, stablecoin arzı (likidite vekili).
 *  2 REJİM KIRILIMI (ruptures yöntemi): günlük getirilerde oynaklık + ortalama kırılma noktaları — ikili bölütleme, BIC cezası (aşırı kırılım üretmez).
 *  3 ÖNCÜ-GECİKMELİ (tigramite/dowhy fikri): varlık çiftlerinde Granger nedenselliği (1–5 gün gecikme), F testi, Bonferroni düzeltmesi.
 *     “Granger nedenselliği gerçek neden-sonuç DEĞİLDİR; yalnız tahmin üstünlüğüdür” raporda yazılır.
 *  4 PORTFÖY OPTİMİZASYONU (PyPortfolioOpt/Riskfolio yöntemi): en düşük varyans + risk paritesi (yalnız uzun pozisyon),
 *     ÖRNEK DIŞI TEST: ilk %70'te kurulur, son %30'da eşit ağırlığa karşı ölçülür (getiri, oynaklık, Sharpe, Sortino, en büyük düşüş).
 * Bilgi amaçlıdır; otomatik işlem, emir, transfer YOK. Eski/eksik veriyle sonuç üretilmez. */
(() => {
  const C = () => window.FinansCore, FN = () => window.jarvisFinans, DAY = 864e5;
  const pc = v => !isFinite(v) ? '—' : (v >= 0 ? '+' : '') + (v * 100).toFixed(1) + '%';
  const pp = v => !isFinite(v) ? '—' : '%' + (v * 100).toFixed(1);
  const big = v => v >= 1e12 ? (v / 1e12).toFixed(2) + ' trilyon $' : v >= 1e9 ? (v / 1e9).toFixed(1) + ' milyar $' : (v / 1e6).toFixed(0) + ' milyon $';
  const getJ = async (u, ms = 15000) => { const r = await withTimeout(fetch(u), ms, 'zaman aşımı'); if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); };

  /* ---------- istatistik yardımcıları ---------- */
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, a.length - 1)); };
  function lnGamma(z) { const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z); z -= 1; let x = 0.99999999999980993; for (let i = 0; i < 8; i++) x += g[i] / (z + i + 1); const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); }
  function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d; for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c; aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break; } return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const fPval = (F, d1, d2) => !(F > 0) ? 1 : ibeta(d2 / (d2 + d1 * F), d2 / 2, d1 / 2); /* P(F' > F) */
  function rss(X, y) { const b = C().ols(X, y); let s = 0; for (let i = 0; i < y.length; i++) { let f = 0; for (let j = 0; j < b.length; j++) f += X[i][j] * b[j]; s += (y[i] - f) ** 2; } return s; }

  /* ---------- veri: var olan bağlayıcılar, güne göre hizalı getiriler ---------- */
  const AL = { bitcoin: 'btc', ethereum: 'eth', altin: 'altin(ons)', gumus: 'gumus', petrol: 'hampetrolwti', dolar: 'usd/try', euro: 'eur/try', bist: 'bist100', bist100: 'bist100', nasdaq: 'nasdaq', sp500: 's&p500', 's&p': 's&p500' };
  async function series(q) {
    const U = await FN().universe(25).catch(() => []), f0 = fold(q).replace(/\s+/g, ''), f = AL[f0] || f0;
    const a = U.find(x => fold(x.ad).replace(/\s+/g, '') === f || fold(x.sym) === f || fold(x.sym) === f + 'usdt' || fold(x.ad).replace(/\s+/g, '').startsWith(f)) || (/^[a-z0-9]{2,10}$/.test(f) ? { sym: f.toUpperCase() + 'USDT', ad: f.toUpperCase(), sinif: 'kripto', kaynak: 'binance' } : null);
    if (!a) throw Error(`“${q}” bulunamadı`);
    const S = a.kaynak === 'binance' ? await FN().bnSeries(a.sym, '1d', 1000) : await FN().yhSeries(a.sym, '1d');
    const age = (Date.now() - S.t.at(-1)) / DAY; if (age > (a.sinif === 'kripto' ? 2 : 5)) throw Error(`${a.ad}: veri ${age.toFixed(1)} gün eski — kullanmıyorum`);
    return { a, t: S.t, c: S.c };
  }
  function align(L) { /* gün anahtarına göre ortak günler → log getiriler */
    const d = t => Math.floor(t / DAY), maps = L.map(s => new Map(s.t.map((t, i) => [d(t), s.c[i]])));
    const days = [...maps[0].keys()].filter(k => maps.every(m => m.has(k))).sort((x, y) => x - y);
    const R = L.map(() => []); for (let i = 1; i < days.length; i++) maps.forEach((m, j) => R[j].push(Math.log(m.get(days[i]) / m.get(days[i - 1]))));
    return { days: days.slice(1), R };
  }

  /* ---------- 1 DeFi radarı ---------- */
  async function defi() {
    const [chains, hist, st] = await Promise.all([getJ('https://api.llama.fi/v2/chains'), getJ('https://api.llama.fi/v2/historicalChainTvl'), getJ('https://stablecoins.llama.fi/stablecoincharts/all').catch(() => null)]);
    if (!Array.isArray(chains) || !Array.isArray(hist) || hist.length < 40) throw Error('DefiLlama yanıtı beklenen biçimde değil');
    const last = hist.at(-1), age = (Date.now() / 1000 - last.date) / 86400; if (age > 3) throw Error(`DefiLlama verisi ${age.toFixed(1)} gün eski`);
    const at = n => hist[hist.length - 1 - n]?.tvl, tv = last.tvl;
    const top = chains.filter(c => c.tvl > 0).sort((x, y) => y.tvl - x.tvl).slice(0, 8);
    let stl = ''; if (Array.isArray(st) && st.length > 31) { const v = x => x?.totalCirculatingUSD?.peggedUSD || 0, s0 = v(st.at(-1)), s7 = v(st.at(-8)), s30 = v(st.at(-31)); if (s0) stl = `\n• Stablecoin arzı (zincir üstü likidite vekili): ${big(s0)} · 7 gün ${pc(s0 / s7 - 1)} · 30 gün ${pc(s0 / s30 - 1)} — artış genelde kriptoya yeni para girişi işaretidir, kesin değildir.`; }
    return { tv, d1: tv / at(1) - 1, d7: tv / at(7) - 1, d30: tv / at(30) - 1, top, stl, age };
  }
  async function defiText() { const D = await defi(); return `🦙 DeFi + LİKİDİTE RADARI (DefiLlama, ${D.age < 1 ? 'bugün' : D.age.toFixed(1) + ' gün önce'})\n• Toplam kilitli değer (TVL): ${big(D.tv)} · 1 gün ${pc(D.d1)} · 7 gün ${pc(D.d7)} · 30 gün ${pc(D.d30)}\n• En büyük zincirler: ${D.top.map(c => `${c.name} ${big(c.tvl)}`).join(' · ')}${D.stl}\nTVL fiyatla birlikte hareket eder (kilitli tokenların değeri düşünce TVL de düşer); tek başına alım-satım sinyali değildir.`; }

  /* ---------- 2 rejim kırılımı (ikili bölütleme, normal model: ortalama + varyans, BIC) ---------- */
  function segCost(r, a, b) { const n = b - a; if (n < 2) return 0; let s = 0, s2 = 0; for (let i = a; i < b; i++) { s += r[i]; s2 += r[i] * r[i]; } const m = s / n, v = Math.max(1e-12, s2 / n - m * m); return n * Math.log(v); }
  function breaks(r, o = {}) {
    const minSeg = o.minSeg || 30, pen = (o.penK || 3) * Math.log(r.length), maxK = o.maxK || 5, cps = [];
    const split = (a, b) => { if (cps.length >= maxK || b - a < 2 * minSeg) return; const base = segCost(r, a, b); let best = 0, at = -1; for (let k = a + minSeg; k <= b - minSeg; k++) { const g = base - segCost(r, a, k) - segCost(r, k, b); if (g > best) { best = g; at = k; } } if (at < 0 || best < pen) return; cps.push(at); split(a, at); split(at, b); };
    split(0, r.length); return cps.sort((x, y) => x - y);
  }
  async function breakText(q) {
    const S = await series(q), r = []; for (let i = 1; i < S.c.length; i++) r.push(Math.log(S.c[i] / S.c[i - 1]));
    const cp = breaks(r), seg = [0, ...cp, r.length], ann = Math.sqrt(S.a.sinif === 'kripto' ? 365 : 252);
    const rows = []; for (let i = 0; i < seg.length - 1; i++) { const x = r.slice(seg[i], seg[i + 1]); rows.push(`${new Date(S.t[seg[i] + 1]).toLocaleDateString('tr-TR')} → ${i === seg.length - 2 ? 'bugün' : new Date(S.t[seg[i + 1]]).toLocaleDateString('tr-TR')}: yıllık oynaklık ${pp(sd(x) * ann)} · günlük ort. getiri ${pc(mean(x))} (${x.length} gün)`); }
    const lastLen = r.length - (cp.at(-1) || 0);
    return `📐 REJİM KIRILIMLARI — ${S.a.ad} (${r.length} gün, ikili bölütleme + BIC cezası)\n${rows.map(x => '• ' + x).join('\n')}\nŞu anki rejim ${lastLen} gündür sürüyor.${cp.length ? '' : ' Anlamlı kırılım bulunmadı — tek rejim.'} Kırılımlar geçmişe dönük tespittir; yeni bir kırılım ancak birkaç hafta veri birikince görünür.`;
  }

  /* ---------- 3 öncü-gecikmeli (Granger) ---------- */
  function granger(x, y, p) { /* x → y ? */
    const n = y.length, Xr = [], Xu = [], Y = []; for (let t = p; t < n; t++) { const r = [1], u = [1]; for (let l = 1; l <= p; l++) { r.push(y[t - l]); u.push(y[t - l]); } for (let l = 1; l <= p; l++) u.push(x[t - l]); Xr.push(r); Xu.push(u); Y.push(y[t]); }
    const rr = rss(Xr, Y), ru = rss(Xu, Y), d2 = Y.length - (2 * p + 1), F = ((rr - ru) / p) / (ru / d2); return { F, p: fPval(F, p, d2), n: Y.length };
  }
  async function leadLag(list) {
    const L = []; for (const q of list) { try { L.push(await series(q)); } catch (e) { L.push({ hata: e.message, q }); } }
    const ok = L.filter(s => !s.hata); if (ok.length < 2) throw Error('en az 2 varlığın verisi gerekli: ' + L.filter(s => s.hata).map(s => s.hata).join('; '));
    const { R, days } = align(ok), N = Math.min(days.length, 750), RR = R.map(r => r.slice(-N)), tests = [], m = ok.length * (ok.length - 1) * 5;
    for (let i = 0; i < ok.length; i++) for (let j = 0; j < ok.length; j++) if (i !== j) { let best = null; for (let p = 1; p <= 5; p++) { const g = granger(RR[i], RR[j], p); if (!best || g.p < best.p) best = { ...g, lag: p }; } tests.push({ from: ok[i].a.ad, to: ok[j].a.ad, ...best, padj: Math.min(1, best.p * m) }); }
    return { tests: tests.sort((a, b) => a.p - b.p), N, eksik: L.filter(s => s.hata), m };
  }
  async function leadLagText(list) {
    const R = await leadLag(list), sig = R.tests.filter(t => t.padj < 0.05);
    return `🧭 ÖNCÜ-GECİKMELİ İLİŞKİLER (Granger, ${R.N} ortak gün, 1–5 gün gecikme, ${R.m} test → Bonferroni düzeltmesi)\n` + (sig.length ? sig.map(t => `✓ ${t.from} → ${t.to}: ${t.lag} gün önden · F ${t.F.toFixed(2)} · düzeltilmiş p ${t.padj < 1e-4 ? '< 0,0001' : t.padj.toFixed(4)}`).join('\n') : '• Düzeltmeden sonra anlamlı öncü ilişki YOK (bu varlıklar birbirini günlük getiride önden göstermiyor).') +
      `\nEn güçlü 3 aday (düzeltmesiz): ${R.tests.slice(0, 3).map(t => `${t.from}→${t.to} (p ${t.p.toFixed(3)})`).join(' · ')}` + (R.eksik.length ? `\nVerisi alınamayan: ${R.eksik.map(e => e.q).join(', ')}` : '') + `\nGranger nedenselliği gerçek neden-sonuç değildir; yalnız “geçmişi tahmine katkı sağlıyor” demektir ve rejim değişince kaybolabilir.`;
  }

  /* ---------- 4 portföy optimizasyonu + örnek dışı test ---------- */
  function cov(R) { const k = R.length, n = R[0].length, m = R.map(mean), S = Array.from({ length: k }, () => Array(k).fill(0)); for (let a = 0; a < k; a++) for (let b = a; b < k; b++) { let s = 0; for (let t = 0; t < n; t++) s += (R[a][t] - m[a]) * (R[b][t] - m[b]); S[a][b] = S[b][a] = s / (n - 1); } for (let a = 0; a < k; a++) S[a][a] += 1e-10; return S; }
  const mv = (S, w) => w.map((_, i) => w.reduce((s, wj, j) => s + S[i][j] * wj, 0));
  /* 52.23.1: kararlı çözüm — simplekse (w ≥ 0, Σw = 1) izdüşümlü gradyan, adım 1/iz(Σ) (≥ en büyük özdeğer → her zaman yakınsar) */
  function projSimplex(v) { const u = [...v].sort((a, b) => b - a); let c = 0, th = 0; for (let i = 0; i < u.length; i++) { c += u[i]; const t = (c - 1) / (i + 1); if (u[i] - t > 0) th = t; } return v.map(x => Math.max(0, x - th)); }
  function minVar(S) { const k = S.length, tr = S.reduce((s, r, i) => s + r[i], 0), lr = 1 / tr; let w = Array(k).fill(1 / k); for (let it = 0; it < 20000; it++) { const g = mv(S, w), nw = projSimplex(w.map((x, i) => x - lr * 2 * g[i] / 2)); let d = 0; for (let i = 0; i < k; i++) d = Math.max(d, Math.abs(nw[i] - w[i])); w = nw; if (d < 1e-10) break; } return w; }
  function riskParity(S) { const k = S.length; let w = Array(k).fill(1 / k); for (let it = 0; it < 500; it++) { const m = mv(S, w), rc = w.map((x, i) => x * m[i]), t = rc.reduce((a, b) => a + b, 0) / k; w = w.map((x, i) => x * Math.pow(t / Math.max(1e-18, rc[i]), 0.5)); const s = w.reduce((a, b) => a + b, 0); w = w.map(x => x / s); } return w; }
  function stats(R, w, per) { const r = R[0].map((_, t) => R.reduce((s, ri, i) => s + w[i] * (Math.exp(ri[t]) - 1), 0)); let eq = 1, pk = 1, mdd = 0; for (const x of r) { eq *= 1 + x; pk = Math.max(pk, eq); mdd = Math.max(mdd, 1 - eq / pk); } const m = mean(r), s = sd(r), dn = Math.sqrt(mean(r.map(x => Math.min(0, x) ** 2))); return { ret: eq - 1, vol: s * Math.sqrt(per), sharpe: s ? m / s * Math.sqrt(per) : 0, sortino: dn ? m / dn * Math.sqrt(per) : 0, mdd }; }
  async function portfolio(list) {
    const L = []; for (const q of list) { try { L.push(await series(q)); } catch (e) { L.push({ hata: e.message, q }); } }
    const ok = L.filter(s => !s.hata); if (ok.length < 2) throw Error('en az 2 varlığın verisi gerekli');
    const { R, days } = align(ok); if (days.length < 200) throw Error(`ortak gün çok az (${days.length})`);
    const cut = Math.floor(days.length * 0.7), A = R.map(r => r.slice(0, cut)), B = R.map(r => r.slice(cut)), per = ok.some(s => s.a.sinif !== 'kripto') ? 252 : 365, k = ok.length;
    const Sa = cov(A), W = { 'En düşük varyans': minVar(Sa), 'Risk paritesi': riskParity(Sa), 'Eşit ağırlık (kıyas)': Array(k).fill(1 / k) };
    const Sf = cov(R), now = { 'En düşük varyans': minVar(Sf), 'Risk paritesi': riskParity(Sf) };
    return { ok, eksik: L.filter(s => s.hata), N: days.length, cut, W, now, oos: Object.fromEntries(Object.entries(W).map(([n, w]) => [n, stats(B, w, per)])), oosDays: days.length - cut, from: new Date(days[cut] * DAY) };
  }
  async function portfolioText(list) {
    const P = await portfolio(list), nm = P.ok.map(s => s.a.ad), fw = w => w.map((x, i) => `${nm[i]} %${Math.round(x * 100)}`).join(' · ');
    const rows = Object.entries(P.oos).map(([n, s]) => `${n.padEnd(22)} getiri ${pc(s.ret)} · oynaklık ${pp(s.vol)} · Sharpe ${s.sharpe.toFixed(2)} · Sortino ${s.sortino.toFixed(2)} · en büyük düşüş ${pp(s.mdd)}`);
    return `⚖️ PORTFÖY OPTİMİZASYONU (yalnız uzun pozisyon, ${P.N} ortak gün)\nBUGÜNKÜ AĞIRLIKLAR (tüm veriyle):\n• En düşük varyans: ${fw(P.now['En düşük varyans'])}\n• Risk paritesi: ${fw(P.now['Risk paritesi'])}\nÖRNEK DIŞI TEST — ilk %70'te kuruldu, ${P.from.toLocaleDateString('tr-TR')} sonrası ${P.oosDays} günde (hiç görülmemiş veri) ölçüldü:\n${rows.join('\n')}` +
      (P.eksik.length ? `\nVerisi alınamayan: ${P.eksik.map(e => e.q).join(', ')}` : '') + `\nGeçmiş başarı gelecek garantisi değildir; maliyet, vergi ve kur etkisi dahil değil. Bilgi amaçlıdır, al-sat önerisi değildir; otomatik işlem yapılmaz.`;
  }

  const lst = s => s.split(/\s*(?:,|;| ve |\+)\s*/).map(x => x.trim()).filter(Boolean).slice(0, 8);
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, '').trim(); let m;
    if (/^(defi radari|defi durumu|defillama|likidite radari|tvl)$/.test(f)) return later(defiText, '🦙 DeFi ve likidite verisi alınıyor (DefiLlama)…');
    if ((m = raw.match(/^(?:satürn[, ]+)?(?:rejim kırılımı|rejim kirilimi|kırılma noktaları|rejim değişimi)\s*[:\-]?\s*(.{2,30})$/i))) return later(() => breakText(m[1]), `📐 ${m[1]}: rejim kırılımları hesaplanıyor…`);
    if ((m = raw.match(/^(?:satürn[, ]+)?(?:öncü göstergeler|oncu gostergeler|öncü gecikmeli|lead lag)\s*[:\-]?\s*(.*)$/i))) { const L = m[1].trim() ? lst(m[1]) : ['bitcoin', 'altın', 'S&P 500', 'dolar', 'ethereum']; return later(() => leadLagText(L), `🧭 ${L.join(', ')}: öncü-gecikmeli ilişkiler test ediliyor…`); }
    if ((m = raw.match(/^(?:satürn[, ]+)?(?:portföy optimize|portfoy optimize|portföy optimizasyonu|portföyü optimize et)\s*[:\-]?\s*(.+)$/i))) { const L = lst(m[1]); return later(() => portfolioText(L), `⚖️ ${L.join(', ')}: portföy hesaplanıyor (örnek dışı testle)…`); }
    return _lc(t0);
  };
  window.jarvisFinans2 = { defi, defiText, breaks, breakText, granger, leadLag, leadLagText, minVar, riskParity, stats, cov, portfolio, portfolioText, fPval, align };
})();
