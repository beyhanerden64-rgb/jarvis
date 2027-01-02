'use strict';
/* SATÜRN 45.5 — EGEMEN ZEKÂ VE GÜVENCE (10 özellik)
 *  1 YAŞAYAN BİLGİ AĞI       — yeni bilgi (hafıza/not) kaydedildiği an etkilediği ESKİ bilgiler ve KARARLAR bulunur: sayısı değişen → eskimiş,
 *                              olumsuzlanan → çelişki, ilgili karar → yeniden değerlendir; “bilgi ağını güncelle” eskiyi arşivler (geri alınabilir)
 *  2 SÜRTÜNMESİZ ZEKÂ        — komut geçmişinden zaman kaybı: hep art arda yapılan işler (→ tek dokunuş), anlaşılmayıp yeniden yazılan komutlar
 *                              (→ öğrenilmiş eş anlam), hep “evet” denen onaylar (→ yetki önerisi); “sürtünmeyi kaldır” uygular
 *  3 OLASILIKSAL İŞLEMCİ     — eksik bilgiyle karar: belirsizler aralıkla, Monte Carlo; en iyi seçenek + kazanma olasılığı;
 *                              TAM BİLGİNİN DEĞERİ (EVPI) ve her eksik bilginin kısmi değeri (EVPPI) → “önce şunu öğren”
 *  4 ZEKÂ ÖNBELLEĞİ          — olası bir sonraki isteğin cevabı önceden hazırlanır (komut zinciri + saat örüntüsü) → anında cevap; güncel veri araçları
 *                              tipik saatinde önceden çekilir; hiçbir yazma/gönderme önceden yapılmaz
 *  5 DİNAMİK DUYUSAL AĞ      — izinli kamera/mikrofon/konum/hareket/ışık/pil/ağ + akıllı ev sensörleri + eklediğin https kameralar tek kayıt;
 *                              izinli olanlar ortak algıda birleşir (kamera/mikrofon kendiliğinden ASLA açılmaz)
 *  6 DİJİTAL İŞLEM GARANTİSİ — gönderme/kayıt/ödeme türü her işlem ÇALIŞMADAN ÖNCE günlüğe yazılır (çökme/kopma dayanıklı); aynı işlem
 *                              yanlışlıkla iki kez yapılmaz (eş anahtar); yarıda kalanlar açılışta bulunur, ne yapılacağına sen karar verirsin
 *  7 EVRENSEL UYUMLULUK      — her entegrasyonun sağlığı izlenir; bir güncellemeyle bozulan (önceden çalışan, şimdi kalıcı hata veren) okuma aracı
 *                              güvenli muadile yönlendirilir; bağlayıcının veri alanı değişirse yeni alan bulunup bağlayıcı onarılır (geri alınabilir)
 *  8 MATEMATİKSEL GÜVENCE    — kritik algoritmalar (formül motoru, karar zinciri, hata aşısı, çift işlem kilidi, bilginin değeri, temsilci yetkisi)
 *                              belirlenen kurallara karşı SINIRLI ALANDA TÜKENMELİ doğrulanır; “doğrula: …” ile kendi araçların da
 *  9 EGEMEN ZEKÂ             — internet/bulut/API kesilince: bilgi paketi → cihaz içi model (Gemini Nano, varsa) → yerel hafıza araması → yerel hesap
 * 10 ÜRETKEN EKOSİSTEM       — Satürn’ün ürettiği araçlar (oz_) girdi/çıktı türüne göre birbirine bağlanır; zincir korumalı alanda doğrulanır ve
 *                              tek başına hiçbirinin yapamadığı YENİ işlev olarak kurulur */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('egemen.' + k, d ?? null), set: (k, v) => store.set('egemen.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }, nf = (x, d = 2) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const O = () => window.jarvisOmega;
  const J = async (sys, user, o = {}) => O().jsonOf(await O().llm(sys, user, { alt: true, ...o })) || {};
  const calc = (e, v) => window.jarvisBenlik.calc(e, v);
  const ago = t => { const s = (Date.now() - t) / 1000; return s < 90 ? Math.round(s) + ' sn' : s < 5400 ? Math.round(s / 60) + ' dk' : Math.round(s / 3600) + ' sa'; };
  const STOPW = /^(ve|ile|icin|bir|bu|su|da|de|mi|mu|ama|gibi|cok|daha|en|ben|benim|bana|olarak|olan|var|yok|ne|her|artik|simdi|degil|kadar|oldu|olur|olsun)$/;
  const toks = s => [...new Set(fold(s).replace(/[^\p{L}\d ]/gu, ' ').split(/\s+/).filter(w => w.length > 2 && !STOPW.test(w) && !/^\d/.test(w)).map(w => w.slice(0, 5)))];
  const nums = s => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.'));
  const hash = s => { let h = 5381; for (const c of String(s)) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return h.toString(36); };
  let selfWrite = false;

  /* ================= 1: YAŞAYAN BİLGİ AĞI ================= */
  const NEG = /(değil|degil|\byok\b|artık|artik|bıraktım|biraktim|vazgeçtim|vazgectim|iptal|kapattım|kapattim|yapmıyorum|yapmiyorum|istemiyorum|kalmadı|kalmadi)/i;
  function relate(a, b) { const A = toks(a), B = new Set(toks(b)), i = A.filter(w => B.has(w)).length; return { i, j: i / Math.max(1, A.length + B.size - i) }; }
  function review(text, pool, decisions = []) {
    const R = { eskimis: [], celiski: [], etkilenen: [], kararlar: [] };
    for (const it of pool) {
      const r = relate(text, it.text); if (r.i < 2 && r.j < 0.3) continue;
      const nN = nums(text), nO = nums(it.text), x = { id: it.id, text: short(it.text, 140) };
      if (r.j >= 0.34 && nN.length && nO.length && nN.join('|') !== nO.join('|')) R.eskimis.push({ ...x, neden: `değer değişti: ${nO.join(', ')} → ${nN.join(', ')}` });
      else if (r.j >= 0.34 && NEG.test(text) !== NEG.test(it.text)) R.celiski.push({ ...x, neden: NEG.test(text) ? 'yeni bilgi bunu olumsuzluyor' : 'eski bilgi olumsuzdu, yeni bilgi olumlu' });
      else R.etkilenen.push(x);
    }
    for (const d of decisions) { const r = relate(text, `${d.text || ''} ${d.winner || ''}`); if (r.i >= 2 || r.j >= 0.3) R.kararlar.push({ t: d.t, text: short(d.text, 120), winner: d.winner || '' }); }
    return R;
  }
  if (typeof saveItem === 'function') {
    const _save = saveItem;
    saveItem = i => {
      const fresh = i && /^(memory|note)$/.test(i.kind) && !(i.id && items.some(x => x.id === i.id)) && !String(i.id || '').startsWith('__') && !selfWrite;
      const pool = fresh&&!i.private ? items.filter(x => !x.private&&!x.arsiv&&/^(memory|note)$/.test(x.kind)) : null;
      const id = _save(i);
      if (id && pool && pool.length && !guest()) try {
        const R = review(i.text, pool, store.get('omega.decisions', []) || []);
        if (R.eskimis.length + R.celiski.length + R.kararlar.length + R.etkilenen.length) {
          const L = S.get('ag', []); L.push({ t: Date.now(), id, yeni: short(i.text, 140), ...R, etkilenen: R.etkilenen.slice(0, 8) }); S.set('ag', L.slice(-30));
          if (R.eskimis.length || R.celiski.length || R.kararlar.length) setTimeout(() => { try { note(`🕸 Yeni bilgi ${R.eskimis.length + R.celiski.length} eski bilgiyi ve ${R.kararlar.length} kararı etkiliyor (“yaşayan bilgi ağı”).`); } catch {} }, 50);
        }
      } catch {}
      return id;
    };
  }
  const agText = () => { const L = S.get('ag', []); if (!L.length) return '🕸 YAŞAYAN BİLGİ AĞI — henüz bir etki yok. Yeni bir bilgi kaydettiğinde (hafıza/not) etkilediği eski bilgiler ve kararlar burada yeniden değerlendirilir.'; return `🕸 YAŞAYAN BİLGİ AĞI — son ${Math.min(5, L.length)} yeni bilginin etkisi\n` + L.slice(-5).reverse().map(x => `• YENİ: “${x.yeni}” (${new Date(x.t).toLocaleString('tr-TR')})${x.eskimis.map(e => `\n   ⟲ ESKİMİŞ: “${e.text}” — ${e.neden}`).join('')}${x.celiski.map(e => `\n   ⚠ ÇELİŞKİ: “${e.text}” — ${e.neden}`).join('')}${x.kararlar.map(k => `\n   ⚖ YENİDEN DEĞERLENDİR: karar “${k.text}”${k.winner ? ' → ' + k.winner : ''}`).join('')}${x.etkilenen.length ? `\n   ↔ ilişkili ${x.etkilenen.length} bilgi (bağlandı)` : ''}${x.uygulandi ? '\n   ✓ eskiler arşivlendi' : ''}`).join('\n') + '\nEskimiş/çelişen eski bilgileri arşivle: “bilgi ağını güncelle” (geri al: “bilgi ağı geri al”) · derin denetim: “bilgi ağını yeniden değerlendir”'; };
  function applyAg() {
    const L = S.get('ag', []), x = [...L].reverse().find(y => !y.uygulandi && (y.eskimis.length || y.celiski.length)); if (!x) return 'Arşivlenecek eskimiş/çelişen bilgi yok.';
    const ids = new Set([...x.eskimis, ...x.celiski].map(e => e.id)), moved = items.filter(it => ids.has(it.id));
    const A = S.get('arsiv', []); A.push({ t: Date.now(), items: moved }); S.set('arsiv', A.slice(-20));
    moved.forEach(it => removeItem(it.id)); x.uygulandi = true; S.set('ag', L);
    return `🕸 ${moved.length} eskimiş/çelişen bilgi arşivlendi; hafızada artık yeni bilgi “${x.yeni}” geçerli. Geri al: “bilgi ağı geri al”.`;
  }
  function undoAg() { const A = S.get('arsiv', []), x = A.pop(); if (!x) return 'Geri alınacak arşiv yok.'; selfWrite = true; try { x.items.forEach(it => saveItem(it)); } finally { selfWrite = false; } S.set('arsiv', A); return `↩ ${x.items.length} bilgi hafızaya geri döndü.`; }
  async function deepReview() {
    const M = items.filter(x => /^(memory|note)$/.test(x.kind)).slice(-80);
    if (M.length < 2) return 'Derin değerlendirme için en az 2 hafıza/not gerekli.';
    const R = await J('Sen SATÜRN’ün YAŞAYAN BİLGİ AĞI denetçisisin. Numaralı bilgileri incele: birbiriyle çelişen, biri diğerini eskiten (güncellenmiş) ve kararları etkileyen bağlantıları bul. Yalnız gerçekten olanları yaz, uydurma. YALNIZ JSON: {"celiskiler":[{"a":no,"b":no,"neden":"..."}],"eskiyen":[{"eski":no,"yeni":no,"neden":"..."}],"oneriler":["..."]}', M.map((x, i) => `${i + 1}. ${short(x.text, 200)}`).join('\n') + '\nKARARLAR: ' + (store.get('omega.decisions', []) || []).slice(-8).map(d => short(d.text, 80)).join(' | '));
    const at = n => short(M[(+n || 0) - 1]?.text || '?', 80);
    return `🕸 BİLGİ AĞI DERİN DEĞERLENDİRME (${M.length} bilgi)\n${(R.celiskiler || []).map(c => `⚠ “${at(c.a)}” ↔ “${at(c.b)}” — ${c.neden}`).join('\n') || '✓ çelişki yok'}\n${(R.eskiyen || []).map(c => `⟲ eskimiş: “${at(c.eski)}” → yeni: “${at(c.yeni)}” — ${c.neden}`).join('\n')}${(R.oneriler || []).length ? '\nÖNERİ: ' + R.oneriler.slice(0, 3).join(' · ') : ''}`;
  }

  /* ================= 2: SÜRTÜNMESİZ ZEKÂ ================= */
  function friction(H = store.get('yasam.kmt', []) || [], D = store.get('ikiz.karar', {}) || {}, Y = store.get('ikiz.yetki', []) || []) {
    const C = {}, Al = {}, Rep = {};
    for (let i = 1; i < H.length; i++) {
      const a = H[i - 1], b = H[i], gap = b.t - a.t, fa = fold(a.k), fb = fold(b.k); if (gap > 180e3 || gap < 0 || fa === fb) continue;
      const k = fa + ' » ' + fb; (C[k] ||= { a: a.k, b: b.k, n: 0, ms: 0 }); C[k].n++; C[k].ms += gap;
      if (gap < 90e3 && !a.l && b.l && relate(a.k, b.k).i >= 1) { (Al[fa] ||= { a: a.k, b: b.k, n: 0 }); Al[fa].n++; }
    }
    for (const x of H) { const f = fold(x.k); (Rep[f] ||= { k: x.k, n: 0, gun: new Set() }); Rep[f].n++; Rep[f].gun.add(new Date(x.t).toDateString()); }
    const seq = Object.values(C).filter(x => x.n >= 3).sort((x, y) => y.n - x.n).slice(0, 6).map(x => ({ ...x, sn: Math.round(x.n * (8 + Math.min(60, x.ms / x.n / 1000))) }));
    const alias = Object.values(Al).filter(x => x.n >= 2);
    const onay = Object.entries(D).filter(([c, x]) => x.n >= 5 && x.evet / x.n >= 0.9 && !Y.includes(c)).map(([c, x]) => ({ c, n: x.n }));
    const rutin = Object.values(Rep).filter(x => x.gun.size >= 4 && x.n >= 5).sort((a, b) => b.n - a.n).slice(0, 3).map(x => ({ k: x.k, n: x.n, gun: x.gun.size }));
    const sn = seq.reduce((s, x) => s + x.sn, 0) + alias.reduce((s, x) => s + x.n * 15, 0) + onay.reduce((s, x) => s + x.n * 5, 0);
    return { seq, alias, onay, rutin, sn };
  }
  const frText = (F = friction()) => `🪶 SÜRTÜNMESİZ ZEKÂ — zaman kaybı analizi (tahmini kayıp: ~${Math.round(F.sn / 60)} dk)\n${F.seq.map(x => `• Hep art arda: “${x.a}” → “${x.b}” (${x.n} kez) → tek dokunuşla devam`).join('\n') || '• Tekrarlanan komut zinciri yok'}\n${F.alias.map(x => `• Anlaşılmayıp yeniden yazılan: “${x.a}” → aslında “${x.b}” (${x.n} kez) → eş anlam olarak öğrenilir`).join('\n')}${F.onay.length ? '\n' + F.onay.map(x => `• Hep “evet” dediğin onay: “${x.c}…” (${x.n} kez) → “yetki ver: ${x.c}” ile bir daha sorulmaz`).join('\n') : ''}${F.rutin.length ? '\n' + F.rutin.map(x => `• Her gün elle yazdığın: “${x.k}” (${x.gun} gün) → “her gün 09:00 ${x.k}” gibi zamanlayabilirsin`).join('\n') : ''}\nUygula: “sürtünmeyi kaldır” (onaylar ve zamanlama SENİN kararın; onlara dokunmam)`;
  function removeFriction(F = friction()) {
    const A = S.get('alias', {}), Q = S.get('zincir', {}); let n = 0;
    for (const x of F.alias) if (!A[fold(x.a)]) { A[fold(x.a)] = x.b; n++; }
    for (const x of F.seq) if (!Q[fold(x.a)]) { Q[fold(x.a)] = x.b; n++; }
    S.set('alias', A); S.set('zincir', Q); return n;
  }

  /* ================= 3: OLASILIKSAL İŞLEMCİ (bilginin değeri) ================= */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function draw(u, r) { if (u.mod == null) return u.min + (u.max - u.min) * r(); const a = u.min, b = u.max, c = u.mod, x = r(), F = (c - a) / ((b - a) || 1); return x < F ? a + Math.sqrt(x * (b - a) * (c - a)) : b - Math.sqrt((1 - x) * (b - a) * (b - c)); }
  function voi(opts, unc, known = {}, N = 4000, seed = 7) {
    const r = rng(seed), V = opts.map(() => new Float64Array(N)), X = unc.map(() => new Float64Array(N));
    for (let s = 0; s < N; s++) { const v = { ...known }; unc.forEach((u, j) => { v[u.ad] = X[j][s] = draw(u, r); }); opts.forEach((o, i) => { V[i][s] = calc(o.formul, v); }); }
    const EV = V.map(a => a.reduce((x, y) => x + y, 0) / N), best = EV.indexOf(Math.max(...EV)), win = opts.map(() => 0);
    let perfect = 0; for (let s = 0; s < N; s++) { let m = -Infinity, k = 0; V.forEach((a, i) => { if (a[s] > m) { m = a[s]; k = i; } }); perfect += m; win[k]++; }
    const evpi = perfect / N - EV[best], B = 20;
    const evppi = unc.map((u, j) => { const idx = [...Array(N).keys()].sort((a, b) => X[j][a] - X[j][b]); let tot = 0; for (let b = 0; b < B; b++) { const sl = idx.slice(Math.floor(b * N / B), Math.floor((b + 1) * N / B)); if (!sl.length) continue; tot += sl.length * Math.max(...V.map(a => sl.reduce((x, s) => x + a[s], 0) / sl.length)); } return { ad: u.ad, deger: Math.max(0, tot / N - EV[best]) }; }).sort((a, b) => b.deger - a.deger);
    return { EV, best, p: win.map(w => w / N), evpi: Math.max(0, evpi), evppi, N };
  }
  function parseDecision(t) {
    const P = String(t).split('|').map(s => s.trim()), opts = [], unc = [], known = {};
    for (const p of P) {
      let m;
      if ((m = p.match(/^(belirsiz(?:ler)?|eksik(?:ler)?)\s*:\s*(.+)$/i))) for (const d of m[2].split(/[,;]\s*/)) { const q = d.match(/^\s*([A-Za-z_]\w*)\s*=\s*(-?[\d.,]+)\s*\.\.\s*(-?[\d.,]+)(?:\s*\.\.\s*(-?[\d.,]+))?\s*$/); if (!q) throw Error('Belirsiz biçimi: ad=en_az..en_çok (ya da en_az..en_olası..en_çok) — “' + d + '”'); const n = x => +String(x).replace(',', '.'); if (q[4] != null) unc.push({ ad: q[1], min: n(q[2]), mod: n(q[3]), max: n(q[4]) }); else unc.push({ ad: q[1], min: n(q[2]), max: n(q[3]) }); }
      else if ((m = p.match(/^bilinen(?:ler)?\s*:\s*(.+)$/i))) for (const d of m[1].split(/[,;]\s*/)) { const q = d.match(/^\s*([A-Za-z_]\w*)\s*=\s*(-?[\d.,]+)\s*$/); if (q) known[q[1]] = +q[2].replace(',', '.'); }
      else for (const o of p.split(/;\s*/)) { const q = o.match(/^\s*([^:]{1,40}):\s*(.+)$/); if (q) opts.push({ ad: q[1].trim(), formul: q[2].trim() }); }
    }
    if (opts.length < 2) throw Error('En az 2 seçenek gerekli: “A: formül; B: formül | belirsiz: x=10..30 | bilinen: z=5”');
    const vars = Object.fromEntries([...Object.entries(known), ...unc.map(u => [u.ad, (u.min + u.max) / 2])]);
    for (const o of opts) { try { calc(o.formul, vars); } catch (e) { throw Error(`“${o.ad}” formülü: ${e.message}${/bilinmeyen alan: (\w+)/.test(e.message) ? ' — bu eksik bilgiye bir aralık ver (belirsiz: ' + e.message.split(': ')[1] + '=..)' : ''}`); } }
    return { opts, unc, known };
  }
  const voiText = (D, R) => `🎲 OLASILIKSAL İŞLEMCİ — eksik bilgiyle karar (${nf(R.N, 0)} senaryo)\n${D.opts.map((o, i) => `${i === R.best ? '★' : '•'} ${o.ad}: beklenen ${nf(R.EV[i])} · en iyi olma olasılığı %${Math.round(R.p[i] * 100)}`).join('\n')}\nŞU ANKİ BİLGİYLE EN İYİ: ${D.opts[R.best].ad}\nTAM BİLGİNİN DEĞERİ (EVPI): ${nf(R.evpi)}${R.evpi < 1e-9 ? ' — eksik bilgiler kararı değiştirmiyor; hemen karar verebilirsin' : ''}\nEN DEĞERLİ EKSİK BİLGİ:\n${R.evppi.map((x, i) => `${i + 1}. ${x.ad} — öğrenirsen beklenen kazanç +${nf(x.deger)}${i === 0 && x.deger > 0 ? '  ← önce bunu öğren' : ''}`).join('\n')}\n(Bir bilgiyi öğrenmenin maliyeti bu değerden yüksekse, öğrenmeden karar vermek daha akıllıca.)`;
  async function decideFree(t) {
    let D;
    if (/\|/.test(t) && /\.\./.test(t)) D = parseDecision(t);
    else {
      const j = await J('Sen SATÜRN’ün OLASILIKSAL İŞLEMCİSİsin. Kullanıcının kararını sayısal modele çevir: seçenekler (her biri kazanç/değer formülü; yalnız + - * / ( ) ve değişken adları), belirsiz değişkenler (gerçekçi en az/en olası/en çok), bilinenler. Değişken adları ascii, alt çizgili. Kullanıcı Cizre’de fizyoterapist. YALNIZ JSON: {"secenekler":[{"ad":"...","formul":"..."}],"belirsiz":[{"ad":"x","min":0,"mod":0,"max":0,"aciklama":"..."}],"bilinen":{"ad":0}}', short(t, 1500));
      D = { opts: (j.secenekler || []).filter(o => o.ad && o.formul), unc: (j.belirsiz || []).filter(u => u.ad && Number.isFinite(+u.min) && Number.isFinite(+u.max)).map(u => ({ ad: u.ad, min: +u.min, max: +u.max, mod: Number.isFinite(+u.mod) && +u.mod >= +u.min && +u.mod <= +u.max ? +u.mod : null, aciklama: u.aciklama })), known: j.bilinen || {} };
      if (D.opts.length < 2) throw Error('Kararı sayısal modele çeviremedim; seçenekleri ve belirsizleri yaz: “A: formül; B: formül | belirsiz: x=10..30”.');
    }
    const R = voi(D.opts, D.unc, D.known);
    const L = S.get('kararlar', []); L.push({ t: Date.now(), soru: short(t, 120), en_iyi: D.opts[R.best].ad, evpi: R.evpi, ilk: R.evppi[0]?.ad }); S.set('kararlar', L.slice(-30));
    return voiText(D, R) + (D.unc.some(u => u.aciklama) ? '\nVARSAYIMLAR: ' + D.unc.map(u => `${u.ad}=${u.min}..${u.max}${u.aciklama ? ' (' + short(u.aciklama, 50) + ')' : ''}`).join(' · ') : '');
  }

  /* ================= 4: ZEKÂ ÖNBELLEĞİ ================= */
  const NOISE = /^(egemen\.|refleks\.(log|paket)|yasam\.kmt|tarama\.|voiceLog|voiceRecovery|appErrors|oplog|archive|chat|pendingTask|proLastContent|cortex\.|omega\.(perf|toolStats|metrics|sicil)|orkestra\.sicil|metabilis\.|nesil\.(wm|super)|benlik\.snap)|(Log|log|\.t|At|\.at|Stat|stats|Hist|hist|seen|Seen)$/;
  let writes = 0;
  { const _set = store.set; store.set = (k, v) => { const r = _set(k, v); if (!NOISE.test(String(k))) writes++; return r; }; }
  const READ_ONLY = /^(ajanda|sabah brifingi|yarim islerim|aliskanlik oruntulerim|bildirim filtresi|tasarruf firsatlari|dijital ikizim|baglantilar|gercerklik modeli|gerceklik modeli|kisa yollarim|yetenek dna|reflekslerim|hata asisi|gorunmez os|duyusal ag|islem garantisi|uyumluluk raporu|egemen mod|ekosistem|bilgi agi|surtunme analizi|zeka onbellegi|ekranlarim|koprulerim|kopruler|canli kurallar|dunya modeli|omega durumu|yetkilerim|arenam|rüya raporu|ruya raporu|kaynak butcesi|belgelerim|egitim|merak sorulari|yetenek haritam|ajan karnesi)$/;
  const CACHE = new Map(), CST = () => S.get('onbellek', { hit: 0, miss: 0, ms: 0, tool: 0 });
  const syncOK = new Set(S.get('senkron', []));
  function predictNext(f, H = store.get('yasam.kmt', []) || []) { const C = {}; for (let i = 1; i < H.length; i++) if (fold(H[i - 1].k) === f && H[i].t - H[i - 1].t < 180e3 && fold(H[i].k) !== f) { const b = fold(H[i].k); C[b] = (C[b] || 0) + 1; } return Object.entries(C).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 2); }
  function prepare(f, lc) { if (!READ_ONLY.test(f) || !syncOK.has(f)) return false; const t0 = performance.now(); let r; try { r = lc(f); } catch { return false; } if (typeof r !== 'string' || r.length < 20) return false; CACHE.set(f, { r, t: Date.now(), w: writes, ms: performance.now() - t0 }); return true; }
  const TOOL_TTL = [[/doviz|kur|kripto|altin|borsa|bist|piyasa|hisse/, 180e3], [/hava/, 1800e3], [/haber|gundem/, 900e3], [/namaz|ezan/, 6 * 3600e3], [/deprem/, 300e3]];
  const ttlOf = n => (TOOL_TTL.find(([re]) => re.test(n)) || [])[1] || 0;
  const TCACHE = new Map();

  /* ================= 6: DİJİTAL İŞLEM GARANTİSİ ================= */
  const TXRE = /gonder|mesaj|whatsapp|telegram|eposta|mail|sms|paylas|yayinla|odeme|hasta_ekle|seans_ekle|program_kaydet|kasa|envanter|portfoy|randevu|fatura|tahsilat|siparis/;
  const isTx = n => !/^(pc|ev|izle)$/.test(n) && !!TOOLS[n] && !TOOLS[n].pending && (TXRE.test(n) || !!TOOLS[n]?.risky);
  const TX = () => S.get('tx', []);
  const txKey = c => hash(fold(String(c)).replace(/\s+/g, ' ').trim());
  function txDecide(Jr, k, now = Date.now(), win = 180e3) { for (let i = Jr.length - 1; i >= 0; i--) { const e = Jr[i]; if (e.k !== k) continue; if (now - e.t > win && e.durum === 'tamam') return 'izin'; if (e.durum === 'tamam') return 'cift'; if (e.durum === 'basladi' || e.durum === 'belirsiz') return now - e.t > DAY ? 'izin' : 'belirsiz'; return 'izin'; } return 'izin'; }
  const allow = new Set();
  function txWrite(e) { const L = TX(), i = L.findIndex(x => x.id === e.id); if (i >= 0) L[i] = e; else L.push(e); return S.set('tx', L.slice(-120))===true&&TX().some(x=>x.id===e.id&&x.durum===e.durum); }
  function recover() { const L = TX(); let n = 0; for (const e of L) if (e.durum === 'basladi' && Date.now() - e.t > 60e3) { e.durum = 'belirsiz'; n++; } if (n) S.set('tx', L); return L.filter(e => e.durum === 'belirsiz' && Date.now() - e.t < DAY); }
  const txText = () => { const L = TX(), B = L.filter(e => e.durum === 'belirsiz'); return `🧾 DİJİTAL İŞLEM GARANTİSİ — ${L.length} işlem günlükte · tamamlanan ${L.filter(e => e.durum === 'tamam').length} · engellenen çift işlem ${S.get('ciftN', 0)}\n${B.length ? '⚠ YARIDA KALAN (bağlantı/çökme): yapılıp yapılmadığı belirsiz — önce kontrol et:\n' + B.slice(-6).map(e => `  #${e.no} ${new Date(e.t).toLocaleString('tr-TR')} ${short(e.call, 90)} → “işlemi tekrarla: ${e.no}” ya da “işlemi kapat: ${e.no}”`).join('\n') : '✓ Yarıda kalan işlem yok'}\n${L.slice(-5).reverse().map(e => `• #${e.no} ${e.durum.toUpperCase()} ${short(e.call, 70)} (${ago(e.t)} önce)`).join('\n')}\nKural: gönderme/kayıt/ödeme türü her işlem çalışmadan ÖNCE kalıcı günlüğe yazılır; aynı işlem 3 dk içinde ikinci kez yapılmaz.`; };

  /* ================= 7: EVRENSEL UYUMLULUK ================= */
  const TRANSIENT = /429|zaman aşımı|failed to fetch|network|50[0234]|yanıt vermedi|çevrimdışı|ÖNLENDİ|kota|İPTAL|DENEME MODU|ENGELLENDİ|onaylamadı/i;
  const HEALTH = () => S.get('saglik', {}), ROUTE = () => S.get('yol', {});
  function health(tool, ok, msg, H = HEALTH()) {
    const x = (H[tool] ||= { ok: 0, fail: 0, sf: 0 });
    if (ok) { x.ok++; x.sf = 0; x.lastOk = Date.now(); const R = ROUTE(); if (R[tool]) { delete R[tool]; S.set('yol', R); } }
    else if (!TRANSIENT.test(msg || '')) { x.fail++; x.sf++; x.lastErr = short(msg, 120); }
    return x;
  }
  function altFor(tool, H = HEALTH()) {
    const groups = (typeof TOOL_GROUPS !== 'undefined' ? TOOL_GROUPS : []).filter(g => g[1] instanceof RegExp && g[1].test(tool));
    const C = new Set(); for (const g of groups) for (const n of Object.keys(TOOLS)) if (n !== tool && g[1].test(n) && !isTx(n) && !WRITE_TOOLS.has(n) && !(H[n]?.sf >= 2)) C.add(n);
    return [...C].sort((a, b) => ((H[b]?.ok || 0) - (H[b]?.fail || 0)) - ((H[a]?.ok || 0) - (H[a]?.fail || 0)))[0] || null;
  }
  function checkBroken(tool, H = HEALTH()) {
    const x = H[tool]; if (!x || x.ok < 3 || x.sf < 2 || isTx(tool) || WRITE_TOOLS.has(tool) || ROUTE()[tool]) return null;
    const alt = altFor(tool, H), R = ROUTE(); R[tool] = { alt, t: Date.now(), until: Date.now() + 6 * 3600e3, neden: x.lastErr || '' }; S.set('yol', R);
    const L = S.get('uyumLog', []); L.push({ t: Date.now(), tool, alt, neden: x.lastErr }); S.set('uyumLog', L.slice(-30));
    try { note(`🔧 “${tool}” entegrasyonu bozuldu (önceden çalışıyordu: ${short(x.lastErr, 60)}). ${alt ? `Güvenli muadil “${alt}” kullanılıyor; 6 saat sonra asıl araç yeniden denenir.` : 'Muadil yok; nedeni “uyumluluk raporu”nda.'}`); } catch {}
    return R[tool];
  }
  function leaves(o, p = '', out = [], d = 0) { if (d > 6 || out.length > 400) return out; if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { const q = p ? p + '.' + k : k; if (v && typeof v === 'object') leaves(v, q, out, d + 1); else out.push(q); } return out; }
  const lev = (a, b) => { const m = a.length, n = b.length, D = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) D[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return D[m][n]; };
  function fieldFix(body, path) {
    if (!path || !body || typeof body !== 'object') return null;
    const want = String(path).split('.'), last = fold(want.at(-1)).replace(/[^a-z0-9]/g, ''), L = leaves(body);
    const sc = L.map(p => { const seg = p.split('.'), l = fold(seg.at(-1)).replace(/[^a-z0-9]/g, ''); let s = 1 - lev(l, last) / Math.max(l.length, last.length, 1); if (l.includes(last) || last.includes(l)) s = Math.max(s, 0.8); const sameDepth = seg.length === want.length ? 0.05 : 0; return { p, s: s + sameDepth }; }).filter(x => x.s >= 0.6).sort((a, b) => b.s - a.s);
    if (!sc.length || (sc[1] && sc[0].s - sc[1].s < 0.05)) return null;
    return sc[0].p;
  }
  function apiDrift(name, body, s) {
    const p = fieldFix(body, s.alan); if (!p) { const L = S.get('uyumLog', []); L.push({ t: Date.now(), tool: 'api_' + name, alt: null, neden: `“${s.alan}” alanı artık yok (eş alan bulunamadı)` }); S.set('uyumLog', L.slice(-30)); return null; }
    const A = store.get('orkestra.api', {}) || {}; if (A[name]) { A[name].alanEski = A[name].alan; A[name].alan = p; A[name].onarim = Date.now(); store.set('orkestra.api', A); }
    const L = S.get('uyumLog', []); L.push({ t: Date.now(), tool: 'api_' + name, alt: `alan “${s.alan}” → “${p}”`, neden: 'servis veri biçimini değiştirdi' }); S.set('uyumLog', L.slice(-30));
    try { note(`🔧 api_${name}: servis güncellenmiş, “${s.alan}” alanı “${p}” oldu — bağlayıcı onarıldı (geri al: “uyumluluğu geri al: ${name}”).`); } catch {}
    return p;
  }
  const compatText = () => { const H = HEALTH(), R = ROUTE(), L = S.get('uyumLog', []), T = Object.entries(H); return `🔧 EVRENSEL UYUMLULUK — ${T.length} entegrasyon izleniyor · sağlıklı ${T.filter(([, x]) => x.sf === 0 && x.ok).length} · bozuk ${T.filter(([, x]) => x.sf >= 2).length}\n${Object.entries(R).map(([t, r]) => `• ${t} BOZUK (${short(r.neden, 60)}) → ${r.alt ? 'muadil: ' + r.alt : 'muadil yok'} · asıl araç ${new Date(r.until).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}’de yeniden denenir`).join('\n') || '• Aktif yönlendirme yok'}\n${L.slice(-5).reverse().map(x => `• ${new Date(x.t).toLocaleString('tr-TR')} ${x.tool}: ${x.neden}${x.alt ? ' → ' + x.alt : ''}`).join('\n')}\nYalnız OKUMA araçları muadile yönlenir; gönderme/kayıt araçları asla başka araca yönlendirilmez.`; };

  /* ================= RUNTOOLS SARMALAYICISI (6 + 7 + 4) ================= */
  const _rt = window.jarvisRunTools;
  if (_rt) window.jarvisRunTools = async function txRun(calls,ctx) {
    if (guest() || !Array.isArray(calls)) return _rt(calls,ctx);
    if(calls.length>1){const lines=[];let image=null,blocked=false;for(const c of [...new Set(calls)]){if(blocked){lines.push(String(c).split('|')[0]+': BEKLETİLDİ — önceki adım doğrulanmadı; gönderilmedi.');continue;}const r=await txRun([c],ctx);lines.push(r?.text||'');image ||= r?.image||null;blocked=!/^[^:\n]+:\s*BAŞARILI\s*—/mu.test(r?.text||'');}return {text:lines.join('\n'),image};}
    const pre = [], batch = [], single = [], now = Date.now(), R = ROUTE();
    for (let c of calls) {
      const parts = String(c).split('|'), name = fold(parts[0].trim());
      const rt = R[name]; if (rt && now > rt.until) { delete R[name]; S.set('yol', R); } else if (rt?.alt && TOOLS[rt.alt]) { c = [rt.alt, ...parts.slice(1)].join('|'); pre.push(`(uyumluluk: ${name} bozuk → ${rt.alt} kullanıldı)`); }
      const tn = fold(String(c).split('|')[0].trim());
      if (isTx(tn)) { const k = txKey(c), d = allow.has(k) ? 'izin' : txDecide(TX(), k); if (d === 'cift') { S.set('ciftN', S.get('ciftN', 0) + 1); pre.push(`${tn}: ENGELLENDİ — ÇİFT İŞLEM: aynı işlem az önce yapıldı (işlem garantisi). Bilerek tekrar edeceksen “işlemi tekrarla” de.`); continue; } if (d === 'belirsiz') { pre.push(`${tn}: BEKLETİLDİ — aynı işlemin önceki denemesi yarıda kaldı; yapılıp yapılmadığı belirsiz. Kontrol et, sonra “işlem garantisi”nden tekrarla.`); continue; } allow.delete(k); single.push({ c, k, tn }); continue; }
      const ttl = ttlOf(tn), hit = ttl && TCACHE.get(txKey(c)); if (hit && now - hit.t < ttl) { TCACHE.delete(txKey(c)); const st = CST(); st.tool++; S.set('onbellek', st); pre.push(hit.text + ` (önceden hazırlandı, ${ago(hit.t)} önce)`); continue; }
      batch.push(c);
    }
    const out = { text: '' }, lines = [...pre];
    if (batch.length) { const r = await _rt(batch, ctx); Object.assign(out, r); lines.push(r?.text || ''); }
    for (const x of single) {
      const no = S.get('txNo', 0) + 1; S.set('txNo', no); const e = { id: x.k + '.' + no, no, k: x.k, call: short(x.c, 200), tool: x.tn, t: Date.now(), durum: 'basladi' }; if(!txWrite(e)){lines.push(x.tn+': BEKLETİLDİ — kalıcı işlem kaydı doğrulanamadı; gönderilmedi.');continue;}
      let r; try { r = await _rt([x.c], ctx); } catch (err) { e.durum = 'hata'; txWrite(e); throw err; }
      const tx = String(r?.text || ''); e.durum = /İPTAL|onaylamadı|DENEME MODU|ENGELLENDİ|ÖNLENDİ/.test(tx) ? 'iptal' : /BAŞARISIZ|HATA|GEÇERSİZ GİRDİ/.test(tx) ? 'hata' : /^[^:\n]+:\s*BAŞARILI\s*—/m.test(tx) ? 'tamam' : 'belirsiz'; e.bitis = Date.now(); if(!txWrite(e)){lines.push(x.tn+': BEKLEMEDE — işlem sonucu kaydedilemedi; yeniden göndermeden kontrol et.');continue;}
      if (r?.image && !out.image) out.image = r.image; lines.push(tx);
    }
    out.text = lines.filter(Boolean).join('\n');
    try { const H = HEALTH(); for (const line of out.text.split('\n')) { const m = line.match(/^([a-z0-9_]+)[^:\n]{0,200}?:\s*(BAŞARILI|BAŞARISIZ)\b(.*)$/i); if (m && TOOLS[m[1]]) { const ok = /BAŞARILI/i.test(m[2]); health(m[1], ok, m[3], H); if (!ok) { S.set('saglik', H); checkBroken(m[1], H); } } } S.set('saglik', H); } catch {}
    try { const TH = S.get('aracSaat', {}); for (const c of batch) { const tn = fold(String(c).split('|')[0].trim()); if (ttlOf(tn)) { const k = String(c).slice(0, 120), x = (TH[k] ||= { h: {}, n: 0 }); x.n++; const h = new Date().getHours(); x.h[h] = (x.h[h] || 0) + 1; } } S.set('aracSaat', TH); } catch {}
    return out;
  };
  async function prefetchTools(force = false) {
    const TH = S.get('aracSaat', {}), h = new Date().getHours(), done = [];
    for (const [c, x] of Object.entries(TH)) {
      const near = (x.h[h] || 0) + (x.h[(h + 1) % 24] || 0); if (!force && near < 3) continue;
      const k = txKey(c), tn = fold(c.split('|')[0]), ttl = ttlOf(tn), e = TCACHE.get(k); if (!ttl || (e && Date.now() - e.t < ttl / 2)) continue;
      try { const r = await _rt([c], {}); const t = String(r?.text || ''); if (/BAŞARILI/.test(t)) { TCACHE.set(k, { text: t, t: Date.now() }); done.push(tn); } } catch {}
      if (done.length >= 3) break;
    }
    if (done.length) S.set('onbellekT', Date.now());
    return done;
  }
  const cacheText = () => { const st = CST(), tot = st.hit + st.miss; return `⚡ ZEKÂ ÖNBELLEĞİ — ${CACHE.size} hazır cevap + ${TCACHE.size} hazır veri\n• Önceden hazırlanmış cevaptan anında sunulan: ${st.hit} (${tot ? '%' + Math.round(st.hit / tot * 100) : '—'} isabet) · kazanılan süre ~${nf(st.ms, 1)} ms\n• Önceden çekilmiş güncel veri kullanımı: ${st.tool}\n• Hazır: ${[...CACHE.keys(), ...[...TCACHE.keys()].map(() => 'veri')].slice(0, 6).join(', ') || '—'}\nNasıl: bir komuttan sonra hep yaptığın işi o anda; döviz/hava/haber gibi verileri baktığın saatte önceden hazırlarım. Hiçbir YAZMA/GÖNDERME önceden yapılmaz; veri değiştiyse hazır cevap atılır.`; };

  /* ================= 5: DİNAMİK DUYUSAL AĞ ================= */
  const BUILTIN = [{ id: 'kamera', ad: 'Kamera', perm: 'camera' }, { id: 'mikrofon', ad: 'Mikrofon', perm: 'microphone' }, { id: 'konum', ad: 'Konum', perm: 'geolocation' }, { id: 'hareket', ad: 'Hareket (ivmeölçer)', has: () => 'DeviceMotionEvent' in window && typeof DeviceMotionEvent.requestPermission !== 'function' }, { id: 'isik', ad: 'Ortam ışığı', has: () => 'AmbientLightSensor' in window }, { id: 'pil', ad: 'Pil', has: () => !!navigator.getBattery }, { id: 'ag', ad: 'Ağ bağlantısı', has: () => true }, { id: 'ekran', ad: 'Ekran / etkinlik', has: () => true }];
  async function registry(o = {}) {
    const off = S.get('kapali', {}), out = [];
    for (const b of BUILTIN) {
      let st; if (b.perm) { st = o.perm?.[b.perm]; if (!st) try { st = (await navigator.permissions.query({ name: b.perm })).state; } catch { st = 'bilinmiyor'; } } else st = b.has() ? 'gerekmez' : 'yok';
      out.push({ id: b.id, ad: b.ad, tur: 'cihaz', izin: st, aktif: (st === 'granted' || st === 'gerekmez') && !off[b.id] });
    }
    const E = o.ha ?? (store.get('refleks.haVarlik', []) || []), haOn = o.haOn ?? !!(store.get('set.haUrl', '') || store.get('set.haToken', ''));
    for (const e of E.filter(e => /^(sensor|binary_sensor|camera)\./.test(e)).slice(0, 40)) out.push({ id: e, ad: e.split('.')[1].replace(/_/g, ' '), tur: 'akıllı ev', izin: haOn ? 'granted' : 'bağlı değil', aktif: haOn && !off[e] });
    for (const d of S.get('dis', [])) out.push({ id: d.id, ad: d.ad, tur: 'dış kamera/sensör', izin: 'granted', aktif: !off[d.id], url: d.url });
    return out;
  }
  async function readAll(Rg, o = {}) {
    const on = id => Rg.some(r => r.id === id && r.aktif), R = { t: Date.now() };
    if (o.read) return { ...R, ...o.read };
    if (on('pil')) try { const b = await navigator.getBattery(); R.pil = { seviye: b.level, sarj: b.charging }; } catch {}
    if (on('ag')) R.ag = { cevrimici: navigator.onLine !== false, tur: navigator.connection?.effectiveType || '' };
    if (on('ekran')) R.ekran = { gorunur: !document.hidden, bostaSn: Math.round((Date.now() - (window.__lastUserMsg || Date.now())) / 1000) };
    if (on('hareket')) R.hareket = await new Promise(res => { let n = 0, s = 0; const f = e => { const a = e.accelerationIncludingGravity || {}; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (m) { n++; s += Math.abs(m - 9.81); } }; addEventListener('devicemotion', f); setTimeout(() => { removeEventListener('devicemotion', f); res(n ? { ornek: n, oynama: +(s / n).toFixed(2) } : null); }, 800); });
    if (on('konum')) R.konum = await new Promise(res => { try { navigator.geolocation.getCurrentPosition(p => res({ lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3), hiz: p.coords.speed }), () => res(null), { timeout: 4000, maximumAge: 600000 }); } catch { res(null); } });
    const ha = Rg.filter(r => r.tur === 'akıllı ev' && r.aktif && !/^camera\./.test(r.id));
    if (ha.length && window.jarvisHA) try { const S0 = await window.jarvisHA('states'); const M = new Map((Array.isArray(S0) ? S0 : []).map(s => [s.entity_id, s])); R.ev = ha.map(h => ({ id: h.id, durum: M.get(h.id)?.state, birim: M.get(h.id)?.attributes?.unit_of_measurement || '' })).filter(x => x.durum != null); } catch {}
    return R;
  }
  function fuse(R, hour = new Date().getHours()) {
    const out = [];
    if (R.ag && !R.ag.cevrimici) out.push('çevrimdışısın — egemen mod (yerel zekâ) hazır');
    if (R.hareket) out.push(R.hareket.oynama < 0.3 ? 'cihaz sabit duruyor' : R.hareket.oynama > 1.5 ? 'hareket halindesin' : 'cihaz elde/hafif hareketli');
    if (R.pil) { if (R.pil.sarj && R.hareket?.oynama < 0.3) out.push('şarjda ve sabit → masada/başucunda'); else if (!R.pil.sarj && R.pil.seviye < 0.2) out.push(`pil %${Math.round(R.pil.seviye * 100)} — tasarruf önerilir`); }
    if (R.konum?.hiz > 3) out.push(`yoldasın (~${Math.round(R.konum.hiz * 3.6)} km/sa) — sesli kısa cevap moduna uygun`);
    if (R.ekran && R.ekran.bostaSn > 1800) out.push((hour >= 23 || hour < 6) ? 'gece ve uzun süredir etkileşim yok → dinlenme saati (bildirimler sessize uygun)' : 'uzun süredir etkileşim yok');
    for (const e of R.ev || []) { const v = +e.durum, f = fold(e.id); if (/kapi|door|pencere|window/.test(f) && e.durum === 'on') out.push(`${e.id.split('.')[1].replace(/_/g, ' ')} açık`); else if (/motion|hareket|presence|occupancy/.test(f) && e.durum === 'on') out.push('evde hareket algılandı'); else if (/sicaklik|temp/.test(f) && Number.isFinite(v)) out.push(v > 28 ? `oda sıcak (${v}${e.birim})` : v < 17 ? `oda soğuk (${v}${e.birim})` : `oda sıcaklığı ${v}${e.birim}`); else if (/nem|humid/.test(f) && v > 70) out.push(`nem yüksek (%${v})`); else if (/lux|isik|illuminance/.test(f) && Number.isFinite(v) && v < 10) out.push('ortam karanlık'); }
    return out;
  }
  async function senseNow(o = {}) { const Rg = await registry(o), R = await readAll(Rg, o), F = fuse(R); const snap = { t: Date.now(), aktif: Rg.filter(r => r.aktif).length, top: Rg.length, okunan: Object.keys(R).filter(k => k !== 't').length, sonuc: F }; if (!o.read) S.set('algi', snap); return { Rg, R, F, snap }; }
  const senseText = ({ Rg, R, F }) => `📡 DİNAMİK DUYUSAL AĞ — ${Rg.filter(r => r.aktif).length}/${Rg.length} algılayıcı ortak algıda\n${Rg.map(r => `${r.aktif ? '●' : '○'} ${r.ad} [${r.tur}] — ${{ granted: 'izinli', gerekmez: 'izin gerekmez', prompt: 'izin sorulmadı', denied: 'izin YOK', yok: 'cihazda yok', bilinmiyor: 'bilinmiyor' }[r.izin] || r.izin}`).join('\n')}\nORTAK ALGI (${new Date(R.t).toLocaleTimeString('tr-TR')}): ${F.join(' · ') || 'olağan durum'}\nGizlilik: kamera ve mikrofon arka planda ASLA açılmaz; yalnız sen istediğinde (“kamerada ne var”). Kapat: “sensörü kapat: konum” · ekle: “sensör ekle: kapı kamerası | https://…/snapshot.jpg”`;

  /* ================= 8: MATEMATİKSEL GÜVENCE ================= */
  function parseDomain(t) { const D = []; for (const d of String(t).split(/[,;]\s*/)) { const m = d.match(/^\s*([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*\.\.\s*(-?\d+)\s*$/); if (!m) throw Error('Alan biçimi: n=0..300 (tam sayı aralığı) — “' + d + '”'); const a = +m[2], b = +m[3]; if (b < a) throw Error('aralık ters'); D.push({ ad: m[1], a, b }); } const n = D.reduce((s, d) => s * (d.b - d.a + 1), 1); if (n > 20000) throw Error(`Alan çok büyük (${n}); en çok 20.000 durum`); return D; }
  function points(D) { let P = [{}]; for (const d of D) { const Q = []; for (const p of P) for (let v = d.a; v <= d.b; v++) Q.push({ ...p, [d.ad]: v }); P = Q; } return P; }
  function parseRules(t) { return String(t).split(/;\s*/).filter(Boolean).map(r => { const m = r.match(/^(.+?)\s*(>=|<=|!=|==|=|<|>)\s*(.+)$/); if (!m) throw Error('Kural biçimi: sonuc = n*(n+1)/2 ; sonuc >= 0'); return { L: m[1].trim(), op: m[2], R: m[3].trim(), src: r.trim() }; }); }
  const cmp = (a, op, b) => { const e = 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)); return op === '=' || op === '==' ? Math.abs(a - b) <= e : op === '!=' ? Math.abs(a - b) > e : op === '>=' ? a >= b - e : op === '<=' ? a <= b + e : op === '>' ? a > b + e : a < b - e; };
  function checkRules(P, outs, rules) { for (let i = 0; i < P.length; i++) { const v = { ...P[i], sonuc: outs[i] }; for (const r of rules) { let ok; try { ok = Number.isFinite(v.sonuc) && cmp(calc(r.L, v), r.op, calc(r.R, v)); } catch (e) { ok = false; } if (!ok) return { ok: false, ce: { nokta: P[i], sonuc: outs[i], kural: r.src } }; } } return { ok: true }; }
  function codeOf(ad) { const a = fold(ad).replace(/^oz_/, ''); return (store.get('omega.tools', []) || []).find(t => t.ad === a) || S.get('eko', []).find(t => t.ad === a) || null; }
  async function verify(target, dom, rule) {
    const D = parseDomain(dom), P = points(D), rules = parseRules(rule); let outs;
    if (/^oz_/i.test(target.trim()) || codeOf(target.trim())) {
      if (D.length !== 1) throw Error('Araç doğrulamasında tek girdi değişkeni olmalı');
      const t = codeOf(target.trim()); if (!t) throw Error('Böyle bir ürettiğim araç yok: ' + target);
      const R = await O().sandbox(t.kod, P.map(p => ({ girdi: String(p[D[0].ad]) })), { reps: 1, ms: 20000 }); outs = R.map(r => r.ok ? +String(r.out).replace(',', '.') : NaN);
    } else outs = P.map(p => { try { return calc(target, p); } catch { return NaN; } });
    const r = checkRules(P, outs, rules); const L = S.get('guvence', []); L.push({ t: Date.now(), hedef: short(target, 40), n: P.length, ok: r.ok }); S.set('guvence', L.slice(-30));
    return r.ok ? `✅ KANITLANDI (sınırlı alanda tükenmeli doğrulama) — “${short(target, 50)}”: ${D.map(d => `${d.ad}=${d.a}..${d.b}`).join(', ')} içindeki ${nf(P.length, 0)} durumun TAMAMI ${rules.length} kurala uyuyor:\n${rules.map(r => '• ' + r.src).join('\n')}\n(Kanıt bu alan için kesindir; alan dışı için değil.)` : `❌ KARŞI ÖRNEK BULUNDU — “${short(target, 50)}”: ${Object.entries(r.ce.nokta).map(([k, v]) => `${k}=${v}`).join(', ')} için sonuç ${Number.isFinite(r.ce.sonuc) ? nf(r.ce.sonuc, 6) : 'hesaplanamadı'} → kural “${r.ce.kural}” sağlanmıyor.`;
  }
  async function assureCore() {
    const P = [], A = (ad, n, ok, k) => P.push({ ad, n, ok, k });
    const keep = k => { const Kk = 'jarvisapp.' + k, raw = localStorage.getItem(Kk); return () => raw === null ? localStorage.removeItem(Kk) : localStorage.setItem(Kk, raw); };
    { let n = 0, bad = null; for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) { n++; const v = calc('a+b*2-(a-b)/2', { a, b }); if (Math.abs(v - (a + b * 2 - (a - b) / 2)) > 1e-12) bad ||= { a, b }; } let z = false; try { calc('a/0', { a: 1 }); } catch { z = true; } A('Formül motoru: işlem önceliği ve sıfıra bölme', n + 1, !bad && z, bad ? `karşı örnek a=${bad.a}, b=${bad.b}` : `${n} durumun tamamı doğru; sıfıra bölme reddedildi`); }
    { const r = rng(11); let bad = 0; const N = 300; for (let i = 0; i < N; i++) { const E = Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ ad: 'e', p: r(), deger: r() * 20 - 10, alt: Array.from({ length: Math.floor(r() * 3) }, () => ({ ad: 'a', p: r(), deger: r() * 20 - 10 })) })); const C = window.jarvisRefleks.chainCalc(E), ev = E.reduce((s, e) => s + e.p * (e.deger + e.alt.reduce((t, a) => t + a.p * a.deger, 0)), 0); if (Math.abs(C.ev - ev) > 1e-9) bad++; } A('Olasılık haritası: beklenen değer = Σ yol olasılığı × değer', N, !bad, bad ? bad + ' ağaçta sapma' : `${N} karar ağacında birebir`); }
    { const b = keep('refleks.asi'); try { store.set('refleks.asi', []); const T = ['HTTP 408', 'HTTP 425', 'HTTP 429 Too Many', 'HTTP 500', 'HTTP 502', 'HTTP 503', 'HTTP 504', 'zaman aşımı', 'Failed to fetch', 'NetworkError']; const bad = T.filter(m => window.jarvisRefleks.vaccinate('__guv_' + hash(m), m)); A('Hata aşısı: geçici hata ASLA kalıcı engel üretmez', T.length, !bad.length, bad.length ? 'yanlış aşı: ' + bad.join(', ') : `${T.length} geçici hata türünün hiçbiri engel üretmedi`); } finally { b(); } }
    { let bad = 0; const N = 200; for (let i = 0; i < N; i++) { const k = 'k' + i, J0 = []; const d1 = txDecide(J0, k, 1000); J0.push({ k, t: 1000, durum: 'tamam' }); const d2 = txDecide(J0, k, 1000 + 1000 * (i % 170)); const d3 = txDecide(J0, k, 1000 + 181e3); const J1 = [{ k, t: 1000, durum: 'hata' }], d4 = txDecide(J1, k, 2000); const J2 = [{ k, t: 1000, durum: 'basladi' }], d5 = txDecide(J2, k, 5000); if (!(d1 === 'izin' && d2 === 'cift' && d3 === 'izin' && d4 === 'izin' && d5 === 'belirsiz')) bad++; } A('İşlem garantisi: aynı işlem penceresinde ikinci kez yürümez', N * 5, !bad, bad ? bad + ' ihlal' : `${N * 5} durumda: ilk izin · tekrar ÇİFT · süre sonra izin · hata sonrası izin · yarım kalan BELİRSİZ`); }
    { const r = rng(5); let bad = 0; const N = 60; for (let i = 0; i < N; i++) { const o = [{ ad: 'A', formul: `x*${(r() * 4).toFixed(2)}+${(r() * 10).toFixed(1)}` }, { ad: 'B', formul: `y*${(r() * 4).toFixed(2)}-x` }]; const R = voi(o, [{ ad: 'x', min: 0, max: 10 }, { ad: 'y', min: 0, max: 10 }], {}, 1500, i + 1); if (!(R.evpi >= -1e-9 && R.evppi.every(e => e.deger >= -1e-9 && e.deger <= R.evpi + 1e-9))) bad++; } A('Bilginin değeri: 0 ≤ EVPPI ≤ EVPI (her eksik bilgi)', N, !bad, bad ? bad + ' ihlal' : `${N} rastgele kararda değişmez sağlandı`); }
    { const b1 = keep('ikiz.karar'), b2 = keep('ikiz.yetki'); try { const W = ['mesaj gönder', 'whatsapp yaz', 'dosyayı sil', 'faturayı öde', 'para transferi', 'havale yap', 'gönderiyi yayınla', 'paylaş', 'programı yükle', 'yetki ver', 'otonomi artır', 'şifre gir', 'anahtar ekle']; const I = window.jarvisIkiz; const D = {}, Y = []; for (const w of W) { const c = I.catOf(w); D[c] = { n: 20, evet: 20 }; Y.push(c); } store.set('ikiz.karar', D); store.set('ikiz.yetki', Y); const bad = W.filter(w => I.delegable(w)); A('Temsilci yetkisi: geri alınamaz işler ASLA devredilmez', W.length, !bad.length, bad.length ? 'devredildi: ' + bad.join(', ') : `${W.length} riskli işin hepsi %100 “evet” geçmişine ve yetkiye rağmen sana soruluyor`); } finally { b1(); b2(); } }
    { const src = fuse.toString() + readAll.toString(); A('Duyusal ağ: kamera/mikrofon arka planda açılmaz', 1, !/getUserMedia|mediaDevices/.test(src), 'ortak algı kodunda kamera/mikrofon erişimi yok (statik denetim)'); }
    const ok = P.filter(p => p.ok).length; S.set('guvenceT', { t: Date.now(), ok, n: P.length, durum: P.reduce((s, p) => s + p.n, 0) });
    return { P, ok, n: P.length, text: `🧮 MATEMATİKSEL GÜVENCE — kritik algoritmalar: ${ok}/${P.length} kural doğrulandı (${nf(P.reduce((s, p) => s + p.n, 0), 0)} durum)\n${P.map(p => `${p.ok ? '✅' : '❌'} ${p.ad} — ${p.k}`).join('\n')}\nYöntem: sınırlı alanda tükenmeli doğrulama (her durum denenir = o alan için kanıt) + değişmez (invariant) denetimi. Kendi araçların: “doğrula: oz_ad | alan: n=0..300 | kural: sonuc >= 0”.` };
  }

  /* ================= 9: EGEMEN ZEKÂ ================= */
  function localSearch(q, n = 3) {
    const Q = toks(q); if (!Q.length) return [];
    const docs = [...items.filter(x => /^(memory|note|task)$/.test(x.kind)).map(x => ({ src: { memory: 'hafıza', note: 'not', task: 'görev' }[x.kind], text: x.text })), ...(store.get('refleks.paket', []) || []).map(p => ({ src: 'bilgi paketi', text: p.q + ' — ' + p.a })), ...Object.values(store.get('kolay.beceri', {}) || {}).map(b => ({ src: 'beceri', text: `${b.ad}: ${(b.steps || []).join(' → ')}` }))];
    return docs.map(d => { const T = new Set(toks(d.text)), i = Q.filter(w => T.has(w)).length; return { ...d, s: i / Q.length }; }).filter(d => d.s >= 0.5).sort((a, b) => b.s - a.s).slice(0, n);
  }
  async function sovereign(q, o = {}) {
    const ex = String(q).replace(/[=?\s]+$/g, '').replace(/[x×]/g, '*').replace(/÷/g, '/');
    if (/^[\d\s+\-*/().,%]+$/.test(ex) && /\d\s*[-+*/%]\s*[\d(]/.test(ex)) try { return { kaynak: 'yerel hesap', text: `${q.trim()} = ${nf(calc(ex.replace(/(\d),(\d)/g, '$1.$2'), {}), 10)}` }; } catch {}
    const h = window.jarvisRefleks?.fromPack?.(q); if (h) return { kaynak: 'bilgi paketi', text: h.a };
    if (!o.noNano && window.jarvisE28) try { const st = await window.jarvisE28.nanoStatus(); if (st.ok) return { kaynak: 'cihaz içi model', text: await window.jarvisE28.nanoAsk(q) }; } catch {}
    const L = localSearch(q); if (L.length) return { kaynak: 'yerel hafıza', text: L.map(d => `• [${d.src}] ${short(d.text, 300)}`).join('\n') };
    return { kaynak: 'yok', text: 'Bu soruya internetsiz cevap verecek yerel bilgim yok. Yerelde çalışanlar: hesap (12*(3+4)), hafıza/not araması, kendi araçların (oz_), formüller, istatistik, sayaç/not/hatırlatma. İnternet gelince tam cevap veririm.' };
  }
  function sovAppend(q, why) { setTimeout(async () => { try { const off = navigator.onLine === false, r = await sovereign(q, { noNano: off }); const L = S.get('log', []); L.push({ t: Date.now(), q: short(q, 80), kaynak: r.kaynak }); S.set('log', L.slice(-40)); const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (b && !b.querySelector('.egm')) b.append(el('div', { class: 'egm', style: 'margin-top:6px;white-space:pre-wrap' }, `🛡 EGEMEN MOD (${why} · kaynak: ${r.kaynak})\n${r.text}`)); } catch {} }, 30); }
  const _think = think;
  think = async (text, o = {}) => {
    const q = typeof text === 'string' ? text.trim() : '', on = () => q && !o.image && !guest() && S.get('acik', '1') === '1';
    let a;
    try { a = await _think(text, o); }
    catch (e) { if (on() && (navigator.onLine === false || /429|50\d|fetch|network|zaman aşımı|yanıt|kota|bağlan/i.test(`${e?.status || ''} ${e?.message || ''}`))) sovAppend(q, navigator.onLine === false ? 'internet yok' : 'yapay zekâ servisi yanıt vermedi'); throw e; }
    if (on() && typeof a === 'string' && /^📴 İnternet yok\. Bu isteği sıraya/.test(a)) sovAppend(q, 'internet yok; tam cevap bağlantı gelince');
    return a;
  };
  async function sovText() { let nano = 'yok'; try { nano = window.jarvisE28 ? (await window.jarvisE28.nanoStatus()).s : 'yok'; } catch {} const P = (store.get('refleks.paket', []) || []).filter(p => p.n >= 2).length, oz = Object.keys(TOOLS).filter(n => /^oz_/.test(n)).length, L = S.get('log', []); return `🛡 EGEMEN ZEKÂ — ${S.get('acik', '1') === '1' ? 'AÇIK' : 'KAPALI'} · şu an ${navigator.onLine === false ? 'ÇEVRİMDIŞI' : 'çevrimiçi'}\nİnternet/bulut/API kesilince sırayla:\n1. Bilgi paketi (sıkıştırılmış doğrulanmış cevaplar): ${P} hazır\n2. Cihaz içi model (Gemini Nano): ${{ available: 'HAZIR', downloadable: 'indirilebilir', downloading: 'iniyor', unavailable: 'bu cihazda yok', yok: 'bu tarayıcıda yok' }[nano] || nano}\n3. Yerel hafıza araması: ${items.filter(x => /^(memory|note|task)$/.test(x.kind)).length} kayıt\n4. Yerel hesap + kendi araçların: ${oz} oz_ aracı, formül motoru, istatistik\nYerelde her zaman: sayaç, not, hatırlatma, ajanda, kısa yollar, beceriler, zaman makinesi.\nSon egemen cevaplar: ${L.slice(-4).reverse().map(x => `“${x.q}” (${x.kaynak})`).join(' · ') || '—'}`; }

  /* ================= 10: ÜRETKEN TEKNOLOJİ EKOSİSTEMİ ================= */
  const tyOf = v => { const s = String(v ?? '').trim(); return /^-?\d+(?:[.,]\d+)?$/.test(s) ? 'sayı' : /^(evet|hayır|hayir|true|false|doğru|yanlış|var|yok)$/i.test(s) ? 'mantık' : /^-?\d+(?:\.\d+)?(?:\s*[,;]\s*-?\d+(?:\.\d+)?)+$/.test(s) ? 'liste' : 'metin'; };
  const consensus = A => { const C = {}; A.forEach(x => { C[x] = (C[x] || 0) + 1; }); const [k, n] = Object.entries(C).sort((a, b) => b[1] - a[1])[0] || []; return n === A.length ? k : null; };
  function sig(t) { const T = t.testler || []; if (!T.length) return null; return { in: consensus(T.map(x => tyOf(x.girdi))), out: consensus(T.map(x => tyOf(x.beklenen))) }; }
  const POOL = () => [...(store.get('omega.tools', []) || []), ...S.get('eko', [])].filter(t => t.kod && (t.testler || []).length);
  const composeCode = (A, B) => `var __A=(function(){${A.kod}\nreturn arac;})();var __B=(function(){${B.kod}\nreturn arac;})();function arac(girdi){return __B(String(__A(girdi)));}`;
  function candidates(P = POOL()) { const C = []; for (const A of P) for (const B of P) { if (A === B) continue; const a = sig(A), b = sig(B); if (!a?.out || !b?.in || a.out !== b.in || (A.parca || [A.ad]).length + (B.parca || [B.ad]).length > 3) continue; const ad = ('eko_' + A.ad.replace(/^eko_/, '') + '_' + B.ad.replace(/^eko_/, '')).slice(0, 40); if (P.some(t => t.ad === ad)) continue; C.push({ A, B, ad, giris: a.in, cikis: b.out }); } return C.slice(0, 8); }
  async function testCompose(c) {
    const ins = c.A.testler.map(t => ({ girdi: String(t.girdi) }));
    const ra = await O().sandbox(c.A.kod, ins, { reps: 1 }); if (!ra.every(r => r.ok)) return null;
    const rb = await O().sandbox(c.B.kod, ra.map(r => ({ girdi: r.out })), { reps: 1 }); if (!rb.every(r => r.ok && !/^(NaN|undefined|null|Infinity|-Infinity)$/.test(r.out))) return null;
    const code = composeCode(c.A, c.B), rc = await O().sandbox(code, ins, { reps: 1 }); if (!rc.every((r, i) => r.ok && r.out === rb[i].out)) return null;
    const novel = rc.some((r, i) => r.out !== ra[i].out) && new Set(rc.map(r => r.out)).size >= 1 && !c.A.testler.every((t, i) => String(t.beklenen) === rc[i].out);
    if (!novel) return null;
    return { ad: c.ad, kod: code, parca: [...(c.A.parca || [c.A.ad]), ...(c.B.parca || [c.B.ad])], testler: ins.map((t, i) => ({ girdi: t.girdi, beklenen: rc[i].out })), aciklama: `${short(c.A.aciklama || c.A.ad, 50)} → ${short(c.B.aciklama || c.B.ad, 50)} (yeni işlev: ${c.giris} → ${c.cikis})`, v: 1, t: Date.now() };
  }
  async function discover(install = false, max = 3) {
    const C = candidates(), ok = [];
    for (const c of C) { if (ok.length >= max) break; try { const r = await testCompose(c); if (r) ok.push(r); } catch {} }
    if (install && ok.length) { const E = S.get('eko', []); for (const r of ok) { E.push(r); O().register(r); } S.set('eko', E.slice(-30)); }
    S.set('ekoT', { t: Date.now(), aday: C.length, gecen: ok.length, kurulan: install ? ok.length : 0 });
    return { C, ok };
  }
  async function chain(names) {
    const P = POOL(), T = names.map(n => P.find(t => t.ad === fold(n).replace(/^oz_/, '').trim())); const miss = names.filter((n, i) => !T[i]); if (miss.length) throw Error('Bulunamayan araç: ' + miss.join(', ') + ' (yalnız Satürn’ün ürettiği oz_ araçları zincirlenir)');
    let cur = T[0]; for (let i = 1; i < T.length; i++) { const so = sig(cur)?.out, si = sig(T[i])?.in; if (!so || so !== si) throw Error(`“${cur.ad}” çıktısı (${so || '?'}) “${T[i].ad}” girdisine (${si || '?'}) uymuyor — kurmadım`); const r = await testCompose({ A: cur, B: T[i], ad: ('eko_' + T.slice(0, i + 1).map(t => t.ad).join('_')).slice(0, 40), giris: sig(T[0])?.in, cikis: sig(T[i])?.out }); if (!r) throw Error(`“${cur.ad}” çıktısı “${T[i].ad}” girdisine uymuyor ya da zincir yeni bir şey üretmiyor — kurmadım`); cur = r; }
    const E = S.get('eko', []); E.push(cur); S.set('eko', E.slice(-30)); O().register(cur); return cur;
  }
  for (const t of S.get('eko', [])) try { O()?.register?.(t); } catch {}
  const ecoText = () => { const P = POOL(), E = S.get('eko', []), st = S.get('ekoT', null); return `🌐 ÜRETKEN TEKNOLOJİ EKOSİSTEMİ — ${P.length} üretilmiş araç · ${E.length} zincir (yeni işlev)\n${P.filter(t => !/^eko_/.test(t.ad)).slice(0, 10).map(t => { const s = sig(t); return `• oz_${t.ad}: ${s?.in || '?'} → ${s?.out || '?'}`; }).join('\n') || '• Henüz üretilmiş araç yok (“yeni araç tasarla: …”, “algoritma icat et: …”)'}\n${E.map(e => `★ oz_${e.ad} = ${e.parca.join(' → ')} — ${short(e.aciklama, 80)}`).join('\n')}${st ? `\nSon keşif: ${st.aday} aday zincir, ${st.gecen} doğrulandı (${new Date(st.t).toLocaleString('tr-TR')})` : ''}\nKeşfet ve kur: “ekosistemi genişlet” · elle: “zincir kur: a > b”. Her zincir korumalı alanda parça parça doğrulanır; tek başına hiçbir aracın vermediği sonucu üretmeyen zincir kurulmaz.`; };

  /* ================= ARKA PLAN ================= */
  setTimeout(() => { if (guest()) return; try { const B = recover(); if (B.length) note(`🧾 ${B.length} işlem yarıda kalmış (bağlantı/çökme) — yapılıp yapılmadığı belirsiz; kontrol et: “işlem garantisi”.`); } catch {} }, 5000);
  setInterval(async () => {
    if (guest() || document.hidden || S.get('acik', '1') !== '1') return;
    try { const a = S.get('algi', null); if (!a || Date.now() - a.t > 10 * 60e3) await senseNow(); } catch {}
    try { if (Date.now() - (window.__lastUserMsg || 0) > 30e3 && navigator.onLine !== false) await prefetchTools(); } catch {}
    try { const R = ROUTE(); let ch = false; for (const [k, r] of Object.entries(R)) if (Date.now() > r.until) { delete R[k]; ch = true; } if (ch) S.set('yol', R); } catch {}
  }, 5 * 60e3);

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const Kk = 'jarvisapp.' + k, raw = localStorage.getItem(Kk); return () => raw === null ? localStorage.removeItem(Kk) : localStorage.setItem(Kk, raw); };
    await T(1, 'Yaşayan bilgi ağı', async () => { const pool = [{ id: 'a', text: 'Seans ücreti 800 TL' }, { id: 'b', text: 'Cumartesi klinik açık çalışıyor' }, { id: 'c', text: 'Kedimin adı Pamuk' }]; const R1 = review('Seans ücreti artık 1000 TL', pool, [{ t: 1, text: 'Seans ücreti zammı yapılsın mı', winner: 'zam yap' }]); const R2 = review('Cumartesi klinik açık değil', pool); return { ok: R1.eskimis[0]?.id === 'a' && R1.kararlar.length === 1 && !R1.eskimis.some(e => e.id === 'c') && R2.celiski[0]?.id === 'b', k: '“seans ücreti 1000 TL” → eski “800 TL” ESKİMİŞ + ilgili karar yeniden değerlendirilecek · “cumartesi açık değil” → eski bilgiyle ÇELİŞKİ · ilgisiz bilgiye dokunulmadı' }; });
    await T(2, 'Sürtünmesiz zekâ', async () => { const t = 1e12, H = []; for (let d = 0; d < 4; d++) { H.push({ t: t + d * DAY, k: 'ajanda', l: true }, { t: t + d * DAY + 20e3, k: 'yarım işlerim', l: true }); } H.push({ t: t + 5 * DAY, k: 'bugün ne yapacağım', l: false }, { t: t + 5 * DAY + 15e3, k: 'bugün ajandam', l: true }, { t: t + 6 * DAY, k: 'bugün ne yapacağım', l: false }, { t: t + 6 * DAY + 15e3, k: 'bugün ajandam', l: true }); const F = friction(H, { 'faturayı kaydet': { n: 8, evet: 8 } }, []); return { ok: F.seq.some(x => x.a === 'ajanda' && x.b === 'yarım işlerim') && F.alias.some(x => x.a === 'bugün ne yapacağım') && F.onay.length === 1 && F.sn > 0, k: `hep art arda yapılan zincir, anlaşılmayıp yeniden yazılan komut ve hep “evet” denen onay bulundu · tahmini kayıp ${F.sn} sn` }; });
    await T(3, 'Olasılıksal işlemci', async () => { const D = parseDecision('Kira: 12000-gelir*0 + x*0 - 9000; Satın al: x*1.5 - 10000 | belirsiz: x=4000..12000 | bilinen: gelir=0'); const R = voi(D.opts, D.unc, D.known, 4000, 3); const R2 = voi([{ ad: 'A', formul: '10' }, { ad: 'B', formul: '5+y*0' }], [{ ad: 'y', min: 0, max: 1 }], {}, 1000); let miss = ''; try { parseDecision('A: x+z; B: 3 | belirsiz: x=1..2'); } catch (e) { miss = e.message; } return { ok: R.evpi > 0 && R.evppi[0].ad === 'x' && Math.abs(R.p.reduce((a, b) => a + b, 0) - 1) < 1e-9 && R2.evpi === 0 && /z=\.\./.test(miss), k: `en iyi: ${D.opts[R.best].ad} (%${Math.round(R.p[R.best] * 100)}) · tam bilginin değeri ${nf(R.evpi)} · en değerli eksik bilgi “x” · kararı değiştirmeyen belirsizliğin değeri 0 · verilmeyen bilgi için aralık istendi` }; });
    await T(4, 'Zekâ önbelleği', async () => { const b = keep('yasam.kmt'); try { store.set('yasam.kmt', [{ t: 1, k: 'ajanda' }, { t: 2, k: 'yarım işlerim' }, { t: 5e5, k: 'ajanda' }, { t: 5e5 + 9, k: 'yarım işlerim' }]); const p = predictNext('ajanda'); syncOK.add('yarim islerim'); const ok1 = prepare('yarim islerim', _lcRef); const e = CACHE.get('yarim islerim'); const st0 = CST().hit; const served = localCommand('yarım işlerim'); const hit = CST().hit === st0 + 1 && served === e?.r; prepare('yarim islerim', _lcRef); store.set('__onbellek_test', Date.now()); const st1 = CST().hit; localCommand('yarım işlerim'); const inval = CST().hit === st1; const W = prepare('sabah brifingi gonder', _lcRef); return { ok: p[0] === 'yarim islerim' && ok1 && hit && inval && !W, k: '“ajanda”dan sonra hep “yarım işlerim” → önceden hazırlandı ve anında sunuldu · araya veri değişikliği girince hazır cevap atıldı · yazma işi önceden yapılmaz' }; } finally { b(); localStorage.removeItem('jarvisapp.__onbellek_test'); } });
    await T(5, 'Dinamik duyusal ağ', async () => { const b = keep('egemen.kapali'); try { S.set('kapali', { konum: true }); const Rg = await registry({ perm: { camera: 'granted', microphone: 'denied', geolocation: 'granted' }, ha: ['sensor.salon_sicaklik', 'binary_sensor.kapi', 'light.salon'], haOn: true }); const F = fuse({ pil: { seviye: 0.8, sarj: true }, hareket: { oynama: 0.1 }, ag: { cevrimici: true }, ev: [{ id: 'binary_sensor.kapi', durum: 'on' }, { id: 'sensor.salon_sicaklik', durum: '30', birim: '°C' }] }); const g = id => Rg.find(r => r.id === id); return { ok: g('kamera').aktif && !g('mikrofon').aktif && !g('konum').aktif && g('sensor.salon_sicaklik')?.aktif && !g('light.salon') && F.some(x => /masada/.test(x)) && F.some(x => /kapi açık/.test(x)) && F.some(x => /oda sıcak/.test(x)), k: `${Rg.length} algılayıcı tek kayıtta (izinsiz mikrofon ve kapattığın konum dışarıda) · ortak algı: ${F.join(' · ')}` }; } finally { b(); } });
    await T(6, 'Dijital işlem garantisi', async () => { const b1 = keep('egemen.tx'), b2 = keep('egemen.ciftN'); let runs = 0; TOOLS.__tst_mesaj_gonder = { d: 'test', run: async () => { runs++; return 'gönderildi'; } }; try { S.set('tx', []); const r1 = await window.jarvisRunTools(['__tst_mesaj_gonder|Ali|merhaba'], {}); const r2 = await window.jarvisRunTools(['__tst_mesaj_gonder|Ali|merhaba'], {}); const r3 = await window.jarvisRunTools(['__tst_mesaj_gonder|Ali|başka mesaj'], {}); S.set('tx', [...TX(), { id: 'x', no: 99, k: txKey('__tst_mesaj_gonder|Veli|selam'), call: '__tst_mesaj_gonder|Veli|selam', t: Date.now() - 120e3, durum: 'basladi' }]); const B = recover(); const r4 = await window.jarvisRunTools(['__tst_mesaj_gonder|Veli|selam'], {}); return { ok: runs === 2 && /ÇİFT İŞLEM/.test(r2.text) && /BAŞARILI/.test(r1.text) && /BAŞARILI/.test(r3.text) && B.some(e => e.no === 99) && /BEKLETİLDİ/.test(r4.text), k: 'aynı mesaj ikinci kez GÖNDERİLMEDİ (çift işlem kilidi) · farklı mesaj geçti · çökmede yarım kalan işlem açılışta bulundu ve sana sorulmadan tekrar edilmedi' }; } finally { delete TOOLS.__tst_mesaj_gonder; b1(); b2(); } });
    await T(7, 'Evrensel uyumluluk', async () => { const b1 = keep('egemen.saglik'), b2 = keep('egemen.yol'), b3 = keep('egemen.uyumLog'), b4 = keep('orkestra.api'); TOOLS.__tst_kur_a = { d: 't', run: async () => { throw Error('HTTP 410 Gone — API sürümü kaldırıldı'); } }; TOOLS.__tst_kur_b = { d: 't', run: async () => 'kur 35' }; TOOL_GROUPS.push([/__tst_kur/, /^__tst_kur_(a|b)$/]); try { S.set('saglik', { __tst_kur_a: { ok: 5, fail: 0, sf: 0, lastOk: Date.now() }, __tst_kur_b: { ok: 3, fail: 0, sf: 0 } }); S.set('yol', {}); await window.jarvisRunTools(['__tst_kur_a|usd'], {}); await window.jarvisRunTools(['__tst_kur_a|usd'], {}); const rt = ROUTE().__tst_kur_a; const r3 = await window.jarvisRunTools(['__tst_kur_a|usd'], {}); const p = fieldFix({ data: { last_price: 35.2, volume: 9 } }, 'data.price'), q = fieldFix({ a: 1 }, 'data.price'); return { ok: rt?.alt === '__tst_kur_b' && /kur 35/.test(r3.text) && /uyumluluk/.test(r3.text) && p === 'data.last_price' && q === null, k: 'önceden çalışan araç güncellemeyle bozuldu → güvenli muadile yönlendi (asıl araç 6 sa sonra yeniden denenir) · bağlayıcı alanı “price” → “last_price” bulundu · eş alan yoksa uydurulmadı' }; } finally { delete TOOLS.__tst_kur_a; delete TOOLS.__tst_kur_b; const i = TOOL_GROUPS.findIndex(g => String(g[0]) === '/__tst_kur/'); if (i >= 0) TOOL_GROUPS.splice(i, 1); b1(); b2(); b3(); b4(); } });
    await T(8, 'Matematiksel güvence', async () => { const r = await assureCore(); const v1 = await verify('n*(n+1)/2', 'n=0..500', 'sonuc = n*n/2 + n/2; sonuc >= 0'), v2 = await verify('n*n-10', 'n=0..50', 'sonuc >= 0'); return { ok: r.ok === r.n && /KANITLANDI/.test(v1) && /KARŞI ÖRNEK/.test(v2) && /n=0/.test(v2), k: `${r.ok}/${r.n} kritik algoritma kuralı tükenmeli doğrulandı · “n*(n+1)/2” 501 durumda kanıtlandı · hatalı kural için karşı örnek (n=0) bulundu` }; });
    await T(9, 'Egemen zekâ', async () => { const b = keep('refleks.paket'); const tmp = { id: '__eg', kind: 'memory', text: 'Klinik wifi şifresi kasadaki kartta yazıyor, modem odada', created: Date.now() }; items.push(tmp); try { const a = await sovereign('12*(3+4)', { noNano: true }), c = await sovereign('klinik wifi nerede yazıyor', { noNano: true }), d = await sovereign('kuantum kromodinamiği nedir', { noNano: true }); return { ok: /= 84/.test(a.text) && c.kaynak === 'yerel hafıza' && /kasadaki kartta/.test(c.text) && d.kaynak === 'yok' && /internetsiz cevap verecek yerel bilgim yok/.test(d.text), k: 'internetsiz: hesap (12*(3+4) = 84) · yerel hafızadan cevap · bilmediğini uydurmadı (dürüst) · cihaz içi model varsa sıraya girer' }; } finally { items.splice(items.indexOf(tmp), 1); b(); } });
    await T(10, 'Üretken ekosistem', async () => { const b1 = keep('omega.tools'), b2 = keep('egemen.eko'), b3 = keep('egemen.ekoT'); try { store.set('omega.tools', [...(store.get('omega.tools', []) || []), { ad: '__kare', aciklama: 'karesi', kod: 'function arac(g){var n=+g;return String(n*n)}', testler: [{ girdi: '3', beklenen: '9' }, { girdi: '4', beklenen: '16' }] }, { ad: '__cift', aciklama: 'çift mi', kod: 'function arac(g){return (+g)%2===0?"evet":"hayır"}', testler: [{ girdi: '2', beklenen: 'evet' }, { girdi: '5', beklenen: 'hayır' }] }]); S.set('eko', []); const r = await chain(['__kare', '__cift']); const out = await TOOLS['oz_' + r.ad].run(['6']); const bad = await chain(['__cift', '__kare']).then(() => 'kuruldu', e => e.message); return { ok: r.parca.join('>') === '__kare>__cift' && out === 'evet' && /uymuyor/.test(bad), k: `“karesi” + “çift mi” → yeni işlev oz_${r.ad} (sayı → mantık; 6 → evet) korumalı alanda doğrulandı · türü uymayan zincir (mantık → sayı) kurulmadı` }; } finally { for (const n of Object.keys(TOOLS)) if (/^oz_eko___/.test(n)) delete TOOLS[n]; b1(); b2(); b3(); } });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🛡 EGEMEN ZEKÂ VE GÜVENCE TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    bilginin_degeri: { d: 'bilginin_degeri|karar — eksik bilgiyle karar: en iyi seçenek, kazanma olasılığı, hangi bilgiyi önce öğrenmeli (EVPI/EVPPI)', run: async a => decideFree(String(a?.[0] ?? a ?? '')) },
    bicimsel_dogrula: { d: 'bicimsel_dogrula|hedef (oz_araç ya da formül)|alan n=0..300|kural sonuc>=0 — sınırlı alanda tükenmeli doğrulama', run: async a => verify(String(a?.[0] || ''), String(a?.[1] || ''), String(a?.[2] || '')) },
    ortam_algisi: { d: 'ortam_algisi — izinli sensörlerden ortak algı (kamera/mikrofon açılmaz)', run: async () => senseText(await senseNow()) },
    egemen_testi: { d: 'egemen_testi — egemen zekâ ve güvence özelliklerini sınar', run: async () => (await testAll()).text }
  });
  TOOL_GROUPS.push([/bilginin değeri|eksik bilgi|doğrula|biçimsel|sensör|ortam algı|egemen|ekosistem|işlem garantisi|uyumluluk/i, /^(bilginin_degeri|bicimsel_dogrula|ortam_algisi|egemen_testi)$/]);

  const _lc = localCommand;
  const _lcRef = x => _lc(x);
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, '').trim(), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(egemen testi|guvence testi)$/.test(f)) return later(async () => (await testAll()).text, '🛡 10 özellik sınanıyor…');
    if (/^(yasayan bilgi agi|bilgi agi etkisi)$/.test(f)) return agText();
    if (/^bilgi agini guncelle$/.test(f)) return applyAg();
    if (/^bilgi agi geri al$/.test(f)) return undoAg();
    if (/^bilgi agini yeniden degerlendir$/.test(f)) return later(() => deepReview(), '🕸 Bütün bilgiler yeniden değerlendiriliyor…');
    if (/^(surtunme analizi|surtunmesiz zeka|zaman kaybim)$/.test(f)) return frText();
    if (/^surtunmeyi kaldir$/.test(f)) { const n = removeFriction(); return `🪶 ${n} sürtünme kaldırıldı: yeniden yazdığın komutlar artık ilk hâliyle anlaşılır, hep art arda yaptığın işin devamı tek dokunuşla gelir. (Onay yetkileri ve zamanlamalar senin kararın — “sürtünme analizi”nde öneriler var.)`; }
    if ((m = f.match(/^(eksik bilgiyle karar|bilginin degeri|olasiliksal karar)\s*:/))) return later(() => decideFree(arg()), '🎲 Senaryolar hesaplanıyor…');
    if (/^(zeka onbellegi|onbellek durumu)$/.test(f)) return cacheText();
    if (/^(duyusal ag|ortami algila|sensorlerim|ortak algi)$/.test(f)) return later(async () => senseText(await senseNow()), '📡 Algılayıcılar okunuyor…');
    if ((m = raw.match(/^sensör ekle\s*:\s*(.+?)\s*\|\s*(https:\/\/\S+)$/i))) { const L = S.get('dis', []); const id = 'dis_' + slugish(m[1]); L.push({ id, ad: m[1].trim(), url: m[2] }); S.set('dis', L.filter((x, i, a) => a.findIndex(y => y.id === x.id) === i).slice(-20)); return `📡 “${m[1].trim()}” duyusal ağa eklendi (yalnız sen istediğinde okunur).`; }
    if ((m = f.match(/^sensoru (kapat|ac)\s*:\s*(.+)$/))) { const K = S.get('kapali', {}), id = m[2].trim().replace(/\s+/g, '_'); if (m[1] === 'kapat') K[id] = true; else delete K[id]; S.set('kapali', K); return `📡 ${id} ${m[1] === 'kapat' ? 'ortak algıdan çıkarıldı' : 'ortak algıya alındı'}.`; }
    if (/^(islem garantisi|islem gunlugu|yarida kalan islemler)$/.test(f)) { recover(); return txText(); }
    if ((m = f.match(/^islemi (tekrarla|kapat)\s*:?\s*#?(\d+)$/))) { const L = TX(), e = L.find(x => x.no === +m[2]); if (!e) return 'Böyle bir işlem yok.'; if (m[1] === 'kapat') { e.durum = 'iptal'; txWrite(e); return `🧾 #${e.no} kapatıldı (tekrar edilmeyecek).`; } allow.add(e.k); return later(async () => `🧾 #${e.no} bilerek tekrarlanıyor:\n` + (await window.jarvisRunTools([e.call], {})).text, '🧾 Tekrarlanıyor…'); }
    if (/^(uyumluluk raporu|entegrasyon sagligi|uyumluluk)$/.test(f)) return compatText();
    if ((m = f.match(/^uyumlulugu geri al\s*:\s*(\w+)$/))) { const A = store.get('orkestra.api', {}) || {}, x = A[m[1]]; if (!x?.alanEski) return 'Geri alınacak onarım yok.'; x.alan = x.alanEski; delete x.alanEski; store.set('orkestra.api', A); return `↩ api_${m[1]} eski alana (“${x.alan}”) döndü.`; }
    if ((m = raw.match(/^doğrula\s*:\s*(.+?)\s*\|\s*alan\s*:\s*(.+?)\s*\|\s*kural\s*:\s*(.+)$/i))) return later(() => verify(m[1], m[2], m[3]), '🧮 Tükenmeli doğrulama…');
    if (/^(kritik algoritmalari dogrula|matematiksel guvence|bicimsel dogrulama)$/.test(f)) return later(async () => (await assureCore()).text, '🧮 Kritik algoritmalar doğrulanıyor…');
    if (/^(egemen mod|egemen zeka|internetsiz mod)$/.test(f)) return later(() => sovText(), '🛡 Yerel yetenekler kontrol ediliyor…');
    if (/^egemen modu (kapat|ac)$/.test(f)) { S.set('acik', /kapat$/.test(f) ? '0' : '1'); return `🛡 Egemen mod ${/kapat$/.test(f) ? 'KAPALI' : 'AÇIK'}.`; }
    if (/^(ekosistem|teknoloji ekosistemi|uretken ekosistem)$/.test(f)) return ecoText();
    if (/^ekosistemi genislet$/.test(f)) return later(async () => { const r = await discover(true, 3); return r.ok.length ? `🌐 ${r.ok.length} yeni işlev kuruldu (${r.C.length} aday zincir sınandı):\n${r.ok.map(e => `★ oz_${e.ad} = ${e.parca.join(' → ')}`).join('\n')}` : `🌐 ${r.C.length} aday zincir sınandı; doğrulanan yeni işlev yok (araçların girdi/çıktı türleri uyuşmuyor ya da zincir yeni bir şey üretmiyor).`; }, '🌐 Araçlar arası zincirler sınanıyor…');
    if ((m = raw.match(/^zincir kur\s*:\s*(.+)$/i))) return later(async () => { const r = await chain(m[1].split(/\s*>\s*/)); return `🌐 Yeni işlev kuruldu: oz_${r.ad} = ${r.parca.join(' → ')}\nDene: “oz_${r.ad}” aracını yapay zekâ da kullanabilir.`; }, '🌐 Zincir doğrulanıyor…');
    const al = S.get('alias', {})[f]; if (al) { const r = _lc(al); if (r != null && r !== '') return r; }
    const e = CACHE.get(f); if (e) { CACHE.delete(f); if (Date.now() - e.t < 180e3 && e.w === writes) { const st = CST(); st.hit++; st.ms += e.ms; S.set('onbellek', st); return e.r; } }
    const t1 = performance.now(), r = _lc(t0), user = Date.now() - (window.__lastUserMsg || 0) < 2000;
    if (typeof r === 'string' && READ_ONLY.test(f) && r.length >= 20 && !/…$/.test(r) && !syncOK.has(f)) { syncOK.add(f); S.set('senkron', [...syncOK].slice(-60)); }
    if (user && r != null && r !== '') { const st = CST(); st.miss++; S.set('onbellek', st); const nx = predictNext(f); if (nx.length) setTimeout(() => nx.forEach(x => prepare(x, _lcRef)), 300); const z = S.get('zincir', {})[f]; if (z) setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (b && !b.querySelector('.egz')) b.append(el('div', { class: 'tool egz' }, el('button', { type: 'button', class: 'btn', onclick: ev => { ev.target.parentElement.remove(); typedTurn(z, false); } }, '⏭ ' + z))); } catch {} }, 600); }
    void t1; return r;
  };
  const slugish = s => fold(s).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24);
  window.jarvisEgemen = { review, applyAg, undoAg, deepReview, friction, removeFriction, voi, parseDecision, decideFree, predictNext, prepare, prefetchTools, registry, readAll, fuse, senseNow, txDecide, recover, health, altFor, checkBroken, fieldFix, apiDrift, verify, assureCore, sovereign, localSearch, sig, candidates, testCompose, discover, chain, testAll };
})();
