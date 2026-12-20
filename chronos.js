'use strict';
/* SATÜRN 42.9 — CHRONOS ENGINE: ZAMAN VE OLASILIK MOTORU (7 motorun 2.’si — 10 işlev)
 *  1 ZAMAN–OLASILIK İŞLEMCİSİ (ZOİ) — her olay bir ZAMAN EĞRİSİ olarak tutulur: P(t) = 1 − e^(−λt). Önsel olasılık + ufuktan tehlike hızı (λ) çıkar;
 *     kanıt geldikçe Bayes ile, zaman geçip olay olmadıkça hayatta kalma koşullamasıyla GÜNCELLENİR; 7/30/90/365 gün olasılıkları + beklenen süre
 *  2 ZAMANSAL VERİ   — kendi verinden (kasa, seanslar) ya da verdiğin sayılardan: eğilim, haftalık mevsimsellik, hareketli ortalama, kırılma noktası, 30 gün tahmini (%80 aralık)
 *  3 GELECEK ETKİSİ  — “etki analizi: X olursa” → neden-sonuç zinciri; her sonucun BİRİKİMLİ olasılığı (çarpım) ve gecikmesi (toplam) hesaplanır
 *  4 ALTERNATİF GELECEKLER — mevcut senaryo motoru (iyimser/olası/kötümser) · 5 YENİ VERİYLE GÜNCELLEME — ZOİ + hipotez takibi
 *  6 BAYES · 7 MONTE CARLO — mevcut (20.000 senaryo, üçgen dağılım) · 8 RİSK/FIRSAT — mevcut risk taraması
 *  9 KARŞI-OLGUSAL   — “ya olsaydı: fiyat +10, hasta -5” → son 90 gün kasan üzerinde 10.000 senaryolu alternatif geçmiş; son kararın seçilmeyen seçenekleri
 * 10 EN UYGUN ZAMAN  — işe göre: kasa/seans haftalık örüntüsü, senin aktif saatlerin ve ZOİ risk eğrisinin eşiği (risk %50’yi geçmeden harekete geç) */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('chronos.' + k, d), set: (k, v) => store.set('chronos.' + k, v) };
  const O = () => window.jarvisOmega;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, nf = (x, d = 1) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d }), pc = x => '%' + nf(x * 100, x < 0.1 ? 1 : 0);
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const prob = v => { const x = Number(String(v).replace('%', '').replace(',', '.')); if (!Number.isFinite(x)) throw Error('Olasılık sayı olmalı'); const p = x > 1 ? x / 100 : x; if (p <= 0 || p >= 1) throw Error('Olasılık 0 ile 100 arasında (uçlar hariç) olmalı'); return p; };
  const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

  /* ---------------- 1/5: ZOİ ---------------- */
  const EV = () => S.get('zoi', []);
  const lam = (p, H) => -Math.log(1 - p) / H;
  const Pby = (e, d) => 1 - Math.exp(-e.lam * d);
  function horizonDays(t) { const m = fold(String(t || '')).match(/(\d+(?:[.,]\d+)?)\s*(gun|gün|hafta|ay|yil|yıl)/); if (!m) return 365; const n = +m[1].replace(',', '.'); return Math.round(n * ({ gun: 1, 'gün': 1, hafta: 7, ay: 30, yil: 365, 'yıl': 365 }[m[2]] || 1)); }
  function zoiAdd(ad, p, H) { ad = String(ad).trim().slice(0, 80); if (ad.length < 3) throw Error('Olayın adını yaz.'); const P = prob(p); H = Math.max(1, Math.min(3650, +H || 365)); const e = { ad, p0: P, H, lam: lam(P, H), t0: Date.now(), son: Date.now(), kanit: [{ t: Date.now(), not: `önsel: ${H} gün içinde ${pc(P)}` }], oldu: null }; S.set('zoi', [...EV().filter(x => fold(x.ad) !== fold(ad)), e].slice(-40)); return zoiText(e); }
  function find(ad) { const f = fold(ad); const e = EV().find(x => fold(x.ad) === f) || EV().find(x => fold(x.ad).includes(f) || f.includes(fold(x.ad))); if (!e) throw Error(`“${ad}” adlı ZOİ olayı yok (“zoi olaylar”).`); return e; }
  function save(e) { S.set('zoi', EV().map(x => x.ad === e.ad ? e : x)); }
  function zoiUpdate(ad, lr, not = '') { // lr: olabilirlik oranı P(kanıt|olay)/P(kanıt|olmaz)
    const e = find(ad), rem = Math.max(1, e.H - (Date.now() - e.t0) / DAY), pRem = Pby(e, rem), odds = pRem / (1 - pRem) * Math.max(0.01, Math.min(100, +lr || 1)), pNew = odds / (1 + odds);
    e.lam = lam(Math.min(0.999, Math.max(0.001, pNew)), rem); e.son = Date.now(); e.kanit.push({ t: Date.now(), not: `${not || 'kanıt'} (oran ×${nf(lr, 2)}) → kalan ${Math.round(rem)} günde ${pc(pRem)} → ${pc(pNew)}` }); save(e); return zoiText(e);
  }
  function zoiTick() { // zaman geçti, olay olmadı → hayatta kalma koşullaması (bellekzsiz üstel modelde λ sabit; ufuk kayar) — kayıt
    const L = EV(); let ch = 0; for (const e of L) { if (e.oldu != null) continue; const el = (Date.now() - e.son) / DAY; if (el >= 7) { e.son = Date.now(); e.kanit.push({ t: Date.now(), not: `${Math.round(el)} gün geçti, olay olmadı → yeni ufuk olasılığı ${pc(Pby(e, e.H))} (zaman koşullu)` }); ch++; } } if (ch) S.set('zoi', L); return ch;
  }
  setTimeout(zoiTick, 30000); setInterval(zoiTick, 6 * 3600e3);
  function curve(e) { const pts = [7, 30, 90, 180, 365], bars = '▁▂▃▄▅▆▇█'; return pts.map(d => `${d < 365 ? d + ' gün' : '1 yıl'}: ${pc(Pby(e, d))}`).join(' · ') + '\n  eğri: ' + Array.from({ length: 24 }, (_, i) => bars[Math.min(7, Math.floor(Pby(e, (i + 1) * e.H / 12) * 8))]).join('') + ` (0 → ${Math.round(e.H * 2)} gün)`; }
  function zoiText(e) {
    const el = Math.round((Date.now() - e.t0) / DAY), half = Math.log(2) / e.lam;
    return `⏳ ZOİ — “${e.ad}”${e.oldu != null ? (e.oldu ? ' ✓ GERÇEKLEŞTİ' : ' ✗ GERÇEKLEŞMEDİ') : ''}\n• Tehlike hızı λ = ${nf(e.lam * 1000, 3)}/1000 gün · %50 olasılığa ulaşma: ~${Math.round(half)} gün · ortalama bekleme ${Math.round(1 / e.lam)} gün\n• ${curve(e)}\n• Geçmiş (${el} gün): ${e.kanit.slice(-4).map(k => k.not).join(' | ')}`;
  }
  function zoiList() { const L = EV(); return L.length ? '⏳ ZAMAN–OLASILIK OLAYLARI\n' + L.map(e => `• ${e.ad}: 30 gün ${pc(Pby(e, 30))} · 1 yıl ${pc(Pby(e, 365))}${e.oldu != null ? (e.oldu ? ' · ✓ oldu' : ' · ✗ olmadı') : ''}`).join('\n') : 'Henüz ZOİ olayı yok. Örnek: “zoi olay: yakına rakip klinik açılır %30 6 ay”.'; }

  /* ---------------- 2: zamansal veri ---------------- */
  function seriesFrom(src) {
    const f = fold(src || 'kasa');
    if (/kasa|gelir|ciro/.test(f)) { const m = {}; (store.get('ledger', []) || []).filter(x => x.type === 'gelir').forEach(x => m[x.d] = (m[x.d] || 0) + (+x.amt || 0)); return { ad: 'günlük gelir (TL)', P: Object.entries(m).map(([d, v]) => ({ t: new Date(d + 'T12:00').getTime(), v })) }; }
    if (/seans|hasta/.test(f)) { const m = {}; (typeof patients !== 'undefined' ? patients : store.get('patients', [])).forEach(p => (p.seanslar || []).forEach(s => { const d = new Date(s.t || s.tarih || s); if (!isNaN(d)) { const k = d.toISOString().slice(0, 10); m[k] = (m[k] || 0) + 1; } })); return { ad: 'günlük seans', P: Object.entries(m).map(([d, v]) => ({ t: new Date(d + 'T12:00').getTime(), v })) }; }
    const nums = String(src).replace(/,/g, '.').match(/-?\d+(?:\.\d+)?/g); if (nums?.length >= 6) { const t0 = Date.now() - nums.length * DAY; return { ad: 'verdiğin seri', P: nums.map((n, i) => ({ t: t0 + i * DAY, v: +n })), sirali: true }; }
    throw Error('Kaynak: “kasa”, “seans” ya da en az 6 sayı (ör. “zaman serisi: 12 15 14 18 20 19 22”).');
  }
  function analyze(series) {
    let P = [...series.P].sort((a, b) => a.t - b.t); if (P.length < 6) throw Error(`Analiz için en az 6 veri noktası gerekir (şu an ${P.length}).`);
    if (!series.sirali) { const noon = t => { const d = new Date(t); d.setHours(12, 0, 0, 0); return d; }, key = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(), m = new Map(); P.forEach(x => { const k = key(noon(x.t)); m.set(k, (m.get(k) || 0) + x.v); }); const d = noon(P[0].t), end = noon(P.at(-1).t).getTime(); P = []; for (let i = 0; d.getTime() <= end && i < 4000; i++) { P.push({ t: d.getTime(), v: m.get(key(d)) || 0 }); d.setDate(d.getDate() + 1); } } /* boş günler 0; YEREL gün (saat dilimi kayması olmasın) */
    const n = P.length, x = P.map((_, i) => i), y = P.map(p => p.v), mx = (n - 1) / 2, my = y.reduce((a, b) => a + b, 0) / n;
    const b = x.reduce((a, xi, i) => a + (xi - mx) * (y[i] - my), 0) / x.reduce((a, xi) => a + (xi - mx) ** 2, 0), a0 = my - b * mx, fit = x.map(xi => a0 + b * xi), res = y.map((v, i) => v - fit[i]), sd = Math.sqrt(res.reduce((a, r) => a + r * r, 0) / Math.max(1, n - 2));
    const r2 = 1 - res.reduce((a, r) => a + r * r, 0) / Math.max(1e-9, y.reduce((a, v) => a + (v - my) ** 2, 0));
    const wd = Array(7).fill(0), wc = Array(7).fill(0); P.forEach((p, i) => { const d = new Date(p.t).getDay(); wd[d] += res[i] + my; wc[d]++; }); const wIdx = wd.map((s, d) => wc[d] ? s / wc[d] / Math.max(1e-9, my) : null);
    const ma7 = y.map((_, i) => i >= 6 ? y.slice(i - 6, i + 1).reduce((a, v) => a + v, 0) / 7 : null);
    let cp = null; for (let k = 3; k < n - 3; k++) { const L = y.slice(0, k), R = y.slice(k), mL = L.reduce((a, v) => a + v, 0) / L.length, mR = R.reduce((a, v) => a + v, 0) / R.length, d = Math.abs(mR - mL); if (!cp || d > cp.d) cp = { k, d, mL, mR }; }
    const cpSig = cp && sd > 0 && cp.d > 1.5 * sd / Math.sqrt(Math.min(cp.k, n - cp.k) / 2) ? cp : null;
    const H = 30, fc = Array.from({ length: H }, (_, h) => { const t = P.at(-1).t + (h + 1) * DAY, d = new Date(t).getDay(), base = a0 + b * (n + h), s = series.sirali || wIdx[d] == null ? 1 : wIdx[d]; return Math.max(0, base * s); }), tot = fc.reduce((a, v) => a + v, 0), band = 1.2816 * sd * Math.sqrt(H);
    return { n, b, perMonth: my ? b * 30 / my : 0, r2, wIdx, ma7: ma7.at(-1), cp: cpSig ? { t: P[cpSig.k].t, mL: cpSig.mL, mR: cpSig.mR } : null, fc, tot, lo: Math.max(0, tot - band), hi: tot + band, my, last: y.at(-1) };
  }
  function tsText(src) {
    const s = seriesFrom(src), A = analyze(s), w = A.wIdx.map((v, d) => [d, v]).filter(([, v]) => v != null).sort((a, b) => b[1] - a[1]);
    S.set('lastTs', { t: Date.now(), ad: s.ad, perMonth: A.perMonth, tot: A.tot });
    return { A, text: `📈 ZAMAN SERİSİ — ${s.ad} (${A.n} gün)\n• Eğilim: ${A.b >= 0 ? '↑' : '↓'} günde ${nf(A.b, 2)} · aylık ${A.perMonth >= 0 ? '+' : ''}${pc(A.perMonth)} (açıklayıcılık R² ${nf(A.r2, 2)}${A.r2 < 0.2 ? ' — eğilim zayıf, dalgalanma baskın' : ''})\n• 7 günlük ortalama: ${nf(A.ma7 ?? A.my)} · genel ortalama ${nf(A.my)}${!s.sirali && w.length >= 5 ? `\n• Haftalık örüntü: en güçlü ${DAYS[w[0][0]]} (${pc(w[0][1])} ortalamanın), en zayıf ${DAYS[w.at(-1)[0]]} (${pc(w.at(-1)[1])})` : ''}${A.cp ? `\n• KIRILMA NOKTASI: ${new Date(A.cp.t).toLocaleDateString('tr-TR')} civarı ortalama ${nf(A.cp.mL)} → ${nf(A.cp.mR)}` : '\n• Belirgin kırılma noktası yok'}\n• Önümüzdeki 30 gün tahmini: ${nf(A.tot, 0)} (%80 aralık ${nf(A.lo, 0)} – ${nf(A.hi, 0)})\n(Olasılıksal tahmin; geçmiş örüntü sürerse.)` };
  }

  /* ---------------- 3: gelecek etkisi ---------------- */
  const IMP = `Sen bir neden-sonuç analistisin. Verilen olay gerçekleşirse Beyhan’ın hayatına/işine (fizyoterapist, klinik sahibi, Cizre) olası etkilerini zincir halinde çıkar. Her etki: olasılık (önceki halka gerçekleşirse, 0–1), gecikme_gun (önceki halkadan sonra), buyukluk (−10 çok kötü … +10 çok iyi). En çok 4 birinci halka, her birinin en çok 2 alt etkisi. YALNIZ JSON: {"etkiler":[{"etki":"...","olasilik":0.6,"gecikme_gun":30,"buyukluk":-4,"sonraki":[{"etki":"...","olasilik":0.4,"gecikme_gun":60,"buyukluk":-6}]}]}`;
  function flatten(L, p = 1, d = 0, depth = 0, out = []) { for (const e of (L || []).slice(0, 6)) { const P = p * Math.max(0, Math.min(1, +e.olasilik || 0)), D = d + Math.max(0, +e.gecikme_gun || 0); out.push({ etki: String(e.etki || '').slice(0, 120), p: P, gun: D, b: Math.max(-10, Math.min(10, +e.buyukluk || 0)), depth }); if (depth < 2) flatten(e.sonraki, P, D, depth + 1, out); } return out; }
  async function impact(ev) {
    if (String(ev).trim().length < 5) throw Error('Olayı yaz: “etki analizi: kira %40 artarsa”.');
    const J = O().jsonOf(await O().llm(IMP, 'OLAY: ' + ev, { tier: 'complex', ms: 90000 })); if (!J?.etkiler?.length) throw Error('Etki zinciri üretilemedi.');
    const F = flatten(J.etkiler), exp = F.reduce((a, x) => a + x.p * x.b, 0), worst = [...F].sort((a, b) => a.p * a.b - b.p * b.b)[0], best = [...F].sort((a, b) => b.p * b.b - a.p * a.b)[0];
    const L = S.get('etki', []); L.push({ t: Date.now(), ev: String(ev).slice(0, 100), exp }); S.set('etki', L.slice(-30));
    return `🌊 GELECEK ETKİ ANALİZİ — “${ev}”\n${F.map(x => `${'  '.repeat(x.depth)}${x.depth ? '└ ' : '• '}${x.etki} — olasılık ${pc(x.p)} · ~${x.gun} gün sonra · etki ${x.b > 0 ? '+' : ''}${x.b}`).join('\n')}\n• Beklenen toplam etki: ${exp > 0 ? '+' : ''}${nf(exp, 1)} (olasılık × büyüklük toplamı)\n• En büyük beklenen zarar: ${worst?.b < 0 ? worst.etki + ` (${pc(worst.p)})` : 'yok'} · en büyük fırsat: ${best?.b > 0 ? best.etki + ` (${pc(best.p)})` : 'yok'}\n(Zincir olasılıkları çarpılarak, gecikmeler toplanarak hesaplandı; tahmindir.)`;
  }

  /* ---------------- 9: karşı-olgusal ---------------- */
  function counterfactual(spec, days = 90) {
    const f = fold(spec), num = re => { const m = f.match(re); return m ? +m[1].replace(',', '.') / 100 : 0; };
    const dp = num(/(?:fiyat|ucret|ücret|seans ucreti)\s*([+-]?\d+(?:[.,]\d+)?)/), dv = num(/(?:hasta|seans|hacim|musteri|müşteri)\s*([+-]?\d+(?:[.,]\d+)?)/), dc = num(/(?:gider|maliyet|kira)\s*([+-]?\d+(?:[.,]\d+)?)/);
    if (!dp && !dv && !dc) throw Error('Örnek: “ya olsaydı: fiyat +10, hasta -5” ya da “ya olsaydı: kira +20”.');
    const since = new Date(Date.now() - days * DAY).toISOString().slice(0, 10), L = (store.get('ledger', []) || []).filter(x => x.d >= since);
    const G = L.filter(x => x.type === 'gelir').reduce((a, x) => a + (+x.amt || 0), 0), C = L.filter(x => x.type === 'gider').reduce((a, x) => a + (+x.amt || 0), 0);
    if (!G && !C) throw Error(`Son ${days} günde kasa kaydı yok — karşı-olgusal hesap için kasa verisi gerekir.`);
    const r = rng(42), N = 10000, alt = new Float64Array(N);
    for (let i = 0; i < N; i++) { const u = (r() + r() + r()) / 3 * 2 - 1, vv = dv + Math.abs(dv || dp * 0.3) * 0.5 * u, pp = dp * (1 + 0.1 * (r() * 2 - 1)); alt[i] = G * (1 + pp) * (1 + vv) - C * (1 + dc); }
    const act = G - C, s = Array.from(alt).sort((a, b) => a - b), mean = s.reduce((a, b) => a + b, 0) / N, better = s.filter(x => x > act).length / N;
    S.set('lastCf', { t: Date.now(), spec: String(spec).slice(0, 80), act, mean, better });
    return { act, mean, better, text: `🔀 KARŞI-OLGUSAL — son ${days} gün, “${spec}” olsaydı\n• GERÇEKTE: gelir ${nf(G, 0)} − gider ${nf(C, 0)} = net ${nf(act, 0)} TL\n• ALTERNATİF GEÇMİŞ (10.000 senaryo; hasta tepkisi belirsizliğiyle): net ortalama ${nf(mean, 0)} TL · %90 aralık ${nf(s[Math.floor(N * 0.05)], 0)} – ${nf(s[Math.floor(N * 0.95)], 0)}\n• Fark: ${mean - act >= 0 ? '+' : ''}${nf(mean - act, 0)} TL · daha iyi olma olasılığı ${pc(better)}\n(Varsayım: değişiklik tüm döneme uygulanırdı; hasta tepkisi verdiğin oranın ±%50’si belirsiz.)` };
  }
  function decisionCf() {
    const D = (store.get('omega.decisions', []) || []).at(-1); if (!D) return 'Karşılaştırılacak karar yok — önce “karar simüle et: …”.';
    const body = D.text.replace(/ufuk\s*\d{1,3}/i, ''); let R; try { R = O().simulate(body.split(/[;\n]/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(.+?)\s+(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)\s*$/); const n = v => +String(v).replace(',', '.'); return { ad: m[1], min: n(m[2]), ol: n(m[3]), max: n(m[4]) }; }), { n: 10000 }); } catch { return 'Son karar metni yeniden simüle edilemedi.'; }
    const w = R.find(x => x.ad === D.winner) || R[0], others = R.filter(x => x !== w);
    return `🔀 KARŞI-OLGUSAL KARAR — “${D.winner}” seçildi (${new Date(D.t).toLocaleDateString('tr-TR')})\n${others.map(o => `• “${o.ad}” seçilseydi: beklenen ${nf(o.mean)} (seçilene göre ${nf(o.mean - w.mean)}) · daha iyi çıkma olasılığı ${pc(O().pairWin(o, w))}`).join('\n')}${D.outcome ? `\n• Gerçek sonuç: ${D.outcome}` : '\n• Gerçek sonucu 14 gün sonra soracağım (karar karnesi).'}`;
  }

  /* ---------------- 10: en uygun zaman ---------------- */
  function bestTime(kind = '') {
    const f = fold(kind), out = [];
    if (/kampanya|indirim|reklam|duyuru|paylas|instagram|gonderi/.test(f) || /hasta|randevu|seans/.test(f)) { try { const A = analyze(seriesFrom(/hasta|randevu|seans/.test(f) ? 'seans' : 'kasa')); const w = A.wIdx.map((v, d) => [d, v]).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1]); if (w.length >= 5) out.push(/kampanya|indirim|reklam|duyuru/.test(f) ? `Verine göre en zayıf gün ${DAYS[w[0][0]]} (${pc(w[0][1])}) → kampanyayı bir gün önce (${DAYS[(w[0][0] + 6) % 7]}) duyur, o günü doldur` : `Verine göre en boş gün ${DAYS[w[0][0]]} → yeni randevuları oraya yönlendir; en yoğun ${DAYS[w.at(-1)[0]]}`); } catch {} }
    const ev = EV().filter(e => e.oldu == null).map(e => ({ e, d50: Math.log(2) / e.lam })).sort((a, b) => a.d50 - b.d50)[0];
    if (ev && (/risk|onlem|önlem|tedbir/.test(f) || !out.length)) out.push(`ZOİ: “${ev.e.ad}” riski ~${Math.round(ev.d50)} günde %50’yi geçiyor → önlem için son uygun zaman ${new Date(Date.now() + ev.d50 * 0.6 * DAY).toLocaleDateString('tr-TR')} (eşiğin %60’ı)`);
    const base = O()?.bestTime ? O().bestTime(kind).split('\n')[1] : ''; if (base) out.push(base);
    return `⏱ EN UYGUN ZAMAN${kind ? ' — ' + kind : ''}\n${out.map(x => '• ' + x).join('\n') || '• Yeterli veri yok.'}`;
  }

  /* ---------------- chronos testi ---------------- */
  async function chronosTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(1, 'Zaman–Olasılık İşlemcisi', async () => { const e = { lam: lam(0.3, 180) }; const p180 = Pby(e, 180), p360 = Pby(e, 360); return { ok: Math.abs(p180 - 0.3) < 1e-9 && Math.abs(p360 - 0.51) < 0.001, k: `%30/180 gün → 360 günde ${pc(p360)} (doğru: 1−0,7² = %51) · ${EV().length} olay izleniyor` }; });
    await T(2, 'Zamansal veri işleme', async () => { const A = analyze({ ad: 't', P: Array.from({ length: 28 }, (_, i) => ({ t: Date.now() - (28 - i) * DAY, v: 100 + 2 * i + (new Date(Date.now() - (28 - i) * DAY).getDay() === 1 ? 40 : 0) })) }); return { ok: Math.abs(A.b - 2) < 0.6 && A.wIdx[1] > 1.15, k: `eğilim günde ${nf(A.b, 2)} (gerçek 2) · Pazartesi etkisi ${pc(A.wIdx[1])}` }; });
    await T(3, 'Gelecek etkisi', async () => { const F = flatten([{ etki: 'a', olasilik: 0.5, gecikme_gun: 10, buyukluk: -4, sonraki: [{ etki: 'b', olasilik: 0.4, gecikme_gun: 20, buyukluk: -6 }] }]); return { ok: F[1].p === 0.2 && F[1].gun === 30, k: 'zincir olasılığı çarpılır (0,5×0,4=0,2), gecikme toplanır (30 gün)' }; });
    await T(4, 'Alternatif gelecekler', async () => ({ ok: typeof O()?.futures === 'function', k: 'iyimser / olası / kötümser senaryolar (“olası gelecekler”)' }));
    await T(5, 'Yeni veriyle güncelleme', async () => { const save0 = EV(); zoiAdd('__test olay', 20, 100); const a = Pby(find('__test olay'), 100); zoiUpdate('__test olay', 4, 'test kanıtı'); const b = Pby(find('__test olay'), 100); S.set('zoi', save0); return { ok: b > a + 0.2, k: `kanıt (×4) → 100 günlük olasılık ${pc(a)} → ${pc(b)}` }; });
    await T(6, 'Bayes', async () => { const p = O().bayes(0.1, 0.9, 0.2); return { ok: Math.abs(p - 0.3333) < 0.001, k: `önsel %10, test duyarlılığı %90, yanlış pozitif %20 → ${pc(p)} (doğru: %33)` }; });
    await T(7, 'Monte Carlo', async () => { const r = O().simulate([{ ad: 'A', min: 0, ol: 10, max: 20 }], { n: 20000 }); return { ok: Math.abs(r[0].mean - 10) < 0.2, k: `20.000 senaryo · üçgen(0,10,20) ortalaması ${nf(r[0].mean, 2)} (kuram 10)` }; });
    await T(8, 'Risk ve fırsat analizi', async () => ({ ok: typeof O()?.riskScan === 'function', k: 'yaklaşan riskler + fırsatlar (“risk tara”)' }));
    await T(9, 'Karşı-olgusal simülasyon', async () => { const L0 = store.get('ledger', []); store.set('ledger', [{ d: new Date().toISOString().slice(0, 10), type: 'gelir', amt: 10000 }, { d: new Date().toISOString().slice(0, 10), type: 'gider', amt: 2000 }]); let r; try { r = counterfactual('fiyat +10'); } finally { store.set('ledger', L0); } return { ok: r.act === 8000 && Math.abs(r.mean - 9000) < 150, k: `net 8.000 → fiyat +%10 olsaydı ≈${nf(r.mean, 0)} (kuram 9.000)` }; });
    await T(10, 'En uygun karar/eylem zamanı', async () => ({ ok: /EN UYGUN ZAMAN/.test(bestTime('kampanya')), k: 'verindeki haftalık örüntü + aktif saatlerin + ZOİ risk eşiği' }));
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `⏳ CHRONOS TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    zoi_olay: { d: 'zoi_olay|olay|olasılık %|ufuk (ör. 6 ay) — olayı zaman–olasılık eğrisi olarak izlemeye alır', run: ([a, p, h]) => zoiAdd(a, p, horizonDays(h)) },
    zoi_guncelle: { d: 'zoi_guncelle|olay|kanıt oranı (ör. 3 = kanıt olayı 3 kat destekliyor; 0.5 = zayıflatıyor)|not — olasılığı yeni veriyle günceller', run: ([a, lr, n]) => zoiUpdate(a, lr, n) },
    zaman_serisi: { d: 'zaman_serisi|kasa/seans ya da sayılar — eğilim, haftalık örüntü, kırılma noktası, 30 gün tahmini', run: ([s]) => tsText(s || 'kasa').text },
    etki_analizi: { d: 'etki_analizi|olay — olayın gelecekteki etkileri: neden-sonuç zinciri, birikimli olasılık, gecikme, beklenen etki', run: ([e]) => impact(String(e || '')) },
    karsi_olgu: { d: 'karsi_olgu|değişiklik (ör. fiyat +10, hasta -5) ya da “karar” — alternatif geçmiş simülasyonu', run: ([s]) => /karar/.test(fold(s || '')) ? decisionCf() : counterfactual(String(s || '')).text },
    en_uygun_an: { d: 'en_uygun_an|iş (kampanya, randevu, önlem…) — verine ve risk eğrisine göre en uygun eylem zamanı', run: ([k]) => bestTime(String(k || '')) },
    chronos_testi: { d: 'chronos_testi — zaman–olasılık motorunun 10 işlevini sınar', run: async () => (await chronosTest()).text }
  });
  TOOL_GROUPS.push([/olasılık|olasilik|zoi|zaman serisi|eğilim|trend|tahmin|etki|olursa|olsaydı|olsaydi|karşı-olgu|senaryo|ne zaman|en uygun|chronos/i, /^(zoi_olay|zoi_guncelle|zaman_serisi|etki_analizi|karsi_olgu|en_uygun_an|chronos_testi|karar_simule|hipotez|monte_carlo)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    const tryR = fn => { try { return fn(); } catch (e) { return '⚠ ' + e.message; } };
    if (/^(chronos testi|zaman olasilik testi)$/.test(f)) return later(async () => (await chronosTest()).text, '⏳ CHRONOS sınanıyor…');
    if ((m = t.match(/^zoi olay\s*[:,]\s*(.+?)\s+%?\s*(\d+(?:[.,]\d+)?)\s*%?\s*(.*)$/i))) return tryR(() => zoiAdd(m[1], m[2], horizonDays(m[3])));
    if ((m = t.match(/^zoi güncelle\s*[:,]\s*(.+?)\s+(?:kanıt|kanit|oran)\s+([\d.,]+)\s*(.*)$/i))) return tryR(() => zoiUpdate(m[1], +m[2].replace(',', '.'), m[3]));
    if ((m = t.match(/^zoi\s+(oldu|olmadı|olmadi)\s*[:,]\s*(.+)$/i))) return tryR(() => { const e = find(m[2]); e.oldu = /oldu$/i.test(m[1]); e.kanit.push({ t: Date.now(), not: e.oldu ? 'GERÇEKLEŞTİ' : 'GERÇEKLEŞMEDİ (kapandı)' }); save(e); return zoiText(e); });
    if (/^(zoi olaylar|zoi|zaman olasilik olaylari)$/.test(f)) return zoiList();
    if ((m = t.match(/^zoi\s*[:,]\s*(.+)$/i))) return tryR(() => zoiText(find(m[1])));
    if ((m = t.match(/^(?:zaman serisi|zaman serisi analizi|eğilim analizi|egilim analizi)\s*[:,]?\s*(.*)$/i))) return tryR(() => tsText(m[1] || 'kasa').text);
    if ((m = t.match(/^(?:etki analizi|gelecek etkisi|ne olur)\s*[:,]\s*(.{5,})$/i))) return later(() => impact(m[1]), '🌊 Neden-sonuç zinciri hesaplanıyor…');
    if ((m = t.match(/^(?:ya olsaydı|ya olsaydi|karşı olgu|karsi olgu|karşı-olgu)\s*[:,]\s*(.+)$/i))) return tryR(() => /^(son )?karar/i.test(m[1]) ? decisionCf() : counterfactual(m[1]).text);
    if ((m = t.match(/^(?:en uygun zaman|ne zaman yapayım|ne zaman yapayim|en uygun an)\s*[:,]\s*(.+)$/i))) return bestTime(m[1]);
    return _lc(t0);
  };

  window.jarvisChronos = { zoiAdd, zoiUpdate, zoiTick, find, Pby, lam, seriesFrom, analyze, tsText, impact, flatten, counterfactual, decisionCf, bestTime, chronosTest };
})();
