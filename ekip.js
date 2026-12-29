'use strict';
/* SATÜRN 50.3 — GITHUB KAYNAKLARINDAN (yeniden tarandı) TARAYICIYA TAŞINABİLEN TEKNİKLER. Kod kopyalanmadı; desenler SATÜRN’e yeniden yazıldı.
 *  (OMEGA’daki “ajan ekibi: …” = paralel uzmanlar + denetçi AYNEN korunur; bu modül ONU DEĞİŞTİRMEZ, “ekip: …” ile ayrı çalışır.)
 *  1 DENETİMLİ EKİP (microsoft/autogen “RoundRobinGroupChat + TextMentionTermination”; MIT/CC-BY): planlayıcı → yazar → BAĞIMSIZ eleştirmen döngüsü,
 *    eleştirmen ONAY verene ya da 3 tura kadar. Roller FARKLI modellerde çalışır (çapraz model iş birliği + bağımsız denetçi); ortak bağlam tahtası.
 *  2 KALICI ÇALIŞMA + İNSAN ONAYI (langchain-ai/langgraph “checkpointer + interrupt”, MIT; bytedance/deer-flow “plan review”, MIT): her adımdan sonra
 *    durum kaydedilir → sayfa kapansa bile “ekibi sürdür” kaldığı yerden devam eder; plan çıktığında DURUR, “planı onayla / planı düzenle: …” bekler.
 *  3 MODEL ARENASI (open-webui “arena + Elo leaderboard”): aynı soruya iki gizli model yanıt verir, sen seçersin → Elo sıralaması.
 *  4 YEREL MODEL (open-webui’nin Ollama bağlantısı): bilgisayardaki Ollama (ücretsiz, internetsiz) ekibe/arenaya katılır.
 *  5 DOĞAL DİLLE VERİ SORGUSU (40 madde #24): yapay zekâya YALNIZ ŞEMA gider (hasta verisi değil) → JSON sorgu → cihazda çalıştırılır. */
