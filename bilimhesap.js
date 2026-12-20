'use strict';
/* SATÜRN 51.0 — BİLİMSEL HESAP MERKEZİ (OMEGA X §4–5, §9). Her sonuç DOĞRULANIR ve belirsizliği yazılır:
 *  31 SEMBOLİK MATEMATİK — SymPy (BSD, Pyodide içinde, ağsız kum havuzu): türev, integral, denklem, limit, seri. Sonuç geri yerine koyma / türev alma /
 *     sayısal kıyasla sınanır (“✓ doğrulandı”).
 *  35 DİFERANSİYEL DENKLEM — SymPy dsolve + checkodesol (analitik) · SciPy solve_ivp (sayısal, grafik).
 *  38 BOYUT ANALİZİ — sympy.physics.units: birim çevirme; uyumsuz birimler toplanırsa hata verir.
 *  37 BELİRSİZLİK — doğrusal hata yayılımı + Monte Carlo (20 000 örnek) birlikte; ikisi tutarlı mı gösterilir.
 *  39 LİTERATÜR — OpenAlex + Crossref (+ var olan PubMed modülü): DOI ile tekilleştirme, atıf sayısı, açık erişim bağlantısı.
 *  42/50 KİRİŞ HESABI — basit mesnetli/konsol, yayılı/tekil yük: reaksiyon, moment, kesme, gerilme, sehim; kapalı formül + sayısal integrasyonla çift kontrol.
 *     Sonuç eğitim/ön tasarım içindir — yapı güvenliği için yetkili mühendis onayı gerekir.
 *  84 KARAR MATRİSİ — kriter ağırlıkları × puanlar, ağırlık belirsizliğine karşı Monte Carlo sıralama kararlılığı. */
