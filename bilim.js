'use strict';
/* SATÜRN 30 — BİLİM ÇEKİRDEĞİ (saf hesap kütüphanesi; internetsiz, yapay zekâ kotası harcamaz, sonuç DOĞRULANABİLİR)
 *  Matematik: güvenli ifade ayrıştırıcı (eval yok), sembolik türev + sadeleştirme, sayısal integral (uyarlamalı Simpson, sonsuz sınır),
 *    limit, kök bulma (Brent), Taylor serisi, toplam, ADD (RK4), matris (det, ters, çözüm, rank, özdeğer).
 *  İstatistik: betimsel, normal/t/ki-kare/F dağılımları, t testleri, korelasyon (Pearson/Spearman), regresyon, ki-kare bağımsızlık,
 *    tek yönlü ANOVA, güven aralığı, oran testi, örneklem büyüklüğü.
 *  Ekonomi/finans: NBD/NPV, İVO/IRR, kredi taksiti + toplam faiz, gelecek/bugünkü değer, YBBO/CAGR, reel faiz (Fisher), başabaş, esneklik.
 *  Fizik: sabitler + boyut denetimli birim dönüşümü (önekler, sıcaklık).
 *  Kimya: 118 elementli periyodik tablo, mol kütlesi (parantez, hidrat), tepkime denkleştirme (kesirli Gauss), pH, seyreltme, ideal gaz.
 *  Biyoloji: ters tamamlayıcı, GC %, transkripsiyon, çeviri (kodon tablosu), Tm, Hardy-Weinberg, üstel/lojistik büyüme.
 *  Mühendislik/mimari: kiriş (moment, kesme, sehim, gerilme, L/250), merdiven (Blondel), beton/çimento, boya, fayans, eğim. */
