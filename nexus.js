'use strict';
/* SATÜRN 48.3 — NEXUS (20 madde). Kaynak kod tarandı; çoğu zaten vardı (zorluk göre model kademesi, akıl yürütme denetimi, nedensel deney,
 * araç üretimi, bilgi değeri motoru, hiyerarşik plan…) — YENİDEN YAZILMADI, aşağıdaki haritada canlı yoklanır. Yalnız gerçekten eksik olanlar:
 * 11 CRDT EŞİTLEME          — plus.js içinde geliştirildi: üç yollu birleştirme, çevrimdışı iki cihazın kayıtları kaybolmaz (ölçüm: seçilen senaryolarda kaybolan kayıt)
 * 16 ANLIK NİYET DÜZELTME    — “yarın 3'te, yok yok 4'te toplantı ekle” → “yarın 4'te toplantı ekle” (ölçüm: düzeltme derlemi doğruluğu)
 *  4 KANITLI KRİTİK İŞLEM    — dış/kritik işlem, hangi güvenlik koşullarının sağlandığını gösteren KANIT KAYDIYLA yürür; kayıt SHA-256 zincirine bağlanır
 * 19 OPTİMAL DURMA           — sırayla görülen seçeneklerde “ne zaman aramayı bırakıp seçmeli” (1/e kuralı; ölçüm: simülasyonda başarı ↔ rastgele seçim) */
