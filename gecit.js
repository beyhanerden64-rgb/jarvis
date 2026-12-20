'use strict';
/* SATÜRN 50.2 — YAPAY ZEKÂ GEÇİDİNİN EKSİK 3 PARÇASI (40 maddelik “Autonomous Business Superintelligence” listesiyle karşılaştırıldı).
 * Var olanlar yeniden YAZILMADI: model yönlendirici + kota koruyucu (brain.js jarvisModelGate), sağlayıcı geçişi (direct.js: Gemini/OpenRouter/Groq),
 * regresyon kalkanı (ustun.js), görev bağımlılık motoru (gorev.js), anomali (aegis.js), olay kuralları (komuta.js), gelir grafiği (klinik.js).
 * YENİ: (1) TOKEN MUHASEBESİ + BÜTÇE — Gemini yanıtlarındaki gerçek usageMetadata okunur (tahmin yok), model/gün bazında tutulur, bütçe aşımında uyarı.
 *       (2) ÇAPRAZ MODEL DOĞRULAMA — aynı soru iki farklı modele sorulur; yanıtlardaki sayılar ve anahtar kelimeler karşılaştırılır (uyum ölçüsü, “güven yüzdesi” değil).
 *       (3) CANLI MODEL KIYASI + KALİTE KAPISI — cevabı kesin bilinen 4 sınav sorusu, her modelde gecikme + doğruluk ölçülür; sonuç yönlendiriciye bildirilir. */
