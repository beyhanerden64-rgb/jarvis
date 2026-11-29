'use strict';
/* SATÜRN 30 — BİLİM LABORATUVARI (bilim.js üzerinde): doğal Türkçe komut → KESİN hesap + adımlar + grafik.
 *  Yapay zekâ hesap gerektiren her soruda bilim aracını kullanır (sayı uydurmaz). İnternetsiz çalışır. */
(() => {
  const SB = window.SB; if (!SB) return;
  const { fmt } = SB;
  const guest = () => !!window.jarvisUltra?.guest?.();
  const show = (text, svg) => { const n = bubble('ai', text); try { answerTools(n.el, text); } catch {} if (svg) { const box = el('div', { class: 'plot30' }); box.innerHTML = svg; n.el.append(box); } return n; };
  const css = el('style', {});
  css.textContent = `.plot30{margin-top:8px;background:#05080d;border:1px solid #1d2b3a;border-radius:12px;overflow:hidden}.plot30 svg{display:block;width:100%;height:auto}
.e26 .lab30{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
.e26 .lab30 .chips{display:flex;gap:6px;flex-wrap:wrap}.e26 .lab30 .chips button{font-size:13px;padding:6px 10px}
.e26 .lab30 .out{white-space:pre-wrap;background:#0d1520;border:1px solid #1d2b3a;border-radius:10px;padding:10px 12px;font:15px/1.45 ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
.e26 .lab30 .out:empty{display:none}.e26 .lab30>*{flex-shrink:0}`;
  document.head.append(css);
  const num = s => { const v = SB.evaluate(SB.parse(String(s).trim().replace(/^\+/, ''))); if (!Number.isFinite(v) && Math.abs(v) !== Infinity) throw Error(`Sayı değil: ${s}`); return v; };
  const nlist = s => SB.nums(s);
  const pfmt = p => p < 0.0001 ? '< 0,0001' : fmt(p, 4);
  const sig = p => p < 0.001 ? 'ANLAMLI (p < 0,001)' : p < 0.05 ? `ANLAMLI (p = ${fmt(p, 3)} < 0,05)` : `anlamlı DEĞİL (p = ${fmt(p, 3)} ≥ 0,05)`;
  const ci = a => `[${fmt(a[0], 4)} ; ${fmt(a[1], 4)}]`;
  const tl = v => Math.round(v).toLocaleString('tr-TR') + ' TL';

  /* ---------------- grafik (SVG) ---------------- */
  function frame(xmin, xmax, ymin, ymax, W = 640, H = 400) {
    const P = 40, X = x => P + (x - xmin) / (xmax - xmin) * (W - 2 * P), Y = y => H - P - (y - ymin) / (ymax - ymin) * (H - 2 * P);
    const nice = (a, b) => { const r = (b - a) / 6, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 5, 10].find(k => k * p >= r) * p, out = []; for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) out.push(+v.toPrecision(10)); return out; };
    let g = `<rect width="${W}" height="${H}" fill="#05080d"/>`;
    for (const x of nice(xmin, xmax)) g += `<line x1="${X(x)}" y1="${P}" x2="${X(x)}" y2="${H - P}" stroke="#14202d"/><text x="${X(x)}" y="${H - P + 16}" fill="#7fa3b6" font-size="11" text-anchor="middle">${fmt(x, 3)}</text>`;
    for (const y of nice(ymin, ymax)) g += `<line x1="${P}" y1="${Y(y)}" x2="${W - P}" y2="${Y(y)}" stroke="#14202d"/><text x="${P - 6}" y="${Y(y) + 4}" fill="#7fa3b6" font-size="11" text-anchor="end">${fmt(y, 3)}</text>`;
    if (xmin < 0 && xmax > 0) g += `<line x1="${X(0)}" y1="${P}" x2="${X(0)}" y2="${H - P}" stroke="#3a5a72"/>`;
    if (ymin < 0 && ymax > 0) g += `<line x1="${P}" y1="${Y(0)}" x2="${W - P}" y2="${Y(0)}" stroke="#3a5a72"/>`;
    return { X, Y, g, W, H };
  }
  const svgWrap = (F, inner, title = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${F.W} ${F.H}" font-family="system-ui,sans-serif">${F.g}${inner}${title ? `<text x="${F.W / 2}" y="22" fill="#e8f4ff" font-size="14" text-anchor="middle" font-weight="700">${title.replace(/[<&>]/g, '')}</text>` : ''}</svg>`;
  function plotFns(fs, a, b, marks = []) {
    const N = 600, S = fs.map(f => Array.from({ length: N + 1 }, (_, i) => { const x = a + (b - a) * i / N; let y; try { y = f.f(x); } catch { y = NaN; } return [x, y]; }));
    const ys = S.flat().map(p => p[1]).filter(Number.isFinite).sort((p, q) => p - q);
    if (!ys.length) throw Error('Bu aralıkta çizilecek değer yok');
    let lo = ys[Math.floor(ys.length * 0.02)], hi = ys[Math.ceil(ys.length * 0.98) - 1]; if (lo === hi) { lo -= 1; hi += 1; } const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
    const F = frame(a, b, lo, hi), COL = ['#3fb6ff', '#ff8a3d', '#5fd38d', '#c77dff'];
    let inner = '';
    S.forEach((pts, k) => { let d = '', pen = false, py = null; for (const [x, y] of pts) { const ok = Number.isFinite(y) && y > lo - (hi - lo) * 3 && y < hi + (hi - lo) * 3 && !(py != null && Math.abs(y - py) > (hi - lo) * 2); if (ok) { d += `${pen ? 'L' : 'M'}${F.X(x).toFixed(1)} ${F.Y(Math.max(lo - (hi - lo), Math.min(hi + (hi - lo), y))).toFixed(1)}`; pen = true; } else pen = false; py = Number.isFinite(y) ? y : null; } inner += `<path d="${d}" fill="none" stroke="${COL[k % 4]}" stroke-width="2.2"/>`; inner += `<text x="${F.W - 44}" y="${48 + k * 16}" fill="${COL[k % 4]}" font-size="12" text-anchor="end">${fs[k].label.replace(/[<&>]/g, '').slice(0, 40)}</text>`; });
    for (const m of marks) if (m.x >= a && m.x <= b && m.y >= lo && m.y <= hi) inner += `<circle cx="${F.X(m.x)}" cy="${F.Y(m.y)}" r="4.5" fill="#ffd23f"/><text x="${F.X(m.x) + 7}" y="${F.Y(m.y) - 7}" fill="#ffd23f" font-size="11">${m.t || ''}</text>`;
    return svgWrap(F, inner);
  }
  function plotScatter(x, y, line) {
    const xa = Math.min(...x), xb = Math.max(...x), ya = Math.min(...y), yb = Math.max(...y), px = (xb - xa || 1) * 0.08, py = (yb - ya || 1) * 0.1;
    const F = frame(xa - px, xb + px, ya - py, yb + py);
    let inner = x.map((v, i) => `<circle cx="${F.X(v)}" cy="${F.Y(y[i])}" r="4" fill="#3fb6ff" fill-opacity=".85"/>`).join('');
    if (line) inner += `<line x1="${F.X(xa - px)}" y1="${F.Y(line(xa - px))}" x2="${F.X(xb + px)}" y2="${F.Y(line(xb + px))}" stroke="#ff8a3d" stroke-width="2"/>`;
    return svgWrap(F, inner);
  }
  function plotHist(x) {
    const n = x.length, k = Math.max(5, Math.min(20, Math.ceil(Math.log2(n) + 1))), a = Math.min(...x), b = Math.max(...x), w = (b - a) / k || 1, c = Array(k).fill(0);
    for (const v of x) c[Math.min(k - 1, Math.floor((v - a) / w))]++;
    const F = frame(a, a + w * k, 0, Math.max(...c) * 1.15);
    return svgWrap(F, c.map((v, i) => `<rect x="${F.X(a + i * w) + 1}" y="${F.Y(v)}" width="${F.X(a + (i + 1) * w) - F.X(a + i * w) - 2}" height="${F.Y(0) - F.Y(v)}" fill="#3fb6ff" fill-opacity=".75"/>`).join(''));
  }

  /* ---------------- yardımcılar ---------------- */
  // “… a b” biçiminde sondaki iki sınırı ayır (sayı, pi, sonsuz, -sonsuz)
  const BOUND = '(-?(?:[\\d.,]+(?:e-?\\d+)?|pi|π|e|sonsuz|inf|∞)(?:\\s*[*/]\\s*[\\d.,]+)?)';
  const bnum = s => { s = String(s).replace('∞', 'inf').replace(/^(-?)sonsuz$/, '$1inf'); return num(s); };
  function splitBounds(s) {
    let m = s.match(new RegExp(`^(.*?)\\s+${BOUND}\\s+${BOUND}\\s*$`, 'i')); if (m) return { e: m[1], a: bnum(m[2]), b: bnum(m[3]) };
    m = s.match(new RegExp(`^${BOUND}\\s*(?:['’]?(?:dan|den|tan|ten))?\\s+${BOUND}\\s*(?:['’]?(?:ya|ye|a|e|na|ne))?\\s+(.*)$`, 'i')); if (m) return { e: m[3], a: bnum(m[1]), b: bnum(m[2]) };
    return { e: s };
  }
  const exprClean0 = e => String(e).trim().replace(/^(?:f\(x\)|y)\s*=\s*/i, '').replace(/\s*(?:ifadesinin|fonksiyonunun|işlevinin)?\s*$/i, '').replace(/[?.!]+$/, '');
  // matematik ifadesi değilse (ör. “türev al konusunu anlat”) reddet: değişkenler tek harf olmalı
  const exprClean = e => { const c = exprClean0(e), bad = [...SB.compile(c).vars].filter(v => v.length > 1); if (bad.length) throw Error(`“${bad[0]}” bir değişken değil; ifadeyi matematik olarak yaz (ör. x^2*sin(x))`); return c; };
  const groups = s => String(s).split(/\s*[|]\s*|\s+(?:ve|ile)\s+(?=[-\d])/).map(nlist).filter(a => a.length);

  /* ---------------- komutlar ---------------- */
  const H = []; // [desen, işleyici]
  const on = (re, fn) => H.push([re, fn]);
  // matematik
  on(/^(?:(\d)\s*\.?\s*(?:mertebeden\s+)?)?türev(?:i(?:ni)?)?(?:\s+al)?\s*[:,]?\s*(.+)$/i, ([, k, e]) => { const r = SB.derivative(exprClean(e), null, +k || 1), f = SB.compile(SB.parse(exprClean(e))), d = SB.compile(r.ast); let a = -10, b = 10; return { text: `∂ ${k > 1 ? k + '. ' : ''}TÜREV (${r.x}'e göre)\nf(${r.x}) = ${SB.str(SB.parse(exprClean(e)))}\nf${"'".repeat(+k || 1)}(${r.x}) = ${r.text}`, svg: plotFns([{ f, label: 'f' }, { f: d, label: `f${"'".repeat(+k || 1)}` }], a, b) }; });
  on(/^(.+?)\s+(?:(\d)\s*\.?\s*)?türevi(?:ni al)?$/i, ([, e, k]) => H[0][1]([null, k, e]));
  on(/^(?:belirli\s+)?integral(?:i|ini al)?\s*[:,]?\s*(.+)$/i, ([, s]) => {
    const B0 = splitBounds(s); if (B0.a == null) throw Error('Sınırları da yaz: “integral sin(x)^2 0 pi” ya da “integral 0 1 x^2”. (Belirsiz integral için sayısal sınır gerekir.)');
    const f = SB.compile(exprClean(B0.e)), v = SB.integrate(f, B0.a, B0.b), A = Number.isFinite(B0.a) ? B0.a : -10, Bb = Number.isFinite(B0.b) ? B0.b : 10;
    return { text: `∫ BELİRLİ İNTEGRAL\n∫ ${SB.str(f.ast)} d${f.variable}, ${fmt(B0.a)} → ${fmt(B0.b)}\n= ${fmt(SB.clean(v), 10)}\n(uyarlamalı Simpson, hata < 1e-9${Number.isFinite(B0.a) && Number.isFinite(B0.b) ? '' : '; sonsuz sınır değişken dönüşümüyle'})`, svg: plotFns([{ f, label: 'f' }], A - (Bb - A) * 0.1, Bb + (Bb - A) * 0.1) };
  });
  on(/^(.+?)\s+integrali$/i, ([, s]) => H[2][1]([null, s]));
  on(/^limit\s*[:,]?\s*(?:([a-z])\s*(?:->|→|giderken)\s*)?(-?[\w.,∞π]+)\s*[:,]?\s+(.+)$/i, ([, , x0, e]) => { const f = SB.compile(exprClean(e)), p = bnum(x0), r = SB.limit(f, p); return { text: `lim ${f.variable}→${fmt(p)} ${SB.str(f.ast)}\n= ${Number.isNaN(r.value) ? 'YOK' : fmt(r.value, 10)}${r.note ? '\n(' + r.note + `; soldan ${fmt(r.left)}, sağdan ${fmt(r.right)})` : ''}` }; });
  on(/^([a-z])\s*,?\s*(-?[\w.,∞π]+)\s*['’]?(?:a|e|ya|ye|na|ne)\s+giderken\s+(.+?)\s+limiti$/i, ([, , x0, e]) => H[4][1]([null, null, x0, e]));
  on(/^(?:çöz|denklemi çöz|denklem çöz|kökleri(?:ni bul)?|kök bul)\s*[:,]?\s*(.+)$/i, ([, s]) => {
    const eqs = s.split(/\s*[;,]\s*(?=[^)]*(?:\(|$))(?=.*=)/).filter(x => x.includes('='));
    if (eqs.length > 1) { // doğrusal sistem
      const asts = eqs.map(q => { const [l, r] = q.split('='); return SB.parse(`(${l})-(${r})`); }), vs = [...new Set(asts.flatMap(a => [...SB.compile(a).vars]))].sort();
      const A = asts.map(a => vs.map(v => { const z = Object.fromEntries(vs.map(w => [w, 0])); const f0 = SB.evaluate(a, z); return SB.evaluate(a, { ...z, [v]: 1 }) - f0; })), b = asts.map(a => -SB.evaluate(a, Object.fromEntries(vs.map(w => [w, 0]))));
      // doğrusallık denetimi
      for (const a of asts) { const z = Object.fromEntries(vs.map(w => [w, 2])), lin = vs.reduce((s2, v, j) => s2 + A[asts.indexOf(a)][j] * 2, -b[asts.indexOf(a)]); if (Math.abs(SB.evaluate(a, z) - lin) > 1e-8) throw Error('Sistem doğrusal değil; tek denklem olarak çözdürebilirsin.'); }
      const x = SB.M.solve(A, b); return { text: `🧮 DOĞRUSAL DENKLEM SİSTEMİ\n${eqs.join('\n')}\n→ ${vs.map((v, i) => `${v} = ${fmt(x[i], 10)}`).join(', ')}` };
    }
    const q = eqs[0] || s; const [l, r = '0'] = q.split('='); exprClean(l); exprClean(r); const f = SB.compile(`(${l})-(${r})`);
    let R = SB.roots(f, -1000, 1000, 40000); if (!R.length) R = SB.roots(f, -1e6, 1e6, 200000);
    const shown = R.slice(0, 12), a = shown.length ? Math.min(...shown) : -10, b = shown.length ? Math.max(...shown) : 10, pad = Math.max(2, (b - a) * 0.3);
    return { text: `🧮 DENKLEM: ${q.trim()}${q.includes('=') ? '' : ' = 0'}\n${R.length ? `Gerçek kök${R.length > 1 ? 'ler' : ''}: ${shown.map(v => `${f.variable} = ${fmt(v, 10)}`).join(' · ')}${R.length > 12 ? ` (+${R.length - 12} daha)` : ''}` : 'Gerçek kök bulunamadı (±1.000.000 aralığında). Karmaşık kökleri olabilir.'}`, svg: plotFns([{ f, label: 'sol − sağ' }], a - pad, b + pad, shown.map(v => ({ x: v, y: 0, t: fmt(v, 4) }))) };
  });
  on(/^(?:taylor(?: serisi)?|maclaurin(?: serisi)?)\s*[:,]?\s*(.+?)(?:\s+(-?[\d.,]+|pi))?(?:\s+(\d+))?$/i, ([, e, a, n]) => { const r = SB.taylor(exprClean(e), a ? bnum(a) : 0, n ? +n : 5); return { text: `Σ TAYLOR SERİSİ (${a ? 'x = ' + a : 'x = 0'} çevresinde, ${n || 5}. dereceye kadar)\n${exprClean(e)} ≈ ${r.text}` }; });
  on(/^(.+?)\s+(?:taylor|maclaurin)\s+(?:serisi|açılımı)$/i, ([, e]) => H[7][1]([null, e]));
  on(/^(?:grafik|grafiğini çiz|grafiği|plot)\s*[:,]?\s*(.+)$/i, ([, s]) => {
    const B0 = splitBounds(s), fs = B0.e.split(/\s*(?:;|\s+ve\s+)\s*/).filter(Boolean).slice(0, 4).map(e => { const f = SB.compile(exprClean(e)); if (f.vars.length > 1 || (f.vars[0] && f.vars[0].length > 1)) throw Error('Grafik için tek değişkenli ifade yaz (ör. sin(x)/x)'); return { f, label: SB.str(f.ast) }; });
    const a = B0.a ?? -10, b = B0.b ?? 10; return { text: `📈 GRAFİK: ${fs.map(f => 'y = ' + f.label).join(' · ')}  [${fmt(a)} , ${fmt(b)}]`, svg: plotFns(fs, a, b) };
  });
  on(/^(?:y\s*=\s*.+?)\s+(?:grafiğini\s+)?çiz$/i, ([s]) => H[9][1]([null, s.replace(/\s+(?:grafiğini\s+)?çiz$/i, '')]));
  on(/^(?:diferansiyel denklem|add|ode)\s*[:,]?\s*y'\s*=\s*(.+?)\s*[,;]\s*y\(\s*(-?[\d.,]+)\s*\)\s*=\s*(-?[\d.,]+)\s*[,;]\s*(?:x\s*=\s*)?(-?[\d.,]+)$/i, ([, e, x0, y0, x1]) => {
    const ast = SB.parse(e), F2 = (x, y) => SB.evaluate(ast, { x, y }), r = SB.rk4(F2, bnum(x0), bnum(y0), bnum(x1), 2000);
    const pts = r.pts, f = { f: x => { let i = pts.findIndex(p => p[0] >= x); if (i <= 0) return pts[0][1]; const [xa, ya] = pts[i - 1], [xb, yb] = pts[i]; return ya + (yb - ya) * (x - xa) / (xb - xa); }, label: 'y(x)' };
    return { text: `🌀 DİFERANSİYEL DENKLEM (Runge-Kutta 4)\ny' = ${e}, y(${x0}) = ${y0}\ny(${x1}) ≈ ${fmt(r.y, 10)}`, svg: plotFns([f], bnum(x0), bnum(x1)) };
  });
  on(/^(?:determinant|det)\s*[:,]?\s*(.+)$/i, ([, s]) => ({ text: `▦ DETERMİNANT\n${matTxt(SB.M.parse(s))}\ndet = ${fmt(SB.M.det(SB.M.parse(s)), 10)}` }));
  on(/^(?:matris(?:in)?\s+tersi|ters matris|inverse)\s*[:,]?\s*(.+)$/i, ([, s]) => ({ text: `▦ TERS MATRİS\n${matTxt(SB.M.inv(SB.M.parse(s)))}` }));
  on(/^(?:özdeğer(?:ler)?(?:i)?|eigen(?:values)?)\s*[:,]?\s*(.+)$/i, ([, s]) => ({ text: `▦ ÖZDEĞERLER\nλ = ${SB.M.eig(SB.M.parse(s)).filter(v => v !== '').map(v => typeof v === 'number' ? fmt(v, 8) : v).join(' · ')}` }));
  on(/^(?:matris çarp(?:ımı)?)\s*[:,]?\s*(.+?)\s*[x×*]\s*(\[.+)$/i, ([, a, b]) => ({ text: `▦ MATRİS ÇARPIMI\n${matTxt(SB.M.mul(SB.M.parse(a), SB.M.parse(b)))}` }));
  const matTxt = A => A.map(r => '│ ' + r.map(v => fmt(v, 5).padStart(9)).join(' ') + ' │').join('\n');
  on(/^(?:hesapla|hesap|kaç eder|sonuç)\s*[:,]?\s*(.+?)(?:\s+(derece|radyan))?$/i, ([, e, mode]) => { const ast = SB.parse(e); const vs = [...SB.compile(ast).vars]; if (vs.length) throw Error(`“${vs.join(', ')}” bilinmeyen; denklemse “çöz: …” de`); const v = SB.evaluate(ast, {}, mode === 'derece'); return { text: `🧮 ${SB.str(ast)} = ${fmt(SB.clean(v), 12)}${/sin|cos|tan/.test(e) && !mode ? '\n(açılar radyan; derece için sona “derece” yaz)' : ''}` }; });
  // istatistik
  on(/^(?:istatistik|betimsel(?: istatistik)?|özet istatistik|ortalama(?:sı)?(?: ve standart sapma)?)\s*[:,]?\s*([-\d\s.,;]+)$/i, ([, s]) => { const x = nlist(s), d = SB.S.describe(x); return { text: `📊 BETİMSEL İSTATİSTİK (n = ${d.n})\nOrtalama ${fmt(d.ortalama, 5)} · Medyan ${fmt(d.medyan, 5)}${d.mod.length ? ' · Mod ' + d.mod.map(v => fmt(v)).join(', ') : ''}\nStandart sapma ${fmt(d.ss, 5)} · Varyans ${fmt(d.varyans, 5)} · Standart hata ${fmt(d.se, 4)}\nMin ${fmt(d.min)} · Q1 ${fmt(d.q1, 5)} · Q3 ${fmt(d.q3, 5)} · Max ${fmt(d.max)} · IQR ${fmt(d.iqr, 5)}\nÇarpıklık ${fmt(d.carpiklik, 3)} · Basıklık ${fmt(d.basiklik, 3)} · Değişim katsayısı %${fmt(d.cv, 3)}\nOrtalama için %95 GA: ${ci(d.ci95)}${d.aykiri.length ? '\nAykırı değer(ler) (1,5×IQR): ' + d.aykiri.map(v => fmt(v)).join(', ') : ''}`, svg: plotHist(x) }; });
  on(/^(?:tek örneklem(?:li)? t testi)\s*(?:μ|mu|ort(?:alama)?)?\s*=?\s*(-?[\d.,]+)\s*[:,]\s*(.+)$/i, ([, mu, s]) => { const r = SB.S.ttest1(nlist(s), bnum(mu)); return { text: `📊 TEK ÖRNEKLEM t TESTİ (H₀: μ = ${mu})\nOrtalama ${fmt(r.ortalama, 5)} · t(${r.df}) = ${fmt(r.t, 4)} · p = ${pfmt(r.p)}\n→ ${sig(r.p)} · Cohen d = ${fmt(r.d, 3)}\nOrtalama %95 GA: ${ci(r.ci95)}` }; });
  on(/^(?:eşleştirilmiş|bağımlı|önce.?sonra)\s+t\s*testi\s*[:,]?\s*(.+)$/i, ([, s]) => { const [a, b] = groups(s); if (!b) throw Error('İki ölçümü “|” ile ayır: önce | sonra'); const r = SB.S.paired(a, b); return { text: `📊 EŞLEŞTİRİLMİŞ t TESTİ (n = ${a.length})\nOrtalama fark (1−2) = ${fmt(r.fark, 5)} · t(${r.df}) = ${fmt(r.t, 4)} · p = ${pfmt(r.p)}\n→ ${sig(r.p)} · Cohen d = ${fmt(r.d, 3)}\nFark %95 GA: ${ci(r.ci95)}` }; });
  on(/^(?:bağımsız\s+)?(?:iki örneklem(?:li)?\s+)?t\s*testi\s*[:,]?\s*(.+)$/i, ([, s]) => { const [a, b] = groups(s); if (!b) throw Error('İki grubu “|” ile ayır: 20 22 19 | 28 30 27'); const r = SB.S.ttest2(a, b); return { text: `📊 BAĞIMSIZ İKİ ÖRNEKLEM t TESTİ — ${r.yontem}\nGrup 1 ort. ${fmt(r.m1, 5)} (n=${a.length}) · Grup 2 ort. ${fmt(r.m2, 5)} (n=${b.length})\nFark ${fmt(r.fark, 5)} · t(${fmt(r.df, 4)}) = ${fmt(r.t, 4)} · p = ${pfmt(r.p)}\n→ ${sig(r.p)} · Cohen d = ${fmt(r.d, 3)} (${Math.abs(r.d) < 0.2 ? 'çok küçük' : Math.abs(r.d) < 0.5 ? 'küçük' : Math.abs(r.d) < 0.8 ? 'orta' : 'büyük'} etki)\nFark %95 GA: ${ci(r.ci95)}` }; });
  on(/^(?:korelasyon|pearson|spearman|ilişki)\s*[:,]?\s*(.+)$/i, ([m0, s]) => { const [x, y] = groups(s); if (!y) throw Error('İki değişkeni “|” ile ayır: x değerleri | y değerleri'); const sp = /spearman/i.test(m0), r = sp ? SB.S.spearman(x, y) : SB.S.pearson(x, y), g = SB.S.regression(x, y); const R = r.r; return { text: `📊 ${sp ? 'SPEARMAN' : 'PEARSON'} KORELASYONU (n = ${x.length})\n${sp ? 'ρ' : 'r'} = ${fmt(R, 4)} · r² = ${fmt(R * R, 4)} · t(${r.df}) = ${fmt(r.t, 4)} · p = ${pfmt(r.p)}\n→ ${sig(r.p)}; ${Math.abs(R) < 0.1 ? 'ilişki yok denecek kadar zayıf' : Math.abs(R) < 0.3 ? 'zayıf' : Math.abs(R) < 0.5 ? 'orta' : Math.abs(R) < 0.7 ? 'güçlü' : 'çok güçlü'} ${R > 0 ? 'pozitif' : 'negatif'} ilişki${r.ci95 && !sp ? '\nr için %95 GA: ' + ci(r.ci95) : ''}\n(Korelasyon nedensellik göstermez.)`, svg: plotScatter(x, y, g.tahmin) }; });
  on(/^(?:regresyon|doğrusal regresyon|en küçük kareler)\s*[:,]?\s*(.+)$/i, ([, s]) => { const [x, y] = groups(s); if (!y) throw Error('x | y biçiminde yaz'); const g = SB.S.regression(x, y); return { text: `📊 DOĞRUSAL REGRESYON (n = ${x.length})\n${g.denklem}\nR² = ${fmt(g.r2, 4)} (değişimin %${fmt(g.r2 * 100, 3)}’i açıklanıyor)\nEğim t = ${fmt(g.t, 4)}, p = ${pfmt(g.p)} → ${sig(g.p)}`, svg: plotScatter(x, y, g.tahmin) }; });
  on(/^(?:ki.?kare|chi.?kare|chi.?square|χ²?)(?:\s+testi)?\s*[:,]?\s*(.+)$/i, ([, s]) => { const T = s.split(/\s*[;|\n]\s*/).map(nlist).filter(r => r.length); if (T.length < 2 || T.some(r => r.length !== T[0].length)) throw Error('Satırları “;” ile ayır: 10 20 ; 30 40'); const r = SB.S.chi2(T); return { text: `📊 Kİ-KARE BAĞIMSIZLIK TESTİ (${T.length}×${T[0].length})\nχ²(${r.df}) = ${fmt(r.x2, 5)} · p = ${pfmt(r.p)} → ${sig(r.p)}\nCramér V = ${fmt(r.cramerV, 3)}${r.uyari ? '\n⚠️ ' + r.uyari : ''}` }; });
  on(/^(?:anova|varyans analizi|tek yönlü anova)\s*[:,]?\s*(.+)$/i, ([, s]) => { const G = groups(s); if (G.length < 2) throw Error('Grupları “|” ile ayır'); const r = SB.S.anova(G); return { text: `📊 TEK YÖNLÜ ANOVA (${G.length} grup)\nOrtalamalar: ${r.ortalamalar.map(v => fmt(v, 4)).join(' · ')}\nF(${r.df1}, ${r.df2}) = ${fmt(r.F, 5)} · p = ${pfmt(r.p)} → ${sig(r.p)}\nη² = ${fmt(r.eta2, 3)}${r.p < 0.05 ? '\nHangi gruplar farklı? Tukey/Bonferroni gibi post-hoc test gerekir.' : ''}` }; });
  on(/^(?:örneklem (?:büyüklüğü|sayısı)|kaç kişi gerek(?:ir)?)\s*[:,]?\s*(.+)$/i, ([, s]) => { const g = k => { const m = s.match(new RegExp('(?:' + k + ')\\s*=?\\s*(-?[\\d.,]+)', 'i')); return m ? bnum(m[1]) : null; }; const conf = (g('güven') || 95) / 100; const r = SB.S.sampleSize({ sd: g('ss|sd|sapma|σ'), E: g('hata(?: payı)?|E'), p: g('oran|p'), d: g('etki|d'), power: g('güç') ? g('güç') / (g('güç') > 1 ? 100 : 1) : 0, conf }); return { text: `📊 ÖRNEKLEM BÜYÜKLÜĞÜ (%${conf * 100} güven)\nn = ${r.n} — ${r.aciklama}` }; });
  on(/^(?:oran testi|z testi oran)\s*[:,]?\s*(\d+)\s*\/\s*(\d+)(?:\s*(?:p0|beklenen)?\s*=?\s*([\d.,]+))?$/i, ([, k, n, p0]) => { const r = SB.S.propTest(+k, +n, p0 ? bnum(p0) : 0.5); return { text: `📊 ORAN TESTİ: ${k}/${n} = %${fmt(r.oran * 100, 4)} (H₀: p = ${p0 || 0.5})\nz = ${fmt(r.z, 4)} · p = ${pfmt(r.p)} → ${sig(r.p)}\nOran %95 GA: [%${fmt(r.ci95[0] * 100, 4)} ; %${fmt(r.ci95[1] * 100, 4)}]` }; });
  on(/^(?:normal dağılım|z skoru)\s*[:,]?\s*(?:z\s*=\s*)?(-?[\d.,]+)$/i, ([, z]) => { const v = bnum(z), p = SB.D.normCdf(v); return { text: `📊 STANDART NORMAL: z = ${z}\nP(Z < z) = ${fmt(p, 6)} · P(Z > z) = ${fmt(1 - p, 6)} · iki yönlü p = ${fmt(2 * (1 - SB.D.normCdf(Math.abs(v))), 6)}` }; });
  // ekonomi / finans
  const pct = s => bnum(String(s).replace('%', '')) / 100;
  on(/^(?:npv|nbd|net bugünkü değer)\s*%?\s*([\d.,]+)\s*%?\s*[:,]\s*(.+)$/i, ([, r, s]) => { const cf = nlist(s), v = SB.F.npv(pct(r), cf); return { text: `💹 NET BUGÜNKÜ DEĞER (iskonto %${r})\nNakit akışları: ${cf.map(v2 => fmt(v2)).join(' · ')}\nNBD = ${fmt(v, 8)} → ${v >= 0 ? 'yatırım bu iskonto oranında KÂRLI' : 'bu oranda değer YARATMIYOR'}` }; });
  on(/^(?:irr|ivo|iç verim oranı)\s*[:,]?\s*(.+)$/i, ([, s]) => { const cf = nlist(s), v = SB.F.irr(cf); return { text: `💹 İÇ VERİM ORANI\nNakit akışları: ${cf.map(v2 => fmt(v2)).join(' · ')}\nİVO = %${fmt(v * 100, 6)}` }; });
  on(/^(?:kredi|taksit)\s*[:,]?\s*([\d.,]+)\s*(?:tl|₺)?\s*(?:,|\s)\s*%?\s*([\d.,]+)\s*%?\s*(aylık|yıllık)?\s*(?:faiz)?\s*(?:,|\s)\s*(\d+)\s*ay$/i, ([, P, r, per, n]) => { const pr = bnum(P), rate = pct(r) * (per === 'aylık' ? 12 : 1), L0 = SB.F.loan(pr, rate, +n); return { text: `💳 KREDİ: ${tl(pr)}, ${per === 'aylık' ? 'aylık %' + r : 'yıllık %' + r}, ${n} ay\nAylık taksit: ${tl(L0.taksit)}\nToplam ödeme: ${tl(L0.toplam)} · Toplam faiz: ${tl(L0.faiz)}\n(Vergi/masraf hariç; bankanın efektif oranı farklı olabilir.)` }; });
  on(/^(?:bileşik faiz|gelecek değer)\s*[:,]?\s*([\d.,]+)\s*(?:tl|₺)?\s*(?:,|\s)\s*%?\s*([\d.,]+)\s*%?\s*(?:yıllık)?\s*(?:,|\s)\s*([\d.,]+)\s*yıl$/i, ([, P, r, n]) => { const v = SB.F.fv(pct(r), bnum(n), bnum(P)); return { text: `💹 BİLEŞİK FAİZ: ${tl(bnum(P))}, yıllık %${r}, ${n} yıl\nGelecek değer: ${tl(v)} (×${fmt(v / bnum(P), 4)})` }; });
  on(/^(?:reel faiz|reel getiri)\s*[:,]?\s*%?\s*([\d.,]+)\s*%?\s*(?:nominal)?\s*(?:,|\s)\s*(?:enflasyon)?\s*%?\s*([\d.,]+)\s*%?\s*(?:enflasyon)?$/i, ([, a, b]) => { const v = SB.F.real(pct(a), pct(b)); return { text: `💹 REEL GETİRİ (Fisher)\nNominal %${a}, enflasyon %${b} → reel %${fmt(v * 100, 4)}${v < 0 ? ' (alım gücü KAYBI)' : ''}` }; });
  on(/^(?:cagr|yıllık bileşik büyüme)\s*[:,]?\s*([\d.,]+)\s*(?:->|→|den|dan)?\s*([\d.,]+)\s*(?:,|\s)\s*([\d.,]+)\s*yıl$/i, ([, a, b, n]) => ({ text: `💹 YILLIK BİLEŞİK BÜYÜME: ${a} → ${b}, ${n} yıl\nCAGR = %${fmt(SB.F.cagr(bnum(a), bnum(b), bnum(n)) * 100, 5)}` }));
  on(/^(?:başabaş|başa baş)(?: noktası)?\s*[:,]?\s*(?:sabit)?\s*([\d.,]+)\s*(?:,|\s)\s*(?:fiyat)?\s*([\d.,]+)\s*(?:,|\s)\s*(?:değişken|maliyet)?\s*(?:maliyet)?\s*([\d.,]+)$/i, ([, f, p, v]) => { const q = SB.F.breakeven(bnum(f), bnum(p), bnum(v)); return { text: `💹 BAŞABAŞ NOKTASI\nSabit gider ${tl(bnum(f))}, birim fiyat ${fmt(bnum(p))}, birim değişken maliyet ${fmt(bnum(v))}\n→ ${fmt(Math.ceil(q))} birim satış (ciro ≈ ${tl(Math.ceil(q) * bnum(p))})` }; });
  on(/^(?:esneklik|fiyat esnekliği)\s*[:,]?\s*q\s*([\d.,]+)\s*(?:->|→)\s*([\d.,]+)\s*(?:,|\s)\s*p\s*([\d.,]+)\s*(?:->|→)\s*([\d.,]+)$/i, ([, q1, q2, p1, p2]) => { const e = SB.F.elasticity(bnum(q1), bnum(q2), bnum(p1), bnum(p2)); return { text: `💹 TALEBİN FİYAT ESNEKLİĞİ (ark)\nE = ${fmt(e, 4)} → ${Math.abs(e) > 1 ? 'ESNEK (fiyat artışı toplam geliri düşürür)' : Math.abs(e) < 1 ? 'esnek DEĞİL (fiyat artışı geliri artırır)' : 'birim esnek'}` }; });
  // birim / fizik
  on(/^(?:dönüştür|çevir birim|birim çevir)\s*[:,]?\s*(-?[\d.,]+(?:e-?\d+)?)\s*(.+?)\s+(?:->|→|to|=|ise)\s*(.+)$/i, ([, v, a, b]) => unitConv(v, a, b));
  on(/^(-?[\d.,]+(?:e-?\d+)?)\s*([A-Za-z°µΩ%][\w°µΩ/^²³ .]*?)\s+kaç\s+([A-Za-z°µΩ][\w°µΩ/^²³ .]*?)(?:\s+eder|\s+yapar)?$/i, ([, v, a, b]) => unitConv(v, a, b));
  function unitConv(v, a, b) { const A = { santigrat: '°C', celsius: '°C', fahrenheit: '°F', kelvin: 'K', kilometre: 'km', metre: 'm', santimetre: 'cm', milimetre: 'mm', kilogram: 'kg', gram: 'g', saat: 'h', dakika: 'min', saniye: 's', litre: 'L', mil: 'mi', inç: 'in', feet: 'ft', ayak: 'ft', pound: 'lb', beygir: 'hp', kalori: 'cal', kilokalori: 'kcal', joule: 'J', watt: 'W', kilowatt: 'kW' }; const fx = u => String(u).trim().replace(/[?.!]+$/, '').split(/(\s+|\/)/).map(t => A[t.toLocaleLowerCase('tr-TR')] || t).join(''); const r = SB.convert(bnum(v), fx(a), fx(b)); return { text: `📐 ${v} ${fx(a)} = ${fmt(r, 10)} ${fx(b)}` }; }
  on(/^(?:serbest düşme)\s*[:,]?\s*([\d.,]+)\s*m$/i, ([, h]) => { const H0 = bnum(h), t = Math.sqrt(2 * H0 / 9.80665), v = 9.80665 * t; return { text: `🍎 SERBEST DÜŞME (hava direnci yok, g = 9,80665 m/s²)\nh = ${h} m → süre t = √(2h/g) = ${fmt(t, 5)} s\nYere çarpma hızı v = g·t = ${fmt(v, 5)} m/s (${fmt(v * 3.6, 4)} km/sa)` }; });
  on(/^(?:eğik atış|atış)\s*[:,]?\s*([\d.,]+)\s*m\/s\s*(?:,|\s)\s*([\d.,]+)\s*(?:derece|°)?(?:\s*(?:,|\s)\s*([\d.,]+)\s*m)?$/i, ([, v, a, h0]) => { const V = bnum(v), th = bnum(a) * Math.PI / 180, g = 9.80665, y0 = h0 ? bnum(h0) : 0, vy = V * Math.sin(th), vx = V * Math.cos(th), t = (vy + Math.sqrt(vy * vy + 2 * g * y0)) / g; return { text: `🎯 EĞİK ATIŞ: v₀ = ${v} m/s, açı ${a}°${y0 ? `, yükseklik ${h0} m` : ''} (hava direnci yok)\nUçuş süresi ${fmt(t, 5)} s · Menzil ${fmt(vx * t, 5)} m · Tepe yüksekliği ${fmt(y0 + vy * vy / (2 * g), 5)} m`, svg: plotFns([{ f: x => y0 + Math.tan(th) * x - g * x * x / (2 * vx * vx), label: 'yörünge (m)' }], 0, vx * t) }; });
  on(/^(?:sarkaç|basit sarkaç)\s*[:,]?\s*([\d.,]+)\s*m$/i, ([, l]) => { const T = 2 * Math.PI * Math.sqrt(bnum(l) / 9.80665); return { text: `⏱ BASİT SARKAÇ (küçük açı): L = ${l} m\nPeriyot T = 2π√(L/g) = ${fmt(T, 5)} s · frekans ${fmt(1 / T, 5)} Hz` }; });
  on(/^(?:fizik sabitleri|sabitler)$/i, () => ({ text: '⚛️ FİZİK SABİTLERİ (ifadelerde bu adlarla kullan)\nc0 ışık hızı 299 792 458 m/s · G 6,6743×10⁻¹¹ · hP Planck 6,62607015×10⁻³⁴ J·s · hbar\nkB Boltzmann 1,380649×10⁻²³ J/K · NA Avogadro 6,02214076×10²³ · Rgas 8,314462618 J/(mol·K)\nqe 1,602176634×10⁻¹⁹ C · me elektron kütlesi · mp proton kütlesi · g0 9,80665 m/s² · eps0 · mu0 · sigmaSB · atm0\nÖrnek: “hesapla hP*c0/(500e-9)” → 500 nm fotonun enerjisi (J)' }));
  // kimya
  const chemName = s => { const t = String(s).trim().replace(/[?.!]+$/, ''); return SB.COMMON[t.toLocaleLowerCase('tr-TR')] || t; };
  on(/^(?:mol(?:ar)?\s*kütle(?:si)?|molekül ağırlığı|mol ağırlığı)\s*[:,]?\s*(.+)$/i, ([, f]) => molTxt(chemName(f)));
  on(/^(.+?)\s+(?:mol(?:ar)?\s*kütlesi|molekül ağırlığı)(?:\s+nedir|\s+kaç)?$/i, ([, f]) => molTxt(chemName(f)));
  function molTxt(f) { const r = SB.molarMass(f); return { text: `⚗️ MOL KÜTLESİ: ${r.formula}\nM = ${fmt(r.M, 6)} g/mol\n${r.parts.map(p => `${p.e}×${p.c}: ${fmt(p.m, 6)} g (%${fmt(p.pct, 4)})`).join('\n')}` }; }
  on(/^([\d.,]+)\s*(g|gram|kg|mg)\s+(.+?)\s+kaç\s+mol(?:dür)?$/i, ([, m, u, f]) => { const g = bnum(m) * (u === 'kg' ? 1000 : u === 'mg' ? 1e-3 : 1), r = SB.molarMass(chemName(f)), n = g / r.M; return { text: `⚗️ ${m} ${u} ${r.formula} = ${fmt(n, 6)} mol (M = ${fmt(r.M, 6)} g/mol) · ${fmt(n * 6.02214076e23, 4)} tanecik` }; });
  on(/^([\d.,]+)\s*mol\s+(.+?)\s+kaç\s+(?:gram|g)(?:dır)?$/i, ([, n, f]) => { const r = SB.molarMass(chemName(f)); return { text: `⚗️ ${n} mol ${r.formula} = ${fmt(bnum(n) * r.M, 6)} g` }; });
  on(/^(?:denkleştir|denkle[sş]tir|tepkimeyi denkleştir|denklemi denkleştir|balance)\s*[:,]?\s*(.+)$/i, ([, e]) => { const r = SB.balance(e); return { text: `⚗️ DENKLEŞTİRİLMİŞ TEPKİME\n${r.text}\n(atom korunumu kesirli Gauss eliminasyonuyla çözüldü)` }; });
  const STRONG_A = /^(hcl|hbr|hi|hno3|hclo4|h2so4|hidroklorik asit|nitrik asit|sülfürik asit)$/i, STRONG_B = /^(naoh|koh|lioh|ca\(oh\)2|ba\(oh\)2|sodyum hidroksit|potasyum hidroksit)$/i;
  on(/^ph\s*[:,]?\s*([\d.,e-]+)\s*m\s+(.+?)(?:\s+ka\s*=?\s*([\d.,e-]+))?(?:\s+kb\s*=?\s*([\d.,e-]+))?$/i, ([, c, sp, ka, kb]) => {
    const C = bnum(c), s0 = sp.trim();
    if (ka || kb) { const r = SB.Ch.pHWeak(C, bnum(ka || kb), !!kb); return { text: `⚗️ ZAYIF ${kb ? 'BAZ' : 'ASİT'}: ${c} M ${s0}, K${kb ? 'b' : 'a'} = ${ka || kb}\npH = ${fmt(r.pH, 4)} · iyonlaşma %${fmt(r.iyonlasma, 4)}` }; }
    if (STRONG_A.test(s0)) { const n = /h2so4|sülfürik/i.test(s0) ? 2 : 1; return { text: `⚗️ KUVVETLİ ASİT: ${c} M ${s0}\npH = ${fmt(SB.Ch.pHStrong(C * n), 4)}${n === 2 ? ' (iki proton tam ayrışır varsayımı; gerçekte 2. ayrışma kısmi)' : ''}` }; }
    if (STRONG_B.test(s0)) { const n = /\(oh\)2/i.test(s0) ? 2 : 1; return { text: `⚗️ KUVVETLİ BAZ: ${c} M ${s0}\npOH = ${fmt(-Math.log10(C * n), 4)} · pH = ${fmt(SB.Ch.pHStrong(C * n, true), 4)}` }; }
    throw Error(`“${s0}” kuvvetli asit/baz listesinde yok; zayıfsa Ka ya da Kb ver: “ph 0.1 M asetik asit ka 1.8e-5”`);
  });
  on(/^(?:seyreltme|seyrelt)\s*[:,]?\s*c1\s*=?\s*([\d.,e-]+)\s*(?:,|\s)\s*v1\s*=?\s*([\d.,e-]+|\?)\s*(?:,|\s)\s*c2\s*=?\s*([\d.,e-]+)\s*(?:,|\s)\s*v2\s*=?\s*([\d.,e-]+|\?)$/i, ([, c1, v1, c2, v2]) => { const r = SB.Ch.dilution({ c1: bnum(c1), v1: v1 === '?' ? null : bnum(v1), c2: bnum(c2), v2: v2 === '?' ? null : bnum(v2) }); return { text: `⚗️ SEYRELTME (C₁V₁ = C₂V₂)\n${v1 === '?' ? 'V₁' : 'V₂'} = ${fmt(r, 6)} (V ile aynı birimde)` }; });
  on(/^(?:element|periyodik tablo)\s*[:,]?\s*(\S+)$/i, ([, s]) => { const t = s.trim(), sym = SB.TRNAME[t.toLocaleLowerCase('tr-TR')] || t[0].toUpperCase() + t.slice(1).toLowerCase(); const e = SB.EL.find(x => x.s === sym) || SB.EL.find(x => x.z === +t); if (!e) throw Error('Element bulunamadı: ' + s); return { text: `⚛️ ${e.s} — atom numarası ${e.z}, atom kütlesi ${fmt(e.m, 4)} u` }; });
  // biyoloji
  const seq = s => String(s).replace(/\s/g, '');
  on(/^(?:ters tamamlayıcı|reverse complement|komplementer)\s*[:,]?\s*([ACGTUNacgtun\s]+)$/i, ([, s]) => ({ text: `🧬 TERS TAMAMLAYICI (5'→3')\n${SB.B.revcomp(seq(s))}` }));
  on(/^(?:gc oranı|gc içeriği|gc)\s*[:,]?\s*([ACGTUNacgtun\s]+)$/i, ([, s]) => ({ text: `🧬 GC İÇERİĞİ: %${fmt(SB.B.gc(seq(s)), 4)} (${seq(s).length} nt) · Tm ≈ ${fmt(SB.B.tm(seq(s)), 4)} °C` }));
  on(/^(?:transkripsiyon|mrna'?ya çevir|rna'?ya çevir)\s*[:,]?\s*([ACGTacgt\s]+)$/i, ([, s]) => ({ text: `🧬 mRNA\n${SB.B.transcribe(seq(s))}` }));
  on(/^(?:proteine çevir|translasyon|çeviri dna|protein dizisi|amino ?asit dizisi)\s*[:,]?\s*([ACGTUacgtu\s]+)$/i, ([, s]) => { const p = SB.B.translate(seq(s)), orf = SB.B.orf(seq(s)); return { text: `🧬 ÇEVİRİ (standart kodon tablosu, çerçeve 1)\n${p}\n${[...p].slice(0, 30).map(a => SB.B.AA3[a] || '?').join('-')}${p.length > 30 ? '…' : ''}${orf ? `\nEn uzun ORF (M…*): ${orf} (${orf.length - 1} aa, ≈ ${fmt(SB.B.protMass(orf.replace('*', '')) / 1000, 4)} kDa)` : ''}` }; });
  on(/^(?:hardy.?weinberg)\s*[:,]?\s*q2\s*=?\s*([\d.,]+)$/i, ([, q2]) => { const r = SB.B.hardyWeinberg(bnum(q2)); return { text: `🧬 HARDY-WEINBERG (q² = ${q2}, çekinik homozigot)\nq = ${fmt(r.q, 4)} · p = ${fmt(r.p, 4)}\nAA = %${fmt(r.p2 * 100, 4)} · Aa (taşıyıcı) = %${fmt(r.pq2 * 100, 4)} · aa = %${fmt(r.q2 * 100, 4)}` }; });
  on(/^(?:ikiye katlanma süresi|katlanma süresi)\s*[:,]?\s*(?:r\s*=?\s*)?%?\s*([\d.,]+)\s*%?$/i, ([, r]) => { const v = /%/.test(r) || bnum(r) > 1 ? bnum(r) / 100 : bnum(r); return { text: `🧫 İKİYE KATLANMA SÜRESİ: büyüme oranı r = ${fmt(v, 4)} / birim zaman\nT₂ = ln2 / r = ${fmt(SB.B.doubling(v), 5)} birim zaman (70 kuralı ≈ ${fmt(0.7 / v, 4)})` }; });
  // mühendislik / mimari
  const len = (v, u) => bnum(v) * ({ mm: 0.001, cm: 0.01, m: 1 }[(u || 'm').toLowerCase()] || 1);
  on(/^(konsol\s+)?kiriş\s*[:,]?\s*([\d.,]+)\s*m\b(.*)$/i, ([, kons, Lv, rest]) => {
    const w = (rest.match(/([\d.,]+)\s*kn\/m/i) || [])[1], P = (rest.match(/([\d.,]+)\s*kn(?!\/)/i) || [])[1], sec = rest.match(/([\d.,]+)\s*[x×]\s*([\d.,]+)\s*(mm|cm|m)?/i), mat = (rest.match(/(çelik|celik|s235|s355|beton|c25|c30|ahşap|ahsap|kereste|alüminyum|aluminyum)/i) || [])[1] || 'çelik';
    if (!w && !P) throw Error('Yükü yaz: “kiriş 5 m 10 kN/m 20x40 cm çelik” (yayılı) veya “… 15 kN” (ortada tekil)');
    const b = sec ? len(sec[1], sec[3] || 'cm') : null, h = sec ? len(sec[2], sec[3] || 'cm') : null;
    const r = SB.E.beam({ L: bnum(Lv), w: w ? bnum(w) * 1000 : 0, P: P ? bnum(P) * 1000 : 0, type: kons ? 'konsol' : 'basit', b, h, E: mat });
    return { text: `🏗 ${kons ? 'KONSOL' : 'BASİT MESNETLİ'} KİRİŞ: L = ${Lv} m${w ? `, yayılı ${w} kN/m` : ''}${P ? `, ${kons ? 'uçta' : 'ortada'} tekil ${P} kN` : ''}${sec ? `, kesit ${sec[1]}×${sec[2]} ${sec[3] || 'cm'}` : ''}, ${mat}\nEn büyük moment M = ${fmt(r.M / 1000, 5)} kN·m · En büyük kesme V = ${fmt(r.V / 1000, 5)} kN${r.sehim != null ? `\nSehim δ = ${fmt(r.sehim * 1000, 4)} mm (sınır L/${kons ? 125 : 250} = ${fmt(r.sinir * 1000, 4)} mm) → ${r.uygun ? '✓ UYGUN' : '✗ AŞIYOR — kesiti büyüt'}` : '\n(sehim için kesit ver: 20x40 cm)'}${r.gerilme != null ? `\nEğilme gerilmesi σ = ${fmt(r.gerilme / 1e6, 4)} MPa${r.akma ? ` (akma ${r.akma / 1e6} MPa, güvenlik 1,5 → ${r.gerilmeUygun ? '✓ uygun' : '✗ yetersiz'})` : ''}` : ''}\n⚠️ Ön boyutlandırmadır; uygulama projesi için yönetmelik (TBDY/TS 500) ve inşaat mühendisi onayı gerekir.`, svg: window.jarvisStudio?.beamSvg?.({ L: bnum(Lv), w: w ? bnum(w) * 1000 : 0, P: P ? bnum(P) * 1000 : 0, type: kons ? 'konsol' : 'basit' }) };
  });
  on(/^(?:merdiven)\s*[:,]?\s*(?:kat yüksekliği\s*)?([\d.,]+)\s*(m|cm)?$/i, ([, H0, u]) => { const r = SB.E.stairs(len(H0, u || (bnum(H0) > 20 ? 'cm' : 'm'))); return { text: `🏛 MERDİVEN (Blondel kuralı 2h + b ≈ 63 cm)\nBasamak sayısı ${r.basamak} · rıht h = ${fmt(r.riht * 100, 3)} cm · basamak genişliği b = ${fmt(r.genislik * 100, 3)} cm\n2h + b = ${fmt(r.blondel * 100, 3)} cm · eğim ${fmt(r.egim, 3)}° · yatay uzunluk ≈ ${fmt(r.toplamUzunluk, 3)} m\n${r.rahat ? '✓ Konfor aralığında (rıht 15–18 cm, basamak 26–32 cm)' : '⚠️ Konfor aralığı dışında'}` }; });
  on(/^(?:beton)\s*[:,]?\s*([\d.,]+)\s*[x×]\s*([\d.,]+)\s*[x×]\s*([\d.,]+)\s*(m|cm)?(?:\s+(c\d\d))?$/i, ([, a, b, t, u, cls]) => { const k = u === 'cm' ? 0.01 : 1, r = SB.E.concrete(bnum(a) * k, bnum(b) * k, bnum(t) * (u === 'cm' || bnum(t) > 3 ? 0.01 : 1), cls || 'C25'); return { text: `🏗 BETON (${r.sinif}, yaklaşık karışım)\nHacim ${fmt(r.hacim, 4)} m³\nÇimento ≈ ${fmt(r.cimentoKg, 4)} kg (${r.torba50} torba × 50 kg) · kum ≈ ${fmt(r.kum, 3)} m³ · çakıl ≈ ${fmt(r.cakil, 3)} m³ · su ≈ ${fmt(r.su, 4)} L\n(Hazır beton siparişinde %5–10 fire payı ekle.)` }; });
  on(/^(?:boya)\s*[:,]?\s*([\d.,]+)\s*[x×]\s*([\d.,]+)\s*[x×]\s*([\d.,]+)(?:\s*m)?(.*)$/i, ([, a, b, hh, rest]) => { const coats = +((rest.match(/(\d)\s*kat/) || [])[1] || 2), op = bnum((rest.match(/([\d.,]+)\s*m2|([\d.,]+)\s*m²/) || [])[1] || '0'), r = SB.E.paint({ L: bnum(a), W: bnum(b), H: bnum(hh), openings: op, coats, ceiling: /tavan/i.test(rest) }); return { text: `🎨 BOYA HESABI\nDuvar${/tavan/i.test(rest) ? '+tavan' : ''} alanı ${fmt(r.alan, 4)} m²${op ? ` (kapı/pencere ${op} m² düşüldü)` : ''}\n${coats} kat, 10 m²/L → ≈ ${fmt(r.litre, 3)} L boya (${Math.ceil(r.litre / 2.5)} × 2,5 L kova)` }; });
  on(/^(?:fayans|seramik|parke)\s*[:,]?\s*([\d.,]+)\s*[x×]\s*([\d.,]+)\s*m?\s*(?:,|\s)\s*([\d.,]+)\s*[x×]\s*([\d.,]+)\s*(cm)?$/i, ([, a, b, tw, th]) => { const r = SB.E.tile({ L: bnum(a), W: bnum(b), tw: bnum(tw) / 100, th: bnum(th) / 100 }); return { text: `🧱 KAPLAMA: alan ${fmt(r.alan, 4)} m², ${tw}×${th} cm\n≈ ${r.adet} adet (%10 fire dahil) · satın alınacak ≈ ${fmt(r.kutuM2, 3)} m²` }; });
  on(/^(?:eğim|meyil)\s*[:,]?\s*([\d.,]+)\s*(?:\/|:|,|\s)\s*([\d.,]+)$/i, ([, a, b]) => { const r = SB.E.slope(bnum(a), bnum(b)); return { text: `📐 EĞİM: yükseklik ${a} / yatay ${b}\n${fmt(r.derece, 4)}° · %${fmt(r.yuzde, 4)} · oran ${r.oran}${r.yuzde > 8.33 ? '\n(Engelli rampası için TS 9111’e göre en çok %8 önerilir.)' : ''}` }; });

  function run(text0) {
    const t = String(text0 || '').trim().replace(/^\s*(?:hey\s+)?(?:jarvis|satürn|saturn)[,\s]+/i, '').replace(/\s+/g, ' ').replace(/[?!]+$/, '');
    let err = null; // bir kalıp eşleşip hata verirse sıradaki uygun kalıp denenir (ör. “50 g glikoz kaç mol” birim değil kimya)
    for (const [re, fn] of H) { const m = t.match(re); if (!m) continue; try { return fn(m); } catch (e) { err = err || e; } }
    if (err) throw err;
    return null;
  }
  const EXAMPLES = [
    ['Kalkülüs', ['türev x^3*sin(x)', 'integral sin(x)^2 0 pi', 'integral exp(-x^2) -sonsuz sonsuz', 'limit x->0 sin(x)/x', 'taylor exp(x) 0 6', "diferansiyel denklem y' = x*y, y(0)=1, x=2"]],
    ['Cebir', ['çöz x^3-6x^2+11x-6=0', 'çöz 2x+y=5, x-y=1', 'grafik sin(x)/x ve cos(x) -15 15', 'hesapla 15!/(3!*12!)', 'determinant [[2,1,3],[0,4,1],[5,2,0]]', 'özdeğer [[2,1],[1,2]]']],
    ['İstatistik', ['istatistik 12 15 18 20 22 25 30 45', 't testi 20 22 19 24 25 | 28 30 27 26 31', 'eşleştirilmiş t testi 7 6 8 5 7 | 4 3 5 3 4', 'korelasyon 1 2 3 4 5 6 | 2 4 5 4 6 7', 'ki kare 10 20 ; 30 40', 'anova 4 5 6 | 6 7 8 | 9 10 11', 'örneklem büyüklüğü oran 0.5 hata 0.05']],
    ['Ekonomi', ['kredi 100000 tl %3 aylık 24 ay', 'npv %40: -100000 30000 50000 70000', 'irr -100000 30000 50000 70000', 'reel faiz %45 enflasyon %38', 'bileşik faiz 10000 tl %40 5 yıl', 'başabaş 50000 400 150']],
    ['Fizik', ['90 km/h kaç m/s', '100 fahrenheit kaç santigrat', 'dönüştür 1 kWh -> kcal', 'eğik atış 20 m/s 45 derece', 'serbest düşme 45 m', 'hesapla hP*c0/(500e-9)', 'fizik sabitleri']],
    ['Kimya', ['mol kütlesi Ca(OH)2', 'denkleştir C3H8 + O2 -> CO2 + H2O', 'denkleştir KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2', '50 g glikoz kaç mol', 'ph 0.01 M HCl', 'ph 0.1 M asetik asit ka 1.8e-5', 'element Fe']],
    ['Biyoloji', ['proteine çevir ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG', 'ters tamamlayıcı ATGCGTACCTAG', 'gc oranı ATGCGCGCATAT', 'hardy weinberg q2=0.04', 'ikiye katlanma süresi %7']],
    ['Mühendislik', ['kiriş 5 m 10 kN/m 20x40 cm çelik', 'konsol kiriş 2 m 5 kN 10x20 cm ahşap', 'merdiven 3 m', 'beton 5x4x0.15 m C30', 'boya 4x3x2.7 2 kat 3 m2', 'fayans 4x3 60x60 cm', 'eğim 1/12']]
  ];
  function openLab(first) {
    try { window.jarvisE27?.closeAll?.(); } catch {}
    const inp = el('input', { placeholder: 'Ör: türev x^2*ln(x) · t testi 1 2 3 | 4 5 6 · denkleştir H2 + O2 -> H2O', 'aria-label': 'Bilim komutu', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    const out = el('div', { class: 'out' }), plot = el('div', { class: 'plot30' }), tabs = el('div', { class: 'tabs27' }), chips = el('div', { class: 'chips' });
    plot.style.display = 'none';
    const go = el('button', { type: 'button' }, '= Hesapla'), toChat = el('button', { type: 'button', disabled: true }, '💬 Sohbete aktar');
    let last = null;
    const exec = () => { const q = inp.value.trim(); if (!q) return; try { const r = run(q); if (!r) { out.textContent = '❔ Bu komutu tanımadım. Örneklerden birine dokun ya da soruyu sohbette sor (yapay zekâ bu laboratuvarı kullanarak hesaplar).'; plot.style.display = 'none'; toChat.disabled = true; return; } last = r; out.textContent = r.text; if (r.svg) { plot.innerHTML = r.svg; plot.style.display = ''; } else plot.style.display = 'none'; toChat.disabled = false; logOp('bilim', [q.slice(0, 40)], 'başarılı'); } catch (e) { out.textContent = '⚠️ ' + e.message; plot.style.display = 'none'; toChat.disabled = true; } };
    go.onclick = exec; inp.onkeydown = e => { if (e.key === 'Enter') exec(); };
    toChat.onclick = () => { if (last) show(last.text, last.svg); note('Sonuç sohbete eklendi.'); };
    const pickTab = i => { for (const [k, b] of [...tabs.children].entries()) b.classList.toggle('on', k === i); chips.replaceChildren(...EXAMPLES[i][1].map(x => el('button', { type: 'button', onclick: () => { inp.value = x; exec(); } }, x))); };
    EXAMPLES.forEach(([n], i) => tabs.append(el('button', { type: 'button', onclick: () => pickTab(i) }, n)));
    const v = el('div', { class: 'e26', id: 'labView', role: 'dialog', 'aria-label': 'Bilim laboratuvarı' }, el('div', { class: 'bar' }, el('b', {}, '🔬 BİLİM LABORATUVARI'), el('button', { type: 'button', onclick: () => v.remove() }, '✕ Kapat')), tabs,
      el('div', { class: 'lab30' }, el('div', { class: 'row', style: 'max-width:none' }, inp, go), chips, out, plot, el('div', { class: 'row', style: 'max-width:none' }, toChat), el('p', { class: 'small' }, 'Tüm hesaplar telefonda, kesin yöntemlerle yapılır (internetsiz). Ondalık için virgül ya da nokta kullanabilirsin; grupları “|”, tablo satırlarını “;” ile ayır.')));
    document.getElementById('labView')?.remove(); document.body.append(v); pickTab(0);
    if (first) { inp.value = first; exec(); } else setTimeout(() => inp.focus(), 50);
    return v;
  }

  /* ---------------- bağlama: komut, araç, yapay zekâ kuralı, panel ---------------- */
  Object.assign(TOOLS, {
    bilim: { d: 'bilim|komut — KESİN hesap (telefonda, internetsiz). Komut biçimleri: “hesapla 2^10/3”, “türev x^3*sin(x)”, “integral sin(x)^2 0 pi”, “limit x->0 sin(x)/x”, “çöz x^2-5x+6=0”, “çöz 2x+y=5, x-y=1”, “taylor exp(x) 0 5”, “grafik sin(x) -10 10”, “determinant [[1,2],[3,4]]”, “özdeğer [[..]]”, “istatistik 1 2 3”, “t testi a b c | d e f”, “eşleştirilmiş t testi …|…”, “tek örneklem t testi μ=5: …”, “korelasyon x…|y…”, “regresyon x…|y…”, “ki kare 10 20 ; 30 40”, “anova a|b|c”, “örneklem büyüklüğü oran 0.5 hata 0.05”, “oran testi 45/100”, “kredi 100000 tl %3 aylık 24 ay”, “npv %40: -1000 300 …”, “irr -1000 300 …”, “reel faiz %45 enflasyon %38”, “bileşik faiz 10000 tl %40 5 yıl”, “başabaş sabit fiyat değişken”, “90 km/h kaç m/s”, “dönüştür 1 kWh -> kcal”, “eğik atış 20 m/s 45 derece”, “serbest düşme 45 m”, “mol kütlesi H2SO4”, “denkleştir Fe + O2 -> Fe2O3”, “50 g glikoz kaç mol”, “ph 0.01 M HCl”, “ph 0.1 M asetik asit ka 1.8e-5”, “element Fe”, “proteine çevir ATG…”, “ters tamamlayıcı ATG…”, “gc oranı …”, “hardy weinberg q2=0.04”, “kiriş 5 m 10 kN/m 20x40 cm çelik”, “merdiven 3 m”, “beton 5x4x0.15 m C30”, “boya 4x3x2.7 2 kat”, “fayans 4x3 60x60 cm”, “eğim 1/12”. Fizik sabitleri: c0, G, hP, hbar, kB, NA, Rgas, qe, me, mp, g0, eps0, mu0, sigmaSB, atm0.', run: ([q]) => { const r = run(q || ''); if (!r) throw Error('Komut tanınmadı: ' + q + ' — biçimlerden birini kullan'); return r.text; } },
    bilim_lab: { d: 'bilim_lab|komut (isteğe bağlı) — Bilim laboratuvarı ekranını açar', run: ([q]) => { openLab(q); return 'Bilim laboratuvarı açıldı.'; } }
  });
  TOOL_GROUPS.push([/hesap|türev|integral|limit|denklem|çöz|kök|taylor|grafik|matris|determinant|özdeğer|istatistik|ortalama|standart sapma|t testi|korelasyon|regresyon|ki kare|anova|örneklem|p değeri|kredi|faiz|npv|irr|enflasyon|başabaş|esneklik|birim|dönüştür|km|fizik|hız|ivme|kuvvet|enerji|kimya|mol|tepkime|denkleştir|ph|element|dna|rna|protein|gen|biyoloji|kiriş|merdiven|beton|boya|fayans|eğim|mühendis|mimar|matematik|kalkülüs|olasılık/i, /^(bilim|bilim_lab)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nBİLİM ÇEKİRDEĞİ (KESİN HESAP KURALI): sayısal hesap, türev/integral/limit, denklem, matris, istatistik testi/p değeri, finans hesabı (kredi, NBD, İVO, reel faiz), birim dönüşümü, fizik formülü, mol kütlesi, tepkime denkleştirme, pH, DNA/protein, kiriş/merdiven/beton/boya hesabı gerekiyorsa KAFADAN HESAPLAMA: bilim aracını uygun komut biçimiyle çalıştır, çıkan sayıları DEĞİŞTİRMEDEN kullan, sonra yorumla. Çok adımlı problemde her adımı ayrı bilim çağrısıyla yap.';
  const _lc = localCommand;
  localCommand = text0 => {
    if (guest()) return _lc(text0);
    const t = String(text0 || '').trim();
    if (/^(bilim laboratuvarı|bilim lab|laboratuvar|hesap laboratuvarı|bilim)$/i.test(t.replace(/^\s*(?:satürn|saturn|jarvis)[,\s]+/i, '').replace(/[?.!]+$/, ''))) { openLab(); return '🔬 Bilim laboratuvarı açıldı: kalkülüs, cebir, istatistik, ekonomi, fizik, kimya, biyoloji, mühendislik.'; }
    let r = null; try { r = run(t); } catch { r = null; } // matematik olarak anlaşılmayan cümle (ör. “hesapla kira artışı”) yapay zekâya gider; o da gerekirse bilim aracını kullanır
    try { if (r) { if (r.svg) setTimeout(() => { const n = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (n && n.textContent.includes(r.text.split('\n')[0].slice(0, 20))) { const box = el('div', { class: 'plot30' }); box.innerHTML = r.svg; n.append(box); } }, 60); return r.text; } }
    catch { /* yok say */ }
    return _lc(text0);
  };
  const box = $('e28Box') || $('e26Box'); box?.querySelector('.row')?.prepend(el('button', { type: 'button', class: 'btn', onclick: () => openLab() }, '🔬 Bilim laboratuvarı'));
  window.jarvisBilim = { run, openLab, plotFns, plotScatter, plotHist, EXAMPLES };
})();
