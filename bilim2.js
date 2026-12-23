'use strict';
/* SATÜRN 37 — BİLİM ÇEKİRDEĞİ II (ileri yöntemler; yerel, kotasız)
 *  İSTATİSTİK: Wilcoxon işaretli sıra (ağrı gibi sıralı verilerde önce–sonra), Kruskal-Wallis, Fisher kesin testi (2×2),
 *    çoklu doğrusal regresyon (katsayı, SE, t, p, R², düzeltilmiş R², F), Cronbach alfa (anket güvenirliği)
 *  CALCULUS: diferansiyel denklem çözümü (RK4, grafikli), aralıkta maksimum/minimum (optimizasyon), seri toplamı (sonsuz seriler dahil),
 *    gradyan (çok değişkenli)
 *  EKONOMİ/RİSK: Monte Carlo yatırım simülasyonu — NBD dağılımı, zarar olasılığı, yüzdelikler
 *  SABİTLER: fizik ve kimya sabitleri tablosu */
(() => {
  const BL = () => window.jarvisBilim;
  const fmt = (v, s) => BL().fmt(v, s), nums = s => BL().nums(s);
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const vr = a => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1); };
  const pstr = p => p < 0.001 ? 'p < 0,001' : 'p = ' + fmt(p, 3);
  const sig = p => p < 0.05 ? '✓ istatistiksel olarak ANLAMLI (α = 0,05)' : '✗ anlamlı değil (α = 0,05)';
  const groupsOf = s => String(s).split(/\s*\|\s*/).map(g => nums(g.replace(/^[^\d-]*?:/, ''))).filter(g => g.length);
  const rank = a => { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = Array(a.length); for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };

  /* ---------------- Wilcoxon işaretli sıra ---------------- */
  function wilcoxon(a, b) {
    if (a.length !== b.length) throw Error('önce ve sonra ölçüm sayısı eşit olmalı');
    const d = a.map((v, i) => v - b[i]).filter(x => x !== 0), n = d.length; if (n < 3) throw Error('sıfır olmayan en az 3 fark gerekli');
    const r = rank(d.map(Math.abs)), Wp = r.reduce((s, v, i) => s + (d[i] > 0 ? v : 0), 0), Wm = n * (n + 1) / 2 - Wp, W = Math.min(Wp, Wm);
    const ties = new Set(r).size !== r.length; let p, how;
    if (!ties && n <= 25) { // kesin dağılım
      const max = n * (n + 1) / 2, c = new Float64Array(max + 1); c[0] = 1; for (let k = 1; k <= n; k++) for (let s = max; s >= k; s--) c[s] += c[s - k];
      let cum = 0; for (let s = 0; s <= W; s++) cum += c[s]; p = Math.min(1, 2 * cum / 2 ** n); how = 'kesin';
    } else { const T = {}; d.map(Math.abs).forEach(v => T[v] = (T[v] || 0) + 1); const tc = Object.values(T).reduce((s, t) => s + t ** 3 - t, 0) / 48; const sd = Math.sqrt(n * (n + 1) * (2 * n + 1) / 24 - tc), z = (W - n * (n + 1) / 4 + 0.5) / sd; p = Math.min(1, 2 * BL().Phi(z)); how = 'normal yaklaşım, bağ düzeltmeli'; }
    const z = (Wp - n * (n + 1) / 4) / Math.sqrt(n * (n + 1) * (2 * n + 1) / 24), med = a.map((v, i) => v - b[i]).sort((x, y) => x - y);
    return `🧪 WILCOXON İŞARETLİ SIRA TESTİ (önce–sonra, parametrik olmayan)\nn = ${n} (sıfır fark ${a.length - n}) · medyan fark ${fmt(med[Math.floor(med.length / 2)])}\nW+ = ${fmt(Wp)}, W− = ${fmt(Wm)}, ${pstr(p)} (${how}) → ${sig(p)}\nEtki büyüklüğü r = ${fmt(Math.abs(z) / Math.sqrt(n), 3)} (${Math.abs(z) / Math.sqrt(n) < 0.3 ? 'küçük' : Math.abs(z) / Math.sqrt(n) < 0.5 ? 'orta' : 'büyük'})\nNot: Ağrı (VAS/NRS) gibi sıralı ölçeklerde t testinden daha uygundur.`;
  }
  /* ---------------- Kruskal-Wallis ---------------- */
  function kruskal(groups) {
    const all = groups.flat(), N = all.length, k = groups.length; if (k < 2) throw Error('en az 2 grup (“|” ile ayır)');
    const r = rank(all); let off = 0, H = 0; const meanR = [];
    for (const g of groups) { const R = r.slice(off, off + g.length).reduce((s, v) => s + v, 0); meanR.push(R / g.length); H += R * R / g.length; off += g.length; }
    H = 12 / (N * (N + 1)) * H - 3 * (N + 1); const T = {}; all.forEach(v => T[v] = (T[v] || 0) + 1); const C = 1 - Object.values(T).reduce((s, t) => s + t ** 3 - t, 0) / (N ** 3 - N); H /= C;
    const p = BL().chiP(H, k - 1), eps = H / (N - 1);
    return `🧪 KRUSKAL-WALLIS (parametrik olmayan ANOVA, ${k} grup, N = ${N})\n${groups.map((g, i) => `Grup ${i + 1}: n=${g.length}, medyan ${fmt([...g].sort((a, b) => a - b)[Math.floor(g.length / 2)])}, ort. sıra ${fmt(meanR[i], 4)}`).join('\n')}\nH(${k - 1}) = ${fmt(H, 4)}, ${pstr(p)} → ${sig(p)} · ε² = ${fmt(eps, 3)}`;
  }
  /* ---------------- Fisher kesin testi ---------------- */
  function fisher(a, b, c, d) {
    const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
    const r1 = a + b, r2 = c + d, c1 = a + c, N = a + b + c + d, P = x => Math.exp(lf(r1) + lf(r2) + lf(c1) + lf(N - c1) - lf(N) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(r2 - c1 + x));
    const p0 = P(a); let p = 0; for (let x = Math.max(0, c1 - r2); x <= Math.min(r1, c1); x++) { const px = P(x); if (px <= p0 * (1 + 1e-7)) p += px; }
    const or = (a * d) / (b * c), lo = Math.exp(Math.log((a + .5) * (d + .5) / ((b + .5) * (c + .5))) - 1.96 * Math.sqrt(1 / (a + .5) + 1 / (b + .5) + 1 / (c + .5) + 1 / (d + .5))), hi = Math.exp(Math.log((a + .5) * (d + .5) / ((b + .5) * (c + .5))) + 1.96 * Math.sqrt(1 / (a + .5) + 1 / (b + .5) + 1 / (c + .5) + 1 / (d + .5)));
    return `🧪 FISHER KESİN TESTİ (2×2)\n[${a} ${b}] / [${c} ${d}] · N = ${N}\n${pstr(Math.min(1, p))} (iki yönlü) → ${sig(Math.min(1, p))}\nOdds oranı = ${Number.isFinite(or) ? fmt(or, 4) : '∞'} (%95 GA ≈ ${fmt(lo, 3)} – ${fmt(hi, 3)})`;
  }
  /* ---------------- Çoklu doğrusal regresyon ---------------- */
  function mreg(y, Xs, names) {
    const n = y.length, k = Xs.length; if (Xs.some(x => x.length !== n)) throw Error('tüm değişkenler aynı sayıda gözlem içermeli'); if (n <= k + 1) throw Error('gözlem sayısı değişken sayısından fazla olmalı');
    const X = y.map((_, i) => [1, ...Xs.map(x => x[i])]), Xt = X[0].map((_, j) => X.map(r => r[j])), XtX = Xt.map(r => X[0].map((_, j) => r.reduce((s, v, i) => s + v * X[i][j], 0)));
    const Inv = BL().inv(XtX); if (!Inv) throw Error('değişkenler doğrusal bağımlı (çoklu doğrusallık)');
    const Xty = Xt.map(r => r.reduce((s, v, i) => s + v * y[i], 0)), b = Inv.map(r => r.reduce((s, v, j) => s + v * Xty[j], 0));
    const yh = X.map(r => r.reduce((s, v, j) => s + v * b[j], 0)), sse = y.reduce((s, v, i) => s + (v - yh[i]) ** 2, 0), my = mean(y), sst = y.reduce((s, v) => s + (v - my) ** 2, 0), df = n - k - 1, s2 = sse / df, r2 = 1 - sse / sst, F = ((sst - sse) / k) / s2, pF = BL().fP(F, k, df);
    const rows = b.map((bj, j) => { const se = Math.sqrt(s2 * Inv[j][j]), t = bj / se, p = BL().tP2(t, df); return `${(j ? names[j - 1] : 'sabit').padEnd(8)} ${fmt(bj, 5).padStart(10)}  SE ${fmt(se, 4).padStart(8)}  t ${fmt(t, 4).padStart(7)}  ${pstr(p)}${p < 0.05 ? ' *' : ''}`; });
    return `📈 ÇOKLU DOĞRUSAL REGRESYON (n = ${n}, ${k} açıklayıcı)\ny = ${fmt(b[0], 5)} ${b.slice(1).map((v, i) => `${v >= 0 ? '+' : '−'} ${fmt(Math.abs(v), 5)}·${names[i]}`).join(' ')}\n${rows.join('\n')}\nR² = ${fmt(r2, 4)} · düzeltilmiş R² = ${fmt(1 - (1 - r2) * (n - 1) / df, 4)} · F(${k}, ${df}) = ${fmt(F, 4)}, ${pstr(pF)}\n(* p < 0,05) · Not: gözlem/değişken oranı ${fmt(n / k, 3)}${n / k < 10 ? ' — düşük; sonuçlar kararsız olabilir' : ''}.`;
  }
  /* ---------------- Cronbach alfa ---------------- */
  function cronbach(itemsCols) { const k = itemsCols.length, n = itemsCols[0].length; if (k < 2 || itemsCols.some(c => c.length !== n)) throw Error('en az 2 madde, eşit katılımcı sayısı'); const tot = Array.from({ length: n }, (_, i) => itemsCols.reduce((s, c) => s + c[i], 0)); const a = k / (k - 1) * (1 - itemsCols.reduce((s, c) => s + vr(c), 0) / vr(tot)); return `🧪 CRONBACH ALFA (${k} madde, ${n} katılımcı)\nα = ${fmt(a, 4)} → ${a >= 0.9 ? 'mükemmel' : a >= 0.8 ? 'iyi' : a >= 0.7 ? 'kabul edilebilir' : a >= 0.6 ? 'sınırda' : 'düşük'} iç tutarlılık`; }

  /* ---------------- Diferansiyel denklem (RK4) ---------------- */
  function ode(rhs, y0, x0, x1, steps = 2000) {
    const P = BL().parse(rhs), f = (x, y) => BL().ev(P, { x, y, t: x }), h = (x1 - x0) / steps; let x = x0, y = y0; const pts = [[x, y]];
    for (let i = 0; i < steps; i++) { const k1 = f(x, y), k2 = f(x + h / 2, y + h / 2 * k1), k3 = f(x + h / 2, y + h / 2 * k2), k4 = f(x + h, y + h * k3); y += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); x += h; if (!Number.isFinite(y)) break; pts.push([x, y]); }
    return pts;
  }
  function odeSvg(pts, title) {
    const W = 1200, H = 700, M = { l: 90, r: 40, t: 70, b: 70 }, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), xl = Math.min(...xs), xh = Math.max(...xs); let yl = Math.min(...ys), yh = Math.max(...ys); if (yl === yh) { yl -= 1; yh += 1; } const pad = (yh - yl) * .1; yl -= pad; yh += pad;
    const X = v => M.l + (v - xl) / (xh - xl) * (W - M.l - M.r), Y = v => H - M.b - (v - yl) / (yh - yl) * (H - M.t - M.b);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Inter, 'Segoe UI', Arial, sans-serif"><rect width="${W}" height="${H}" fill="#fbfcfd"/>`;
    for (const t of BL().nice(xl, xh)) s += `<line x1="${X(t)}" x2="${X(t)}" y1="${M.t}" y2="${H - M.b}" stroke="#e6ecef"/><text x="${X(t)}" y="${H - M.b + 26}" font-size="16" text-anchor="middle" fill="#5a6b73">${fmt(t, 4)}</text>`;
    for (const t of BL().nice(yl, yh)) s += `<line x1="${M.l}" x2="${W - M.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="#e6ecef"/><text x="${M.l - 12}" y="${Y(t) + 5}" font-size="16" text-anchor="end" fill="#5a6b73">${fmt(t, 4)}</text>`;
    const step = Math.max(1, Math.floor(pts.length / 800)); s += `<polyline points="${pts.filter((_, i) => i % step === 0).map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" fill="none" stroke="#0e7c86" stroke-width="3.5"/><text x="${M.l}" y="40" font-size="22" font-weight="700" fill="#0b2530">${String(title).replace(/[<&]/g, '')}</text><text x="${W - M.r}" y="40" font-size="14" text-anchor="end" fill="#5a6b73">Runge-Kutta 4 · SATÜRN</text></svg>`;
    return s;
  }
  /* ---------------- optimizasyon ---------------- */
  function extremum(expr, a, b, kind) {
    const P = BL().parse(expr), x = [...(function vs(n, s = new Set()) { if (n.t === 'var') s.add(n.n); for (const k of ['a', 'b']) if (n[k]) vs(n[k], s); for (const q of n.args || []) vs(q, s); return s; })(P)][0] || 'x', f = t => { try { const v = BL().ev(P, { [x]: t }); return Number.isFinite(v) ? v : NaN; } catch { return NaN; } };
    const sgn = kind === 'max' ? -1 : 1, g = t => sgn * f(t); const N = 4000; let best = null;
    for (let i = 0; i <= N; i++) { const t = a + (b - a) * i / N, v = g(t); if (!Number.isNaN(v) && (!best || v < best[1])) best = [t, v]; }
    if (!best) throw Error('aralıkta tanımlı değer yok');
    let L = Math.max(a, best[0] - (b - a) / N), R = Math.min(b, best[0] + (b - a) / N); const gr = (Math.sqrt(5) - 1) / 2;
    for (let k = 0; k < 200; k++) { const c = R - gr * (R - L), d = L + gr * (R - L); if (g(c) < g(d)) R = d; else L = c; }
    const t = (L + R) / 2, v = f(t), edge = Math.abs(t - a) < 1e-6 * (1 + Math.abs(a)) || Math.abs(t - b) < 1e-6 * (1 + Math.abs(b));
    return `${kind === 'max' ? '⛰ MAKSİMUM' : '🕳 MİNİMUM'} — ${expr}, [${fmt(a)}, ${fmt(b)}] aralığında\n${x} = ${fmt(Math.abs(t - Math.round(t)) < 1e-7 ? Math.round(t) : t, 8)} → değer ${fmt(Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v, 9)}${edge ? '\n(uç noktada — aralık dışında daha uç değer olabilir)' : ''}`;
  }
  /* ---------------- seri toplamı ---------------- */
  function series(expr, n0, n1) {
    const P = BL().parse(expr), f = n => BL().ev(P, { n, k: n, i: n, x: n });
    if (Number.isFinite(n1)) { if (n1 - n0 > 5e6) throw Error('en fazla 5 milyon terim'); let s = 0, c = 0; for (let n = n0; n <= n1; n++) { const y = f(n) - c, t = s + y; c = (t - s) - y; s = t; } return `Σ ${expr}, n=${n0}..${n1} = ${fmt(s, 12)}`; }
    const part = N => { let s = 0, c = 0; for (let n = n0; n <= N; n++) { const y = f(n) - c, t = s + y; c = (t - s) - y; s = t; } return s; };
    const N1 = 200000, N2 = 400000, S1 = part(N1), S2 = part(N2), tail = N => { try { return BL().numInt(t => f(t), N + 0.5, Infinity); } catch { return 0; } };
    const A1 = S1 + tail(N1), A2 = S2 + tail(N2); const conv = Math.abs(A2 - A1) < 1e-6 * (1 + Math.abs(A2)) && Math.abs(f(N2)) < 1e-6;
    if (!conv) return `Σ ${expr}, n=${n0}..∞ → ıraksak görünüyor (kısmi toplamlar: ${fmt(S1)} → ${fmt(S2)}).`;
    const known = [[Math.PI ** 2 / 6, 'π²/6'], [Math.PI ** 4 / 90, 'π⁴/90'], [Math.E, 'e'], [Math.log(2), 'ln 2'], [Math.PI / 4, 'π/4'], [1, '1'], [2, '2']].find(([v]) => Math.abs(v - A2) < 1e-7);
    return `Σ ${expr}, n=${n0}..∞ ≈ ${fmt(A2, 10)}${known ? ` (= ${known[1]})` : ''} · yakınsak (kuyruk integral düzeltmeli)`;
  }
  /* ---------------- gradyan ---------------- */
  function gradient(expr, at) {
    const P = BL().parse(expr), vs = [...(function vs(n, s = new Set()) { if (n.t === 'var') s.add(n.n); for (const k of ['a', 'b']) if (n[k]) vs(n[k], s); for (const q of n.args || []) vs(q, s); return s; })(P)].sort();
    const parts = vs.map(v => [v, BL().S(BL().d(P, v))]);
    let out = `∇ ${BL().str(BL().S(P))}\n` + parts.map(([v, d]) => `∂f/∂${v} = ${BL().str(d)}`).join('\n');
    if (at && Object.keys(at).length) { const env = at; out += `\nNoktada (${vs.map(v => v + '=' + fmt(env[v] ?? NaN)).join(', ')}): ∇f = (${parts.map(([, d]) => fmt(BL().ev(d, env), 6)).join(', ')}) · |∇f| = ${fmt(Math.hypot(...parts.map(([, d]) => BL().ev(d, env))), 6)}`; }
    return out;
  }
  /* ---------------- Monte Carlo yatırım ---------------- */
  function normal() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function monteCarlo({ yatirim, nakit, sapma, yil, iskonto, n = 20000 }) {
    const npvs = new Float64Array(n); for (let s = 0; s < n; s++) { let v = -yatirim; for (let t = 1; t <= yil; t++) v += Math.max(0, nakit + sapma * normal()) / (1 + iskonto) ** t; npvs[s] = v; }
    const sorted = Array.from(npvs).sort((a, b) => a - b), q = p => sorted[Math.floor(p * (n - 1))], loss = sorted.filter(v => v < 0).length / n, m = mean(sorted);
    return `🎲 MONTE CARLO YATIRIM SİMÜLASYONU (${n.toLocaleString('tr-TR')} senaryo)\nYatırım ${fmt(yatirim)} · yıllık nakit ${fmt(nakit)} ± ${fmt(sapma)} · ${yil} yıl · iskonto %${fmt(iskonto * 100)}\nBeklenen NBD ${fmt(m)} · medyan ${fmt(q(0.5))}\n%5 kötü senaryo ${fmt(q(0.05))} · %95 iyi senaryo ${fmt(q(0.95))}\nZarar (NBD < 0) olasılığı: %${fmt(loss * 100, 3)} → ${loss < 0.1 ? 'düşük risk' : loss < 0.3 ? 'orta risk' : 'yüksek risk'}\nNot: nakit akışları normal dağılımlı ve yıllar arası bağımsız varsayıldı; bu bir yatırım tavsiyesi değildir.`;
  }
  /* ---------------- sabitler ---------------- */
  const CONSTS = [['Işık hızı c', '299 792 458 m/s'], ['Yerçekimi ivmesi g', '9,80665 m/s²'], ['Evrensel çekim G', '6,6743×10⁻¹¹ N·m²/kg²'], ['Planck h', '6,62607015×10⁻³⁴ J·s'], ['Boltzmann k', '1,380649×10⁻²³ J/K'], ['Avogadro Nₐ', '6,02214076×10²³ 1/mol'], ['Gaz sabiti R', '8,314462618 J/(mol·K)'], ['Temel yük e', '1,602176634×10⁻¹⁹ C'], ['Elektron kütlesi', '9,1093837×10⁻³¹ kg'], ['Proton kütlesi', '1,67262192×10⁻²⁷ kg'], ['Coulomb sabiti k', '8,9875517923×10⁹ N·m²/C²'], ['Boşluk geçirgenliği ε₀', '8,8541878128×10⁻¹² F/m'], ['Faraday F', '96 485,33212 C/mol'], ['Standart atmosfer', '101 325 Pa'], ['Mutlak sıfır', '−273,15 °C'], ['Su özgül ısısı', '4186 J/(kg·K)'], ['Suyun yoğunluğu (4 °C)', '1000 kg/m³'], ['Ses hızı (20 °C hava)', '343 m/s']];

  /* ---------------- araçlar ---------------- */
  const W2 = fn => (...a) => { try { return fn(...a); } catch (e) { return '⚠ ' + e.message; } };
  const odeRun = (rhs, init, a, b) => { const y0 = Number(String(init).replace(',', '.')), x0 = +a, x1 = +b; if (![y0, x0, x1].every(Number.isFinite)) throw Error('biçim: diferansiyel: y\' = ifade, y(0)=1, 0 ile 5'); const pts = ode(rhs, y0, x0, x1); const pick = [0, .2, .4, .6, .8, 1].map(q => pts[Math.round(q * (pts.length - 1))]); const svg = odeSvg(pts, `y' = ${rhs}, y(${fmt(x0)}) = ${fmt(y0)}`); BL().showSvg?.(svg, 'Diferansiyel denklem', `📉 y' = ${rhs} çözümü (RK4)`); return `📉 DİFERANSİYEL DENKLEM y' = ${rhs}, y(${fmt(x0)}) = ${fmt(y0)} (Runge-Kutta 4, ${pts.length - 1} adım)\n` + pick.map(([x, y]) => `x = ${fmt(x, 4)} → y = ${fmt(y, 8)}`).join('\n'); };
  Object.assign(TOOLS, {
    ileri_istatistik: { d: 'ileri_istatistik|test (wilcoxon/kruskal/fisher/coklu_regresyon/cronbach)|veri (gruplar “/” ile; fisher: a,b,c,d; çoklu regresyon: y / x1 / x2 …) — ileri ve parametrik olmayan testler', run: W2(([k, v]) => { const t = fold(k || ''), G = groupsOf(String(v || '').replace(/\//g, '|')); if (/wilc/.test(t)) return wilcoxon(G[0], G[1]); if (/krus/.test(t)) return kruskal(G); if (/fish/.test(t)) { const a = nums(v); return fisher(...a.slice(0, 4)); } if (/cron/.test(t)) return cronbach(G); if (/coklu|regres/.test(t)) return mreg(G[0], G.slice(1), G.slice(1).map((_, i) => 'x' + (i + 1))); return 'Test türü: wilcoxon, kruskal, fisher, coklu_regresyon, cronbach'; }) },
    diferansiyel: { d: "diferansiyel|y' ifadesi (x ve y ile)|y başlangıç değeri|x başlangıç|x bitiş — birinci mertebe ADD çözümü (RK4) ve grafiği", run: W2(([r, y0, a, b]) => odeRun(r, y0, a, b)) },
    optimizasyon: { d: 'optimizasyon|max veya min|f(x)|alt sınır|üst sınır — aralıktaki en büyük/en küçük değer', run: W2(([k, e, a, b]) => extremum(e, +a, +b, /max|maks|buyuk|en fazla|en yuksek/.test(fold(k)) ? 'max' : 'min')) },
    seri_toplam: { d: 'seri_toplam|terim (n ile)|başlangıç|bitiş (sonsuz için inf) — seri toplamı, yakınsaklık', run: W2(([e, a, b]) => series(e, +(a || 1), /inf|sonsuz/.test(String(b)) ? Infinity : +b)) },
    gradyan: { d: 'gradyan|f(x,y,…)|nokta (ör. x=1, y=2) — kısmi türevler ve gradyan', run: W2(([e, at]) => gradient(e, at ? Object.fromEntries([...String(at).matchAll(/([a-z])\s*=\s*(-?[\d.,]+)/gi)].map(m => [m[1], +m[2].replace(',', '.')])) : null)) },
    monte_carlo: { d: 'monte_carlo|yatırım|yıllık nakit|nakit sapması|yıl|iskonto % — yatırım riski simülasyonu (zarar olasılığı, yüzdelikler)', run: W2(([a, b, c, d, e]) => monteCarlo({ yatirim: BL().nums(a)[0], nakit: BL().nums(b)[0], sapma: BL().nums(c)[0], yil: +d, iskonto: BL().nums(e)[0] / 100 })) },
    sabitler: { d: 'sabitler — temel fizik ve kimya sabitleri', run: () => '🔬 TEMEL SABİTLER\n' + CONSTS.map(([a, b]) => `• ${a}: ${b}`).join('\n') }
  });
  TOOL_GROUPS.push([/wilcoxon|kruskal|fisher|regresyon|cronbach|diferansiyel|türevsel|optimum|maksimum|minimum|seri|toplam|gradyan|monte carlo|simülasyon|risk|sabit/i, /^(ileri_istatistik|diferansiyel|optimizasyon|seri_toplam|gradyan|monte_carlo|sabitler)$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t); let m; const R = fn => { try { return fn(); } catch (e) { return '⚠ ' + e.message; } };
    if ((m = t.match(/^(?:wilcoxon|işaretli sıra|isaretli sira)(?:\s*testi)?\s*[:\s]\s*(.+)$/i))) return R(() => { const G = groupsOf(m[1]); return wilcoxon(G[0], G[1]); });
    if ((m = t.match(/^(?:kruskal(?:[- ]wallis)?)(?:\s*testi)?\s*[:\s]\s*(.+)$/i))) return R(() => kruskal(groupsOf(m[1])));
    if ((m = t.match(/^(?:fisher)(?:\s*(?:kesin)?\s*testi)?\s*[:\s]\s*(.+)$/i))) return R(() => fisher(...nums(m[1]).slice(0, 4)));
    if ((m = t.match(/^(?:çoklu regresyon|coklu regresyon)\s*[:\s]\s*(.+)$/i))) return R(() => { const G = groupsOf(m[1]); return mreg(G[0], G.slice(1), G.slice(1).map((_, i) => 'x' + (i + 1))); });
    if ((m = t.match(/^(?:cronbach|cronbach alfa|güvenirlik|guvenirlik)\s*[:\s]\s*(.+)$/i))) return R(() => cronbach(groupsOf(m[1])));
    if ((m = t.match(/^(?:diferansiyel|ode|add)\s*[:\s]\s*y['′’]?\s*=\s*(.+?)\s*[,;]\s*y\s*\(\s*(-?[\d.,]+)\s*\)\s*=\s*(-?[\d.,]+)\s*[,;]?\s*(-?[\d.,]+)?\s*(?:ile|\.\.|,)?\s*(-?[\d.,]+)?$/i))) return R(() => odeRun(m[1], m[3], m[2], m[5] || m[4] || 5));
    if ((m = t.match(/^(maksimum|maximum|max|minimum|min|en büyük değer|en küçük değer)\s*[:\s]\s*(.+?)\s+(-?[\d.,]+)\s*(?:ile|\.\.|,)\s*(-?[\d.,]+)$/i))) return R(() => extremum(m[2], +m[3].replace(',', '.'), +m[4].replace(',', '.'), /maks|max|büyük/i.test(m[1]) ? 'max' : 'min'));
    if ((m = t.match(/^(?:toplam|seri|seri toplamı|seri toplami|Σ)\s*[:\s]\s*(.+?)\s+n\s*=\s*(-?\d+)\s*(?:\.\.|ile|-)\s*(\S+)$/i))) return R(() => series(m[1], +m[2], /inf|sonsuz|∞/i.test(m[3]) ? Infinity : +m[3]));
    if ((m = t.match(/^(?:gradyan|gradient|∇)\s*[:\s]\s*(.+?)(?:\s+(?:noktası|noktasinda|at)?\s*((?:[a-z]\s*=\s*-?[\d.,]+[,\s]*)+))?$/i))) return R(() => TOOLS.gradyan.run([m[1], m[2] || '']));
    if ((m = t.match(/^(?:monte carlo|simülasyon|simulasyon)\s*[:\s]\s*(.+)$/i))) return R(() => { const s = m[1], g = re => { const x = s.match(re); return x ? BL().nums(x[1])[0] : null; }; const y = g(/yatırım\s*([\d.,]+)|yatirim\s*([\d.,]+)/i) ?? BL().nums(s)[0]; const nk = s.match(/nakit\s*([\d.,]+)\s*(?:±|\+-|sapma)\s*([\d.,]+)/i); return monteCarlo({ yatirim: y, nakit: nk ? BL().nums(nk[1])[0] : BL().nums(s)[1], sapma: nk ? BL().nums(nk[2])[0] : BL().nums(s)[2], yil: +((s.match(/(\d+)\s*yıl|(\d+)\s*yil/i) || [])[1] || (s.match(/(\d+)\s*yil/i) || [])[1] || 5), iskonto: (BL().nums((s.match(/%\s*([\d.,]+)/) || [, '10'])[1])[0]) / 100 }); });
    if (/^(sabitler|fizik sabitleri|bilim sabitleri)$/.test(f)) return TOOLS.sabitler.run();
    return _lc(t0);
  };
  window.jarvisBilim2 = { wilcoxon, kruskal, fisher, mreg, cronbach, ode, extremum, series, gradient, monteCarlo };
})();