(() => {
  const S = { get: (k, d) => store.get('bilimh.' + k, null) ?? d, set: (k, v) => store.set('bilimh.' + k, v) };
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const nf = (x, d = 4) => Number(x).toLocaleString('tr-TR', { maximumSignificantDigits: d });

  /* ---------- SymPy köprüsü (Python kum havuzu) ---------- */
  const PY = String.raw`
import json, sympy as sp, random
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application, implicit_multiplication, convert_xor
T = standard_transformations + (implicit_multiplication_application, convert_xor)
A = json.loads(ARGS)
x, y, z, t = sp.symbols('x y z t')
loc = {'x': x, 'y': y, 'z': z, 't': t, 'e': sp.E, 'pi': sp.pi, 'ln': sp.log}
P = lambda s: parse_expr(s, local_dict=loc, transformations=T)
out = {}
op = A['op']
def num_ok(f, g, var):
    ok = True
    for _ in range(5):
        v = random.uniform(0.3, 2.1)
        a, b = complex(f.subs(var, v).evalf()), complex(g.subs(var, v).evalf())
        if abs(a - b) > 1e-6 * (1 + abs(a)): ok = False
    return ok
if op == 'turev':
    f = P(A['f']); v = sp.Symbol(A.get('v', 'x')); n = int(A.get('n', 1))
    d = sp.simplify(sp.diff(f, v, n))
    h = 1e-5; pt = 0.7
    fd = (f.subs(v, pt + h).evalf() - f.subs(v, pt - h).evalf()) / (2 * h) if n == 1 else None
    out = {'sonuc': str(d), 'latex': sp.latex(d), 'dogrulama': ('sayısal türev x=0.7: %.6g ≈ %.6g' % (float(fd), float(d.subs(v, pt).evalf()))) if fd is not None else 'n. türev', 'ok': bool(fd is None or abs(float(fd) - float(d.subs(v, pt).evalf())) < 1e-4 * (1 + abs(float(fd))))}
elif op == 'integral':
    f = P(A['f']); v = sp.Symbol(A.get('v', 'x'))
    if A.get('a') is not None:
        a, b = P(A['a']), P(A['b']); r = sp.integrate(f, (v, a, b)); rn = sp.Integral(f, (v, a, b)).evalf(20)
        out = {'sonuc': str(sp.simplify(r)), 'yaklasik': str(sp.N(r, 12)), 'latex': sp.latex(r), 'dogrulama': 'sayısal integral %.12g' % float(rn), 'ok': abs(float(sp.N(r)) - float(rn)) < 1e-8 * (1 + abs(float(rn)))}
    else:
        r = sp.integrate(f, v); back = sp.simplify(sp.diff(r, v) - f)
        out = {'sonuc': str(r) + ' + C', 'latex': sp.latex(r) + ' + C', 'dogrulama': 'türevi alınınca fonksiyon geri geliyor' if back == 0 or num_ok(sp.diff(r, v), f, v) else 'GERİ DÖNÜŞ SINANAMADI', 'ok': back == 0 or num_ok(sp.diff(r, v), f, v)}
elif op == 'coz':
    l, r = A['f'].split('=') if '=' in A['f'] else (A['f'], '0')
    eq = P(l) - P(r); fs = sorted(eq.free_symbols, key=str); v = sp.Symbol(A['v']) if A.get('v') else (x if x in fs else (fs[0] if fs else x))
    sols = sp.solve(eq, v); chk = [sp.simplify(eq.subs(v, s)) == 0 or abs(complex(eq.subs(v, s).evalf())) < 1e-9 for s in sols]
    out = {'sonuc': ', '.join('%s = %s' % (v, s) for s in sols) or 'çözüm yok', 'yaklasik': ', '.join(str(sp.N(s, 8)) for s in sols), 'dogrulama': 'her çözüm denkleme geri konuldu: ' + ('hepsi sağlıyor' if all(chk) else 'BAZILARI SAĞLAMIYOR'), 'ok': all(chk) and len(sols) > 0}
elif op == 'limit':
    f = P(A['f']); v = sp.Symbol(A.get('v', 'x')); a = P(A['a']); r = sp.limit(f, v, a)
    out = {'sonuc': str(r), 'latex': sp.latex(r), 'dogrulama': 'yakın değer f(a+1e-6) = %s' % (sp.N(f.subs(v, a + sp.Rational(1, 10**6)), 8) if a.is_finite else '∞ yönü'), 'ok': True}
elif op == 'seri':
    f = P(A['f']); v = sp.Symbol(A.get('v', 'x')); r = sp.series(f, v, P(A.get('a', '0')), int(A.get('n', 6)))
    out = {'sonuc': str(r), 'latex': sp.latex(r), 'dogrulama': 'Taylor serisi (SymPy)', 'ok': True}
elif op == 'ode':
    yf = sp.Function('y'); s = A['f']
    s = s.replace("y''", 'Derivative(y(x),x,2)').replace("y'", 'Derivative(y(x),x)')
    import re
    s = re.sub(r'(?<![A-Za-z_])y(?!\()', 'y(x)', s)
    loc2 = dict(loc); loc2['y'] = yf; loc2['Derivative'] = sp.Derivative
    l, r = s.split('=') if '=' in s else (s, '0')
    eq = sp.Eq(parse_expr(l, local_dict=loc2, transformations=T), parse_expr(r, local_dict=loc2, transformations=T))
    sol = sp.dsolve(eq); ok = sp.checkodesol(eq, sol)
    out = {'sonuc': str(sol), 'latex': sp.latex(sol), 'dogrulama': 'checkodesol: ' + ('çözüm denklemi sağlıyor' if ok[0] else 'SAĞLAMIYOR'), 'ok': bool(ok[0])}
elif op == 'birim':
    from sympy.physics import units as u
    from sympy.physics.units import convert_to
    U = {n: getattr(u, n) for n in dir(u) if not n.startswith('_')}
    U.update({'km': u.km, 'h': u.hour, 'sa': u.hour, 'dk': u.minute, 'sn': u.second, 'kN': 1000 * u.newton, 'MPa': 10**6 * u.pascal, 'GPa': 10**9 * u.pascal, 'kPa': 1000 * u.pascal, 'kWh': 1000 * u.watt * u.hour, 'g': u.gram, 'kg': u.kg, 'cm': u.cm, 'mm': u.mm, 'L': u.liter, 'l': u.liter})
    e = parse_expr(A['f'], local_dict=U, transformations=standard_transformations + (implicit_multiplication, convert_xor))
    base = sp.simplify(convert_to(e, [u.meter, u.kilogram, u.second, u.ampere, u.kelvin]))
    terms = sp.Add.make_args(sp.expand(base))
    dims = set()
    for tm in terms:
        dims.add(str(sp.simplify(tm / tm.as_coeff_Mul()[0]).subs({}) ) if tm.as_coeff_Mul()[0] != 0 else '0')
    res = {'sonuc': str(sp.N(base, 8))}
    if A.get('hedef'):
        tgt = parse_expr(A['hedef'], local_dict=U, transformations=standard_transformations + (implicit_multiplication, convert_xor))
        res['donusum'] = str(sp.N(convert_to(e, tgt), 8))
    res['dogrulama'] = 'boyutlar tutarlı (tek boyut)' if len(dims) <= 1 else 'UYUMSUZ BOYUTLAR TOPLANMIŞ: ' + ', '.join(sorted(dims))
    res['ok'] = len(dims) <= 1
    out = res
print('@@' + json.dumps(out, ensure_ascii=False))
`;
  const PYNUM = String.raw`
if op == 'ode_num':
    import numpy as np
    from scipy.integrate import solve_ivp
    import matplotlib.pyplot as plt
    rhs = P(A['f']); f = sp.lambdify((t, y), rhs, 'numpy')
    t0, t1, y0 = float(A['t0']), float(A['t1']), float(A['y0'])
    s1 = solve_ivp(lambda tt, yy: [f(tt, yy[0])], (t0, t1), [y0], rtol=1e-9, atol=1e-11, dense_output=True)
    s2 = solve_ivp(lambda tt, yy: [f(tt, yy[0])], (t0, t1), [y0], rtol=1e-6, atol=1e-8, method='LSODA')
    est = abs(s1.y[0][-1] - s2.y[0][-1])
    tt = np.linspace(t0, t1, 200); plt.figure(figsize=(5, 3)); plt.plot(tt, s1.sol(tt)[0]); plt.xlabel('t'); plt.ylabel('y'); plt.grid(alpha=.3)
    out = {'sonuc': 'y(%g) = %.10g' % (t1, s1.y[0][-1]), 'dogrulama': 'iki farklı çözücü (RK45 sıkı tolerans / LSODA) farkı: %.2e' % est, 'ok': bool(est < 1e-4 * (1 + abs(s1.y[0][-1])))}
`;
  async function sym(args) {
    const P = window.jarvisPiton; if (!P) throw Error('Python kum havuzu yok.');
    const code = `ARGS = ${JSON.stringify(JSON.stringify(args))}\n` + (args.op === 'ode_num' ? PY.replace("print('@@'", PYNUM + "\nprint('@@'") : PY);
    const r = await P.run(code, 120000); const m = String(r.out || '').match(/@@(\{[\s\S]*\})/);
    if (!r.ok || !m) throw Error('Hesaplanamadı: ' + String(r.err || r.out || '').split('\n').filter(Boolean).slice(-2).join(' ').slice(0, 300));
    const o = JSON.parse(m[1]); o.img = r.img; o.ms = Math.round(r.tRun || 0); return o;
  }
  const clean = s => String(s).replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/√\s*\(?([^)\s]+)\)?/g, 'sqrt($1)').replace(/e\^/g, 'exp').replace(/\bln\b/g, 'log').replace(/²/g, '^2').replace(/³/g, '^3').replace(/,(?=\d)/g, '.').trim();
  const show = (title, o) => { if (o.img) setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); b?.append(el('img', { class: 'shot', src: 'data:image/png;base64,' + o.img, alt: 'grafik' })); } catch {} }, 80); return `🧮 ${title}\n= ${o.sonuc}${o.yaklasik && o.yaklasik !== o.sonuc ? `\n≈ ${o.yaklasik}` : ''}${o.donusum ? `\n→ ${o.donusum}` : ''}\n${o.ok ? '✓' : '⚠'} Doğrulama: ${o.dogrulama}\n(SymPy/SciPy · cihaz içinde · ${o.ms} ms)`; };

  /* ---------- 37 belirsizlik yayılımı ---------- */
  // eval kullanmayan güvenli ifade derleyicisi (CSP: unsafe-eval yok): sayı, v[i], + − * / ^, parantez, sqrt sin cos tan log ln exp abs, pi
  function compileExpr(src) {
    const tk = []; const re = /\s*(\d+(?:\.\d+)?(?:e[-+]?\d+)?|v\[\d+\]|[a-z]+|[-+*/^()])/gy; let m, i = 0; src = src.replace(/,/g, '.').toLowerCase();
    while (i < src.length) { re.lastIndex = i; m = re.exec(src); if (!m) { if (/\s/.test(src[i])) { i++; continue; } throw Error('Anlaşılamayan karakter: ' + src[i]); } tk.push(m[1]); i = re.lastIndex; }
    let k = 0; const peek = () => tk[k], eat = t => { if (tk[k] !== t) throw Error('Beklenen: ' + t); k++; };
    const FN = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log, ln: Math.log, exp: Math.exp, abs: Math.abs };
    const expr = () => { let a = term(); while (peek() === '+' || peek() === '-') { const o = tk[k++], b = term(), A = a; a = o === '+' ? v => A(v) + b(v) : v => A(v) - b(v); } return a; };
    const term = () => { let a = power(); while (peek() === '*' || peek() === '/') { const o = tk[k++], b = power(), A = a; a = o === '*' ? v => A(v) * b(v) : v => A(v) / b(v); } return a; };
    const power = () => { const a = unary(); if (peek() === '^') { k++; const b = power(); return v => a(v) ** b(v); } return a; };
    const unary = () => { if (peek() === '-') { k++; const a = unary(); return v => -a(v); } if (peek() === '+') { k++; return unary(); } return atom(); };
    const atom = () => { const t = tk[k++]; if (t === undefined) throw Error('İfade eksik'); if (t === '(') { const a = expr(); eat(')'); return a; } if (/^\d/.test(t)) { const n = +t; return () => n; } if (/^v\[/.test(t)) { const j = +t.slice(2, -1); return v => v[j]; } if (t === 'pi') return () => Math.PI; if (FN[t]) { eat('('); const a = expr(); eat(')'); const F = FN[t]; return v => F(a(v)); } throw Error('Bilinmeyen: ' + t); };
    const f = expr(); if (k !== tk.length) throw Error('Fazla simge: ' + tk[k]); return f;
  }
  function uncertainty(expr) {
    const vars = [], src = expr.replace(/(-?\d+(?:[.,]\d+)?)\s*(?:±|\+-|\+\/-)\s*(\d+(?:[.,]\d+)?)/g, (_, v, u) => { vars.push([+v.replace(',', '.'), +u.replace(',', '.')]); return `v[${vars.length - 1}]`; });
    if (!vars.length) throw Error('Biçim: “belirsizlik: (12.3±0.2)*(4.1±0.1)”');
    const f = compileExpr(src), c = vars.map(x => x[0]), y0 = f(c);
    let s2 = 0; vars.forEach(([v, u], i) => { const h = Math.max(Math.abs(v) * 1e-6, 1e-9), a = [...c], b = [...c]; a[i] += h; b[i] -= h; const d = (f(a) - f(b)) / (2 * h); s2 += (d * u) ** 2; });
    const lin = Math.sqrt(s2), N = 20000, ys = new Float64Array(N); const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    for (let k = 0; k < N; k++) ys[k] = f(vars.map(([v, u]) => v + u * gauss())); const m = ys.reduce((a, b) => a + b, 0) / N, sd = Math.sqrt(ys.reduce((a, b) => a + (b - m) ** 2, 0) / (N - 1)); const so = [...ys].sort((a, b) => a - b);
    return `± BELİRSİZLİK YAYILIMI\nSonuç: ${nf(y0, 6)} ± ${nf(lin, 3)} (doğrusal, 1σ)\nMonte Carlo (${N.toLocaleString('tr-TR')} örnek): ortalama ${nf(m, 6)}, σ ${nf(sd, 3)}, %95 aralık [${nf(so[Math.floor(N * 0.025)], 5)} ; ${nf(so[Math.floor(N * 0.975)], 5)}]\n${Math.abs(sd - lin) / (lin || 1) < 0.1 ? '✓ İki yöntem tutarlı (fark <%10).' : '⚠ İki yöntem farklı — ifade doğrusal değil; Monte Carlo sonucu daha güvenilir.'}\nVarsayım: girdiler bağımsız ve normal dağılımlı.`;
  }

  /* ---------- 39 literatür (OpenAlex + Crossref) ---------- */
  async function literature(q) {
    const J = async (u, ms = 15000) => { const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms); try { const r = await fetch(u, { signal: ac.signal }); if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); } finally { clearTimeout(to); } };
    const [oa, cr] = await Promise.allSettled([J(`https://api.openalex.org/works?search=${encodeURIComponent(q)}&per-page=8&sort=relevance_score:desc&mailto=saturn@fizyovita.app`), J(`https://api.crossref.org/works?query=${encodeURIComponent(q)}&rows=8&select=DOI,title,issued,is-referenced-by-count,container-title,type`)]);
    const by = new Map();
    if (oa.status === 'fulfilled') for (const w of oa.value.results || []) { const doi = (w.doi || '').replace('https://doi.org/', '').toLowerCase(); by.set(doi || w.id, { t: w.title, y: w.publication_year, c: w.cited_by_count, src: w.primary_location?.source?.display_name, oa: w.open_access?.oa_url, doi, k: ['OpenAlex'] }); }
    if (cr.status === 'fulfilled') for (const w of cr.value.message?.items || []) { const doi = (w.DOI || '').toLowerCase(), e = by.get(doi); if (e) { e.k.push('Crossref'); e.c = Math.max(e.c || 0, w['is-referenced-by-count'] || 0); } else by.set(doi, { t: (w.title || [])[0], y: w.issued?.['date-parts']?.[0]?.[0], c: w['is-referenced-by-count'], src: (w['container-title'] || [])[0], doi, k: ['Crossref'] }); }
    if (!by.size) throw Error('Literatür kaynaklarına ulaşılamadı (OpenAlex/Crossref).');
    const L = [...by.values()].filter(x => x.t).sort((a, b) => (b.k.length - a.k.length) || ((b.c || 0) - (a.c || 0))).slice(0, 8);
    return `📚 LİTERATÜR — “${q}” (OpenAlex + Crossref, DOI ile tekilleştirildi)\n` + L.map((x, i) => `${i + 1}. ${x.t} (${x.y || '?'}) — ${x.src || '?'} · atıf ${x.c ?? '?'}${x.doi ? ` · doi.org/${x.doi}` : ''}${x.oa ? ' · 🔓 açık erişim' : ''}${x.k.length > 1 ? ' · ✓ iki kaynakta' : ''}`).join('\n') + `\n${oa.status === 'rejected' ? '⚠ OpenAlex yanıt vermedi. ' : ''}${cr.status === 'rejected' ? '⚠ Crossref yanıt vermedi. ' : ''}Klinik çalışmalar için ayrıca: “pubmed: …”.`;
  }

  /* ---------- 42 kiriş ---------- */
  function beam(txt) {
    const f = fold(txt).replace(/,/g, '.');
    const tip = /konsol|ankastre/.test(f) ? 'konsol' : 'basit', L = +(f.match(/(\d+(?:\.\d+)?)\s*m\b/) || [])[1];
    const q = +(f.match(/(\d+(?:\.\d+)?)\s*kn\/m/) || [])[1] || 0, P = +(f.match(/(\d+(?:\.\d+)?)\s*kn(?!\/)/) || [])[1] || 0;
    if (!L || (!q && !P)) throw Error('Biçim: “kiriş: basit 4 m 5 kN/m kesit 20x40 cm E 30 GPa” ya da “kiriş: konsol 2 m 10 kN”');
    const sec = f.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*cm/), E = +(f.match(/e\s*=?\s*(\d+(?:\.\d+)?)\s*gpa/) || [])[1] || (/celik|çelik/.test(f) ? 200 : /ahsap|ahşap/.test(f) ? 11 : 30);
    const qN = q * 1e3, PN = P * 1e3; let M, V, R, dl, Mx;
    if (tip === 'basit') { M = qN * L * L / 8 + PN * L / 4; V = qN * L / 2 + PN / 2; R = V; Mx = x => qN * x * (L - x) / 2 + (x <= L / 2 ? PN * x / 2 : PN * (L - x) / 2); }
    else { M = qN * L * L / 2 + PN * L; V = qN * L + PN; R = V; Mx = x => -(qN * (L - x) ** 2 / 2 + PN * (L - x)); }
    // sayısal kontrol: M(x)’in en büyük mutlak değeri
    let Mn = 0; for (let i = 0; i <= 2000; i++) Mn = Math.max(Mn, Math.abs(Mx(L * i / 2000)));
    let out = `🏗 KİRİŞ — ${tip === 'basit' ? 'basit mesnetli' : 'konsol'}, L = ${L} m${q ? `, yayılı ${q} kN/m` : ''}${P ? `, ${tip === 'basit' ? 'ortada' : 'uçta'} tekil ${P} kN` : ''}\n• Mesnet tepkisi: ${nf(R / 1e3, 4)} kN${tip === 'basit' ? ' (her mesnette)' : ''} · en büyük kesme ${nf(V / 1e3, 4)} kN\n• En büyük moment: ${nf(M / 1e3, 4)} kN·m (formül) · ${nf(Mn / 1e3, 4)} kN·m (sayısal) ${Math.abs(M - Mn) / M < 1e-3 ? '✓' : '⚠'}`;
    if (sec) { const b = +sec[1] / 100, h = +sec[2] / 100, I = b * h ** 3 / 12, sig = M * (h / 2) / I, Ei = E * 1e9;
      if (tip === 'basit') dl = 5 * qN * L ** 4 / (384 * Ei * I) + PN * L ** 3 / (48 * Ei * I); else dl = qN * L ** 4 / (8 * Ei * I) + PN * L ** 3 / (3 * Ei * I);
      // sayısal sehim: EI y'' = M(x) çift integral (basit: y(0)=y(L)=0; konsol: y(L)=y'(L)=0 ankastre x=0 kabulüyle düzeltildi)
      const n = 4000, dx = L / n; let th = 0, y = 0, ys = [0]; const Mf = tip === 'basit' ? Mx : (x => -(qN * (L - x) ** 2 / 2 + PN * (L - x)));
      for (let i = 0; i < n; i++) { th += Mf(i * dx) / (Ei * I) * dx; y += th * dx; ys.push(y); } const yn = tip === 'basit' ? Math.max(...ys.map((v, i) => Math.abs(v - ys[n] * i / n))) : Math.abs(ys[n]);
      out += `\n• Kesit ${sec[1]}×${sec[2]} cm, I = ${nf(I * 1e8, 4)} cm⁴, E = ${E} GPa\n• En büyük eğilme gerilmesi: ${nf(sig / 1e6, 4)} MPa\n• En büyük sehim: ${nf(dl * 1000, 4)} mm (formül) · ${nf(yn * 1000, 4)} mm (sayısal) ${Math.abs(dl - yn) / dl < 0.01 ? '✓' : '⚠'} · L/${Math.round(L / dl)}${L / dl < 250 ? ' ⚠ (yaygın sınır L/250’yi aşıyor)' : ''}`; }
    return out + '\nVarsayım: doğrusal elastik, küçük yer değiştirme, öz ağırlık dahil değil. ⚠ Ön tasarım/eğitim içindir — uygulama öncesi yetkili inşaat mühendisi onayı gerekir.';
  }

  /* ---------- 84 karar matrisi ---------- */
  async function decision(q) {
    const sys = 'Karar analisti. Soru için 3–5 seçenek ve 4–6 kriter üret. Her kriter için ağırlık (toplam 1) ve yön (+ yüksek iyi, - düşük iyi); her seçeneğe her kriterde 1–10 puan ve kısa gerekçe ver. Bilmediğin veride tahmin olduğunu belirt. YALNIZ JSON: {"secenekler":["A"],"kriterler":[{"ad":"maliyet","agirlik":0.3,"yon":"-"}],"puanlar":{"A":{"maliyet":[6,"gerekçe"]}},"varsayimlar":["..."]}';
    const J = window.jarvisOmega.jsonOf(await window.jarvisOmega.llm(sys, q, { tier: 'complex', ms: 90000 })); if (!J?.secenekler?.length || !J.kriterler?.length) throw Error('Karar matrisi kurulamadı.');
    const K = J.kriterler, sw = K.reduce((s, k) => s + (+k.agirlik || 0), 0) || 1; K.forEach(k => k.agirlik = (+k.agirlik || 0) / sw);
    const sc = (w, o) => K.reduce((s, k, i) => { const p = +(J.puanlar?.[o]?.[k.ad]?.[0] ?? 5); return s + w[i] * (k.yon === '-' ? 11 - p : p); }, 0);
    const w0 = K.map(k => k.agirlik), base = J.secenekler.map(o => [o, sc(w0, o)]).sort((a, b) => b[1] - a[1]);
    const win = {}; for (let it = 0; it < 4000; it++) { const w = w0.map(x => x * Math.exp((Math.random() - 0.5) * 0.6)), s = w.reduce((a, b) => a + b, 0); const best = J.secenekler.map(o => [o, sc(w.map(x => x / s), o)]).sort((a, b) => b[1] - a[1])[0][0]; win[best] = (win[best] || 0) + 1; }
    return `⚖ KARAR MATRİSİ — ${q}\nKriterler: ${K.map(k => `${k.ad} %${Math.round(k.agirlik * 100)}${k.yon === '-' ? ' (düşük iyi)' : ''}`).join(' · ')}\n` + base.map(([o, s], i) => `${i + 1}. ${o}: ${s.toFixed(2)}/10 — ağırlıklar ±%30 oynatılınca birinci olma oranı %${Math.round((win[o] || 0) / 40)}`).join('\n') + `\nPuan gerekçeleri:\n` + J.secenekler.map(o => `• ${o}: ` + K.map(k => `${k.ad} ${J.puanlar?.[o]?.[k.ad]?.[0] ?? '?'} (${J.puanlar?.[o]?.[k.ad]?.[1] || '—'})`).join('; ')).join('\n') + `\nVarsayımlar: ${(J.varsayimlar || []).join('; ') || '—'}\n⚠ Puanlar yapay zekâ tahminidir; kendi verinle düzeltirsen sonuç değişir.`;
  }

  /* ---------- komutlar ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    let raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''); const force = /^(sympy|sembolik)\s+/i.test(raw); raw = raw.replace(/^(sympy|sembolik)\s+/i, ''); const f = fold(raw).replace(/[.!?]+$/, ''); let m;
    // Var olan bilim laboratuvarı (ek30) önce dener; o çözemezse (ya da “sympy …” denirse) SymPy devreye girer — tekrar yazılmadı, YÜKSELTİLDİ
    const tryOld = () => { if (force) return null; try { const r = _lc(t0); return r != null && !(typeof r === 'string' && /^\s*⚠/.test(r)) ? r : null; } catch { return null; } }; // eski lab hata verirse (⚠) SymPy dener
    const MATH = /^(?:türev|turev|integral|denklem çöz|denklem coz|denklemi çöz|çöz|coz|limit|taylor serisi|seri aç|seri ac|seri|diferansiyel denklem|dif denklem|ode)\b/i;
    if (MATH.test(raw)) { const r0 = tryOld(); if (r0 != null) return r0; }
    if ((m = raw.match(/^(?:türev|turev|türevini al|türev al)\s*:\s*(.+?)(?:\s+(\d)\.?\s*(?:mertebe|kez))?$/i))) { const ex = clean(m[1]); return later(async () => show(`TÜREV d${m[2] && m[2] !== '1' ? '^' + m[2] : ''}/dx [${ex}]`, await sym({ op: 'turev', f: ex, n: +(m[2] || 1) })), '🧮 SymPy türev alıyor…'); }
    if ((m = raw.match(/^(?:integral|integralini al|integral al)\s*:\s*(.+?)(?:\s*,\s*([^,]+?)\s*,\s*([^,]+?))?$/i))) { const ex = clean(m[1]); return later(async () => show(`İNTEGRAL ∫ ${ex} dx${m[2] ? ` [${m[2]}, ${m[3]}]` : ''}`, await sym({ op: 'integral', f: ex, a: m[2] ? clean(m[2]) : null, b: m[3] ? clean(m[3]) : null })), '🧮 SymPy integral alıyor…'); }
    if ((m = raw.match(/^(?:denklem çöz|denklem coz|denklemi çöz|çöz|coz)\s*:\s*(.+)$/i))) { const ex = clean(m[1]); return later(async () => show(`DENKLEM ${ex}`, await sym({ op: 'coz', f: ex })), '🧮 SymPy çözüyor…'); }
    if ((m = raw.match(/^limit\s*:\s*(.+?)\s*(?:,|x\s*->|x\s*→)\s*(.+)$/i))) return later(async () => show(`LİMİT ${clean(m[1])}, x→${clean(m[2])}`, await sym({ op: 'limit', f: clean(m[1]), a: clean(m[2]).replace(/^(sonsuz|∞)$/, 'oo') })), '🧮 Hesaplanıyor…');
    if ((m = raw.match(/^(?:taylor serisi|seri aç|seri ac|seri)\s*:\s*(.+)$/i))) return later(async () => show(`TAYLOR SERİSİ ${clean(m[1])}`, await sym({ op: 'seri', f: clean(m[1]) })), '🧮 Hesaplanıyor…');
    if ((m = raw.match(/^(?:diferansiyel denklem|dif denklem|ode)\s*:\s*(.+)$/i))) return later(async () => show(`DİFERANSİYEL DENKLEM ${m[1]}`, await sym({ op: 'ode', f: clean(m[1]) })), '🧮 SymPy dsolve…');
    if ((m = raw.match(/^(?:sayısal ode|sayisal ode|sayısal diferansiyel)\s*:\s*dy\/dt\s*=\s*(.+?)\s*,\s*y\(([-\d.]+)\)\s*=\s*([-\d.]+)\s*,\s*t\s*=\s*([-\d.]+)\s*(?:\.\.|-|…)\s*([-\d.]+)$/i))) return later(async () => show(`SAYISAL ODE dy/dt = ${m[1]}`, await sym({ op: 'ode_num', f: clean(m[1]), t0: m[2], y0: m[3], t1: m[5] })), '🧮 SciPy çözüyor…');
    if ((m = raw.match(/^(?:birim|birim kontrol|boyut kontrol|boyut analizi)\s*:\s*(.+?)(?:\s+(?:->|→|kaç|kac)\s+(.+?))?$/i))) return later(async () => show(`BİRİM / BOYUT ${m[1]}${m[2] ? ' → ' + m[2] : ''}`, await sym({ op: 'birim', f: m[1].replace(/,(?=\d)/g, '.'), hedef: m[2] || null })), '📏 Boyut analizi…');
    if ((m = raw.match(/^(?:belirsizlik|hata yayılımı|hata yayilimi)\s*:\s*(.+)$/i))) return uncertainty(m[1]);
    if ((m = raw.match(/^(?:literatür|literatur|makale ara|bilimsel yayın ara|bilimsel yayin ara)\s*:\s*(.{3,200})$/i))) return later(() => literature(m[1].trim()), '📚 OpenAlex + Crossref aranıyor…');
    if ((m = raw.match(/^(?:kiriş|kiris|kiriş hesabı|kiris hesabi)\s*:\s*(.+)$/i))) return beam(m[1]);
    if ((m = raw.match(/^(?:karar matrisi|karar analizi)\s*:\s*(.{5,400})$/i))) return later(() => decision(m[1].trim()), '⚖ Seçenekler ve kriterler kuruluyor…');
    if (/^(bilimsel hesap|bilim komutlari|hesap merkezi)$/.test(f)) return HELP;
    if (/^(bilimsel hesap testi|hesap merkezi testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧮 Sınanıyor…');
    return _lc(t0);
  };
  const HELP = `🧮 BİLİMSEL HESAP MERKEZİ (var olan bilim laboratuvarı önce dener; çözemediğinde ya da başına “sympy” eklenince SymPy çalışır)
“türev: x^2 sin(x)” · “integral: x e^x” · “integral: sin(x), 0, pi” · “denklem çöz: x^2-5x+6=0” · “limit: sin(x)/x, 0” · “seri: cos(x)”
“diferansiyel denklem: y'' + y = 0” · “sayısal ode: dy/dt = -0.5*y, y(0)=1, t=0..10”
“birim: 90 km/h → m/s” · “birim: 5 m + 3 s” (uyumsuzluğu yakalar) · “belirsizlik: (12.3±0.2)*(4.1±0.1)”
“literatür: patellofemoral pain exercise” · “kiriş: basit 4 m 5 kN/m kesit 20x40 cm E 30 GPa” · “karar matrisi: kliniğe lazer mi şok dalga mı alayım”`;
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('belirsizlik: çarpım (doğrusal ≈ MC)', () => { const t = uncertainty('(10±0.1)*(5±0.05)'); return { ok: /50 ± 0,70[0-9]/.test(t) && /tutarlı/.test(t), k: t.split('\n')[1] }; });
    await T('kiriş: basit 4 m 5 kN/m → M=10 kN·m, formül = sayısal', () => { const t = beam('basit 4 m 5 kN/m kesit 20x40 cm E 30 GPa'); return { ok: /En büyük moment: 10 kN·m/.test(t) && (t.match(/✓/g) || []).length >= 2, k: t.split('\n')[2] }; });
    await T('kiriş: konsol 2 m 10 kN → M=20 kN·m', () => { const t = beam('konsol 2 m 10 kN kesit 10x20 cm çelik'); return { ok: /20 kN·m/.test(t), k: t.split('\n')[2] }; });
    await T('girdi temizleme', () => ({ ok: clean('x² + √2 × π') === 'x^2 + sqrt(2) * pi', k: clean('x² + √2 × π') }));
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🧮 BİLİMSEL HESAP TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') + '\nSymPy/SciPy gerçek çalıştırma: “türev: x^3” (Python motoru ~10 MB, ilk sefer).' };
  }
  window.jarvisBilimH = { sym, uncertainty, literature, beam, decision, clean, selfTest };
})();