(function (root) {
  /* ===================== 1) İFADE AYRIŞTIRICI ===================== */
  const FN1 = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, asinh: Math.asinh, acosh: Math.acosh, atanh: Math.atanh, sqrt: Math.sqrt, cbrt: Math.cbrt, ln: Math.log, exp: Math.exp, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, log2: Math.log2, log10: Math.log10, fact: x => gamma(x + 1), gamma: x => gamma(x) };
  const ALIAS = { arcsin: 'asin', arccos: 'acos', arctan: 'atan', tg: 'tan', cotg: 'cot', kok: 'sqrt', karekok: 'sqrt', mutlak: 'abs', lg: 'log10', e_us: 'exp' };
  const CONST = { pi: Math.PI, π: Math.PI, e: Math.E, tau: 2 * Math.PI, inf: Infinity, sonsuz: Infinity, phi: (1 + Math.sqrt(5)) / 2,
    // fizik sabitleri (SI, CODATA 2018 kesin/önerilen değerler)
    c0: 299792458, G: 6.6743e-11, hP: 6.62607015e-34, hbar: 1.054571817e-34, kB: 1.380649e-23, NA: 6.02214076e23, Rgas: 8.314462618, qe: 1.602176634e-19, me: 9.1093837015e-31, mp: 1.67262192369e-27, g0: 9.80665, eps0: 8.8541878128e-12, mu0: 1.25663706212e-6, sigmaSB: 5.670374419e-8, atm0: 101325 };
  function tokenize(s) {
    s = String(s).replace(/×|·/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt').replace(/\*\*/g, '^');
    // Türkçe ondalık virgül: “3,5” → 3.5; ama çok girdili işlevlerin içinde (max(3,5), log(8,2), nCr(10,3)) virgül ayırıcıdır
    if (/;/.test(s)) s = s.replace(/(\d),(\d)/g, '$1.$2'); // “;” ayırıcıysa virgül her yerde ondalıktır
    else { const MULTI = /^(log|min|max|root|ncr|npr|mod|atan2|hypot)$/i, st = []; let o = '';
      for (let i = 0; i < s.length; i++) { const ch = s[i];
        if (ch === '(') { const m = o.match(/([A-Za-z_]\w*)\s*$/); st.push(m ? m[1] : ''); }
        else if (ch === ')') st.pop();
        else if (ch === ',' && /\d/.test(s[i - 1] || '') && /\d/.test(s[i + 1] || '') && !MULTI.test(st.at(-1) || '')) { o += '.'; continue; }
        o += ch; }
      s = o; }
    const T = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      let m;
      if ((m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i))) { T.push({ t: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if ((m = s.slice(i).match(/^[A-Za-zπ_][A-Za-z0-9_]*/))) { T.push({ t: 'id', v: m[0] }); i += m[0].length; continue; }
      if ('+-*/^(),;!|'.includes(ch)) { T.push({ t: ch === ';' ? ',' : ch }); i++; continue; }
      throw Error(`Anlamadığım karakter: “${ch}”`);
    }
    return T;
  }
  function parse(src) {
    const T = tokenize(src); let p = 0;
    const peek = () => T[p], eat = t => { if (T[p]?.t === t) return T[p++]; return null; }, need = t => { if (!eat(t)) throw Error(`“${t}” bekleniyordu`); };
    const startsPrimary = k => k && (k.t === 'n' || k.t === 'id' || k.t === '(' || k.t === '|');
    function expr() { let a = term(); for (;;) { if (eat('+')) a = { t: 'op', o: '+', a, b: term() }; else if (eat('-')) a = { t: 'op', o: '-', a, b: term() }; else return a; } }
    function term() { let a = unary(); for (;;) { if (eat('*')) a = { t: 'op', o: '*', a, b: unary() }; else if (eat('/')) a = { t: 'op', o: '/', a, b: unary() }; else if (startsPrimary(peek()) && !(peek().t === '|' && absDepth > 0)) a = { t: 'op', o: '*', a, b: power() }; else return a; } }
    function unary() { if (eat('-')) return { t: 'neg', a: unary() }; if (eat('+')) return unary(); return power(); }
    function power() { const b = postfix(); if (eat('^')) return { t: 'op', o: '^', a: b, b: unary() }; return b; }
    function postfix() { let a = primary(); while (eat('!')) a = { t: 'f', n: 'fact', args: [a] }; return a; }
    let absDepth = 0;
    function primary() {
      const k = peek(); if (!k) throw Error('İfade eksik');
      if (eat('n')) return { t: 'n', v: k.v };
      if (eat('(')) { const e = expr(); need(')'); return e; }
      if (eat('|')) { absDepth++; const e = expr(); absDepth--; need('|'); return { t: 'f', n: 'abs', args: [e] }; }
      if (eat('id')) {
        let n = k.v; const low = n.toLowerCase(); if (ALIAS[low]) n = ALIAS[low];
        if (peek()?.t === '(' && (FN1[n] || FN1[low] || ['log', 'min', 'max', 'root', 'nCr', 'nPr', 'mod', 'atan2', 'hypot'].includes(n) || ['log', 'min', 'max', 'root', 'ncr', 'npr', 'mod', 'atan2', 'hypot'].includes(low))) {
          eat('('); const args = [expr()]; while (eat(',')) args.push(expr()); need(')');
          return { t: 'f', n: FN1[n] ? n : FN1[low] ? low : low === 'ncr' ? 'nCr' : low === 'npr' ? 'nPr' : low, args };
        }
        if (n in CONST && !(n === 'e' && peek()?.t === 'n')) return { t: 'c', n };
        return { t: 'v', n };
      }
      throw Error(`Beklenmeyen “${k.t === 'id' ? k.v : k.t}”`);
    }
    const e = expr(); if (p < T.length) throw Error(`Fazladan: “${T[p].v ?? T[p].t}”`); return e;
  }
  function evaluate(node, scope = {}, deg = false) {
    const R = n => evaluate(n, scope, deg), toRad = x => deg ? x * Math.PI / 180 : x, fromRad = x => deg ? x * 180 / Math.PI : x;
    switch (node.t) {
      case 'n': return node.v;
      case 'c': return CONST[node.n];
      case 'v': if (node.n in scope) return +scope[node.n]; throw Error(`“${node.n}” değeri verilmedi`);
      case 'neg': return -R(node.a);
      case 'op': { const a = R(node.a), b = R(node.b); return node.o === '+' ? a + b : node.o === '-' ? a - b : node.o === '*' ? a * b : node.o === '/' ? a / b : powR(a, b); }
      case 'f': {
        const A = node.args.map(R), n = node.n;
        if (['sin', 'cos', 'tan', 'cot', 'sec', 'csc'].includes(n)) return FN1[n](toRad(A[0]));
        if (['asin', 'acos', 'atan'].includes(n)) return fromRad(FN1[n](A[0]));
        if (n === 'log') return A.length > 1 ? Math.log(A[0]) / Math.log(A[1]) : Math.log10(A[0]);
        if (n === 'root') return powR(A[0], 1 / A[1]);
        if (n === 'min') return Math.min(...A); if (n === 'max') return Math.max(...A);
        if (n === 'mod') return ((A[0] % A[1]) + A[1]) % A[1];
        if (n === 'atan2') return fromRad(Math.atan2(A[0], A[1])); if (n === 'hypot') return Math.hypot(...A);
        if (n === 'nCr') return comb(A[0], A[1]); if (n === 'nPr') return comb(A[0], A[1]) * gamma(A[1] + 1);
        if (FN1[n]) return FN1[n](A[0]);
        throw Error('Bilinmeyen işlev: ' + n);
      }
    }
    throw Error('Geçersiz ifade');
  }
  const powR = (a, b) => (a < 0 && Number.isFinite(b) && Math.abs(b) < 1 && Math.abs(1 / b % 2) === 1) ? -Math.pow(-a, b) : Math.pow(a, b); // (-8)^(1/3) = -2
  const comb = (n, k) => { if (k < 0 || k > n) return 0; if (Number.isInteger(n) && Number.isInteger(k) && n < 1000) { let r = 1; for (let i = 1; i <= Math.min(k, n - k); i++) r = r * (n - Math.min(k, n - k) + i) / i; return Math.round(r); } return Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1)); };
  const vars = (node, s = new Set()) => { if (node.t === 'v') s.add(node.n); for (const k of ['a', 'b']) if (node[k]) vars(node[k], s); for (const x of node.args || []) vars(x, s); return s; };
  function compile(src, deg = false) { const ast = typeof src === 'string' ? parse(src) : src; const vs = [...vars(ast)]; const v = vs.includes('x') ? 'x' : vs[0] || 'x'; return Object.assign((x, sc = {}) => evaluate(ast, { ...sc, [v]: x }, deg), { ast, variable: v, vars: vs }); }

  /* ===================== 2) SEMBOLİK TÜREV + SADELEŞTİRME ===================== */
  const N = v => ({ t: 'n', v }), isN = (n, v) => n.t === 'n' && (v === undefined || n.v === v);
  const op = (o, a, b) => simplify({ t: 'op', o, a, b }), fn = (n, a) => ({ t: 'f', n, args: [a] }), neg = a => simplify({ t: 'neg', a });
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function simplify(n) {
    if (n.t === 'neg') { const a = simplify(n.a); if (isN(a)) return N(-a.v); if (a.t === 'neg') return a.a; return { t: 'neg', a }; }
    if (n.t === 'f') return { ...n, args: n.args.map(simplify) };
    if (n.t !== 'op') return n;
    const a = simplify(n.a), b = simplify(n.b);
    if (isN(a) && isN(b)) { const v = evaluate({ t: 'op', o: n.o, a, b }); if (Number.isFinite(v) && Math.abs(v) < 1e15 && (Number.isInteger(v) || n.o !== '/')) return N(v); }
    switch (n.o) {
      case '+': if (isN(a, 0)) return b; if (isN(b, 0)) return a; if (eq(a, b)) return op('*', N(2), a); if (b.t === 'neg') return op('-', a, b.a); break;
      case '-': if (isN(b, 0)) return a; if (isN(a, 0)) return neg(b); if (eq(a, b)) return N(0); if (b.t === 'neg') return op('+', a, b.a); break;
      case '*': if (isN(a, 0) || isN(b, 0)) return N(0); if (isN(a, 1)) return b; if (isN(b, 1)) return a; if (isN(a, -1)) return neg(b); if (isN(b, -1)) return neg(a);
        if (isN(b) && !isN(a)) return op('*', b, a); if (isN(a) && b.t === 'op' && b.o === '*' && isN(b.a)) return op('*', N(a.v * b.a.v), b.b);
        if (eq(a, b)) return op('^', a, N(2)); if (a.t === 'op' && a.o === '^' && eq(a.a, b)) return op('^', b, op('+', a.b, N(1)));
        if (b.t === 'op' && b.o === '^' && eq(b.a, a)) return op('^', a, op('+', b.b, N(1)));
        if (a.t === 'neg') return neg(op('*', a.a, b)); if (b.t === 'neg') return neg(op('*', a, b.a)); break;
      case '/': if (isN(a, 0)) return N(0); if (isN(b, 1)) return a; if (eq(a, b)) return N(1);
        if (isN(a) && isN(b)) { const g = gcd(a.v, b.v); if (g > 1) return op('/', N(a.v / g), N(b.v / g)); } break;
      case '^': if (isN(b, 0)) return N(1); if (isN(b, 1)) return a; if (isN(a, 1)) return N(1); if (a.t === 'op' && a.o === '^' && isN(a.b) && isN(b)) return op('^', a.a, N(a.b.v * b.v)); break;
    }
    return { t: 'op', o: n.o, a, b };
  }
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); if (!Number.isInteger(a) || !Number.isInteger(b)) return 1; while (b) [a, b] = [b, a % b]; return a; };
  function D(n, x) {
    switch (n.t) {
      case 'n': case 'c': return N(0);
      case 'v': return N(n.n === x ? 1 : 0);
      case 'neg': return neg(D(n.a, x));
      case 'op': {
        const { a, b } = n, da = D(a, x), db = D(b, x);
        if (n.o === '+') return op('+', da, db); if (n.o === '-') return op('-', da, db);
        if (n.o === '*') return op('+', op('*', da, b), op('*', a, db));
        if (n.o === '/') return op('/', op('-', op('*', da, b), op('*', a, db)), op('^', b, N(2)));
        if (n.o === '^') {
          const bConst = !vars(b).has(x), aConst = !vars(a).has(x);
          if (bConst) return op('*', op('*', b, op('^', a, op('-', b, N(1)))), da);
          if (aConst) return op('*', op('*', n, fn('ln', a)), db);
          return op('*', n, op('+', op('*', db, fn('ln', a)), op('/', op('*', b, da), a)));
        }
      }
      // eslint-disable-next-line no-fallthrough
      case 'f': {
        const u = n.args[0], du = D(u, x), c = d => op('*', d, du);
        switch (n.n) {
          case 'sin': return c(fn('cos', u)); case 'cos': return c(neg(fn('sin', u)));
          case 'tan': return c(op('/', N(1), op('^', fn('cos', u), N(2)))); case 'cot': return c(neg(op('/', N(1), op('^', fn('sin', u), N(2)))));
          case 'sec': return c(op('*', fn('sec', u), fn('tan', u))); case 'csc': return c(neg(op('*', fn('csc', u), fn('cot', u))));
          case 'asin': return c(op('/', N(1), fn('sqrt', op('-', N(1), op('^', u, N(2))))));
          case 'acos': return c(neg(op('/', N(1), fn('sqrt', op('-', N(1), op('^', u, N(2)))))));
          case 'atan': return c(op('/', N(1), op('+', N(1), op('^', u, N(2)))));
          case 'sinh': return c(fn('cosh', u)); case 'cosh': return c(fn('sinh', u)); case 'tanh': return c(op('/', N(1), op('^', fn('cosh', u), N(2))));
          case 'exp': return c(fn('exp', u)); case 'ln': return c(op('/', N(1), u));
          case 'log10': return c(op('/', N(1), op('*', u, fn('ln', N(10))))); case 'log2': return c(op('/', N(1), op('*', u, fn('ln', N(2)))));
          case 'log': return n.args.length > 1 ? D(op('/', fn('ln', u), fn('ln', n.args[1])), x) : c(op('/', N(1), op('*', u, fn('ln', N(10)))));
          case 'sqrt': return c(op('/', N(1), op('*', N(2), fn('sqrt', u)))); case 'cbrt': return c(op('/', N(1), op('*', N(3), op('^', fn('cbrt', u), N(2)))));
          case 'abs': return c(fn('sign', u));
        }
        throw Error(`${n.n} için sembolik türev yok`);
      }
    }
    throw Error('Türev alınamadı');
  }
  const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
  function str(n, parent = 0, right = false, pop = '') {
    switch (n.t) {
      case 'n': { const v = n.v, s = Number.isInteger(v) ? String(v) : String(+v.toPrecision(10)); return v < 0 && parent ? `(${s})` : s; }
      case 'c': return n.n === 'pi' ? 'π' : n.n; case 'v': return n.n;
      case 'neg': { const s = '-' + str(n.a, 2.5); return parent >= 2 || (parent >= 1 && right) ? `(${s})` : s; }
      case 'f!': return '';
      case 'f': return n.n === 'fact' && n.args.length === 1 ? `${str(n.args[0], 4)}!` : `${n.n}(${n.args.map(a => str(a)).join(', ')})`;
      case 'op': {
        const p = PREC[n.o]; let s;
        if (n.o === '*' && isN(n.a) && (n.b.t === 'v' || (n.b.t === 'f' && n.b.n !== 'fact') || n.b.t === 'c' || (n.b.t === 'op' && n.b.o === '^'))) s = str(n.a, p, false, n.o) + str(n.b, p, true, n.o);
        else s = `${str(n.a, p, false, n.o)} ${n.o === '*' ? '·' : n.o} ${str(n.b, p, true, n.o)}`.replace(/ \^ /g, '^');
        return p < parent || (p === parent && right && (pop === '-' || pop === '/' || pop === '^')) || (n.o === '^' && parent === 3 && !right) ? `(${s})` : s;
      }
    }
    return '?';
  }
  function derivative(src, x, order = 1) { let a = typeof src === 'string' ? parse(src) : src; x = x || compile(a).variable; for (let i = 0; i < order; i++) a = simplify(D(a, x)); return { ast: a, text: str(a), x }; }

  /* ===================== 3) SAYISAL ANALİZ ===================== */
  function integrate(f, a, b, tol = 1e-10) {
    if (a === b) return 0;
    if (a > b) return -integrate(f, b, a, tol);
    if (!Number.isFinite(a) || !Number.isFinite(b)) { // sonsuz sınır: değişken dönüşümü
      if (Number.isFinite(a)) return integrate(t => f(a + t / (1 - t)) / (1 - t) ** 2, 0, 1 - 1e-12, tol);
      if (Number.isFinite(b)) return integrate(t => f(b - (1 - t) / t) / t ** 2, 1e-12, 1, tol);
      return integrate(t => f(t / (1 - t * t)) * (1 + t * t) / (1 - t * t) ** 2, -1 + 1e-12, 1 - 1e-12, tol);
    }
    const g = x => { const y = f(x); return Number.isFinite(y) ? y : f(x + (b - a) * 1e-10) || 0; };
    const simp = (a, b, fa, fm, fb) => (b - a) / 6 * (fa + 4 * fm + fb);
    let calls = 0;
    const rec = (a, b, fa, fm, fb, whole, eps, depth) => { const m = (a + b) / 2, lm = (a + m) / 2, rm = (m + b) / 2, flm = g(lm), frm = g(rm); calls += 2; const L = simp(a, m, fa, flm, fm), Rr = simp(m, b, fm, frm, fb); if (depth <= 0 || calls > 2e6 || Math.abs(L + Rr - whole) <= 15 * eps) return L + Rr + (L + Rr - whole) / 15; return rec(a, m, fa, flm, fm, L, eps / 2, depth - 1) + rec(m, b, fm, frm, fb, Rr, eps / 2, depth - 1); };
    // aralığı 16 parçaya böl (salınımlı işlevlerde güvenli)
    let s = 0; const K = 16, h = (b - a) / K;
    for (let i = 0; i < K; i++) { const x0 = a + i * h, x1 = x0 + h, m = (x0 + x1) / 2, f0 = g(x0), f1 = g(x1), fm = g(m); s += rec(x0, x1, f0, fm, f1, simp(x0, x1, f0, fm, f1), tol / K, 48); }
    return s;
  }
  function brent(f, a, b, tol = 1e-13) {
    let fa = f(a), fb = f(b); if (fa === 0) return a; if (fb === 0) return b; if (fa * fb > 0) return NaN;
    let c = a, fc = fa, d = b - a, e = d;
    for (let i = 0; i < 300; i++) {
      if (fb * fc > 0) { c = a; fc = fa; d = e = b - a; }
      if (Math.abs(fc) < Math.abs(fb)) { a = b; b = c; c = a; fa = fb; fb = fc; fc = fa; }
      const tol1 = 2 * Number.EPSILON * Math.abs(b) + tol / 2, xm = (c - b) / 2;
      if (Math.abs(xm) <= tol1 || fb === 0) return b;
      if (Math.abs(e) >= tol1 && Math.abs(fa) > Math.abs(fb)) {
        let p, q, r; const s = fb / fa;
        if (a === c) { p = 2 * xm * s; q = 1 - s; } else { q = fa / fc; r = fb / fc; p = s * (2 * xm * q * (q - r) - (b - a) * (r - 1)); q = (q - 1) * (r - 1) * (s - 1); }
        if (p > 0) q = -q; p = Math.abs(p);
        if (2 * p < Math.min(3 * xm * q - Math.abs(tol1 * q), Math.abs(e * q))) { e = d; d = p / q; } else { d = xm; e = d; }
      } else { d = xm; e = d; }
      a = b; fa = fb; b += Math.abs(d) > tol1 ? d : (xm > 0 ? tol1 : -tol1); fb = f(b);
    }
    return b;
  }
  function roots(f, a = -100, b = 100, n = 4000) {
    const out = [], h = (b - a) / n; let x0 = a, f0 = f(a);
    const add = r => { if (Number.isFinite(r) && !out.some(q => Math.abs(q - r) < 1e-7 * Math.max(1, Math.abs(r)))) out.push(r); };
    for (let i = 1; i <= n; i++) {
      const x1 = a + i * h, f1 = f(x1);
      if (Number.isFinite(f0) && Number.isFinite(f1)) {
        if (f0 === 0) add(x0);
        else if (f0 * f1 < 0) { const r = brent(f, x0, x1); if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(f0), Math.abs(f1))) add(r); }
        else if (i > 1) { // çift kök: |f| yerel minimumu sıfıra çok yakınsa
          const xm = x0 - h, fm = f(xm);
          if (Math.abs(f0) < Math.abs(fm) && Math.abs(f0) < Math.abs(f1)) { let lo = xm, hi = x1; for (let k = 0; k < 100; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2; else lo = m1; } const r = (lo + hi) / 2; if (Math.abs(f(r)) < 1e-9) add(r); }
        }
      }
      x0 = x1; f0 = f1;
    }
    if (f0 === 0) add(b);
    return out.sort((p, q) => p - q).map(r => Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : r);
  }
  function limit(f, x0) {
    const side = s => { if (!Number.isFinite(x0)) { const v = [1e3, 1e5, 1e7, 1e9].map(t => f(s * Math.sign(x0 || 1) * t)); return { v: v[3], diverge: Math.abs(v[3]) > 1e8 && Math.abs(v[3]) > Math.abs(v[2]) * 2 }; } const hs = [1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7], v = hs.map(h => f(x0 + s * h)); const last = v.at(-1), prev = v.at(-2); const diverge = Math.abs(last) > 1e5 && Math.abs(last) > Math.abs(prev) * 5; const R = 2 * v[5] - v[4]; return { v: Number.isFinite(R) && Math.abs(R - last) < 1e-4 * Math.max(1, Math.abs(last)) ? R : last, diverge, sign: Math.sign(last) }; };
    const L = side(-1), Rr = side(1);
    if (!Number.isFinite(x0)) return { value: L.diverge ? (L.v > 0 ? Infinity : -Infinity) : clean(L.v), left: L.v, right: L.v };
    if (L.diverge && Rr.diverge) return { value: L.sign === Rr.sign ? L.sign * Infinity : NaN, left: L.sign * Infinity, right: Rr.sign * Infinity, note: L.sign === Rr.sign ? '' : 'sağ ve sol limit farklı (±∞)' };
    if (Math.abs(L.v - Rr.v) > 1e-5 * Math.max(1, Math.abs(L.v))) return { value: NaN, left: clean(L.v), right: clean(Rr.v), note: 'sağ ve sol limit farklı → limit yok' };
    return { value: clean((L.v + Rr.v) / 2), left: clean(L.v), right: clean(Rr.v) };
  }
  const clean = v => { if (!Number.isFinite(v)) return v; const r = Math.round(v); if (Math.abs(v - r) < 1e-9 * Math.max(1, Math.abs(v))) return r; return +v.toPrecision(12); };
  function taylor(src, a = 0, order = 5) {
    let ast = typeof src === 'string' ? parse(src) : src; const x = compile(ast).variable, terms = [];
    for (let k = 0; k <= order; k++) { const ck = clean(evaluate(ast, { [x]: a }) / gamma(k + 1)); if (ck) terms.push({ k, c: ck }); ast = simplify(D(ast, x)); }
    const xa = a ? `(${x} ${a > 0 ? '-' : '+'} ${Math.abs(a)})` : x;
    const text = terms.map(({ k, c }, i) => { const s = k === 0 ? fmt(Math.abs(c)) : `${Math.abs(c) === 1 ? '' : fmt(Math.abs(c)) + '·'}${xa}${k > 1 ? '^' + k : ''}`; return (i ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : '') + s; }).join('') || '0';
    return { terms, text: text + ` + O(${xa}^${order + 1})` };
  }
  function rk4(f, x0, y0, x1, n = 1000) { const h = (x1 - x0) / n; let x = x0, y = y0; const pts = [[x, y]]; for (let i = 0; i < n; i++) { const k1 = f(x, y), k2 = f(x + h / 2, y + h * k1 / 2), k3 = f(x + h / 2, y + h * k2 / 2), k4 = f(x + h, y + h * k3); y += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); x += h; if (i % Math.ceil(n / 200) === 0) pts.push([x, y]); } pts.push([x1, y]); return { y, pts }; }
  const fmt = (v, d = 6) => { if (typeof v !== 'number') return String(v); if (!Number.isFinite(v)) return v > 0 ? '∞' : v < 0 ? '-∞' : 'tanımsız'; if (v !== 0 && (Math.abs(v) >= 1e9 || Math.abs(v) < 1e-4)) return v.toExponential(d - 1).replace(/\.?0+e/, 'e').replace('.', ',').replace(/e\+?/, '×10^'); const r = Math.abs(v) >= 1 ? +v.toFixed(d) : +v.toPrecision(d); const s = Math.abs(r) < 1e-6 && r !== 0 ? r.toExponential() : r.toString(); const [i, f = ''] = s.split('.'); return (Number(i) > 9999 || Number(i) < -9999 ? Number(i).toLocaleString('tr-TR') : i) + (f ? ',' + f : ''); };

  /* ===================== 4) MATRİS ===================== */
  const M = {
    parse(s) { const t = String(s).trim(); let A; try { A = JSON.parse(t.replace(/;/g, '],[').replace(/^\[?\[?/, '[[').replace(/\]?\]?$/, ']]')); } catch { A = t.split(/;|\n/).map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(Number)); } if (!A.length || A.some(r => r.length !== A[0].length || r.some(v => !Number.isFinite(+v)))) throw Error('Matris biçimi: [[1,2],[3,4]] ya da “1 2; 3 4”'); return A.map(r => r.map(Number)); },
    det(A) { const n = A.length; if (A.some(r => r.length !== n)) throw Error('Kare matris gerekli'); const B = A.map(r => [...r]); let d = 1; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(B[r][i]) > Math.abs(B[p][i])) p = r; if (Math.abs(B[p][i]) < 1e-14) return 0; if (p !== i) { [B[p], B[i]] = [B[i], B[p]]; d = -d; } d *= B[i][i]; for (let r = i + 1; r < n; r++) { const f = B[r][i] / B[i][i]; for (let c = i; c < n; c++) B[r][c] -= f * B[i][c]; } } return clean(d); },
    rref(A) { const B = A.map(r => [...r]), m = B.length, n = B[0].length; let lead = 0, rank = 0; for (let r = 0; r < m && lead < n; r++) { let i = r; while (Math.abs(B[i][lead]) < 1e-12) { i++; if (i === m) { i = r; lead++; if (lead === n) return { B, rank }; } } [B[i], B[r]] = [B[r], B[i]]; const lv = B[r][lead]; B[r] = B[r].map(v => v / lv); for (let k = 0; k < m; k++) if (k !== r) { const f = B[k][lead]; B[k] = B[k].map((v, j) => v - f * B[r][j]); } lead++; rank++; } return { B: B.map(r => r.map(clean)), rank }; },
    inv(A) { const n = A.length; if (Math.abs(M.det(A)) < 1e-14) throw Error('Matris tekil (determinant 0) → tersi yok'); const aug = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => +(i === j))]); return M.rref(aug).B.map(r => r.slice(n).map(clean)); },
    solve(A, b) { const n = A.length; const aug = A.map((r, i) => [...r, b[i]]); const { B, rank } = M.rref(aug); const rA = M.rref(A).rank; if (rank > rA) throw Error('Sistem tutarsız (çözüm yok)'); if (rA < A[0].length) throw Error(`Sonsuz çözüm var (rank ${rA} < ${A[0].length} bilinmeyen)`); return B.slice(0, A[0].length).map(r => clean(r[n === A[0].length ? n : A[0].length])); },
    mul(A, B) { if (A[0].length !== B.length) throw Error('Boyutlar uyuşmuyor'); return A.map(r => B[0].map((_, j) => clean(r.reduce((s, v, k) => s + v * B[k][j], 0)))); },
    T: A => A[0].map((_, j) => A.map(r => r[j])),
    eig(A) { // simetrikse Jacobi (kesin); değilse kaydırmalı QR (gerçek özdeğerler)
      const n = A.length; if (A.some(r => r.length !== n)) throw Error('Kare matris gerekli');
      const sym = A.every((r, i) => r.every((v, j) => Math.abs(v - A[j][i]) < 1e-12));
      if (n === 2) { const [[a, b], [c, d]] = A, tr = a + d, dt = a * d - b * c, disc = tr * tr / 4 - dt; return disc >= 0 ? [clean(tr / 2 + Math.sqrt(disc)), clean(tr / 2 - Math.sqrt(disc))] : [`${fmt(tr / 2)} ± ${fmt(Math.sqrt(-disc))}i`, '']; }
      let B = A.map(r => [...r]);
      if (sym) { for (let sweep = 0; sweep < 100; sweep++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += B[p][q] ** 2; if (off < 1e-22) break; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(B[p][q]) < 1e-15) continue; const th = (B[q][q] - B[p][p]) / (2 * B[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c; for (let k = 0; k < n; k++) { const bkp = B[k][p], bkq = B[k][q]; B[k][p] = c * bkp - s * bkq; B[k][q] = s * bkp + c * bkq; } for (let k = 0; k < n; k++) { const bpk = B[p][k], bqk = B[q][k]; B[p][k] = c * bpk - s * bqk; B[q][k] = s * bpk + c * bqk; } } } return B.map((r, i) => clean(r[i])).sort((x, y) => y - x); }
      for (let it = 0; it < 2000; it++) { const mu = B[n - 1][n - 1]; for (let i = 0; i < n; i++) B[i][i] -= mu; const Q = B.map(r => r.map(() => 0)), R = B.map(r => r.map(() => 0)); for (let j = 0; j < n; j++) { const v = B.map(r => r[j]); for (let i = 0; i < j; i++) { R[i][j] = Q.reduce((s, r, k) => s + r[i] * B[k][j], 0); for (let k = 0; k < n; k++) v[k] -= R[i][j] * Q[k][i]; } R[j][j] = Math.hypot(...v); for (let k = 0; k < n; k++) Q[k][j] = R[j][j] ? v[k] / R[j][j] : 0; } B = M.mul(R, Q); for (let i = 0; i < n; i++) B[i][i] += mu; }
      return B.map((r, i) => clean(r[i])).sort((x, y) => y - x);
    }
  };

  /* ===================== 5) İSTATİSTİK ===================== */
  function lgamma(x) { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; x -= 1; let a = c[0]; const t = x + g + 0.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); }
  function gamma(x) { if (Number.isInteger(x) && x > 0 && x < 171) { let r = 1; for (let i = 2; i < x; i++) r *= i; return r; } if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x)); return Math.exp(lgamma(x)); }
  function betacf(a, b, x) { const MAXIT = 300, EPS = 3e-16, FPMIN = 1e-300; let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; let h = d; for (let m = 1; m <= MAXIT; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c; aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < EPS) break; } return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  function gammainc(a, x) { if (x <= 0) return 0; if (x < a + 1) { let sum = 1 / a, del = sum, ap = a; for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; } return sum * Math.exp(-x + a * Math.log(x) - lgamma(a)); } let b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; } return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h; }
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); if (x > 6) return s; return s * gammainc(0.5, x * x); };
  const D_ = {
    normCdf: (z, mu = 0, sd = 1) => 0.5 * (1 + erf((z - mu) / (sd * Math.SQRT2))),
    normInv(p, mu = 0, sd = 1) { if (p <= 0) return -Infinity; if (p >= 1) return Infinity; const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239], b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1], c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416]; const pl = 0.02425; let q, r, x; if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); } else if (p <= 1 - pl) { q = p - 0.5; r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); } else { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); } const e = D_.normCdf(x) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2); x -= u / (1 + x * u / 2); return mu + sd * x; },
    tCdf: (t, df) => { const x = df / (df + t * t), p = 0.5 * ibeta(x, df / 2, 0.5); return t > 0 ? 1 - p : p; },
    tInv(p, df) { let lo = -1e3, hi = 1e3; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (D_.tCdf(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; },
    chi2Cdf: (x, k) => gammainc(k / 2, x / 2),
    fCdf: (f, d1, d2) => f <= 0 ? 0 : ibeta(d1 * f / (d1 * f + d2), d1 / 2, d2 / 2),
    binomPmf: (k, n, p) => comb(n, k) * p ** k * (1 - p) ** (n - k), poissonPmf: (k, l) => Math.exp(k * Math.log(l) - l - lgamma(k + 1))
  };
  const nums = s => Array.isArray(s) ? s.map(Number).filter(Number.isFinite) : String(s).replace(/(\d),(\d)/g, '$1.$2').split(/[\s;,|]+/).map(Number).filter(Number.isFinite);
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length, variance = a => { const m = mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1); };
  const quantile = (a, q) => { const s = [...a].sort((x, y) => x - y), pos = (s.length - 1) * q, lo = Math.floor(pos); return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (pos - lo); };
  const ranks = a => { const s = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = []; for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; const avg = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[s[k][1]] = avg; i = j + 1; } return r; };
  const p2 = (t, df) => 2 * (1 - D_.tCdf(Math.abs(t), df));
  const S = {
    describe(x) { x = nums(x); const n = x.length; if (n < 2) throw Error('En az 2 sayı gerekli'); const m = mean(x), sd = Math.sqrt(variance(x)), q1 = quantile(x, 0.25), q3 = quantile(x, 0.75), skew = x.reduce((s, v) => s + ((v - m) / sd) ** 3, 0) * n / ((n - 1) * (n - 2) || 1), kurt = x.reduce((s, v) => s + ((v - m) / sd) ** 4, 0) / n - 3, se = sd / Math.sqrt(n), tc = D_.tInv(0.975, n - 1); const modeMap = {}; x.forEach(v => modeMap[v] = (modeMap[v] || 0) + 1); const mx = Math.max(...Object.values(modeMap)); return { n, ortalama: m, medyan: quantile(x, 0.5), mod: mx > 1 ? Object.keys(modeMap).filter(k => modeMap[k] === mx).map(Number) : [], ss: sd, varyans: sd * sd, min: Math.min(...x), max: Math.max(...x), aciklik: Math.max(...x) - Math.min(...x), q1, q3, iqr: q3 - q1, carpiklik: skew, basiklik: kurt, se, ci95: [m - tc * se, m + tc * se], cv: sd / m * 100, aykiri: x.filter(v => v < q1 - 1.5 * (q3 - q1) || v > q3 + 1.5 * (q3 - q1)) }; },
    ttest1(x, mu0 = 0) { x = nums(x); const n = x.length, m = mean(x), se = Math.sqrt(variance(x) / n), t = (m - mu0) / se, df = n - 1, tc = D_.tInv(0.975, df); return { t, df, p: p2(t, df), ortalama: m, ci95: [m - tc * se, m + tc * se], d: (m - mu0) / Math.sqrt(variance(x)) }; },
    ttest2(x, y) { x = nums(x); y = nums(y); const n1 = x.length, n2 = y.length, v1 = variance(x), v2 = variance(y), se = Math.sqrt(v1 / n1 + v2 / n2), t = (mean(x) - mean(y)) / se, df = (v1 / n1 + v2 / n2) ** 2 / ((v1 / n1) ** 2 / (n1 - 1) + (v2 / n2) ** 2 / (n2 - 1)), sp = Math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2)), tc = D_.tInv(0.975, df), diff = mean(x) - mean(y); return { t, df, p: p2(t, df), m1: mean(x), m2: mean(y), fark: diff, ci95: [diff - tc * se, diff + tc * se], d: diff / sp, yontem: 'Welch t testi (eşit varyans varsayılmaz)' }; },
    paired(x, y) { x = nums(x); y = nums(y); if (x.length !== y.length) throw Error('Eşleştirilmiş testte iki grup aynı uzunlukta olmalı'); const r = S.ttest1(x.map((v, i) => v - y[i]), 0); return { ...r, fark: r.ortalama, yontem: 'Eşleştirilmiş t testi' }; },
    pearson(x, y) { x = nums(x); y = nums(y); if (x.length !== y.length) throw Error('İki dizi aynı uzunlukta olmalı'); const n = x.length, mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } const r = sxy / Math.sqrt(sxx * syy), t = r * Math.sqrt((n - 2) / (1 - r * r)), z = Math.atanh(r), se = 1 / Math.sqrt(n - 3); return { r, r2: r * r, t, df: n - 2, p: Math.abs(r) >= 1 ? 0 : p2(t, n - 2), n, ci95: n > 3 ? [Math.tanh(z - 1.96 * se), Math.tanh(z + 1.96 * se)] : null }; },
    spearman(x, y) { const r = S.pearson(ranks(nums(x)), ranks(nums(y))); return { ...r, rho: r.r, yontem: 'Spearman sıra korelasyonu' }; },
    regression(x, y) { x = nums(x); y = nums(y); const n = x.length, mx = mean(x), my = mean(y); let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; } const b = sxy / sxx, a = my - b * mx, res = y.map((v, i) => v - (a + b * x[i])), sse = res.reduce((s, v) => s + v * v, 0), sst = y.reduce((s, v) => s + (v - my) ** 2, 0), se = Math.sqrt(sse / (n - 2)), seb = se / Math.sqrt(sxx), t = b / seb; return { egim: b, kesisim: a, r2: 1 - sse / sst, t, p: p2(t, n - 2), seb, denklem: `y = ${fmt(a, 4)} ${b < 0 ? '-' : '+'} ${fmt(Math.abs(b), 4)}·x`, tahmin: v => a + b * v }; },
    chi2(table) { const R = table.length, C = table[0].length, rs = table.map(r => r.reduce((s, v) => s + v, 0)), cs = table[0].map((_, j) => table.reduce((s, r) => s + r[j], 0)), N0 = rs.reduce((s, v) => s + v, 0); let x2 = 0, minE = Infinity; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const e = rs[i] * cs[j] / N0; minE = Math.min(minE, e); x2 += (table[i][j] - e) ** 2 / e; } const df = (R - 1) * (C - 1); return { x2, df, p: 1 - D_.chi2Cdf(x2, df), cramerV: Math.sqrt(x2 / (N0 * Math.min(R - 1, C - 1))), uyari: minE < 5 ? 'Bazı beklenen değerler < 5; Fisher kesin testi daha uygun olabilir.' : '' }; },
    anova(groups) { const G = groups.map(nums).filter(g => g.length), all = G.flat(), gm = mean(all), k = G.length, n = all.length; const ssb = G.reduce((s, g) => s + g.length * (mean(g) - gm) ** 2, 0), ssw = G.reduce((s, g) => s + g.reduce((t, v) => t + (v - mean(g)) ** 2, 0), 0), df1 = k - 1, df2 = n - k, F = (ssb / df1) / (ssw / df2); return { F, df1, df2, p: 1 - D_.fCdf(F, df1, df2), eta2: ssb / (ssb + ssw), ortalamalar: G.map(mean) }; },
    propTest(k, n, p0 = 0.5) { const ph = k / n, z = (ph - p0) / Math.sqrt(p0 * (1 - p0) / n), se = Math.sqrt(ph * (1 - ph) / n); return { oran: ph, z, p: 2 * (1 - D_.normCdf(Math.abs(z))), ci95: [ph - 1.96 * se, ph + 1.96 * se] }; },
    sampleSize({ sd, E, p, conf = 0.95, power = 0, d = 0 }) { const z = D_.normInv(1 - (1 - conf) / 2); if (d && power) { const zb = D_.normInv(power); return { n: Math.ceil(2 * ((z + zb) / d) ** 2), aciklama: `iki grup, etki büyüklüğü d=${d}, güç %${power * 100}: grup başına` }; } if (p != null && E) return { n: Math.ceil(z * z * p * (1 - p) / E ** 2), aciklama: `oran tahmini (p=${p}, hata ±${E})` }; if (sd && E) return { n: Math.ceil((z * sd / E) ** 2), aciklama: `ortalama tahmini (σ=${sd}, hata ±${E})` }; throw Error('Örneklem için: ss ve hata payı, ya da oran ve hata payı, ya da etki büyüklüğü ve güç ver.'); }
  };

  /* ===================== 6) EKONOMİ / FİNANS ===================== */
  const F = {
    npv: (r, cf) => cf.reduce((s, c, t) => s + c / (1 + r) ** t, 0),
    irr(cf) { const f = r => F.npv(r, cf); let lo = -0.99, hi = 10; if (f(lo) * f(hi) > 0) { hi = 100; if (f(lo) * f(hi) > 0) return NaN; } return brent(f, lo, hi, 1e-12); },
    pmt: (r, n, pv) => r === 0 ? pv / n : pv * r / (1 - (1 + r) ** -n),
    fv: (r, n, pv, pmt = 0) => pv * (1 + r) ** n + (r ? pmt * ((1 + r) ** n - 1) / r : pmt * n),
    pv: (r, n, fv) => fv / (1 + r) ** n,
    cagr: (a, b, years) => (b / a) ** (1 / years) - 1,
    real: (nominal, infl) => (1 + nominal) / (1 + infl) - 1,
    breakeven: (fixed, price, varCost) => fixed / (price - varCost),
    elasticity: (q1, q2, p1, p2) => ((q2 - q1) / ((q1 + q2) / 2)) / ((p2 - p1) / ((p1 + p2) / 2)),
    loan(principal, annualRate, months) { const r = annualRate / 12, p = F.pmt(r, months, principal), total = p * months; return { taksit: p, toplam: total, faiz: total - principal }; }
  };

  /* ===================== 7) BİRİMLER (boyut denetimli) ===================== */
  // boyut: [m, kg, s, A, K, mol, cd]
  const U = {};
  const def = (names, k, dim, off = 0) => names.split(' ').forEach(n => { U[n] = { k, d: dim, off }; });
  const L = [1, 0, 0, 0, 0, 0, 0], Mm = [0, 1, 0, 0, 0, 0, 0], Tt = [0, 0, 1, 0, 0, 0, 0], I = [0, 0, 0, 1, 0, 0, 0], K = [0, 0, 0, 0, 1, 0, 0], MOL = [0, 0, 0, 0, 0, 1, 0], ONE = [0, 0, 0, 0, 0, 0, 0];
  const dm = (...p) => p.reduce((a, [d, e]) => a.map((v, i) => v + d[i] * e), [0, 0, 0, 0, 0, 0, 0]);
  def('m metre', 1, L); def('g gram', 1e-3, Mm); def('s sn saniye sec', 1, Tt); def('A amper', 1, I); def('K kelvin', 1, K); def('mol', 1, MOL); def('cd', 1, [0, 0, 0, 0, 0, 0, 1]);
  def('min dk dakika', 60, Tt); def('h sa saat hr', 3600, Tt); def('d gün gun day', 86400, Tt); def('hafta wk', 604800, Tt); def('yıl yil yr', 31557600, Tt);
  def('in inç inc', 0.0254, L); def('ft feet', 0.3048, L); def('yd', 0.9144, L); def('mi mil', 1609.344, L); def('nmi', 1852, L); def('Å', 1e-10, L); def('au AU', 1.495978707e11, L); def('ly ışıkyılı', 9.4607304725808e15, L); def('pc', 3.0856775814913673e16, L);
  def('t ton', 1000, Mm); def('lb pound', 0.45359237, Mm); def('oz ons', 0.028349523125, Mm); def('u Da', 1.66053906660e-27, Mm);
  def('ha hektar', 1e4, dm([L, 2])); def('dönüm donum', 1000, dm([L, 2])); def('acre', 4046.8564224, dm([L, 2]));
  def('L l litre', 1e-3, dm([L, 3])); def('gal galon', 3.785411784e-3, dm([L, 3])); def('cc', 1e-6, dm([L, 3]));
  def('N newton', 1, dm([Mm, 1], [L, 1], [Tt, -2])); def('kgf', 9.80665, dm([Mm, 1], [L, 1], [Tt, -2])); def('lbf', 4.4482216152605, dm([Mm, 1], [L, 1], [Tt, -2]));
  def('J joule', 1, dm([Mm, 1], [L, 2], [Tt, -2])); def('cal kalori', 4.184, dm([Mm, 1], [L, 2], [Tt, -2])); def('Cal', 4184, dm([Mm, 1], [L, 2], [Tt, -2])); def('eV', 1.602176634e-19, dm([Mm, 1], [L, 2], [Tt, -2])); def('Wh', 3600, dm([Mm, 1], [L, 2], [Tt, -2])); def('BTU', 1055.05585262, dm([Mm, 1], [L, 2], [Tt, -2]));
  def('W watt', 1, dm([Mm, 1], [L, 2], [Tt, -3])); def('hp HP beygir', 745.69987158227, dm([Mm, 1], [L, 2], [Tt, -3])); def('PS', 735.49875, dm([Mm, 1], [L, 2], [Tt, -3]));
  def('Pa pascal', 1, dm([Mm, 1], [L, -1], [Tt, -2])); def('bar', 1e5, dm([Mm, 1], [L, -1], [Tt, -2])); def('atm', 101325, dm([Mm, 1], [L, -1], [Tt, -2])); def('psi', 6894.757293168, dm([Mm, 1], [L, -1], [Tt, -2])); def('mmHg torr', 133.322387415, dm([Mm, 1], [L, -1], [Tt, -2]));
  def('Hz', 1, dm([Tt, -1])); def('rpm', 1 / 60, dm([Tt, -1])); def('C coulomb', 1, dm([I, 1], [Tt, 1])); def('V volt', 1, dm([Mm, 1], [L, 2], [Tt, -3], [I, -1])); def('Ω ohm', 1, dm([Mm, 1], [L, 2], [Tt, -3], [I, -2])); def('F farad', 1, dm([Mm, -1], [L, -2], [Tt, 4], [I, 2])); def('T tesla', 1, dm([Mm, 1], [Tt, -2], [I, -1])); def('Ah', 3600, dm([I, 1], [Tt, 1]));
  def('M molar', 1000, dm([MOL, 1], [L, -3])); def('rad', 1, ONE); def('deg derece °', Math.PI / 180, ONE); def('%', 0.01, ONE); def('kn knot', 1852 / 3600, dm([L, 1], [Tt, -1])); def('kmh', 1 / 3.6, dm([L, 1], [Tt, -1]));
  def('°C degC santigrat C°', 1, K, 273.15); def('°F degF F°', 5 / 9, K, 459.67 * 5 / 9);
  const PFX = { Y: 1e24, Z: 1e21, E: 1e18, P: 1e15, T: 1e12, G: 1e9, M: 1e6, k: 1e3, h: 1e2, da: 10, d: 0.1, c: 0.01, m: 1e-3, µ: 1e-6, u: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 };
  function unitOf(tok) {
    const mpow = tok.match(/^(.+?)(?:\^?(-?\d+)|([²³]))$/); let base = tok, e = 1;
    if (mpow && !U[tok]) { base = mpow[1]; e = mpow[2] ? +mpow[2] : mpow[3] === '²' ? 2 : 3; }
    let u = U[base];
    if (!u) for (const [p, f] of Object.entries(PFX).sort((a, b) => b[0].length - a[0].length)) if (base.startsWith(p) && U[base.slice(p.length)] && !U[base.slice(p.length)].off) { const b = U[base.slice(p.length)]; u = { k: b.k * f, d: b.d, off: 0 }; break; }
    if (!u) throw Error(`Bilinmeyen birim: “${tok}”`);
    return { k: u.k ** e, d: u.d.map(v => v * e), off: e === 1 ? u.off : 0, temp: !!u.off || (u === U.K && e === 1) };
  }
  function unitExpr(s) {
    s = String(s).trim().replace(/km\/sa|km\/h/gi, 'kmh').replace(/\s*\*\s*|·/g, ' ').replace(/\s+/g, ' ');
    let k = 1, d = [0, 0, 0, 0, 0, 0, 0], off = 0, temp = false, sign = 1, count = 0;
    for (const part of s.split(/(\/)/)) {
      if (part === '/') { sign = -1; continue; }
      for (const tok of part.trim().split(' ').filter(Boolean)) { const u = unitOf(tok); count++; k *= u.k ** sign; d = d.map((v, i) => v + u.d[i] * sign); if (count === 1 && sign === 1) { off = u.off; temp = u.temp; } }
    }
    return { k, d, off: count === 1 ? off : 0, temp: count === 1 && temp };
  }
  const DIMNAME = { '1,0,0,0,0,0,0': 'uzunluk', '0,1,0,0,0,0,0': 'kütle', '0,0,1,0,0,0,0': 'zaman', '2,0,0,0,0,0,0': 'alan', '3,0,0,0,0,0,0': 'hacim', '1,0,-1,0,0,0,0': 'hız', '1,0,-2,0,0,0,0': 'ivme', '1,1,-2,0,0,0,0': 'kuvvet', '2,1,-2,0,0,0,0': 'enerji', '2,1,-3,0,0,0,0': 'güç', '-1,1,-2,0,0,0,0': 'basınç', '0,0,0,0,1,0,0': 'sıcaklık' };
  function convert(value, from, to) {
    const A = unitExpr(from), B = unitExpr(to);
    if (A.d.some((v, i) => Math.abs(v - B.d[i]) > 1e-9)) throw Error(`Boyutlar uyuşmuyor: ${from} (${DIMNAME[A.d.join()] || A.d.join(',')}) ↔ ${to} (${DIMNAME[B.d.join()] || B.d.join(',')})`);
    if (A.temp || B.temp) { const kelvin = (value + (A.temp ? A.off / A.k : 0)) * A.k; return kelvin / B.k - (B.temp ? B.off / B.k : 0); }
    return value * A.k / B.k;
  }

  /* ===================== 8) KİMYA ===================== */
  const EL = 'H 1.008|He 4.0026|Li 6.94|Be 9.0122|B 10.81|C 12.011|N 14.007|O 15.999|F 18.998|Ne 20.180|Na 22.990|Mg 24.305|Al 26.982|Si 28.085|P 30.974|S 32.06|Cl 35.45|Ar 39.948|K 39.098|Ca 40.078|Sc 44.956|Ti 47.867|V 50.942|Cr 51.996|Mn 54.938|Fe 55.845|Co 58.933|Ni 58.693|Cu 63.546|Zn 65.38|Ga 69.723|Ge 72.630|As 74.922|Se 78.971|Br 79.904|Kr 83.798|Rb 85.468|Sr 87.62|Y 88.906|Zr 91.224|Nb 92.906|Mo 95.95|Tc 98|Ru 101.07|Rh 102.91|Pd 106.42|Ag 107.87|Cd 112.41|In 114.82|Sn 118.71|Sb 121.76|Te 127.60|I 126.90|Xe 131.29|Cs 132.91|Ba 137.33|La 138.91|Ce 140.12|Pr 140.91|Nd 144.24|Pm 145|Sm 150.36|Eu 151.96|Gd 157.25|Tb 158.93|Dy 162.50|Ho 164.93|Er 167.26|Tm 168.93|Yb 173.05|Lu 174.97|Hf 178.49|Ta 180.95|W 183.84|Re 186.21|Os 190.23|Ir 192.22|Pt 195.08|Au 196.97|Hg 200.59|Tl 204.38|Pb 207.2|Bi 208.98|Po 209|At 210|Rn 222|Fr 223|Ra 226|Ac 227|Th 232.04|Pa 231.04|U 238.03|Np 237|Pu 244|Am 243|Cm 247|Bk 247|Cf 251|Es 252|Fm 257|Md 258|No 259|Lr 266|Rf 267|Db 268|Sg 269|Bh 270|Hs 277|Mt 278|Ds 281|Rg 282|Cn 285|Nh 286|Fl 289|Mc 290|Lv 293|Ts 294|Og 294'.split('|').map((x, i) => { const [s, m] = x.split(' '); return { s, m: +m, z: i + 1 }; });
  const ELM = Object.fromEntries(EL.map(e => [e.s, e]));
  const TRNAME = { hidrojen: 'H', helyum: 'He', lityum: 'Li', karbon: 'C', azot: 'N', nitrojen: 'N', oksijen: 'O', flor: 'F', neon: 'Ne', sodyum: 'Na', magnezyum: 'Mg', alüminyum: 'Al', silisyum: 'Si', fosfor: 'P', kükürt: 'S', klor: 'Cl', argon: 'Ar', potasyum: 'K', kalsiyum: 'Ca', demir: 'Fe', bakır: 'Cu', çinko: 'Zn', gümüş: 'Ag', altın: 'Au', cıva: 'Hg', kurşun: 'Pb', uranyum: 'U', iyot: 'I', brom: 'Br', nikel: 'Ni', kalay: 'Sn', platin: 'Pt', titanyum: 'Ti', krom: 'Cr', mangan: 'Mn', kobalt: 'Co', baryum: 'Ba', lityum2: 'Li' };
  const COMMON = { su: 'H2O', 'karbondioksit': 'CO2', 'tuz': 'NaCl', 'sofra tuzu': 'NaCl', 'glikoz': 'C6H12O6', 'etanol': 'C2H5OH', 'amonyak': 'NH3', 'metan': 'CH4', 'sülfürik asit': 'H2SO4', 'hidroklorik asit': 'HCl', 'nitrik asit': 'HNO3', 'sodyum hidroksit': 'NaOH', 'kireç taşı': 'CaCO3', 'kalsiyum karbonat': 'CaCO3', 'sakkaroz': 'C12H22O11', 'şeker': 'C12H22O11', 'aspirin': 'C9H8O4', 'kafein': 'C8H10N4O2', 'oksijen': 'O2', 'azot': 'N2', 'ozon': 'O3', 'hidrojen peroksit': 'H2O2' };
  function formulaCount(f) {
    f = String(f).trim(); if (COMMON[f.toLocaleLowerCase('tr-TR')]) f = COMMON[f.toLocaleLowerCase('tr-TR')];
    const parts = f.replace(/\s/g, '').split(/[·•*.](?=\d*[A-Z(\[])/);
    const total = {};
    for (const part0 of parts) {
      const mm = part0.match(/^(\d+)(.*)$/), mult = mm ? +mm[1] : 1, part = mm ? mm[2] : part0;
      const stack = [{}]; let i = 0;
      while (i < part.length) {
        const ch = part[i];
        if (ch === '(' || ch === '[') { stack.push({}); i++; continue; }
        if (ch === ')' || ch === ']') { i++; let n = ''; while (/\d/.test(part[i] || '')) n += part[i++]; const g = stack.pop(), k = n ? +n : 1; if (!stack.length) throw Error('Parantez hatası'); for (const [e, c] of Object.entries(g)) stack.at(-1)[e] = (stack.at(-1)[e] || 0) + c * k; continue; }
        const m = part.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
        if (m) { if (!ELM[m[1]]) throw Error(`Bilinmeyen element: ${m[1]}`); stack.at(-1)[m[1]] = (stack.at(-1)[m[1]] || 0) + (m[2] ? +m[2] : 1); i += m[0].length; continue; }
        if (/[+\-\d^]/.test(ch) && i > 0) { i++; continue; } // yük (Fe3+, SO4^2-) yok sayılır
        throw Error(`Formül okunamadı: “${f}” (${ch})`);
      }
      if (stack.length !== 1) throw Error('Parantez kapanmadı');
      for (const [e, c] of Object.entries(stack[0])) total[e] = (total[e] || 0) + c * mult;
    }
    return { counts: total, formula: f };
  }
  function molarMass(f) { const { counts, formula } = formulaCount(f); let M0 = 0; const parts = []; for (const [e, c] of Object.entries(counts)) { const m = ELM[e].m * c; M0 += m; parts.push({ e, c, m }); } return { M: M0, formula, parts: parts.map(p => ({ ...p, pct: p.m / M0 * 100 })) }; }
  // rasyonel (BigInt) kesirli Gauss ile denkleştirme
  const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; return [n / g, d / g]; };
  const qsub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), qmul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), qdiv = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
  function balance(eqn) {
    const [lhs, rhs] = String(eqn).replace(/→|⟶|=>|->|=/g, '→').split('→').map(s => s && s.split(/\s\+\s|\s*\+\s*(?=[A-Z(\[\d])/).map(x => x.trim().replace(/^\d+\s*(?=[A-Z(\[])/, '')).filter(Boolean));
    if (!lhs?.length || !rhs?.length) throw Error('Biçim: “Fe + O2 -> Fe2O3”');
    const species = [...lhs, ...rhs], counts = species.map(s => formulaCount(s).counts), els = [...new Set(counts.flatMap(c => Object.keys(c)))];
    const A = els.map(e => species.map((_, j) => [BigInt((counts[j][e] || 0) * (j < lhs.length ? 1 : -1)), 1n]));
    const m = A.length, n = species.length; let r = 0; const piv = [];
    for (let c = 0; c < n && r < m; c++) { let p = r; while (p < m && A[p][c][0] === 0n) p++; if (p === m) continue; [A[p], A[r]] = [A[r], A[p]]; const pv = A[r][c]; A[r] = A[r].map(v => qdiv(v, pv)); for (let i = 0; i < m; i++) if (i !== r && A[i][c][0] !== 0n) { const f = A[i][c]; A[i] = A[i].map((v, j) => qsub(v, qmul(f, A[r][j]))); } piv.push(c); r++; }
    const free = [...Array(n).keys()].filter(c => !piv.includes(c));
    if (free.length !== 1) throw Error(free.length ? 'Tepkime tek şekilde denkleştirilemiyor (birden çok bağımsız çözüm)' : 'Denkleştirilemedi (atomlar korunmuyor; formülleri kontrol et)');
    const fr = free[0], x = Array(n).fill(null); x[fr] = [1n, 1n]; piv.forEach((c, i) => { x[c] = Q(-A[i][fr][0], A[i][fr][1]); });
    const lcm = x.reduce((l, q) => l * q[1] / bgcd(l, q[1]), 1n); let ints = x.map(q => q[0] * (lcm / q[1])); const g = ints.reduce((a, b) => bgcd(a, b)); ints = ints.map(v => v / g);
    if (ints.some(v => v < 0n)) ints = ints.map(v => -v); if (ints.some(v => v <= 0n)) throw Error('Denkleştirilemedi (tepkime yönü/ürünler hatalı olabilir)');
    const co = ints.map(Number), side = (arr, off) => arr.map((s, i) => (co[i + off] > 1 ? co[i + off] + ' ' : '') + s).join(' + ');
    return { coefs: co, text: `${side(lhs, 0)} → ${side(rhs, lhs.length)}`, species };
  }
  const Ch = {
    pHStrong: (c, base = false) => { const p = -Math.log10(c); return base ? 14 - p : p; },
    pHWeak(c, Ka, base = false) { const x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2, p = -Math.log10(x); return { pH: base ? 14 - p : p, iyonlasma: x / c * 100 }; },
    dilution: ({ c1, v1, c2, v2 }) => (c1 == null ? c2 * v2 / v1 : v1 == null ? c2 * v2 / c1 : c2 == null ? c1 * v1 / v2 : c1 * v1 / c2),
    idealGas({ P, V, n, T }) { const R = 0.082057366; if (P == null) return { P: n * R * T / V, birim: 'atm' }; if (V == null) return { V: n * R * T / P, birim: 'L' }; if (n == null) return { n: P * V / (R * T), birim: 'mol' }; return { T: P * V / (n * R), birim: 'K' }; }
  };

  /* ===================== 9) BİYOLOJİ ===================== */
  const CODON = (() => { const b = 'UCAG', aa = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', T0 = {}; let i = 0; for (const x of b) for (const y of b) for (const z of b) T0[x + y + z] = aa[i++]; return T0; })();
  const AA3 = { A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val', '*': 'DUR' };
  const AAMASS = { A: 71.0788, R: 156.1875, N: 114.1038, D: 115.0886, C: 103.1388, E: 129.1155, Q: 128.1307, G: 57.0519, H: 137.1411, I: 113.1594, L: 113.1594, K: 128.1741, M: 131.1926, F: 147.1766, P: 97.1167, S: 87.0782, T: 101.1051, W: 186.2132, Y: 163.1760, V: 99.1326 };
  const seqClean = s => String(s).toUpperCase().replace(/[^ACGTUN]/g, '');
  const B = {
    revcomp: s => seqClean(s).split('').reverse().map(c => ({ A: 'T', T: 'A', G: 'C', C: 'G', U: 'A', N: 'N' })[c]).join(''),
    gc: s => { s = seqClean(s); return (s.match(/[GC]/g) || []).length / s.length * 100; },
    transcribe: s => seqClean(s).replace(/T/g, 'U'),
    translate(s, frame = 0) { const r = seqClean(s).replace(/T/g, 'U'); let p = ''; for (let i = frame; i + 3 <= r.length; i += 3) p += CODON[r.slice(i, i + 3)] || 'X'; return p; },
    orf(s) { const p = B.translate(s), m = p.match(/M[^*]*\*/g) || []; return m.sort((a, b) => b.length - a.length)[0] || ''; },
    tm(s) { s = seqClean(s); const gc = (s.match(/[GC]/g) || []).length, at = s.length - gc; return s.length < 14 ? 2 * at + 4 * gc : 64.9 + 41 * (gc - 16.4) / s.length; },
    protMass: p => [...String(p).replace(/[^A-Z]/g, '')].reduce((s, a) => s + (AAMASS[a] || 0), 18.015),
    hardyWeinberg(q2) { const q = Math.sqrt(q2), p = 1 - q; return { p, q, p2: p * p, pq2: 2 * p * q, q2 }; },
    expGrowth: (N0, r, t) => N0 * Math.exp(r * t), doubling: r => Math.LN2 / r,
    logistic: (N0, r, Kc, t) => Kc / (1 + (Kc - N0) / N0 * Math.exp(-r * t)),
    CODON, AA3
  };

  /* ===================== 10) MÜHENDİSLİK / MİMARİ ===================== */
  const MAT = { çelik: 200e9, celik: 200e9, s235: 200e9, s355: 200e9, beton: 30e9, c25: 30e9, c30: 32e9, ahşap: 11e9, ahsap: 11e9, kereste: 11e9, alüminyum: 69e9, aluminyum: 69e9, bakır: 117e9, cam: 70e9 };
  const YIELD = { çelik: 235e6, celik: 235e6, s235: 235e6, s355: 355e6, ahşap: 24e6, ahsap: 24e6, alüminyum: 95e6, aluminyum: 95e6 };
  const E_ = {
    beam({ L: Ln, w = 0, P = 0, type = 'basit', b, h, I: In, E = 'çelik' }) {
      const Ev = typeof E === 'number' ? E : MAT[String(E).toLocaleLowerCase('tr-TR')] || 200e9, Iv = In || (b && h ? b * h ** 3 / 12 : null), Sv = b && h ? b * h * h / 6 : (Iv && h ? Iv / (h / 2) : null);
      let M0, V, d;
      if (type === 'konsol') { M0 = w * Ln * Ln / 2 + P * Ln; V = w * Ln + P; d = Iv ? w * Ln ** 4 / (8 * Ev * Iv) + P * Ln ** 3 / (3 * Ev * Iv) : null; }
      else { M0 = w * Ln * Ln / 8 + P * Ln / 4; V = w * Ln / 2 + P / 2; d = Iv ? 5 * w * Ln ** 4 / (384 * Ev * Iv) + P * Ln ** 3 / (48 * Ev * Iv) : null; }
      const sigma = Sv ? M0 / Sv : null, lim = Ln / (type === 'konsol' ? 125 : 250), fy = YIELD[String(E).toLocaleLowerCase('tr-TR')];
      return { M: M0, V, sehim: d, sinir: lim, uygun: d == null ? null : d <= lim, gerilme: sigma, akma: fy || null, gerilmeUygun: sigma && fy ? sigma <= fy / 1.5 : null, I: Iv, E: Ev };
    },
    stairs(H, run = null) { let n = Math.max(2, Math.round(H / 0.172)); let h = H / n; const b = 0.63 - 2 * h; return { basamak: n, riht: h, genislik: b, toplamUzunluk: run || (n - 1) * b, egim: Math.atan(h / b) * 180 / Math.PI, blondel: 2 * h + b, rahat: h >= 0.15 && h <= 0.18 && b >= 0.26 && b <= 0.32 }; },
    concrete(Lx, Wy, t, cls = 'C25') { const V = Lx * Wy * t, MIX = { C20: [300, 0.5, 0.85, 180], C25: [350, 0.47, 0.82, 175], C30: [400, 0.45, 0.78, 175] }[cls.toUpperCase()] || [350, 0.47, 0.82, 175]; return { hacim: V, cimentoKg: V * MIX[0], torba50: Math.ceil(V * MIX[0] / 50), kum: V * MIX[1], cakil: V * MIX[2], su: V * MIX[3], sinif: cls.toUpperCase() }; },
    paint({ L: Lx, W: Wy, H: Hh, openings = 0, coats = 2, cover = 10, ceiling = false }) { const A = 2 * (Lx + Wy) * Hh - openings + (ceiling ? Lx * Wy : 0); return { alan: A, litre: A * coats / cover, kat: coats }; },
    tile({ L: Lx, W: Wy, tw, th, waste = 0.1 }) { const A = Lx * Wy, one = tw * th; return { alan: A, adet: Math.ceil(A / one * (1 + waste)), kutuM2: A * (1 + waste) }; },
    slope: (rise, runv) => ({ derece: Math.atan(rise / runv) * 180 / Math.PI, yuzde: rise / runv * 100, oran: `1:${fmt(runv / rise, 3)}` }),
    MAT
  };

  const API = { parse, evaluate, compile, derivative, simplify, str, integrate, brent, roots, limit, taylor, rk4, fmt, clean, M, S, D: D_, F, convert, unitExpr, molarMass, formulaCount, balance, Ch, B, E: E_, EL, TRNAME, COMMON, gamma, lgamma, erf, nums, CONST };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SB = API;
})(typeof window !== 'undefined' ? window : globalThis);
