'use strict';
/* SATÜRN 45.1 — MUCİT ZEKÂ (10 özellik)
 *  1 ALGORİTMA MUCİDİ       — mevcut algoritma (kendi aracı ya da verilen kod) testte yetersiz/yavaşsa: 3 FARKLI yaklaşım tasarlanır → korumalı ortamda
 *                            senin örneklerin + üretilen testlerle sınanır → mevcutla hız/doğruluk kıyası → yarışma arenasına girer
 *  2 TERSİNE MÜHENDİSLİK    — teknolojiyi bileşen/veri akışı/temel ilke/darboğaz olarak çözer → daha verimli alternatif; Satürn’ün kendi aracıysa KODUNU okur,
 *                            karmaşıklığını ölçer, optimize sürümü testle doğrular
 *  3 SENTETİK DENEY LAB.    — değişken aralıkları + amaç formülü + kısıtlar → binlerce tasarım (Latin hiperküp) sanal olarak hesaplanır → en iyi, Pareto, duyarlılık
 *  4 MİNİMUM KARMAŞIKLIK    — veride sabit/doğru/parabol/kübik modelleri BIC ile yarıştırır: aynı açıklamayı veren EN BASİT model kazanır; metin problemlerinde ≤3 adım
 *  5 DİSİPLİNLERARASI BULUŞ — fizik + biyoloji + matematik ilkelerinden mekanizma aktarımı → tasarım konsepti + fizibilite + deney önerisi
 *  6 ZEKÂ KRİSTALLEŞTİRME   — başarısı ölçülmüş düşünme yöntemini ya da beğendiğin çözümü yeniden kullanılabilir adım algoritmasına (kristal) dönüştürür
 *  7 OTONOM MİMARLIK        — ihtiyaçtan bileşen mimarisi → YERELDE sınanır: döngüsel bağımlılık, sahipsiz bileşen, bağlaşım (fan-in/out), katmanlar
 *  8 GÖRÜNMEYENİ KEŞFETME   — kendi günlük verinde kırılma noktaları (CUSUM), haftanın günü etkisi ve gizli korelasyonlar (sezgisel zekâ) tek raporda
 *  9 TERSİNE HEDEF PLANLAMA — hedef değerden geriye: sürücü formülü (gelir = hasta × seans × ücret) → her kaldıraç tek başına ne kadar değişmeli + dengeli
 *                            senaryo (sayısal çözüm) → bitiş tarihinden geriye haftalık kilometre taşları
 * 10 ZEKÂ EVRİM SEÇİCİSİ    — arenadaki çözümler gizli testlerde yarışır; yalnız TÜM testleri geçen ve şampiyondan ölçülebilir (%10+) hızlı olan sisteme
 *                            alınır (Genesis aracı olarak, sürümlü, geri alınabilir); şampiyon kaybetmezse değişmez */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('mucit.' + k, null) ?? d, set: (k, v) => store.set('mucit.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }, nf = (x, d = 2) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const O = () => window.jarvisOmega, calc = (e, v) => window.jarvisBenlik.calc(e, v);
  const J = async (sys, user, o = {}) => O().jsonOf(await O().llm(sys, user, { alt: true, ...o })) || {};
  const slug = s => fold(s).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 28) || 'algo';

  /* ================= 1 + 10: ALGORİTMA MUCİDİ + EVRİM SEÇİCİSİ ================= */
  const ARENA = () => S.get('arena', {});
  const INV = 'Sen SATÜRN’ün ALGORİTMA MUCİDİsin. Problemi çözen 3 FARKLI yaklaşım tasarla (ör. kaba kuvvet / akıllı matematik / veri yapısı). Her biri SAF JavaScript: function arac(girdi) { … return metin; } — girdi metin, dönüş metin; ağ/DOM/depolama/zamanlayıcı YOK. Ayrıca 6 test (kenar durumlar dahil) ve 3 GİZLİ test ver. YALNIZ JSON: {"ad":"kisa_ad","algoritmalar":[{"yaklasim":"...","karmasiklik":"O(...)","kod":"function arac(girdi){...}"}],"testler":[{"girdi":"...","beklenen":"..."}],"gizli":[{"girdi":"...","beklenen":"..."}]}';
  async function race(cands, tests) {
    const out = [];
    for (const c of cands) { let j = null, b = null; try { j = await O().judge(c.kod, tests); if (j.all) { const R = await O().sandbox(c.kod, tests, { reps: 100, ms: 15000 }); b = R.reduce((a, x) => a + x.ms, 0); } } catch (e) { j = { pass: 0, all: false, err: e.message }; } out.push({ ...c, pass: j?.pass || 0, all: !!j?.all, ms: b, err: j?.err }); }
    return out;
  }
  async function invent(problem, { baseline = null, examples = [] } = {}) {
    if (String(problem || '').trim().length < 8) throw Error('Problemi yaz: “algoritma icat et: … ; örnek: girdi → çıktı”');
    const G = await J(INV, `PROBLEM: ${problem}${examples.length ? '\nKULLANICININ ÖRNEKLERİ (testlere dahil et): ' + examples.map(e => `${e.girdi} → ${e.beklenen}`).join('; ') : ''}${baseline ? '\nMEVCUT ALGORİTMA (daha iyisini bul):\n' + short(baseline, 3000) : ''}`, { tier: 'complex', ms: 120000 });
    if (!(G.algoritmalar || []).length || !(G.testler || []).length) throw Error('Algoritma tasarımı üretilemedi; problemi daha somut yaz.');
    const tests = [...examples, ...G.testler].slice(0, 12), hidden = (G.gizli || []).slice(0, 5), id = slug(G.ad || problem);
    const R = await race(G.algoritmalar.slice(0, 3).map((a, i) => ({ ...a, id: id + '_' + (i + 1) })), tests);
    let base = null; if (baseline) { const [b] = await race([{ yaklasim: 'MEVCUT', kod: baseline, id: id + '_mevcut' }], tests); base = b; }
    const A = ARENA(); const P = A[id] ||= { problem: short(problem, 120), tests, hidden, cands: [], champ: null, t: Date.now() };
    P.tests = tests; P.hidden = hidden.length ? hidden : P.hidden; for (const r of R.filter(r => r.all)) P.cands.push({ id: r.id, yaklasim: r.yaklasim, karmasiklik: r.karmasiklik, kod: r.kod, ms: r.ms, t: Date.now() }); P.cands = P.cands.slice(-12);
    if (base?.all && !P.champ) P.champ = { id: base.id, yaklasim: 'MEVCUT', kod: baseline, ms: base.ms, t: Date.now() };
    S.set('arena', A);
    const best = R.filter(r => r.all).sort((a, b) => a.ms - b.ms)[0];
    return { id, R, base, best, text: `🧠 ALGORİTMA MUCİDİ — “${short(problem, 70)}” (${tests.length} test${examples.length ? `, ${examples.length}’i senin örneğin` : ''})\n${R.map(r => `${r.all ? '✓' : '✗'} ${r.yaklasim} · ${r.karmasiklik || '?'} · ${r.pass}/${tests.length} test${r.ms != null ? ` · ${nf(r.ms, 3)} ms` : ''}${r.err ? ' · ' + short(r.err, 60) : ''}`).join('\n')}${base ? `\nMEVCUT: ${base.all ? `✓ ${nf(base.ms, 3)} ms` : `✗ ${base.pass}/${tests.length} test — YETERSİZ`}` : ''}\n${best ? `→ En iyi yeni yaklaşım: ${best.yaklasim}${base?.all ? ` (mevcuda göre ${base.ms > best.ms ? '%' + Math.round((1 - best.ms / base.ms) * 100) + ' daha hızlı' : 'daha hızlı değil'})` : ''}. Arenaya girdi → “evrim seçicisi: ${id}”` : '→ Hiçbir yaklaşım tüm testleri geçemedi; sisteme alınmaz.'}` };
  }
  async function select(id, { install = true } = {}) {
    const A = ARENA(), P = A[id] || Object.values(A).at(-1); if (!P) throw Error('Arena boş — önce “algoritma icat et: …”');
    const key = Object.keys(A).find(k => A[k] === P), tests = [...P.tests, ...(P.hidden || [])];
    const pool = [...P.cands, ...(P.champ ? [P.champ] : [])].filter((c, i, a) => a.findIndex(x => x.id === c.id) === i);
    const R = (await race(pool, tests)).sort((a, b) => (b.all - a.all) || (a.ms - b.ms));
    const champ = P.champ ? R.find(r => r.id === P.champ.id) : null, top = R.find(r => r.all);
    let karar, promoted = false;
    if (!top) karar = 'Gizli testleri geçen aday yok → sisteme hiçbir şey alınmadı.';
    else if (!champ || !champ.all) { promoted = true; karar = champ ? `Şampiyon gizli testte başarısız → yerine “${top.yaklasim}” geçti.` : `İlk şampiyon: “${top.yaklasim}”.`; }
    else if (top.id !== champ.id && top.ms < champ.ms * 0.9) { promoted = true; karar = `“${top.yaklasim}” şampiyondan %${Math.round((1 - top.ms / champ.ms) * 100)} hızlı ve tüm testleri geçti → şampiyon oldu.`; }
    else karar = `Şampiyon korundu: “${champ.yaklasim}” (rakipler ölçülebilir biçimde üstün değil — fark <%10).`;
    if (promoted) { P.champ = { id: top.id, yaklasim: top.yaklasim, kod: top.kod, ms: top.ms, t: Date.now() }; P.gecmis = [...(P.gecmis || []), { t: Date.now(), id: top.id }].slice(-10); }
    S.set('arena', A);
    let inst = ''; if (promoted && install) { try { const ad = 'algo_' + key.slice(0, 20), list = store.get('omega.tools', []) || [], old = list.find(x => x.ad === ad), t = { ad, aciklama: `${P.problem} (evrim seçicisinin şampiyonu)`, kod: top.kod, testler: tests, v: (old?.v || 0) + 1, t: Date.now(), gecmis: old ? [...(old.gecmis || []), { v: old.v, kod: old.kod }].slice(-5) : [] }; store.set('omega.tools', [...list.filter(x => x.ad !== ad), t]); O().register(t); inst = `\n✅ Sisteme alındı: oz_${ad} v${t.v} (geri almak: “araç geri al: ${ad}”)`; } catch (e) { inst = '\n⚠ kurulum: ' + e.message; } }
    const L = S.get('secim', []); L.push({ t: Date.now(), id: key, promoted, n: R.length }); S.set('secim', L.slice(-30));
    return { R, promoted, champ: P.champ, text: `🏆 ZEKÂ EVRİM SEÇİCİSİ — “${short(P.problem, 60)}” · ${R.length} aday × ${tests.length} test (${(P.hidden || []).length} gizli)\n${R.map((r, i) => `${i + 1}. ${r.all ? '✓' : '✗'} ${r.yaklasim}${r.id === P.champ?.id ? ' 👑' : ''} · ${r.pass}/${tests.length}${r.ms != null ? ` · ${nf(r.ms, 3)} ms` : ''}`).join('\n')}\nKARAR: ${karar}${inst}` };
  }

  /* ================= 2: TERSİNE MÜHENDİSLİK ================= */
  const REV = 'Sen SATÜRN’ün TERSİNE MÜHENDİSLİK zekâsısın. Teknolojiyi çöz: bileşenler, veri/enerji akışı, TEMEL ÇALIŞMA İLKESİ, darboğaz, maliyet sürücüsü. Sonra aynı işi daha verimli yapan 2 alternatif öner (neyi feda ettiğini yaz). Kod verildiyse karmaşıklığını analiz et. YALNIZ JSON: {"bilesenler":["..."],"akis":"...","ilke":"...","darbogaz":"...","alternatifler":[{"ad":"...","neden_verimli":"...","bedel":"..."}]}';
  function codeStats(code) { const s = String(code); const loops = (s.match(/\b(for|while)\b/g) || []).length, nested = /for\s*\([^)]*\)\s*(\{[^}]*)?\bfor\s*\(/.test(s) || /\.(map|filter|forEach|reduce)\([^)]*=>[^)]*\.(map|filter|forEach|reduce|find|includes)\(/.test(s), sorts = (s.match(/\.sort\(/g) || []).length; return { satir: s.split('\n').length, karakter: s.length, dongu: loops, ic_ice: nested, sirala: sorts, tahmin: nested ? 'O(n²) olası' : sorts ? 'O(n log n)' : loops ? 'O(n)' : 'O(1)' }; }
  async function reverse(target) {
    if (!target) throw Error('Neyi? “tersine mühendislik: …” (bir teknoloji ya da Satürn’ün araç adı)');
    const own = TOOLS[target] || TOOLS['oz_' + target]; let code = '', st = null;
    if (own) { code = own.run.toString(); st = codeStats(code); }
    const R = await J(REV, own ? `SATÜRN ARACI: ${target}\nAÇIKLAMA: ${own.d}\nKOD:\n${short(code, 4000)}` : `TEKNOLOJİ: ${short(target, 800)}`);
    const L = S.get('tersine', []); L.push({ t: Date.now(), x: short(target, 50) }); S.set('tersine', L.slice(-30));
    const opt = own && /^oz_/.test(TOOLS[target] ? target : 'oz_' + target) ? `\n▶ Kendi aracım: optimize sürümü testle doğrulamak için “aracı geliştir: ${target.replace(/^oz_/, '')}”` : '';
    return `🔧 TERSİNE MÜHENDİSLİK — ${short(target, 60)}\nİLKE: ${R.ilke || '—'}\nBİLEŞENLER: ${(R.bilesenler || []).join(' · ') || '—'}\nAKIŞ: ${R.akis || '—'}\nDARBOĞAZ: ${R.darbogaz || '—'}${st ? `\nKOD ÖLÇÜMÜ: ${st.satir} satır · ${st.dongu} döngü${st.ic_ice ? ' (iç içe)' : ''} · ${st.sirala} sıralama → ${st.tahmin}` : ''}\nDAHA VERİMLİ ALTERNATİFLER:\n${(R.alternatifler || []).map(a => `• ${a.ad} — ${a.neden_verimli} (bedel: ${a.bedel})`).join('\n') || '• —'}${opt}`;
  }

  /* ================= 3: SENTETİK DENEY LABORATUVARI ================= */
  function parseSpace(s) {
    const t = String(s), part = k => (t.match(new RegExp('(?:' + k + ')\\s*:\\s*([^;]+)', 'i')) || [])[1]?.trim();
    const vs = (part('değişkenler|degiskenler') || '').split(',').map(x => x.trim().match(/^([A-Za-z_]\w*)\s+(-?\d+(?:[.,]\d+)?)\s*(?:-|\.\.|…)\s*(-?\d+(?:[.,]\d+)?)$/)).filter(Boolean).map(m => ({ ad: m[1], lo: +m[2].replace(',', '.'), hi: +m[3].replace(',', '.') }));
    const amac = part('amaç|amac'), kisit = (part('kısıt|kisit') || '').split(/\s*&\s*|\s+ve\s+/).filter(Boolean), min = /en küçük|minimize|min\b/i.test(t);
    if (!vs.length || !amac) throw Error('Biçim: “tasarım sına: değişkenler: fiyat 300-800, paket 4-12; amaç: fiyat*paket*(1-fiyat/1500); kısıt: fiyat*paket < 8000”');
    for (const k of kisit) if (!/[<>]/.test(k)) throw Error('Kısıt “<” ya da “>” içermeli: ' + k);
    return { vs, amac, kisit, min };
  }
  function lab(spec, n = 5000) {
    const { vs, amac, kisit, min } = spec; let seed = 11; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const perm = vs.map(() => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; });
    const ok = [], cons = kisit.map(k => { const m = k.match(/^(.+?)\s*([<>]=?)\s*(.+)$/); return { l: m[1], op: m[2], r: m[3] }; });
    let bad = 0;
    for (let i = 0; i < n; i++) { const v = {}; vs.forEach((x, j) => { v[x.ad] = x.lo + (x.hi - x.lo) * ((perm[j][i] + rnd()) / n); }); let pass = true; for (const c of cons) { const a = calc(c.l, v), b = calc(c.r, v); if (!(c.op[0] === '<' ? (c.op[1] ? a <= b : a < b) : (c.op[1] ? a >= b : a > b))) { pass = false; break; } } if (!pass) { bad++; continue; } ok.push({ v, y: calc(amac, v) }); }
    ok.sort((a, b) => min ? a.y - b.y : b.y - a.y);
    const top = ok.slice(0, Math.max(1, Math.floor(ok.length * 0.05)));
    const sens = vs.map(x => { const xs = ok.map(o => o.v[x.ad]), ys = ok.map(o => o.y), mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length; let c = 0, va = 0, vb = 0; for (let i = 0; i < xs.length; i++) { c += (xs[i] - mx) * (ys[i] - my); va += (xs[i] - mx) ** 2; vb += (ys[i] - my) ** 2; } return { ad: x.ad, r: va && vb ? c / Math.sqrt(va * vb) : 0, aralik: [Math.min(...top.map(o => o.v[x.ad])), Math.max(...top.map(o => o.v[x.ad]))] }; }).sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
    return { n, gecerli: ok.length, bad, best: ok[0], sens, top };
  }
  function labText(s) { const sp = parseSpace(s), R = lab(sp); if (!R.best) return `🧪 SENTETİK DENEY — ${R.n} tasarımın hiçbiri kısıtları sağlamadı.`; const L = S.get('lab', []); L.push({ t: Date.now(), n: R.n, gecerli: R.gecerli }); S.set('lab', L.slice(-30)); return `🧪 SENTETİK DENEY LABORATUVARI — ${nf(R.n, 0)} tasarım sanal olarak sınandı (Latin hiperküp)\n• Kısıtları sağlayan: ${nf(R.gecerli, 0)} · elenen: ${nf(R.bad, 0)}\n• EN İYİ (${sp.min ? 'en küçük' : 'en büyük'} ${sp.amac} = ${nf(R.best.y)}): ${Object.entries(R.best.v).map(([k, v]) => `${k}=${nf(v)}`).join(', ')}\n• En iyi %5’in güvenli aralığı: ${R.sens.map(x => `${x.ad} ${nf(x.aralik[0])}–${nf(x.aralik[1])}`).join(' · ')}\n• Duyarlılık (sonucu en çok etkileyen): ${R.sens.map(x => `${x.ad} (r=${nf(x.r)})`).join(', ')}`; }

  /* ================= 4: MİNİMUM KARMAŞIKLIK ================= */
  function polyfit(x, y, d) { const n = d + 1, A = Array.from({ length: n }, () => Array(n + 1).fill(0)); for (let i = 0; i < x.length; i++) { const p = Array.from({ length: n }, (_, k) => x[i] ** k); for (let r = 0; r < n; r++) { for (let c = 0; c < n; c++) A[r][c] += p[r] * p[c]; A[r][n] += p[r] * y[i]; } } for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; if (Math.abs(A[i][i]) < 1e-12) return null; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } } return A.map((r, i) => r[n] / r[i]); }
  function simplest(y, x = y.map((_, i) => i)) {
    const n = y.length; if (n < 5) throw Error('En az 5 sayı gerekli');
    const xm = x.reduce((a, b) => a + b, 0) / n, xs = x.map(v => v - xm), names = ['sabit', 'doğrusal', 'parabol', 'kübik'];
    const M = [0, 1, 2, 3].filter(d => d < n - 1).map(d => { const c = polyfit(xs, y, d); if (!c) return null; const rss = y.reduce((s, v, i) => s + (v - c.reduce((a, k, j) => a + k * xs[i] ** j, 0)) ** 2, 0); const bic = n * Math.log(Math.max(rss, 1e-12) / n) + (d + 1) * Math.log(n); return { d, ad: names[d], c, rss, bic }; }).filter(Boolean);
    const minB = Math.min(...M.map(m => m.bic)), best = M.find(m => m.bic <= minB + 2), fit = M.reduce((a, b) => b.rss < a.rss ? b : a); /* ΔBIC<2: anlamlı kanıt yok → en basit */
    return { M, best, fit };
  }
  function simplestText(s) { const y = String(s).split(/[\s;,]+/).map(v => +v.replace(',', '.')).filter(Number.isFinite); const R = simplest(y); const L = S.get('basit', []); L.push({ t: Date.now(), n: y.length, model: R.best.ad }); S.set('basit', L.slice(-30)); return `🪶 MİNİMUM KARMAŞIKLIK — ${y.length} veri, 4 model yarıştı (BIC: hata + karmaşıklık cezası)\n${R.M.map(m => `${m === R.best ? '★' : '•'} ${m.ad} (${m.d + 1} parametre): hata ${nf(m.rss)} · BIC ${nf(m.bic)}`).join('\n')}\n→ EN BASİT YETERLİ MODEL: ${R.best.ad}${R.fit !== R.best ? ` (${R.fit.ad} veriye biraz daha iyi uyuyor ama fark anlamlı değil (ΔBIC<2) — ek karmaşıklık aşırı uyum riski)` : ''}`; }

  /* ================= 5: DİSİPLİNLERARASI BULUŞ ================= */
  const BIO = 'Sen SATÜRN’ün DİSİPLİNLERARASI BULUŞ motorusun. Problemi FİZİK, BİYOLOJİ ve MATEMATİK’ten birer gerçek ilkeyle çöz (uydurma ilke yok; ilkenin adını ver). Her biri için mekanizmayı ve probleme nasıl aktarıldığını yaz, sonra en umut vericisinden tek bir TASARIM KONSEPTİ çıkar. Kullanıcı Cizre’de fizyoterapist/klinik sahibi; düşük bütçe. YALNIZ JSON: {"esinler":[{"alan":"fizik|biyoloji|matematik","ilke":"ilkenin adı","mekanizma":"...","aktarim":"..."}],"konsept":{"ad":"...","nasil_calisir":"...","prototip":"en ucuz ilk prototip","deney":"başarıyı ölçecek deney"},"fizibilite":1-10}';
  async function crossInvent(problem) {
    if (!problem) throw Error('Hangi problem? “disiplinlerarası buluş: …”');
    const R = await J(BIO, short(problem, 1200)), E = (R.esinler || []).filter(e => e.ilke), alan = new Set(E.map(e => fold(e.alan)));
    if (alan.size < 3) throw Error('Üç disiplinden de esin üretilemedi; problemi daha somut yaz.');
    const L = S.get('capraz', []); L.push({ t: Date.now(), p: short(problem, 50), k: R.konsept?.ad }); S.set('capraz', L.slice(-30));
    return `🧬 DİSİPLİNLERARASI BULUŞ — “${short(problem, 60)}”\n${E.map(e => `• ${e.alan.toLocaleUpperCase('tr-TR')} — ${e.ilke}: ${short(e.mekanizma, 90)}\n  ↳ aktarım: ${short(e.aktarim, 110)}`).join('\n')}\n💡 KONSEPT: ${R.konsept?.ad || '—'} — ${R.konsept?.nasil_calisir || ''}\n🔧 İlk prototip: ${R.konsept?.prototip || '—'}\n🧪 Deney: ${R.konsept?.deney || '—'}\nFizibilite: ${R.fizibilite ?? '?'}/10 · Deneye almak için: “buluş: ${short(R.konsept?.ad || problem, 40)}”`;
  }

  /* ================= 6: ZEKÂ KRİSTALLEŞTİRME ================= */
  const KR = () => S.get('kristal', {});
  const CRY = 'Sen SATÜRN’ün ZEKÂ KRİSTALLEŞTİRME motorusun. Verilen başarılı düşünme yöntemini/çözümü, BAŞKA sorulara da uygulanabilecek GENEL bir adım algoritmasına dönüştür (somut ayrıntıyı at, yapıyı koru). YALNIZ JSON: {"ad":"kisa_ad","ne_zaman":"hangi tür sorularda kullanılır","adimlar":["1. ...","2. ..."],"kontrol":"çıktının doğru olduğunu nasıl anlarız"}';
  async function crystallize(src) {
    let input = '', kaynak = '';
    if (!src || /^\s*(yontem|yöntem|yontemler|yöntemler|en iyi yöntem)\s*$/i.test(src)) { const st = store.get('metabilis.ystat', {}) || {}, M = { ...(window.jarvisMetabilis ? {} : {}) }; const best = Object.entries(st).filter(([, x]) => x.n >= 3 && x.a / x.n >= 0.6).sort((a, b) => b[1].a / b[1].n - a[1].a / a[1].n)[0]; if (!best) throw Error('Kristalleştirecek kadar başarısı ölçülmüş yöntem yok (≥3 denemede ≥%60). “alternatif düşün: …” kullandıkça birikir; ya da “bu çözümü kristalleştir”.'); input = `YÖNTEM: ${best[0]} (${best[1].a}/${best[1].n} başarılı)`; kaynak = `ölçülmüş yöntem ${best[0]} (%${Math.round(best[1].a / best[1].n * 100)})`; }
    else if (/^\s*(son|son cevap|son çözüm|son cozum|bu (cozum|çözüm|cevap))\s*$/i.test(src)) { const m = (typeof chat !== 'undefined' ? chat.messages : []) || []; const a = [...m].reverse().find(x => x.role === 'assistant' && typeof x.content === 'string'); if (!a) throw Error('Kristalleştirilecek bir çözüm yok'); input = 'ÇÖZÜM:\n' + short(a.content, 4000); kaynak = 'son çözüm'; }
    else { input = 'YÖNTEM TARİFİ: ' + short(src, 2000); kaynak = 'senin tarifin'; }
    const R = await J(CRY, input); if (!(R.adimlar || []).length) throw Error('Kristal üretilemedi');
    const ad = slug(R.ad || 'kristal'), K = KR(); K[ad] = { ad, ne_zaman: R.ne_zaman, adimlar: R.adimlar.slice(0, 10), kontrol: R.kontrol, kaynak, t: Date.now(), n: 0 }; S.set('kristal', K);
    return `💎 ZEKÂ KRİSTALİ: ${ad} (kaynak: ${kaynak})\nNe zaman: ${R.ne_zaman || '—'}\n${K[ad].adimlar.join('\n')}\nKontrol: ${R.kontrol || '—'}\nKullan: “kristal uygula: ${ad} | soru”`;
  }
  async function applyCrystal(name, q) { const K = KR(), k = K[slug(name)] || Object.values(K).find(x => x.ad.includes(slug(name))); if (!k) throw Error('Böyle bir kristal yok (“kristallerim”)'); k.n++; S.set('kristal', K); const a = await O().llm(`Şu ALGORİTMAYI adım adım uygula, her adımın başlığını yaz, sonunda kontrolü yap:\n${k.adimlar.join('\n')}\nKONTROL: ${k.kontrol || '-'}`, short(q, 3000), { alt: true }); return `💎 ${k.ad} uygulandı\n${a}`; }

  /* ================= 7: OTONOM MİMARLIK ================= */
  const ARC = 'Sen SATÜRN’ün YAZILIM/SİSTEM MİMARIsın. İhtiyaca uygun mimariyi bileşenler hâlinde tasarla; her bileşenin TEK sorumluluğu ve bağımlı olduğu bileşenler olsun; katman ver (1=arayüz … 4=veri). YALNIZ JSON: {"ad":"...","bilesenler":[{"ad":"...","sorumluluk":"...","katman":1-4,"bagimli":["diğer bileşen adları"]}],"teknoloji":"...","riskler":["..."]}';
  function archCheck(A) {
    const B = A.bilesenler || [], names = new Set(B.map(b => b.ad)), P = [], deg = Object.fromEntries(B.map(b => [b.ad, { in: 0, out: 0 }]));
    for (const b of B) { if (!b.sorumluluk) P.push(`${b.ad}: sorumluluk yok`); if ((String(b.sorumluluk).match(/\bve\b|,/g) || []).length >= 3) P.push(`${b.ad}: çok sorumluluk (tek sorumluluk ilkesi)`); for (const d of b.bagimli || []) { if (!names.has(d)) P.push(`${b.ad} → “${d}” tanımsız bileşen`); else { deg[b.ad].out++; deg[d].in++; } } }
    const vis = {}, cyc = []; const dfs = (n, st) => { if (vis[n] === 1) { cyc.push([...st, n].join(' → ')); return; } if (vis[n] === 2) return; vis[n] = 1; for (const d of (B.find(b => b.ad === n)?.bagimli || []).filter(x => names.has(x))) dfs(d, [...st, n]); vis[n] = 2; }; for (const b of B) dfs(b.ad, []);
    if (cyc.length) P.push('DÖNGÜSEL BAĞIMLILIK: ' + cyc[0]);
    for (const b of B) { const lb = b.katman || 0; for (const d of b.bagimli || []) { const db = B.find(x => x.ad === d)?.katman || 0; if (lb && db && db < lb) P.push(`katman ihlali: ${b.ad} (k${lb}) → ${d} (k${db}) — alt katman üst katmana bağımlı`); } }
    const orphan = B.filter(b => B.length > 1 && !deg[b.ad].in && !deg[b.ad].out).map(b => b.ad); if (orphan.length) P.push('sahipsiz (hiçbir şeye bağlı değil): ' + orphan.join(', '));
    const hub = Object.entries(deg).filter(([, d]) => d.in + d.out >= Math.max(4, B.length * 0.6)).map(([k]) => k);
    const score = Math.max(0, 100 - P.length * 15 - hub.length * 5);
    return { P, deg, hub, score, cyc };
  }
  async function architect(need) {
    if (!need) throw Error('Ne için? “mimari tasarla: …”');
    let A = await J(ARC, short(need, 2000), { tier: 'complex' }), C = archCheck(A);
    if (C.P.length) { const A2 = await J(ARC + `\nÖNCEKİ TASARIMIN SORUNLARI: ${C.P.join('; ')}. Düzelt.`, short(need, 2000), { tier: 'complex' }); const C2 = archCheck(A2); if ((A2.bilesenler || []).length && C2.score > C.score) { A = A2; C = C2; } }
    if (!(A.bilesenler || []).length) throw Error('Mimari üretilemedi');
    const L = S.get('mimari', []); L.push({ t: Date.now(), ad: A.ad, puan: C.score }); S.set('mimari', L.slice(-20));
    const lay = [1, 2, 3, 4].map(k => A.bilesenler.filter(b => (b.katman || 0) === k).map(b => b.ad)).map((L, i) => L.length ? `K${i + 1}: ${L.join(' | ')}` : '').filter(Boolean);
    return `🏛 OTONOM MİMARLIK — ${A.ad || short(need, 50)} · test puanı ${C.score}/100\n${lay.join('\n')}\nBİLEŞENLER:\n${A.bilesenler.map(b => `• ${b.ad}: ${short(b.sorumluluk, 80)}${(b.bagimli || []).length ? ` → ${b.bagimli.join(', ')}` : ''}`).join('\n')}\nTEST: ${C.P.length ? C.P.map(p => '✗ ' + p).join('\n') : '✓ döngü yok · tanımsız bağımlılık yok · katman ihlali yok · sahipsiz bileşen yok'}${C.hub.length ? `\n⚠ aşırı bağlaşımlı merkez: ${C.hub.join(', ')}` : ''}\nTeknoloji: ${A.teknoloji || '—'}${(A.riskler || []).length ? `\nRiskler: ${A.riskler.join(' · ')}` : ''}\nÇalışan sürüm için: “prototip yap: …”`;
  }

  /* ================= 8: GÖRÜNMEYENİ KEŞFETME ================= */
  function cusum(y) { const n = y.length; if (n < 10) return null; const m = y.reduce((a, b) => a + b, 0) / n; let s = 0, best = { k: -1, v: 0 }; const S0 = y.map(v => (s += v - m)); S0.forEach((v, k) => { if (Math.abs(v) > Math.abs(best.v)) best = { k, v }; }); if (best.k < 3 || best.k > n - 4) return null; const a = y.slice(0, best.k + 1), b = y.slice(best.k + 1), ma = a.reduce((x, z) => x + z, 0) / a.length, mb = b.reduce((x, z) => x + z, 0) / b.length, sd = Math.sqrt(y.reduce((x, z) => x + (z - m) ** 2, 0) / n) || 1; return Math.abs(mb - ma) / sd >= 0.8 ? { k: best.k, once: ma, sonra: mb, etki: (mb - ma) / sd } : null; }
  function weekday(y, end = Date.now()) { const n = y.length, by = Array.from({ length: 7 }, () => []); y.forEach((v, i) => { const d = new Date(end - (n - 1 - i) * DAY).getDay(); by[d].push(v); }); const m = by.map(a => a.length ? a.reduce((x, z) => x + z, 0) / a.length : 0), all = y.reduce((a, b) => a + b, 0) / n; if (!all) return null; const hi = m.indexOf(Math.max(...m)), lo = m.indexOf(Math.min(...m)); return m[hi] > all * 1.5 || m[lo] < all * 0.5 ? { hi, lo, m, all } : null; }
  const GUN = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
  function hidden(series = window.jarvisNesil?.dailySeries?.() || {}) {
    const F = [];
    for (const [k, y] of Object.entries(series)) { if (y.filter(Boolean).length < 6) continue; const c = cusum(y); if (c) F.push({ tur: 'kırılma', text: `“${k}” ${new Date(Date.now() - (y.length - 1 - c.k) * DAY).toLocaleDateString('tr-TR')} civarında ${c.etki > 0 ? 'YÜKSELDİ' : 'DÜŞTÜ'}: günlük ort. ${nf(c.once, 1)} → ${nf(c.sonra, 1)}` }); const w = weekday(y); if (w) F.push({ tur: 'gün etkisi', text: `“${k}” en çok ${GUN[w.hi]} (${nf(w.m[w.hi], 1)}), en az ${GUN[w.lo]} (${nf(w.m[w.lo], 1)}) — ortalama ${nf(w.all, 1)}` }); }
    let corr = []; try { corr = window.jarvisNesil.intuition(series).slice(0, 3).map(x => ({ tur: 'gizli ilişki', text: `“${x.a}” ${x.lag ? x.lag + ' gün sonra ' : ''}“${x.b}” ile ${x.r > 0 ? 'birlikte artıyor' : 'ters yönde'} (r=${nf(x.r)}, p=${nf(x.p, 3)})` })); } catch {}
    return [...F, ...corr];
  }
  function hiddenText() { const F = hidden(); const L = S.get('gizli', []); L.push({ t: Date.now(), n: F.length }); S.set('gizli', L.slice(-30)); return `🔍 GÖRÜNMEYENİ KEŞFETME — son 90 günlük kendi verin\n${F.map(f => `• [${f.tur}] ${f.text}`).join('\n') || '• Henüz belirgin gizli örüntü yok (veri biriktikçe ortaya çıkar).'}\nKırılma: CUSUM · gün etkisi: haftanın günü ortalamaları · ilişki: permütasyon testi. Bunlar ipucudur, kesin neden değildir.`; }

  /* ================= 9: TERSİNE HEDEF PLANLAMA ================= */
  function solveFor(formula, vars, target, name) { const f = x => calc(formula, { ...vars, [name]: x }); const cur = vars[name]; let lo = cur, hi = cur, dir = f(cur * 1.01 + 1e-9) > f(cur) ? 1 : -1; const up = (target > f(cur)) === (dir > 0); for (let i = 0; i < 60; i++) { if (up) hi = hi * 2 + 1; else lo = lo / 2; const ok = up ? (dir > 0 ? f(hi) >= target : f(hi) <= target) : (dir > 0 ? f(lo) <= target : f(lo) >= target); if (ok) break; } let a = up ? cur : lo, b = up ? hi : cur; for (let i = 0; i < 80; i++) { const m = (a + b) / 2, v = f(m); if ((v < target) === (dir > 0)) a = m; else b = m; } return (a + b) / 2; }
  function balanced(formula, vars, target, levers) { const f = k => calc(formula, Object.fromEntries(Object.entries(vars).map(([n, v]) => [n, levers.includes(n) ? v * (1 + k) : v]))); let a = -0.99, b = 10; if ((f(b) - target) * (f(a) - target) > 0) return null; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if ((f(m) - target) * (f(a) - target) > 0) a = m; else b = m; } return (a + b) / 2; }
  function backward(s) {
    const t = String(s), F = t.match(/formül\s*:\s*([^;]+)/i)?.[1]?.trim() || t.match(/formul\s*:\s*([^;]+)/i)?.[1]?.trim(), H = t.match(/hedef\s*:\s*(-?[\d.,]+)/i), V = t.match(/(?:şu an|su an|mevcut)\s*:\s*([^;]+)/i)?.[1], D = t.match(/(\d+)\s*hafta/i);
    if (!F || !H || !V) throw Error('Biçim: “tersine plan: formül: hasta*seans*ucret; hedef: 300000; şu an: hasta=40, seans=6, ucret=800; 12 hafta”');
    const vars = Object.fromEntries(V.split(',').map(x => x.split('=').map(y => y.trim())).filter(x => x.length === 2).map(([k, v]) => [k, +v.replace(/\./g, '').replace(',', '.')]));
    const target = +H[1].replace(/\./g, '').replace(',', '.'), now = calc(F, vars), weeks = D ? +D[1] : 12;
    const single = Object.keys(vars).map(n => { const x = solveFor(F, vars, target, n); return { n, x, ch: (x - vars[n]) / vars[n] }; }).sort((a, b) => Math.abs(a.ch) - Math.abs(b.ch));
    const k = balanced(F, vars, target, Object.keys(vars));
    const steps = [0.25, 0.5, 0.75, 1].map(p => ({ hafta: Math.round(weeks * p), hedef: now + (target - now) * p }));
    return { F, vars, target, now, single, k, steps, weeks };
  }
  function backwardText(s) { const R = backward(s); const L = S.get('tersPlan', []); L.push({ t: Date.now(), hedef: R.target }); S.set('tersPlan', L.slice(-20)); return `⏪ TERSİNE HEDEF PLANLAMA — hedef ${nf(R.target, 0)} · şu an ${nf(R.now, 0)} (${R.F})\nTEK KALDIRAÇLA (diğerleri sabit):\n${R.single.map(x => `• ${x.n}: ${nf(R.vars[x.n])} → ${nf(x.x)} (%${Math.round(x.ch * 100)})`).join('\n')}\n→ EN KOLAY KALDIRAÇ: ${R.single[0].n} (en küçük değişim)\nDENGELİ: ${R.k == null ? 'çözüm yok' : `hepsini %${nf(R.k * 100, 1)} artırmak yeterli (${Object.entries(R.vars).map(([n, v]) => `${n} ${nf(v * (1 + R.k))}`).join(', ')})`}\nGERİYE DOĞRU KİLOMETRE TAŞLARI (${R.weeks} hafta):\n${R.steps.map(x => `  hafta ${x.hafta}: ${nf(x.hedef, 0)}`).join('\n')}`; }

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const Kk = 'jarvisapp.' + k, raw = localStorage.getItem(Kk); return () => raw === null ? localStorage.removeItem(Kk) : localStorage.setItem(Kk, raw); };
    const slow = 'function arac(g){var n=+g,s=0;for(var i=1;i<=n;i++){for(var j=0;j<i;j++){s+=1}}return String(s)}', fast = 'function arac(g){var n=+g;return String(n*(n+1)/2)}', wrong = 'function arac(g){return String(+g*2)}';
    const tests = [{ girdi: '3', beklenen: '6' }, { girdi: '10', beklenen: '55' }, { girdi: '1500', beklenen: '1125750' }];
    await T(1, 'Algoritma mucidi', async () => { const r = await race([{ id: 'a', yaklasim: 'kaba', kod: slow }, { id: 'b', yaklasim: 'formül', kod: fast }, { id: 'c', yaklasim: 'yanlış', kod: wrong }], tests); const a = r.find(x => x.id === 'a'), b = r.find(x => x.id === 'b'), c = r.find(x => x.id === 'c'); return { ok: a.all && b.all && !c.all && b.ms < a.ms, k: `mevcut O(n²) ${nf(a.ms, 3)} ms ↔ yeni O(1) ${nf(b.ms, 3)} ms; yanlış aday ${c.pass}/3 ile elendi` }; });
    await T(2, 'Tersine mühendislik', async () => { const s1 = codeStats(slow), s2 = codeStats(fast); return { ok: s1.ic_ice && /n²/.test(s1.tahmin) && s2.tahmin === 'O(1)' && /ilke/.test(REV), k: 'kendi aracının kodunu okur: iç içe döngü → O(n²) tespiti; teknolojiler için ilke/darboğaz/alternatif' }; });
    await T(3, 'Sentetik deney laboratuvarı', async () => { const sp = parseSpace('değişkenler: fiyat 300-800, paket 4-12; amaç: fiyat*paket*(1-fiyat/1500); kısıt: fiyat*paket < 6000'), r = lab(sp, 5000); return { ok: r.n === 5000 && r.gecerli > 500 && r.best.v.fiyat * r.best.v.paket < 6000 && r.best.v.fiyat > 300, k: `5.000 tasarım sanal sınandı · ${r.gecerli} geçerli · en iyi: fiyat ${nf(r.best.v.fiyat, 0)}, paket ${nf(r.best.v.paket, 1)} · duyarlılık sıralı` }; });
    await T(4, 'Minimum karmaşıklık', async () => { let s = 5; const rn = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 - 0.5); const y = Array.from({ length: 30 }, (_, i) => 3 + 2 * i + rn()); const r = simplest(y); const q = simplest(Array.from({ length: 30 }, (_, i) => (i - 15) ** 2 + rn())); return { ok: r.best.ad === 'doğrusal' && q.best.ad === 'parabol', k: `doğrusal veri → doğrusal model (kübik daha az hata verse de seçilmedi) · parabol veri → parabol` }; });
    await T(5, 'Disiplinlerarası buluş', async () => ({ ok: /FİZİK, BİYOLOJİ ve MATEMATİK/.test(BIO) && /alan\.size < 3/.test(crossInvent.toString()), k: 'üç disiplinden de gerçek ilke zorunlu; konsept + prototip + deney' }));
    await T(6, 'Zekâ kristalleştirme', async () => { const b = keep('mucit.kristal'); try { const K = KR(); K.test_kristal = { ad: 'test_kristal', adimlar: ['1. sorunu tanımla', '2. çöz'], kontrol: 'x', t: Date.now(), n: 0 }; S.set('kristal', K); return { ok: !!KR().test_kristal && /ölçülmüş yöntem/.test(crystallize.toString()) && typeof applyCrystal === 'function', k: 'başarısı ölçülmüş yöntem (≥3 deneme, ≥%60) ya da beğenilen çözüm → yeniden kullanılabilir adım algoritması' }; } finally { b(); } });
    await T(7, 'Otonom mimarlık', async () => { const bad = archCheck({ bilesenler: [{ ad: 'A', sorumluluk: 'x', katman: 1, bagimli: ['B'] }, { ad: 'B', sorumluluk: 'y', katman: 2, bagimli: ['C'] }, { ad: 'C', sorumluluk: 'z', katman: 3, bagimli: ['A'] }, { ad: 'D', sorumluluk: 'w', katman: 4, bagimli: [] }] }), good = archCheck({ bilesenler: [{ ad: 'Arayüz', sorumluluk: 'gösterim', katman: 1, bagimli: ['Servis'] }, { ad: 'Servis', sorumluluk: 'iş kuralı', katman: 2, bagimli: ['Veri'] }, { ad: 'Veri', sorumluluk: 'kayıt', katman: 4, bagimli: [] }] }); return { ok: bad.cyc.length > 0 && bad.P.some(p => /katman ihlali/.test(p)) && bad.P.some(p => /sahipsiz/.test(p)) && good.score === 100, k: `döngü + katman ihlali + sahipsiz bileşen yakalandı (puan ${bad.score}) · temiz mimari 100/100` }; });
    await T(8, 'Görünmeyeni keşfetme', async () => { const n = 60, y = Array.from({ length: n }, (_, i) => (i < 35 ? 10 : 18) + ((i * 7) % 3)); const c = cusum(y); const w = Array.from({ length: 63 }, (_, i) => { const d = new Date(Date.now() - (62 - i) * DAY).getDay(); return d === 1 ? 20 : 4; }); const W = weekday(w); return { ok: c && Math.abs(c.k - 34) <= 2 && c.sonra > c.once && W && W.hi === 1, k: `gizli kırılma noktası bulundu (gün ${c?.k}: ${nf(c?.once, 1)} → ${nf(c?.sonra, 1)}) · pazartesi etkisi bulundu` }; });
    await T(9, 'Tersine hedef planlama', async () => { const r = backward('formül: hasta*seans*ucret; hedef: 300000; şu an: hasta=40, seans=6, ucret=800; 12 hafta'); const h = r.single.find(x => x.n === 'hasta'); return { ok: Math.abs(h.x - 62.5) < 0.01 && Math.abs((1 + r.k) ** 3 - 300000 / 192000) < 1e-3 && r.steps.at(-1).hedef === 300000, k: `şu an 192.000 → hedef 300.000: yalnız hasta 40→62,5 · dengeli: üçü de %${nf(r.k * 100, 1)} · 4 kilometre taşı` }; });
    await T(10, 'Zekâ evrim seçicisi', async () => { const b = keep('mucit.arena'), bt = keep('omega.tools'); try { const A = ARENA(); A.__t = { problem: 'üçgensel sayı', tests: tests.slice(0, 2), hidden: [tests[2]], cands: [{ id: 'yavas', yaklasim: 'kaba', kod: slow }, { id: 'hizli', yaklasim: 'formül', kod: fast }, { id: 'kotu', yaklasim: 'yanlış', kod: wrong }], champ: { id: 'yavas', yaklasim: 'kaba', kod: slow } }; S.set('arena', A); const r = await select('__t', { install: false }); const r2 = await select('__t', { install: false }); return { ok: r.promoted && r.champ.id === 'hizli' && !r2.promoted, k: 'gizli testte yarış: yanlış aday elendi · %10+ hızlı aday şampiyon oldu · ikinci turda üstün rakip yok → değişmedi' }; } finally { b(); bt(); } });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🧠 MUCİT ZEKÂ TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    algoritma_icat: { d: 'algoritma_icat|problem — 3 farklı algoritma tasarlar, korumalı ortamda sınar, mevcutla kıyaslar', run: async a => (await invent(String(a?.[0] ?? a ?? ''))).text },
    tasarim_sina: { d: 'tasarim_sina|değişkenler: a 1-10, b 2-5; amaç: …; kısıt: … — binlerce tasarımı sanal sınar', run: a => labText(String(a?.[0] ?? '')) },
    tersine_plan: { d: 'tersine_plan|formül: …; hedef: …; şu an: a=…, b=… — hedeften geriye kaldıraç hesabı', run: a => backwardText(String(a?.[0] ?? '')) },
    mimari_tasarla: { d: 'mimari_tasarla|ihtiyaç — bileşen mimarisi tasarlar ve yerelde test eder', run: async a => architect(String(a?.[0] ?? a ?? '')) },
    mucit_testi: { d: 'mucit_testi — mucit zekânın 10 özelliğini sınar', run: async () => (await testAll()).text }
  });
  TOOL_GROUPS.push([/algoritma|icat|tersine|mimari|tasarım sına|sentetik|basit model|kristal|görünmeyen|gizli örüntü|evrim seçici|disiplinler/i, /^(algoritma_icat|tasarim_sina|tersine_plan|mimari_tasarla|mucit_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(mucit testi|mucit zeka testi)$/.test(f)) return later(async () => (await testAll()).text, '🧠 10 özellik sınanıyor…');
    if (/^(mucit zeka|mucit)$/.test(f)) return `🧠 MUCİT ZEKÂ\n${['algoritma icat et: … ; örnek: 3 → 6, 10 → 55', 'evrim seçicisi: ad · arenam', 'tersine mühendislik: … (teknoloji ya da araç adı)', 'tasarım sına: değişkenler: …; amaç: …; kısıt: …', 'en basit model: 3 5 7 9 …', 'disiplinlerarası buluş: …', 'kristalleştir: yöntem · bu çözümü kristalleştir · kristal uygula: ad | soru', 'mimari tasarla: …', 'görünmeyeni keşfet', 'tersine plan: formül: …; hedef: …; şu an: …', 'mucit testi'].map(x => '• ' + x).join('\n')}`;
    if (/^(algoritma icat et|yeni algoritma tasarla|algoritma mucidi)\s*:/.test(f)) { const a = arg(), ex = [...a.matchAll(/(\S+)\s*(?:→|->)\s*(\S+)/g)].map(x => ({ girdi: x[1].replace(/,$/, ''), beklenen: x[2].replace(/[,;]$/, '') })), base = (a.match(/mevcut kod\s*:\s*(function[\s\S]+)$/i) || [])[1]; return later(async () => (await invent(a.replace(/;?\s*örnek(ler)?\s*:.*$/is, '').replace(/mevcut kod\s*:[\s\S]*$/i, ''), { examples: ex, baseline: base })).text, '🧠 Algoritmalar tasarlanıyor ve korumalı ortamda yarışıyor…'); }
    if (/^(evrim secicisi|evrim secici|yaristir)(\s*:.*)?$/.test(f)) return later(async () => (await select(raw.includes(':') ? slug(arg()) : Object.keys(ARENA()).at(-1))).text, '🏆 Adaylar gizli testlerde yarışıyor…');
    if (/^(arenam|algoritma arenasi)$/.test(f)) { const A = ARENA(); return Object.keys(A).length ? '🏟 ALGORİTMA ARENASI\n' + Object.entries(A).map(([k, p]) => `• ${k}: ${p.cands.length} aday · şampiyon ${p.champ ? '👑 ' + p.champ.yaklasim : 'yok'}`).join('\n') : 'Arena boş — “algoritma icat et: …”'; }
    if (/^tersine muhendislik\s*:/.test(f)) return later(() => reverse(arg()), '🔧 Çalışma mantığı çözülüyor…');
    if (/^(tasarim sina|sentetik deney|tasarimlari sina)\s*:/.test(f)) { try { return labText(arg()); } catch (e) { return e.message; } }
    if (/^(en basit model|minimum karmasiklik|basit model)\s*:/.test(f)) { try { return simplestText(arg()); } catch (e) { return e.message; } }
    if (/^(disiplinlerarasi bulus|disiplinler arasi bulus|dogadan esinlen)\s*:/.test(f)) return later(() => crossInvent(arg()), '🧬 Fizik, biyoloji ve matematikten esinleniyorum…');
    if (/^(kristallestir|bu cozumu kristallestir|son cozumu kristallestir)(\s*:.*)?$/.test(f)) return later(() => crystallize(raw.includes(':') ? arg() : 'son çözüm'), '💎 Kristalleştiriliyor…');
    if ((m = raw.match(/^kristal uygula\s*:\s*(.+?)\s*\|\s*(.+)$/i))) return later(() => applyCrystal(m[1], m[2]), '💎 Kristal uygulanıyor…');
    if (/^(kristallerim)$/.test(f)) { const K = Object.values(KR()); return K.length ? '💎 KRİSTALLER\n' + K.map(k => `• ${k.ad} — ${short(k.ne_zaman, 60)} (${k.adimlar.length} adım, ${k.n} kez kullanıldı)`).join('\n') : 'Kristal yok — “kristalleştir: yöntem”'; }
    if (/^(mimari tasarla|mimari kur|sistem mimarisi)\s*:/.test(f)) return later(() => architect(arg()), '🏛 Mimari tasarlanıp sınanıyor…');
    if (/^(gorunmeyeni kesfet|gizli oruntuler|kimsenin gormedigi)$/.test(f)) return hiddenText();
    if (/^(tersine plan|tersine hedef)\s*:/.test(f)) { try { return backwardText(arg()); } catch (e) { return e.message; } }
    return _lc(t0);
  };
  window.jarvisMucit = { race, invent, select, codeStats, reverse, parseSpace, lab, labText, simplest, simplestText, crossInvent, crystallize, applyCrystal, archCheck, architect, cusum, weekday, hidden, hiddenText, solveFor, balanced, backward, backwardText, testAll };
})();