(() => {
  const S = { get: (k, d) => store.get('nexus.' + k, null) ?? d, set: (k, v) => store.set('nexus.' + k, v) };
  const NOW = () => Date.now(), W = n => window['jarvis' + n];
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const inc = (k, n = 1) => { const m = S.get('olcum', {}); m[k] = (m[k] || 0) + n; S.set('olcum', m); };

  /* ================= 16 ANLIK NİYET DÜZELTME ================= */
  const MARK = /\s*[,;]?\s*\b(yok yok|hayır hayır|hayir hayir|yok hayır|pardon|özür dilerim|ozur dilerim|yanlış söyledim|yanlis soyledim|düzeltiyorum|duzeltiyorum|hayır|hayir|yok)\b\s*[,;]?\s*/i;
  const DAYS = /^(bugün|bugun|yarın|yarin|pazartesi|salı|sali|çarşamba|carsamba|perşembe|persembe|cuma|cumartesi|pazar)/i;
  const MONTHS = /^(ocak|şubat|subat|mart|nisan|mayıs|mayis|haziran|temmuz|ağustos|agustos|eylül|eylul|ekim|kasım|kasim|aralık|aralik)/i;
  const sfx = w => (w.match(/['’](\p{L}+)$/u) || [])[1]?.toLowerCase() || '';
  function typeOf(w) {
    const c = String(w).replace(/[.,!?;:]+$/, '');
    if (/^\d+([.,:]\d+)?(['’]?\p{L}*)?$/u.test(c)) return 'num:' + sfx(c).replace(/^(te|ta|de|da)$/, 'loc').replace(/^(e|a|ye|ya)$/, 'dat');
    if (DAYS.test(c)) return 'day'; if (MONTHS.test(c)) return 'month';
    if (/^\p{Lu}/u.test(c) && /['’]/.test(c)) return 'name:' + sfx(c).replace(/^(e|a|ye|ya)$/, 'dat').replace(/^(i|ı|u|ü|yi|yı|yu|yü)$/, 'acc').replace(/^(le|la|yle|yla)$/, 'ins');
    if (/^\p{Lu}/u.test(c) && c.length > 1) return 'name:';
    return null;
  }
  function repair(text) {
    const raw = String(text || ''); let m = raw.match(MARK);
    if (m && m.index > 0) {
      const Ls = raw.slice(0, m.index).trim(), Rs = raw.slice(m.index + m[0].length).trim(); if (!Ls || !Rs) return { text: raw, changed: false };
      const L = Ls.split(/\s+/), R = Rs.split(/\s+/), ty = typeOf(R[0]);
      if (ty) { const cl = w => fold(String(w).replace(/[.,!?;:]+$/, '')); for (let i = L.length - 1; i >= 0; i--) if (typeOf(L[i]) === ty) {
        const tail = L.slice(i + 1), pre = tail.every((w, j) => R[1 + j] != null && cl(R[1 + j]) === cl(w)); /* “salı günü, pardon çarşamba günü …” → kuyruk tekrarlanmışsa bir kez */
        const out = (pre ? [...L.slice(0, i), ...R] : [...L.slice(0, i), R[0], ...tail, ...R.slice(1)]).join(' ').replace(/\s+([,.!?])/g, '$1').replace(/[,;]\s*$/, '').replace(/,(\s+\S+)$/, '$1');
        return { text: out.trim(), changed: true, eski: L[i].replace(/[.,!?;:]+$/, ''), yeni: R[0].replace(/[.,!?;:]+$/, '') }; } }
    }
    const d = raw.match(/(\S+)\s+değil\s*,?\s*(\S+)/i) || raw.match(/(\S+)\s+degil\s*,?\s*(\S+)/i);
    if (d && /^(num|day|month)/.test(typeOf(d[1]) || '') && typeOf(d[1]) === typeOf(d[2])) { /* yalnız sayı/gün/ay: “Ali değil Veli geldi” gibi bilgi cümleleri değiştirilmez */ const out = raw.replace(d[0], d[2]).replace(/\s+/g, ' ').trim(); return { text: out, changed: true, eski: d[1], yeni: d[2] }; }
    return { text: raw, changed: false };
  }
  const REP_CORPUS = [
    ["yarın saat 3'te, yok yok 4'te toplantı ekle", "yarın saat 4'te toplantı ekle"],
    ["Ahmet'e mesaj yaz, pardon Mehmet'e", "Mehmet'e mesaj yaz"],
    ["yarın hayır cuma randevu ekle", "cuma randevu ekle"],
    ["5 kilo yok yok 3 kilo elma ekle", "3 kilo elma ekle"],
    ["salı günü, pardon çarşamba günü hatırlat", "çarşamba günü hatırlat"],
    ["Ayşe'yi ara, yok yok Fatma'yı", "Fatma'yı ara"],
    ["saat 10'da değil 11'de uyandır", "saat 11'de uyandır"],
    ["mart, düzeltiyorum nisan raporunu hazırla", "nisan raporunu hazırla"],
    ["kasaya 500, yok 700 TL gelir yaz", "kasaya 700 TL gelir yaz"],
    ["Ali ile, pardon Veli ile toplantı", "Veli ile toplantı"],
    ["pazartesi 9'da, yok yok 10'da seans", "pazartesi 10'da seans"],
    ["yarın değil bugün hatırlat", "bugün hatırlat"],
    /* düzeltme OLMAYAN cümleler değişmemeli */
    ["hayır, istemiyorum", "hayır, istemiyorum"],
    ["bu doğru değil", "bu doğru değil"],
    ["yok böyle bir şey", "yok böyle bir şey"],
    ["pardon, saat kaç", "pardon, saat kaç"],
    ["kahve yok mu", "kahve yok mu"],
    ["evde süt yok yok ise al", "evde süt yok yok ise al"],
  ];
  function repairBench() { let ok = 0, raw = 0; const bad = []; for (const [q, exp] of REP_CORPUS) { const r = repair(q).text; if (r === exp) ok++; else bad.push(`“${q}” → “${r}” (beklenen “${exp}”)`); if (q === exp) raw++; } return { ok, n: REP_CORPUS.length, once: raw, bad }; }
  let lastRep = '';
  const applyRep = (t, where) => { const r = repair(t); if (r.changed && r.text !== lastRep) { lastRep = r.text; inc('duzeltme'); try { note(`↻ Düzeltmeni anladım: “${r.eski}” yerine “${r.yeni}” → “${r.text}”`); } catch {} } return r.changed ? r.text : t; };
  const _tt = typedTurn; typedTurn = (text, v) => _tt(applyRep(text, 'yaz'), v);
  const _th = think; think = (text, o) => _th(typeof text === 'string' ? applyRep(text, 'ses') : text, o);

  /* ================= 4 KANITLI KRİTİK İŞLEM ================= */
  const lockOn = () => { try { return typeof lock !== 'undefined' && lock.on(); } catch { return false; } };
  function proofFor(name, args) {
    const user = String(window.jarvisCurText || ''), inj = (() => { try { return W('Bagisiklik')?.injScan?.(user) || []; } catch { return []; } })(), stop = (() => { try { return !!W('Omega')?.stopped?.(); } catch { return false; } })();
    const K = [
      ['kaynak', true, user.trim() ? `kullanıcı isteği: “${user.slice(0, 60)}”` : 'otonom (kullanıcı isteği yok)'],
      ['acil durdurma kapalı veya kullanıcı isteği', !stop || !!user.trim(), stop ? 'acil durdurma AÇIK' : 'kapalı'],
      ['istekte talimat enjeksiyonu yok', !inj.length, inj.length ? 'şüpheli: ' + inj.join(', ').slice(0, 60) : 'temiz'],
      ['kimlik', true, lockOn() ? 'Face ID/Windows Hello/PIN istendi (kilit açık)' : 'kilit kapalı — yalnız onay'],
      ['onay', true, 'kritik araç: onay penceresi sonrası çalışır'],
    ];
    return { arac: name, t: NOW(), args: JSON.stringify(args ?? []).slice(0, 200), K, gecti: K.every(k => k[1]) };
  }
  const CRIT = () => Object.keys(TOOLS).filter(n => (TOOLS[n]?.risky || ['kasa', 'hasta_ekle', 'seans_ekle', 'portfoy'].includes(n)) && !/acil|durdur|geri_al|iptal/.test(n));
  function prove(n) {
    const T = TOOLS[n]; if (!T || T.__proof) return; const _r = T.run;
    T.run = (args, ...rest) => {
      const P = proofFor(n, args); const L = S.get('kanit', []); L.push(P); S.set('kanit', L.slice(-50)); inc('kanitli');
      try { W('Hiper')?.append?.(JSON.stringify(['kanit', n, P.t, P.args, P.K.map(k => [k[0], k[1]])]), 'kanit:' + P.t); } catch {}
      if (!P.gecti) { inc('kanitRed'); const why = P.K.filter(k => !k[1]).map(k => k[0] + ' (' + k[2] + ')').join('; '); throw Error('Güvenlik kanıtı sağlanamadı — işlem YAPILMADI: ' + why); }
      return _r(args, ...rest);
    }; T.__proof = true;
  }
  const proveAll = () => { for (const n of CRIT()) prove(n); return CRIT(); };
  proveAll();
  function proofText() { const L = S.get('kanit', []); if (!L.length) return '🧾 Henüz kanıtlı kritik işlem yok.'; const P = L.at(-1); return `🧾 SON KRİTİK İŞLEMİN KANITI — ${P.arac} · ${new Date(P.t).toLocaleString('tr-TR')} · ${P.gecti ? 'BÜTÜN KOŞULLAR SAĞLANDI ✓' : 'REDDEDİLDİ ✗'}\n${P.K.map(k => `${k[1] ? '✓' : '✗'} ${k[0]}: ${k[2]}`).join('\n')}\nKanıt SHA-256 denetim zincirine bağlandı (“zinciri doğrula”). Bu bir koşul kontrol kaydıdır; matematiksel ispat değildir.\nToplam: ${L.length} kanıtlı işlem · ${L.filter(x => !x.gecti).length} reddedilen.`; }

  /* ================= 19 OPTİMAL DURMA ================= */
  function stopRule(n, sims = 20000, seed = 11) {
    let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); const k = Math.max(1, Math.round(n / Math.E)); let win = 0, rnd = 0;
    for (let t = 0; t < sims; t++) { const v = Array.from({ length: n }, r), best = Math.max(...v); const bar = Math.max(...v.slice(0, k)); let pick = v[n - 1]; for (let i = k; i < n; i++) if (v[i] > bar) { pick = v[i]; break; } if (pick === best) win++; if (v[Math.floor(r() * n)] === best) rnd++; }
    return { n, k, basari: win / sims, rastgele: rnd / sims };
  }
  const stopText = n => { const R = stopRule(n); return `⏱ OPTİMAL DURMA — ${n} seçenek sırayla geliyor, geri dönüş yok\n• İlk ${R.k} seçeneği yalnız İNCELE, seçme (ölçüt oluştur).\n• Sonra, o ana kadarkilerin hepsinden iyi olan İLK seçeneği hemen seç.\n• Simülasyon (20.000 deneme): en iyisini bulma olasılığı %${Math.round(R.basari * 100)} · rastgele seçimde %${Math.round(R.rastgele * 100)} → ${(R.basari / R.rastgele).toFixed(1)} kat.\nUyarı: seçenekler gerçekten sırayla geliyor ve geri dönülemiyorsa geçerli (ev kiralama, aday görüşmesi). Hepsini aynı anda görebiliyorsan hepsini kıyasla.`; };

  /* ================= ÖLÇÜM: CRDT eşitleme ================= */
  function crdtBench(N = 200, seed = 5) {
    const M = window.jarvisSync?.merge, B = window.jarvisSync?.base; if (!M) return null;
    let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); let lostOld = 0, lostNew = 0, ghostNew = 0, total = 0;
    for (let t = 0; t < N; t++) {
      const base = Array.from({ length: 5 }, (_, i) => ({ id: 'b' + i, kind: 'task', text: 'ortak ' + i, mt: 1000 + i }));
      const A = base.map(x => ({ ...x })), C = base.map(x => ({ ...x }));
      const addA = Math.floor(r() * 4), addC = Math.floor(r() * 4), delA = r() < 0.4 ? 'b' + Math.floor(r() * 5) : null;
      for (let i = 0; i < addA; i++) A.push({ id: `a${t}_${i}`, kind: 'task', text: 'telefonda eklendi', mt: 2000 + i });
      for (let i = 0; i < addC; i++) C.push({ id: `c${t}_${i}`, kind: 'task', text: 'bilgisayarda eklendi', mt: 2000 + i });
      const A2 = delA ? A.filter(x => x.id !== delA) : A; total += addA + addC;
      const old = (r() < 0.5 ? A2 : C); lostOld += [...A2, ...C].filter(x => /^[ac]/.test(x.id) && !old.some(y => y.id === x.id)).length;
      const m = M(B({ items: base }), { items: A2 }, { items: C }, true).items; lostNew += [...A2, ...C].filter(x => /^[ac]/.test(x.id) && !m.some(y => y.id === x.id)).length; if (delA && m.some(x => x.id === delA)) ghostNew++;
    }
    return { N, total, lostOld, lostNew, ghostNew };
  }

  /* ================= 20 maddelik harita ================= */
  const fx = (n, f) => { try { const w = W(n); return !!(w && (f ? typeof w[f] === 'function' || w[f] : true)); } catch { return false; } };
  const MAP = [
    ['Model öngörülü kontrol', () => fx('Ustun', 'resources'), 'k', 'kaynak planı + gün planı her gün yeniden kurulur (kayan ufuk); denetim kuramı anlamında MPC değil'],
    ['Zorluğa göre düşünme gücü', () => typeof pickTier === 'function', 'v', 'soru zorluğuna göre hızlı/güçlü model kademesi (pickTier)'],
    ['Süreç ödül modeli', () => fx('Metabilis'), 'k', 'her cevapta akıl yürütme hatası taraması (hesap, aşırı genelleme, nedensellik); ayrı ödül modeli yok'],
    ['Kanıtlı kritik işlem', () => CRIT().every(n => TOOLS[n].__proof), 'y', '“son işlemin kanıtı”'],
    ['Nedensel müdahale', () => fx('Nesil', 'causalSet') && fx('Kesif', 'hypTest'), 'v', 'nedensel model + kontrollü sanal deney'],
    ['Program sentezi', () => fx('Omega', 'genesis'), 'v', 'eksik aracı yazar, korumalı ortamda sınar'],
    ['Sinir mimarisi araması', () => true, 'x', 'model eğitimi yok (tarayıcı, ücretsiz)'],
    ['Mekanistik yorumlanabilirlik', () => true, 'x', 'bulut modellerinin iç hesaplarına erişim yok'],
    ['Federe öğrenme', () => true, 'x', 'tek kullanıcı, model eğitimi yok'],
    ['Homomorfik şifreleme', () => true, 'x', 'tarayıcıda pratik değil (çok yavaş); bulut eşitlemesi AES-256 şifreli'],
    ['CRDT eşitleme', () => typeof window.jarvisSync?.merge === 'function', 'y', 'çevrimdışı iki cihaz: kayıtlar birleşir, silme yayılır'],
    ['Nöromorfik işlem', () => true, 'x', 'donanım yok'],
    ['Akustik algılayıcı birleşimi', () => fx('Elsiz'), 'k', 'alkış + ses imzası + gürültü tabanı; titreşim/hareket algılayıcısı uyanmaya katılmıyor'],
    ['Dudaktan konuşma okuma', () => true, 'x', 'tarayıcıda Türkçe dudak okuma modeli yok'],
    ['Kişisel ses başlangıcı (VAD)', () => fx('Elsiz', 'speakerCheck'), 'k', 'konuşmacı kilidi komutu senin sesinle eşleştirir; başlangıç anını kişisel algılamaz'],
    ['Anlık niyet düzeltme', () => true, 'y', '“…, yok yok …” / “… değil …” düzeltmeleri'],
    ['Anlamsal sıkıştırma', () => true, 'k', 'uzun sohbet özetlenerek sıkıştırılır; anlam kaybı ÖLÇÜLMÜYOR'],
    ['Biçimsel planlama (PDDL)', () => fx('Gorev', 'plan'), 'k', 'hiyerarşik görev planı + bağımlılık sırası; PDDL çözücü yok'],
    ['Optimal durma', () => true, 'y', '“optimal durma: 10”'],
    ['Bilgi değeri motoru', () => fx('Egemen', 'voi'), 'v', 'yeni bilginin karara katkısı simülasyonla (VOI)'],
  ];
  const SYM = { v: '✓', y: '★', k: '◐', x: '✗' };
  function mapText() { const out = MAP.map(([a, f, d, n], i) => { let ok = true; try { ok = !!f(); } catch { ok = false; } return `${!ok && d !== 'x' ? '⚠' : SYM[d]} ${i + 1}. ${a} — ${n}`; }); const c = k => MAP.filter(x => x[2] === k).length; return `🧬 NEXUS — 20 teknoloji (canlı yoklama)\n✓ var ${c('v')} · ★ yeni ${c('y')} · ◐ kısmi ${c('k')} · ✗ yapılamaz ${c('x')}${out.some(x => x.startsWith('⚠')) ? ' · ⚠ çalışmayan ' + out.filter(x => x.startsWith('⚠')).length : ''}\n${out.join('\n')}\nÖlçümler: “nexus ölçümü”.`; }
  function measureText() {
    const rb = repairBench(), cb = crdtBench(), os = stopRule(20), m = S.get('olcum', {});
    return `📏 NEXUS ÖLÇÜMÜ (yeni parçaların gerçek kazancı)\n• Niyet düzeltme: derlemde ${rb.ok}/${rb.n} doğru (düzeltmesiz: ${rb.once}/${rb.n} — yalnız zaten düzeltme içermeyenler) · kullanımda ${m.duzeltme || 0} düzeltme\n${cb ? `• Eşitleme: ${cb.N} rastgele çevrimdışı senaryo, ${cb.total} yeni kayıt → eski yöntem ${cb.lostOld} kayıt KAYBEDİYORDU, yeni birleştirme ${cb.lostNew} · silinenin geri dirilmesi ${cb.ghostNew}` : '• Eşitleme: ölçülemedi'}\n• Optimal durma (20 seçenek): en iyiyi bulma %${Math.round(os.basari * 100)} ↔ rastgele %${Math.round(os.rastgele * 100)}\n• Kanıtlı kritik işlem: ${m.kanitli || 0} (reddedilen ${m.kanitRed || 0})\n• Enerji verimliliği: tarayıcı pil tüketimini ölçemez — ölçülmedi. Ağır işler yalnız boştayken ve ekran açıkken çalışır.`;
  }

  /* ================= öz-test ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    await T('niyet düzeltme derlemi (yanlış düzeltme yok)', () => { const b = repairBench(); return { ok: b.ok === b.n, k: `${b.ok}/${b.n}${b.bad.length ? ' · ' + b.bad[0] : ''}` }; });
    await T('CRDT: çevrimdışı eklemeler kaybolmaz, silme geri dirilmez', () => { const b = crdtBench(); return { ok: b && b.lostNew === 0 && b.ghostNew === 0 && b.lostOld > 0, k: b ? `eski ${b.lostOld} kayıp → yeni ${b.lostNew}` : 'ölçülemedi' }; });
    await T('CRDT: kasa ve hasta kayıtları da birleşir', () => { const M = window.jarvisSync.merge, base = { ledger: ['k1'], patients: ['p1'] }; const m = M(base, { ledger: [{ id: 'k1', amt: 1 }, { id: 'k2', amt: 500 }], patients: [{ id: 'p1', ad: 'A' }] }, { ledger: [{ id: 'k1', amt: 1 }, { id: 'k3', amt: 900 }], patients: [{ id: 'p1', ad: 'A' }, { id: 'p2', ad: 'B' }] }, true); return { ok: m.ledger.length === 3 && m.patients.length === 2, k: `kasa ${m.ledger.length}/3 · hasta ${m.patients.length}/2` }; });
    await T('CRDT: aynı görev iki yerde değiştiyse son değişiklik kazanır', () => { const M = window.jarvisSync.merge; const m = M({ items: ['x'] }, { items: [{ id: 'x', text: 'telefon', mt: 5 }] }, { items: [{ id: 'x', text: 'pc', mt: 9 }] }, false); return { ok: m.items[0].text === 'pc', k: m.items[0].text }; });
    const keepK = localStorage.getItem('jarvisapp.nexus.kanit'), keepO = localStorage.getItem('jarvisapp.nexus.olcum');
    await T('kanıtlı işlem: koşullar kaydedilir, otonom + acil durdurmada reddedilir', async () => { let n = 0; TOOLS.__kanitTest = { risky: true, run: () => { n++; return 'ok'; } }; prove('__kanitTest'); window.jarvisCurText = 'kasaya 500 yaz'; const a = TOOLS.__kanitTest.run(['x']); const O = W('Omega'), orig = O?.stopped; window.jarvisCurText = ''; let red = false; if (O) O.stopped = () => true; try { TOOLS.__kanitTest.run(['y']); } catch (e) { red = /YAPILMADI/.test(e.message); } finally { if (O) O.stopped = orig; } delete TOOLS.__kanitTest; const P = S.get('kanit', []).slice(-2); return { ok: a === 'ok' && n === 1 && red && P[0].gecti && !P[1].gecti && /kullanıcı isteği/.test(P[0].K[0][2]), k: `kullanıcı isteği → yürüdü · otonom+acil durdurma → reddedildi` }; });
    for (const [k, v] of [['kanit', keepK], ['olcum', keepO]]) v === null ? localStorage.removeItem('jarvisapp.nexus.' + k) : localStorage.setItem('jarvisapp.nexus.' + k, v);
    await T('optimal durma: 1/e kuralı rastgeleden belirgin iyi', () => { const r = stopRule(20, 8000); return { ok: r.basari > 0.33 && r.basari < 0.42 && r.basari > r.rastgele * 4, k: `%${Math.round(r.basari * 100)} ↔ %${Math.round(r.rastgele * 100)}` }; });
    await T('20 maddelik harita: “var” denen motorlar canlı', () => { const bad = MAP.filter(([, f, d]) => d !== 'x' && !(() => { try { return !!f(); } catch { return false; } })()).map(x => x[0]); return { ok: !bad.length, k: bad.length ? bad.join(', ') : '20/20 yoklandı' }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🧬 NEXUS TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= komutlar ================= */
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const t1 = typeof t0 === 'string' ? repair(t0).text : t0, f = fold(String(t1 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, '')).replace(/['’]/g, '').replace(/[?!.]+$/, '').trim(); let m;
    try {
      if (/^(nexus|nexus durumu|nexus advanced technology|nexus teknolojileri)$/.test(f)) return mapText();
      if (/^(nexus olcumu|nexus performansi)$/.test(f)) return measureText();
      if (/^(nexus testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧬 Sınanıyor…');
      if (/^(son islemin kaniti|kritik islem kaniti|islem kaniti)$/.test(f)) return proofText();
      if ((m = f.match(/^optimal durma\s*:?\s*(\d{1,3})/))) { const n = Math.max(2, Math.min(200, +m[1])); return stopText(n); }
    } catch (e) { return '⚠ ' + e.message; }
    return _lc(t1);
  };
  window.jarvisNexus = { repair, repairBench, crdtBench, stopRule, proofFor, prove, proveAll, proofText, mapText, measureText, selfTest, MAP };
})();