(() => {
  const S = { get: (k, d) => store.get('gecit.' + k, null) ?? d, set: (k, v) => store.set('gecit.' + k, v) };
  const NOW = () => Date.now(), DAY = () => new Date().toLocaleDateString('sv-SE');
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const key = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch { return ''; } };
  const G = 'https://generativelanguage.googleapis.com/v1beta/models/';
  const fmt = n => Number(n || 0).toLocaleString('tr-TR');

  /* ===== 1 TOKEN MUHASEBESİ ===== */
  const book = () => { const b = S.get('defter', {}) || {}; const d = DAY(); if (b.gun !== d) { const h = S.get('gecmis', []) || []; if (b.gun) { h.push({ gun: b.gun, top: b.top || 0, istek: b.istek || 0 }); S.set('gecmis', h.slice(-30)); } return { gun: d, top: 0, girdi: 0, cikti: 0, istek: 0, m: {} }; } return b; };
  function account(model, u, quiet) {
    if (!u) return; const b = book(), inp = u.promptTokenCount || 0, out = (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0), tot = u.totalTokenCount || inp + out;
    b.top += tot; b.girdi += inp; b.cikti += out; b.istek++; const m = b.m[model] ||= { top: 0, istek: 0 }; m.top += tot; m.istek++; S.set('defter', b);
    const lim = S.get('butce', 0); if (lim) { const r = b.top / lim, w = S.get('uyari', ''); const lvl = r >= 1 ? '100' : r >= 0.8 ? '80' : ''; if (lvl && w !== b.gun + lvl) { S.set('uyari', b.gun + lvl); if (!quiet) setTimeout(() => { try { bubble('ai', `💰 Token bütçesi: bugün ${fmt(b.top)} / ${fmt(lim)} (%${Math.round(r * 100)}).${r >= 1 ? ' Bütçe aşıldı — ağır analizleri yarına bırakmayı düşün; ücretsiz katman kotası ayrıca model başına sınırlıdır.' : ''}`); } catch {} }, 50); } }
  }
  const usageFromSSE = txt => { let u = null; for (const m of txt.matchAll(/"usageMetadata"\s*:\s*(\{[^{}]*\})/g)) { try { u = JSON.parse(m[1]); } catch {} } return u; };
  const _fetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const r = await _fetch(input, init);
    try {
      const url = typeof input === 'string' ? input : input?.url || '';
      if (url.startsWith(G) && /generatecontent/i.test(url) && r.ok) { const model = url.slice(G.length).split(':')[0]; r.clone().text().then(t => account(model, usageFromSSE(t))).catch(() => {}); }
    } catch {}
    return r;
  };
  function tokenText() {
    const b = book(), lim = S.get('butce', 0), h = S.get('gecmis', []) || [];
    const ms = Object.entries(b.m).sort((a, c) => c[1].top - a[1].top).map(([m, v]) => `   ${m}: ${fmt(v.top)} token · ${v.istek} istek`).join('\n');
    return `💰 TOKEN MUHASEBESİ — bugün (gerçek usageMetadata)\n• Toplam ${fmt(b.top)} token (girdi ${fmt(b.girdi)} · çıktı+düşünme ${fmt(b.cikti)}) · ${b.istek} istek${lim ? `\n• Günlük bütçe ${fmt(lim)} → %${Math.round(b.top / lim * 100)} kullanıldı` : '\n• Bütçe yok — “token bütçesi 500000” ile koy'}\n${ms || '   (bugün henüz ölçülen istek yok)'}\n• Son 7 gün: ${h.slice(-7).map(x => `${x.gun.slice(5)} ${fmt(x.top)}`).join(' · ') || '—'}\nMaliyet: ücretsiz Gemini katmanı kullanılıyor → 0 TL. Ücretli fiyat tahmini yapılmaz (fiyat listesi değişken; uydurulmaz).`;
  }

  /* ===== doğrudan model çağrısı (yalnız Gemini anahtarıyla) ===== */
  async function ask(model, text, ms = 25000) {
    const k = key(); if (!k || /^sk-ant-/.test(k)) throw Error('Bu özellik Gemini anahtarı ister (ayarlarda kayıtlı anahtar Gemini değil).');
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms), t0 = performance.now();
    try {
      const r = await fetch(G + model + ':generateContent', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text }] }], generationConfig: { temperature: 0, maxOutputTokens: 600 } }) });
      const lat = performance.now() - t0; try { window.jarvisModelGate?.report(model, r.status, lat); } catch {}
      if (!r.ok) throw Object.assign(Error(model + ' → HTTP ' + r.status), { status: r.status });
      const d = await r.json(); return { text: (d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim(), lat, u: d.usageMetadata };
    } finally { clearTimeout(to); }
  }
  const models = () => (window.jarvisGeminiModels?.('default') || ['gemini-flash-lite-latest', 'gemini-flash-latest']).filter(m => !/gemma/.test(m));

  /* ===== 2 ÇAPRAZ DOĞRULAMA ===== */
  const nums = s => [...String(s).replace(/(\d)\.(\d{3})/g, '$1$2').matchAll(/-?\d+(?:[.,]\d+)?/g)].map(m => m[0].replace(',', '.'));
  const words = s => new Set(fold(s).split(/[^a-z0-9]+/).filter(w => w.length > 3));
  function compare(a, b) {
    const na = new Set(nums(a)), nb = new Set(nums(b)), numCommon = [...na].filter(x => nb.has(x)), numDiff = [...new Set([...na, ...nb])].filter(x => !(na.has(x) && nb.has(x)));
    const wa = words(a), wb = words(b), inter = [...wa].filter(w => wb.has(w)).length, jac = inter / Math.max(1, new Set([...wa, ...wb]).size);
    return { numCommon, numDiff, jac };
  }
  async function cross(q) {
    const L = models(), out = []; for (const m of L) { if (out.length >= 2) break; if (out.some(o => o.m.replace(/-(lite|latest|preview)/g, '') === m.replace(/-(lite|latest|preview)/g, ''))) continue; try { const r = await ask(m, q + '\n\nKısa ve net yanıtla (en çok 5 cümle). Sayısal değer varsa açıkça yaz.'); if (r.text) out.push({ m, ...r }); } catch (e) { if (e.status === 400 || e.status === 401 || e.status === 403) throw e; } }
    if (out.length < 2) throw Error('İkinci bir model yanıt vermedi (kota/yoğunluk). Biraz sonra tekrar dene.');
    const c = compare(out[0].text, out[1].text), verdict = c.numDiff.length && (nums(out[0].text).length || nums(out[1].text).length) ? '⚠ SAYILAR UYUŞMUYOR — kaynağa bakmadan kullanma' : c.jac >= 0.25 ? '✓ iki model aynı yönde yanıtladı' : '≈ yanıtlar farklı vurgulu — dikkatli oku';
    const L2 = S.get('capraz', []) || []; L2.push({ t: NOW(), q: q.slice(0, 80), v: verdict[0], jac: +c.jac.toFixed(2) }); S.set('capraz', L2.slice(-30));
    return `🔀 ÇAPRAZ MODEL DOĞRULAMA\n${verdict}\n• Kelime örtüşmesi ${(c.jac * 100).toFixed(0)}% (metin benzerliği ölçüsü; doğruluk olasılığı DEĞİLDİR)${c.numCommon.length ? `\n• Ortak sayılar: ${c.numCommon.slice(0, 8).join(', ')}` : ''}${c.numDiff.length ? `\n• Farklı sayılar: ${c.numDiff.slice(0, 8).join(', ')}` : ''}\n— ${out[0].m} (${(out[0].lat / 1000).toFixed(1)} sn):\n${out[0].text.slice(0, 700)}\n— ${out[1].m} (${(out[1].lat / 1000).toFixed(1)} sn):\n${out[1].text.slice(0, 700)}`;
  }

  /* ===== 3 CANLI MODEL KIYASI + KALİTE KAPISI ===== */
  const EXAM = [
    { q: '17 ile 23’ün çarpımı kaçtır? Yalnızca sayıyı yaz.', ok: t => /\b391\b/.test(t), ad: 'aritmetik' },
    { q: 'Türkiye’nin başkenti neresidir? Tek kelimeyle yanıtla.', ok: t => /ankara/i.test(t), ad: 'olgu' },
    { q: 'Şu JSON’u aynen ve yalnızca JSON olarak döndür, açıklama ekleme: {"hasta":"A.B.","seans":3}', ok: t => { try { const j = JSON.parse(t.replace(/```(json)?/g, '').trim()); return j.seans === 3 && j.hasta === 'A.B.'; } catch { return false; } }, ad: 'biçim uyumu' },
    { q: 'Diz ekstansiyonunu yapan kas grubunun adı nedir? Tek kelime.', ok: t => /kuadriseps|quadriceps/i.test(t), ad: 'alan bilgisi' },
  ];
  async function bench(max = 3) {
    const L = models().slice(0, max), res = [];
    for (const m of L) { const r = { m, ok: 0, lat: [], err: '' }; for (const e of EXAM) { try { const a = await ask(m, e.q, 20000); r.lat.push(a.lat); if (e.ok(a.text)) r.ok++; } catch (x) { r.err = x.message; if (x.status === 429 || x.status === 404) break; } } res.push(r); }
    const rows = res.map(r => { const med = r.lat.length ? [...r.lat].sort((a, b) => a - b)[r.lat.length >> 1] : 0; return { ...r, med, pass: r.ok >= 3 }; });
    S.set('kiyas', { t: NOW(), rows: rows.map(({ m, ok, med, pass, err }) => ({ m, ok, med: Math.round(med), pass, err })) });
    return `🏁 CANLI MODEL KIYASI (${EXAM.length} sınav sorusu: ${EXAM.map(e => e.ad).join(', ')})\n` + rows.map(r => `${r.pass ? '✓' : '✗'} ${r.m}: ${r.ok}/${EXAM.length} doğru · ortanca ${(r.med / 1000).toFixed(2)} sn${r.err ? ' · ' + r.err : ''}`).join('\n') + `\nKalite kapısı: en az 3/4 doğru. Gecikmeler model yönlendiricisine bildirildi (hızlı ve sağlıklı model öne alınır).`;
  }

  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/[.!?]+$/, ''); let m;
    if (/^(token (kullanimi|kullanimim|durumu|muhasebesi|raporu)|kac token harcadim|maliyet raporu|yapay zeka maliyeti)$/.test(f)) return tokenText();
    if ((m = f.match(/^(?:gunluk )?token butcesi (\d[\d.]*|kapat|sifir)$/))) { if (/kapat|sifir/.test(m[1])) { S.set('butce', 0); return 'Token bütçesi kaldırıldı.'; } const n = +m[1].replace(/\./g, ''); if (n < 1000) return 'Bütçe en az 1000 token olmalı.'; S.set('butce', n); return `💰 Günlük token bütçesi ${fmt(n)}. %80 ve %100’de uyarırım. Durum: “token kullanımı”.`; }
    if ((m = raw.match(/^(?:çapraz doğrula|capraz dogrula|iki modelle doğrula|iki modele sor)\s*:\s*(.{4,600})$/i))) return later(() => cross(m[1].trim()), '🔀 İki farklı modele soruluyor…');
    if (/^(model kiyasla|modelleri kiyasla|model testi|canli model testi|model benchmark)$/.test(f)) return later(() => bench(3), '🏁 Modeller sınanıyor (her biri 4 soru)…');
    if (/^(yapay zeka gecidi|ai gecidi|gecit testi)$/.test(f)) return later(async () => (await selfTest()).text, '🔧 Sınanıyor…');
    return _lc(t0);
  };

  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('SSE akışından usageMetadata okunur', () => { const u = usageFromSSE('data: {"candidates":[],"usageMetadata":{"promptTokenCount":12,"candidatesTokenCount":30,"totalTokenCount":42}}\n\ndata: {"usageMetadata":{"promptTokenCount":12,"candidatesTokenCount":34,"totalTokenCount":46}}'); return { ok: u?.totalTokenCount === 46, k: 'son blok: ' + u?.totalTokenCount }; });
    await T('defter + bütçe uyarı eşiği', () => { const b0 = S.get('defter', null), l0 = S.get('butce', 0), w0 = S.get('uyari', ''); S.set('defter', null); S.set('butce', 100); S.set('uyari', ''); account('__test', { promptTokenCount: 50, candidatesTokenCount: 35, totalTokenCount: 85 }, true); const w = S.get('uyari', ''), b = book(); S.set('defter', b0); S.set('butce', l0); S.set('uyari', w0); return { ok: b.top === 85 && /80$/.test(w), k: `85/100 → uyarı ${w.slice(-2)}` }; });
    await T('çapraz karşılaştırma: sayı çelişkisi yakalanır', () => { const c = compare('Diz fleksiyonu normalde 135 derecedir.', 'Normal diz fleksiyonu 150 derece kabul edilir.'); return { ok: c.numDiff.includes('135') && c.numDiff.includes('150'), k: 'fark: ' + c.numDiff.join(',') }; });
    await T('sınav değerlendirici (biçim uyumu)', () => ({ ok: EXAM[2].ok('{"hasta":"A.B.","seans":3}') && !EXAM[2].ok('Tabii! {"hasta":"A.B."}') && EXAM[0].ok('391'), k: '4 soru' }));
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🔧 YAPAY ZEKÂ GEÇİDİ TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  window.jarvisGecit = { account, usageFromSSE, tokenText, cross, compare, bench, EXAM, ask, selfTest };
})();