(() => {
  const S = { get: (k, d) => store.get('ekip.' + k, d ?? null), set: (k, v) => store.set('ekip.' + k, v) };
  const NOW = () => Date.now();
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const key = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch { return ''; } };
  const isGem = () => { const k = key(); return !!k && !/^sk-ant-/.test(k); };
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const jsonOf = t => { const s = String(t).replace(/```(?:json)?/g, ''); const i = s.search(/[{[]/); if (i < 0) return null; for (let j = s.length; j > i; j--) { const c = s[j - 1]; if (c !== '}' && c !== ']') continue; try { return JSON.parse(s.slice(i, j)); } catch {} } return null; };

  /* ================= model çağrıları (Gemini · Ollama · otomatik yönlendirici) ================= */
  const OLL = () => S.get('ollamaUrl', 'http://127.0.0.1:11434');
  async function gem(model, sys, user, ms = 50000) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms), t0 = performance.now();
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key() }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: String(user).slice(0, 24000) }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 2500 } }) });
      try { window.jarvisModelGate?.report(model, r.status, performance.now() - t0); } catch {}
      if (!r.ok) throw Object.assign(Error(model + ' HTTP ' + r.status), { status: r.status });
      const d = await r.json(), t = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim(); if (!t) throw Error(model + ' boş yanıt'); return t;
    } finally { clearTimeout(to); }
  }
  async function oll(model, sys, user, ms = 120000) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms);
    try { const r = await fetch(OLL() + '/api/chat', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, stream: false, messages: [{ role: 'system', content: sys }, { role: 'user', content: String(user).slice(0, 24000) }] }) }); if (!r.ok) throw Error('Ollama HTTP ' + r.status); const d = await r.json(); return String(d.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim(); }
    finally { clearTimeout(to); }
  }
  async function call(slot, sys, user) {
    if (slot.p === 'ollama') return oll(slot.m, sys, user);
    if (slot.p === 'gemini') { try { return await gem(slot.m, sys, user); } catch (e) { if ([400, 401, 403].includes(e.status)) throw e; slot.yedek = 'otomatik'; } }
    return window.jarvisOmega.llm(sys, user, { tier: 'default', ms: 90000 });
  }
  const label = s => s.p === 'ollama' ? 'yerel:' + s.m : s.p === 'gemini' ? s.m : 'otomatik yönlendirici';
  async function ollamaModels(ms = 2500) { const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms); try { const r = await fetch(OLL() + '/api/tags', { signal: ac.signal }); if (!r.ok) return null; return ((await r.json()).models || []).map(m => m.name); } catch { return null; } finally { clearTimeout(to); } }
  async function pool() { // kullanılabilir modeller: farklı aileler öne
    const P = []; if (isGem()) { const L = (window.jarvisGeminiModels?.('default') || []).filter(m => !/gemma|tts|embed/.test(m)); const seen = new Set(); for (const m of L) { const fam = m.replace(/-(latest|preview|lite)/g, '').replace(/[\d.]+/g, ''); if (seen.has(m)) continue; seen.add(m); P.push({ p: 'gemini', m, fam }); } }
    if (S.get('ollamaOn', false)) { const om = await ollamaModels(); if (om?.length) { const pref = S.get('ollamaModel', '') || om[0]; P.push({ p: 'ollama', m: om.includes(pref) ? pref : om[0] }); } }
    return P;
  }

  /* ================= 1+2 AJAN EKİBİ (kalıcı durum + insan onayı) ================= */
  const RUNS = () => S.get('isler', []) || [];
  const save = st => { st.u = NOW(); const L = RUNS().filter(x => x.id !== st.id); L.push(st); S.set('isler', L.slice(-10)); };
  const getRun = id => RUNS().find(x => x.id === id);
  const lastRun = () => RUNS().slice(-1)[0];
  const SYS_PLAN = 'Sen ekibin PLANLAYICISISIN. Görevi 3–6 uygulanabilir adıma böl ve ölçülebilir bir başarı ölçütü yaz. YALNIZ JSON: {"plan":["…"],"olcut":"…"}';
  const SYS_YAZ = 'Sen ekibin YAZARISIN. Verilen plan ve (varsa) eleştirmen notlarına göre görevin TAM sonucunu Türkçe üret. Uydurma veri/kaynak yazma; bilmediğin rakamı “doğrulanmalı” diye işaretle. Hasta adı kullanma.';
  const SYS_ELE = 'Sen BAĞIMSIZ ELEŞTİRMENSİN; yazarla aynı kişi değilsin. Sonucu görev, plan ve başarı ölçütüne göre denetle: eksik adım, hata, uydurma rakam, belirsizlik. YALNIZ JSON: {"onay":true|false,"sorunlar":["…"],"puan":0-10}. Gerçekten iyi değilse onay verme.';
  async function assign() {
    const P = await pool(); if (!P.length) { const a = { p: 'oto' }; return { plan: a, yazar: a, ele: a }; }
    const yazar = P[0], other = P.find(x => x.p !== yazar.p || x.m !== yazar.m) || P[0], plan = P.find(x => x !== yazar && x !== other) || other;
    const loc = P.find(x => x.p === 'ollama');
    return { plan, yazar, ele: loc && S.get('yerelEleştirmen', true) ? loc : other };
  }
  async function start(gorev, oto = false) {
    const st = { id: 'e' + NOW().toString(36), gorev: short(gorev, 800), adim: 'plan', durum: 'calisiyor', oto, tur: 0, log: [], t: NOW(), roller: await assign() };
    save(st); return step(st);
  }
  async function step(st) {
    const L = (a, d) => { st.log.push({ t: NOW(), a, d: short(d, 300) }); save(st); };
    try {
      while (st.durum === 'calisiyor') {
        if (st.adim === 'plan') { const j = jsonOf(await call(st.roller.plan, SYS_PLAN, 'GÖREV: ' + st.gorev)) || {}; st.plan = (j.plan || []).map(String).slice(0, 6); st.olcut = String(j.olcut || 'görev eksiksiz ve doğru yerine getirilmeli'); if (!st.plan.length) st.plan = [st.gorev]; L('plan', st.plan.join(' | ')); st.adim = st.oto ? 'yaz' : 'onay'; save(st); }
        else if (st.adim === 'onay') { st.durum = 'onay_bekliyor'; save(st); return planText(st); }
        else if (st.adim === 'yaz') { st.tur++; const notlar = st.son?.sorunlar?.length ? '\nELEŞTİRMEN NOTLARI (düzelt):\n- ' + st.son.sorunlar.join('\n- ') : ''; st.taslak = await call(st.roller.yazar, SYS_YAZ, `GÖREV: ${st.gorev}\nPLAN:\n${st.plan.map((p, i) => `${i + 1}. ${p}`).join('\n')}\nBAŞARI ÖLÇÜTÜ: ${st.olcut}${st.taslak && notlar ? '\nÖNCEKİ TASLAK:\n' + short(st.taslak, 6000) : ''}${notlar}`); L('yaz', `tur ${st.tur}: ${st.taslak.length} karakter`); st.adim = 'elestir'; save(st); }
        else if (st.adim === 'elestir') { const j = jsonOf(await call(st.roller.ele, SYS_ELE, `GÖREV: ${st.gorev}\nPLAN: ${st.plan.join(' | ')}\nÖLÇÜT: ${st.olcut}\nSONUÇ:\n${short(st.taslak, 9000)}`)) || {}; st.son = { onay: j.onay === true, sorunlar: (j.sorunlar || []).map(String).slice(0, 6), puan: Number.isFinite(+j.puan) ? +j.puan : null }; L('eleştiri', `${st.son.onay ? 'ONAY' : 'RET'} · ${st.son.sorunlar.join('; ')}`); st.adim = st.son.onay || st.tur >= 3 ? 'son' : 'yaz'; save(st); }
        else if (st.adim === 'son') { st.durum = 'bitti'; save(st); return resultText(st); }
        else { st.durum = 'hata'; save(st); throw Error('bilinmeyen adım ' + st.adim); }
      }
      return st.durum === 'durdu' ? 'Ekip durduruldu.' : '';
    } catch (e) { st.hata = e.message; st.durum = 'yarim'; save(st); throw Error(`Ekip “${st.adim}” adımında durdu (${e.message}). Durum kaydedildi → “ekibi sürdür” ile kaldığı yerden devam eder.`); }
  }
  const roles = st => `planlayıcı ${label(st.roller.plan)} · yazar ${label(st.roller.yazar)} · eleştirmen ${label(st.roller.ele)}`;
  const planText = st => `👥 AJAN EKİBİ — PLAN ONAYINI BEKLİYOR\nGörev: ${st.gorev}\n${st.plan.map((p, i) => `${i + 1}. ${p}`).join('\n')}\nBaşarı ölçütü: ${st.olcut}\nRoller: ${roles(st)}\n→ “planı onayla” · “planı düzenle: 1) … 2) …” · “ekibi durdur”. (Durum kayıtlı; sayfa kapansa da bekler.)`;
  const resultText = st => `👥 AJAN EKİBİ SONUCU (${st.tur} tur · ${st.son?.onay ? '✓ eleştirmen ONAYLADI' : '⚠ 3 turda onay çıkmadı — kalan sorunlara bak'})\nRoller: ${roles(st)}${st.son?.puan != null ? ` · eleştirmen puanı ${st.son.puan}/10 (model görüşü)` : ''}\n${st.son?.sorunlar?.length && !st.son.onay ? 'Kalan sorunlar: ' + st.son.sorunlar.join('; ') + '\n' : ''}— — —\n${st.taslak}`;
  function runsText() { const L = RUNS(); if (!L.length) return '👥 EKİP İŞLERİ: kayıt yok. Başlat: “ekip: haftalık sosyal medya planı hazırla”.'; return `👥 EKİP İŞLERİ (${L.length})\n` + L.slice().reverse().map(r => `• ${new Date(r.t).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })} — ${short(r.gorev, 60)} · ${({ calisiyor: '⏳ çalışıyor', onay_bekliyor: '✋ plan onayı bekliyor', bitti: r.son?.onay ? '✓ onaylandı' : '⚠ onaysız bitti', yarim: '⏸ yarım (sürdürülebilir)', durdu: '⏹ durduruldu', hata: '✗ hata' })[r.durum] || r.durum} · ${r.tur} tur · ${r.log.length} kontrol noktası`).join('\n') + '\nSon işin adımları: “ekip adımları”.'; }
  function stepsText() { const r = lastRun(); if (!r) return 'Ekip işi yok.'; return `🧭 KONTROL NOKTALARI — ${short(r.gorev, 70)}\n` + r.log.map((l, i) => `${i + 1}. ${new Date(l.t).toLocaleTimeString('tr-TR')} ${l.a}: ${l.d}`).join('\n'); }
  // açılışta yarım iş varsa haber ver (test tarayıcısında değil)
  setTimeout(() => { try { if (navigator.webdriver || guest()) return; const r = RUNS().find(x => (x.durum === 'yarim' || x.durum === 'calisiyor') && NOW() - x.u < 864e5); if (r) { if (r.durum === 'calisiyor') { r.durum = 'yarim'; save(r); } bubble('ai', `⏸ Yarım kalan ekip işi var: “${short(r.gorev, 70)}” (${r.adim} adımı). Devam: “ekibi sürdür”.`); } } catch {} }, 9000);

  /* ================= 3 MODEL ARENASI (Elo) ================= */
  const ELO = () => S.get('elo', {}) || {};
  function elo(a, b, sa) { const E = ELO(), ra = E[a]?.r ?? 1000, rb = E[b]?.r ?? 1000, ea = 1 / (1 + 10 ** ((rb - ra) / 400)), K = 32; E[a] = { r: Math.round(ra + K * (sa - ea)), n: (E[a]?.n || 0) + 1 }; E[b] = { r: Math.round(rb + K * ((1 - sa) - (1 - ea))), n: (E[b]?.n || 0) + 1 }; S.set('elo', E); return E; }
  async function arena(q) {
    const P = await pool(); if (P.length < 2) throw Error('Arena için en az 2 model gerekir (Gemini anahtarı veya Ollama).');
    const sh = P.slice(0, 5).sort(() => Math.random() - 0.5), out = [];
    for (const s of sh) { if (out.length === 2) break; try { const t = await call({ ...s }, 'Soruyu Türkçe, doğru ve öz yanıtla. Bilmiyorsan söyle.', q); if (t) out.push({ s, t }); } catch {} }
    if (out.length < 2) throw Error('İki model yanıt veremedi (kota/bağlantı).');
    S.set('bekleyen', { q: short(q, 200), A: label(out[0].s), B: label(out[1].s), t: NOW() });
    return `⚔ MODEL ARENASI — hangisi daha iyi? (adlar oydan sonra açılır)\nSoru: ${short(q, 200)}\n— A —\n${short(out[0].t, 1500)}\n— B —\n${short(out[1].t, 1500)}\n→ “A daha iyi” · “B daha iyi” · “berabere”`;
  }
  function vote(w) { const b = S.get('bekleyen', null); if (!b || NOW() - b.t > 3600e3) return 'Bekleyen arena oylaması yok. Başlat: “model arenası: …”.'; S.set('bekleyen', null); const E = elo(b.A, b.B, w === 'a' ? 1 : w === 'b' ? 0 : 0.5); return `🗳 Oy kaydedildi. A = ${b.A}, B = ${b.B}.\nElo: ${b.A} ${E[b.A].r} · ${b.B} ${E[b.B].r}\nSıralama: “model sıralaması”.`; }
  function board() { const E = Object.entries(ELO()).sort((a, b) => b[1].r - a[1].r); return E.length ? `🏆 MODEL SIRALAMASI (senin oylarınla Elo)\n` + E.map(([m, v], i) => `${i + 1}. ${m} — ${v.r} (${v.n} karşılaşma)`).join('\n') + (E.some(([, v]) => v.n < 5) ? '\nNot: 5’ten az karşılaşması olan modelin sırası henüz güvenilir değil.' : '') : '🏆 MODEL SIRALAMASI: henüz oy yok. “model arenası: …” ile başla.'; }

  /* ================= 5 DOĞAL DİLLE VERİ SORGUSU ================= */
  const pats = () => (typeof patients !== 'undefined' ? patients : store.get('patients', [])) || [];
  const SRC = {
    hastalar: { alanlar: { hasta: 'metin', yas: 'sayı', tani: 'metin', seans_sayisi: 'sayı', son_seans: 'tarih' }, tarih: 'son_seans', rows: () => pats().map(p => { const s = p.seanslar || []; return { hasta: p.ad, yas: +p.yas || null, tani: p.tani || '', seans_sayisi: s.length, son_seans: s.length ? s.at(-1).t : null }; }) },
    seanslar: { alanlar: { hasta: 'metin', tani: 'metin', t: 'tarih', vas: 'sayı (0-10 ağrı)', egz: 'metin', uyum: 'metin' }, tarih: 't', rows: () => pats().flatMap(p => (p.seanslar || []).map(s => ({ hasta: p.ad, tani: p.tani || '', t: s.t, vas: s.vas ?? null, egz: s.egz || '', uyum: s.uyum || '' }))) },
    kasa: { alanlar: { t: 'tarih', tur: 'gelir|gider', tutar: 'sayı TL', aciklama: 'metin' }, tarih: 't', rows: () => (store.get('ledger', []) || []).map(x => ({ t: Date.parse(x.d + 'T12:00'), tur: x.type, tutar: +x.amt || 0, aciklama: x.desc || '' })) },
    gorevler: { alanlar: { metin: 'metin', bitti: 'evet/hayır', t: 'tarih (oluşturma)', son: 'tarih (son gün)' }, tarih: 't', rows: () => ((typeof items !== 'undefined' ? items : store.get('items', [])) || []).filter(i => i.kind === 'task').map(i => ({ metin: i.text || '', bitti: !!i.done, t: i.t || i.created || null, son: i.due ? dueInstant(i.due).getTime() : null })) },
  };
  const OPS = ['=', '!=', '>', '<', '>=', '<=', 'icerir'], DONEM = ['bugun', 'dun', 'bu hafta', 'gecen hafta', 'bu ay', 'gecen ay', 'son 7 gun', 'son 30 gun', 'son 90 gun', 'bu yil', 'hepsi'];
  function range(d) { const n = new Date(), D = new Date(n.getFullYear(), n.getMonth(), n.getDate()), day = 864e5, wd = (D.getDay() + 6) % 7; const R = { bugun: [D, null], dun: [D - day, +D], 'bu hafta': [D - wd * day, null], 'gecen hafta': [D - (wd + 7) * day, D - wd * day], 'bu ay': [+new Date(n.getFullYear(), n.getMonth(), 1), null], 'gecen ay': [+new Date(n.getFullYear(), n.getMonth() - 1, 1), +new Date(n.getFullYear(), n.getMonth(), 1)], 'son 7 gun': [D - 6 * day, null], 'son 30 gun': [D - 29 * day, null], 'son 90 gun': [D - 89 * day, null], 'bu yil': [+new Date(n.getFullYear(), 0, 1), null] }[d]; return R ? [+R[0], R[1]] : null; }
  function validate(q) {
    if (!q || !SRC[q.kaynak]) throw Error('Sorgu kaynağı anlaşılamadı (hastalar/seanslar/kasa/gorevler).');
    const A = SRC[q.kaynak].alanlar; q.filtre = (q.filtre || []).filter(f => A[f.alan] && OPS.includes(f.op)); q.donem = DONEM.includes(fold(q.donem || 'hepsi')) ? fold(q.donem || 'hepsi') : 'hepsi';
    if (q.grup && !A[q.grup] && !['gun', 'hafta', 'ay'].includes(q.grup)) q.grup = null;
    q.olcu = q.olcu || { tip: 'say' }; if (!['say', 'topla', 'ort', 'min', 'maks'].includes(q.olcu.tip)) q.olcu.tip = 'say'; if (q.olcu.tip !== 'say' && !A[q.olcu.alan]) throw Error('Ölçülecek alan yok: ' + q.olcu.alan);
    q.limit = Math.min(Math.max(+q.limit || 15, 1), 50); return q;
  }
  function exec(q) {
    const src = SRC[q.kaynak]; let R = src.rows();
    const rg = range(q.donem); if (rg) R = R.filter(r => r[src.tarih] && r[src.tarih] >= rg[0] && (!rg[1] || r[src.tarih] < rg[1]));
    for (const f of q.filtre) R = R.filter(r => { const v = r[f.alan], w = f.deger; if (f.op === 'icerir') return fold(v).includes(fold(w)); if (typeof v === 'boolean') return f.op === '!=' ? v !== /^(true|evet|1)$/i.test(String(w)) : v === /^(true|evet|1)$/i.test(String(w)); const a = typeof v === 'number' ? v : fold(v), b = typeof v === 'number' ? +w : fold(w); return { '=': a === b, '!=': a !== b, '>': a > b, '<': a < b, '>=': a >= b, '<=': a <= b }[f.op]; });
    const agg = rows => { if (q.olcu.tip === 'say') return rows.length; const xs = rows.map(r => +r[q.olcu.alan]).filter(Number.isFinite); if (!xs.length) return null; return q.olcu.tip === 'topla' ? xs.reduce((s, x) => s + x, 0) : q.olcu.tip === 'ort' ? xs.reduce((s, x) => s + x, 0) / xs.length : q.olcu.tip === 'min' ? Math.min(...xs) : Math.max(...xs); };
    if (!q.grup) return { tek: agg(R), n: R.length, ornek: R.slice(0, q.limit) };
    const key = r => { if (['gun', 'hafta', 'ay'].includes(q.grup)) { const d = new Date(r[src.tarih] || 0); if (q.grup === 'gun') return d.toLocaleDateString('sv-SE'); if (q.grup === 'ay') return d.toLocaleDateString('sv-SE').slice(0, 7); const m = new Date(d); m.setDate(d.getDate() - (d.getDay() + 6) % 7); return m.toLocaleDateString('sv-SE') + ' haftası'; } return String(r[q.grup] ?? '—'); };
    const G = {}; for (const r of R) (G[key(r)] ||= []).push(r);
    let rows = Object.entries(G).map(([k, v]) => [k, agg(v)]); rows.sort((a, b) => q.sirala === 'artan' ? a[1] - b[1] : b[1] - a[1]); if (['gun', 'hafta', 'ay'].includes(q.grup)) rows.sort((a, b) => a[0] < b[0] ? -1 : 1);
    return { gruplar: rows.slice(0, q.limit), n: R.length };
  }
  const fmtN = v => v == null ? '—' : typeof v === 'number' ? v.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) : String(v);
  async function dataAsk(question) {
    // hasta adları yapay zekâya GİTMEZ: soruda geçen ad → [[H1]] simgesi, yanıtta geri çevrilir
    const map = {}; let qq = question, k = 0; for (const p of pats()) { if (!p.ad || p.ad.length < 3) continue; const re = new RegExp(p.ad.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); if (re.test(qq)) { const tok = `[[H${++k}]]`; map[tok] = p.ad; qq = qq.replace(re, tok); } }
    const schema = Object.entries(SRC).map(([n, s]) => `${n}: ${Object.entries(s.alanlar).map(([a, t]) => `${a}(${t})`).join(', ')}`).join('\n');
    const sys = `Kullanıcının sorusunu YEREL veritabanı için JSON sorguya çevir. Veriyi görmüyorsun; yalnız şema:\n${schema}\nJSON: {"kaynak":"…","filtre":[{"alan":"…","op":"=|!=|>|<|>=|<=|icerir","deger":"…"}],"donem":"${DONEM.join('|')}","grup":"alan|gun|hafta|ay|null","olcu":{"tip":"say|topla|ort|min|maks","alan":"…"},"sirala":"azalan|artan","limit":15,"aciklama":"sorgunun Türkçe tek cümlelik açıklaması"}\n[[H1]] gibi simgeler hasta adıdır; aynen “hasta” alanına deger olarak yaz. Yalnız JSON.`;
    let q = jsonOf(await window.jarvisOmega.llm(sys, qq, { tier: 'default', ms: 45000 }));
    q = validate(q); for (const f of q.filtre) if (map[f.deger]) f.deger = map[f.deger];
    const r = exec(q), L = S.get('sorgular', []); L.push({ t: NOW(), q: short(question, 80) }); S.set('sorgular', L.slice(-30));
    const what = q.olcu.tip === 'say' ? 'kayıt' : `${q.olcu.tip} ${q.olcu.alan}`;
    const body = r.gruplar ? r.gruplar.map(([g, v]) => `• ${g}: ${fmtN(v)}`).join('\n') || '• (eşleşen kayıt yok)' : `= ${fmtN(r.tek)} ${q.olcu.tip === 'say' ? 'kayıt' : ''}` + (r.ornek?.length && q.olcu.tip === 'say' && r.n <= 8 ? '\n' + r.ornek.map(o => '• ' + Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([a, v]) => `${a}: ${a === 't' || a === 'son_seans' || a === 'son' ? new Date(v).toLocaleDateString('tr-TR') : v}`).join(' · ')).join('\n') : '');
    return `🗃 VERİ SORGUSU — ${q.aciklama ? short(q.aciklama, 140) : question}\nKaynak: ${q.kaynak} · dönem: ${q.donem}${q.filtre.length ? ' · filtre: ' + q.filtre.map(f => `${f.alan} ${f.op} ${f.deger}`).join(', ') : ''}${q.grup ? ' · grup: ' + q.grup : ''} · ölçü: ${what}\n${body}\n(${r.n} kayıt bu cihazda tarandı; yapay zekâya yalnız şema gitti${Object.keys(map).length ? ', hasta adı simgeyle gizlendi' : ''}.)`;
  }

  /* ================= komutlar ================= */
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/[.!?]+$/, ''); let m;
    if ((m = raw.match(/^(?:ekip|ekibe ver|denetimli ekip)\s*(otomatik)?\s*:\s*(.{6,800})$/i))) return later(() => start(m[2].trim(), !!m[1]), m[1] ? '👥 Ekip çalışıyor (plan onayı atlanacak)…' : '👥 Ekip planlıyor; plan onayına sunulacak…');
    if (/^(plani onayla|plan onay|plani onayliyorum|plana devam)$/.test(f)) { const r = RUNS().slice().reverse().find(x => x.durum === 'onay_bekliyor'); if (!r) return 'Onay bekleyen plan yok.'; r.durum = 'calisiyor'; r.adim = 'yaz'; save(r); return later(() => step(r), '👥 Plan onaylandı — yazar ve eleştirmen çalışıyor…'); }
    if ((m = raw.match(/^(?:planı|plani) düzenle\s*:\s*(.{4,1500})$/i))) { const r = RUNS().slice().reverse().find(x => x.durum === 'onay_bekliyor'); if (!r) return 'Onay bekleyen plan yok.'; r.plan = m[1].split(/\s*(?:\d+[).]\s*|;|\n)\s*/).map(s => s.trim()).filter(s => s.length > 2).slice(0, 8); r.log.push({ t: NOW(), a: 'insan düzenledi', d: r.plan.join(' | ') }); r.durum = 'calisiyor'; r.adim = 'yaz'; save(r); return later(() => step(r), `👥 Plan senin düzenlemenle güncellendi (${r.plan.length} adım) — ekip çalışıyor…`); }
    if (/^(ekibi surdur|ekibe devam|ekip devam|yarim ekip isine devam)$/.test(f)) { const r = RUNS().slice().reverse().find(x => x.durum === 'yarim' || x.durum === 'calisiyor'); if (!r) return 'Sürdürülecek yarım ekip işi yok.'; r.durum = 'calisiyor'; save(r); return later(() => step(r), `👥 “${short(r.gorev, 60)}” ${r.adim} adımından sürüyor (kaydedilen durumdan)…`); }
    if (/^(ekibi durdur|ekip dur|ekibi iptal et)$/.test(f)) { const r = RUNS().slice().reverse().find(x => ['calisiyor', 'onay_bekliyor', 'yarim'].includes(x.durum)); if (!r) return 'Çalışan ekip işi yok.'; r.durum = 'durdu'; save(r); return '⏹ Ekip işi durduruldu (kayıtta duruyor).'; }
    if (/^(ekip gecmisi|ekip isleri|ekip islerim)$/.test(f)) return runsText();
    if (/^(ekip adimlari|kontrol noktalari)$/.test(f)) return stepsText();
    if ((m = raw.match(/^(?:model arenası|model arenasi|arena)\s*:\s*(.{4,600})$/i))) return later(() => arena(m[1].trim()), '⚔ İki gizli model yanıtlıyor…');
    if ((m = f.match(/^(a|b) daha iyi$|^(berabere)$/))) return vote(m[1] || 'x');
    if (/^(model siralamasi|elo siralamasi|arena siralamasi)$/.test(f)) return board();
    if (/^(yerel model durumu|ollama durumu|ollama)$/.test(f)) return later(async () => { const L = await ollamaModels(); if (!L) return `🖥 YEREL MODEL (Ollama) bağlanamadı: ${OLL()}\nKurulum (ücretsiz): ollama.com → kur → “ollama pull llama3.2”. SATÜRN’ün erişebilmesi için Windows’ta ortam değişkeni: OLLAMA_ORIGINS=https://beyhanerden64-rgb.github.io → Ollama’yı yeniden başlat. Sonra: “yerel modeli aç”.`; return `🖥 YEREL MODEL (Ollama) bağlı — ${L.length} model: ${L.join(', ')}\nEkip/arena kullanımı: ${S.get('ollamaOn', false) ? 'AÇIK' : 'kapalı (“yerel modeli aç”)'} · seçili: ${S.get('ollamaModel', '') || L[0]}`; }, '🖥 Ollama yoklanıyor…');
    if (/^(yerel modeli ac|ollamayi ac|yerel model ac)$/.test(f)) return later(async () => { const L = await ollamaModels(); if (!L) throw Error('Ollama’ya bağlanılamadı (“yerel model durumu” kurulum adımlarını gösterir).'); S.set('ollamaOn', true); return `🖥 Yerel model açık (${S.get('ollamaModel', '') || L[0]}). Ekipte eleştirmen olarak, arenada yarışmacı olarak kullanılır.`; }, '🖥 Bağlanıyor…');
    if (/^(yerel modeli kapat|ollamayi kapat)$/.test(f)) { S.set('ollamaOn', false); return 'Yerel model ekip/arenadan çıkarıldı.'; }
    if ((m = raw.match(/^yerel model\s*:\s*([\w.:\-/]{2,60})$/i))) { S.set('ollamaModel', m[1]); return `Yerel model: ${m[1]}`; }
    if ((m = raw.match(/^yerel modele sor\s*:\s*(.{2,2000})$/i))) return later(async () => { const L = await ollamaModels(); if (!L) throw Error('Ollama bağlı değil (“yerel model durumu”).'); const mdl = S.get('ollamaModel', '') || L[0]; return `🖥 ${mdl} (yerel, internetsiz):\n` + await oll(mdl, 'Türkçe, doğru ve öz yanıtla.', m[1]); }, '🖥 Yerel model düşünüyor…');
    if ((m = raw.match(/^(?:veri sor|verime sor|kayıtlara sor|kayitlara sor|veritabanına sor|veritabanina sor)\s*:\s*(.{4,400})$/i))) return later(() => dataAsk(m[1].trim()), '🗃 Sorgu hazırlanıyor (yapay zekâya yalnız şema gider)…');
    if (/^(ekip testi|ajan ekibi testi)$/.test(f)) return later(async () => (await selfTest()).text, '👥 Sınanıyor…');
    return _lc(t0);
  };

  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('Elo: kazanan yükselir, toplam korunur', () => { const E0 = S.get('elo', null); S.set('elo', {}); const E = elo('x', 'y', 1); const ok = E.x.r === 1016 && E.y.r === 984; S.set('elo', E0); return { ok, k: `${E.x.r}/${E.y.r}` }; });
    await T('sorgu doğrulayıcı: bilinmeyen alan/operatör atılır', () => { const q = validate({ kaynak: 'kasa', filtre: [{ alan: 'tutar', op: '>', deger: 100 }, { alan: 'sifre', op: '=', deger: 'x' }, { alan: 'tur', op: 'DROP', deger: 1 }], donem: 'Bu ay', olcu: { tip: 'topla', alan: 'tutar' } }); return { ok: q.filtre.length === 1 && q.donem === 'bu ay', k: JSON.stringify(q.filtre) }; });
    await T('yerel yürütme: kasa toplamı + gruplama', () => { const keep = store.get('ledger', []); const d = new Date().toLocaleDateString('sv-SE'); store.set('ledger', [{ d, type: 'gelir', amt: 1500 }, { d, type: 'gelir', amt: 500 }, { d, type: 'gider', amt: 300 }]); const a = exec(validate({ kaynak: 'kasa', filtre: [{ alan: 'tur', op: '=', deger: 'gelir' }], donem: 'bu ay', olcu: { tip: 'topla', alan: 'tutar' } })), b = exec(validate({ kaynak: 'kasa', grup: 'tur', donem: 'hepsi', olcu: { tip: 'say' } })); store.set('ledger', keep); return { ok: a.tek === 2000 && b.gruplar.length === 2, k: `gelir ${a.tek} · ${b.gruplar.map(g => g.join('=')).join(',')}` }; });
    await T('kontrol noktası: durum kaydedilir/okunur', () => { const L0 = S.get('isler', null); const st = { id: '__t', gorev: 'x', adim: 'yaz', durum: 'yarim', tur: 1, log: [{ t: 1, a: 'plan', d: 'p' }], t: 1, roller: {} }; save(st); const g = getRun('__t'); S.set('isler', L0); return { ok: g?.adim === 'yaz' && g.log.length === 1, k: 'adım ' + g?.adim }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `👥 EKİP/ARENA/VERİ TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  window.jarvisEkip = { start, step, runs: RUNS, arena, vote, board, elo, dataAsk, validate, exec, SRC, ollamaModels, oll, gem, pool, selfTest };
})();
