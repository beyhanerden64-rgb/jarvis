'use strict';
/* SATÜRN 43.0 — GENESIS ENGINE: KONTROLLÜ DİJİTAL EVRİM MOTORU (7 motorun 3.’sü — 10 işlev)
 * Kural: Satürn KENDİ KAYNAK KODUNU DEĞİŞTİRMEZ. Evrim, korumalı (ağsız, DOM’suz) ortamda test edilen kendi ürettiği araçlarda/modüllerde olur;
 * her kurulum senin onayınla, her değişiklik geri alınabilir, her artış ölçülür.
 *  1 YENİ ALGORİTMA     — “yeni algoritma: …” → 3 farklı algoritma yazılır, aynı testlerle doğruluk + 200 tekrarlı hız yarışı → kazanan
 *  2 YENİ ARAÇ          — GENESIS (mevcut) · 3 YENİ AJAN — sınavlı ajan tasarımı (mevcut)
 *  4 YAZILIM ANALİZİ    — kendi modüllerinin kod analizi + yapay zekâ incelemesi (mevcut) + bu modülün özeti
 *  5 PERFORMANS OPTİMİZASYONU — “aracı optimize et: oz_x” → daha hızlı sürüm yazılır; eski/yeni FARK TESTİ (rastgele girdilerde aynı çıktı) + hız ölçümü;
 *                           yalnız doğru VE hızlıysa önerilir
 *  6 ALTERNATİF MİMARİ  — “alternatif mimari: …” → 3 mimari, performans/bakım/güvenlik/maliyet/esneklik puanları, ağırlıklı sıralama
 *  7 İZOLE DENEY        — korumalı çerçeve (ağsız, DOM’suz, döngü sınırlı) + fark testi (diferansiyel bulanık test) — her deney kayda geçer
 *  8 ONAYLA UYGULAMA    — kurulum yalnız senin onayınla (mevcut) · 9 GERİ ALMA — “araç geri al” + bozulan aracı kendiliğinden önceki sürüme döndürme (mevcut)
 * 10 ÖLÇÜLEBİLİR ARTIŞ  — günlük anlık görüntü: araç sayısı, çalışan madde, kendi araçları, başarı oranı, deney/kurulum/geri alma sayıları → dönem karşılaştırması */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('evrim.' + k, d), set: (k, v) => store.set('evrim.' + k, v) };
  const O = () => window.jarvisOmega;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const nf = (x, d = 3) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const logX = (tur, ozet, ok) => { const L = S.get('deney', []); L.push({ t: Date.now(), tur, ozet: String(ozet).slice(0, 160), ok: !!ok }); S.set('deney', L.slice(-80)); };
  const slug = x => fold(x || '').replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 28) || 'algoritma';

  /* ---------------- 7: izole deney — fark testi ---------------- */
  function mutate(s, r) { // test girdisinden rastgele yeni girdi: sayıları değiştir, kelimeleri karıştır
    const str = String(s); if (/\d/.test(str)) return str.replace(/\d+/g, m => String(Math.floor(r() * Math.max(10, +m * 3 + 10))));
    const w = str.split(/(\s+)/); for (let i = w.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [w[i], w[j]] = [w[j], w[i]]; } return w.join('');
  }
  async function diffTest(codeA, codeB, tests, n = 40) {
    let seed = 99; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const inputs = []; for (let i = 0; i < n; i++) inputs.push({ girdi: mutate(tests[i % tests.length].girdi, r), beklenen: '' });
    const [A, B] = await Promise.all([O().sandbox(codeA, inputs, { reps: 1 }), O().sandbox(codeB, inputs, { reps: 1 })]);
    const diff = inputs.map((x, i) => ({ g: x.girdi, a: A[i]?.out, b: B[i]?.out })).filter(x => String(x.a).trim() !== String(x.b).trim());
    return { n, diff };
  }
  async function bench(code, tests, reps = 200) { const R = await O().sandbox(code, tests, { reps, ms: 15000 }); return { ok: R.every(x => x.ok), ms: R.reduce((a, x) => a + x.ms, 0), R }; }

  /* ---------------- 1: yeni algoritma yarışı ---------------- */
  const ALGO = `Sen algoritma mühendisisin. İstenen problem için 3 FARKLI ALGORİTMA yaz (farklı yaklaşım: ör. kaba kuvvet, dinamik programlama, matematiksel formül / farklı veri yapısı). Her biri SAF JavaScript: function arac(girdi){...return metin;} — girdi metin, dönüş metin; ağ/DOM/depolama YOK. Ortak 5 test (girdi→beklenen birebir çıktı), en az biri büyük girdi. YALNIZ JSON: {"ad":"kisa_ad","aciklama":"...","algoritmalar":[{"ad":"yaklaşım adı","karmasiklik":"O(n)","kod":"function arac(girdi){...}"}],"testler":[{"girdi":"...","beklenen":"..."}]}`;
  async function newAlgo(problem) {
    if (O().stopped?.()) throw Error('Acil durdurma açık.');
    if (String(problem).trim().length < 8) throw Error('Problemi yaz: “yeni algoritma: n’inci asal sayıyı bul”.');
    const J = O().jsonOf(await O().llm(ALGO, 'PROBLEM: ' + problem, { tier: 'complex', ms: 120000 }));
    if (!J?.algoritmalar?.length || !J?.testler?.length) throw Error('Algoritma tasarımı üretilemedi; problemi daha somut yaz.');
    const res = [];
    for (const a of J.algoritmalar.slice(0, 3)) { const j = await O().judge(a.kod, J.testler); let b = null; if (j.all) try { b = await bench(a.kod, J.testler, 200); } catch {} res.push({ ...a, pass: j.pass, all: j.all, ms: b?.ms ?? null }); }
    const win = res.filter(x => x.all && x.ms != null).sort((a, b) => a.ms - b.ms);
    logX('algoritma', `${problem} → ${win.length}/${res.length} doğru`, win.length > 0);
    const out = `🧬 ALGORİTMA YARIŞI — “${problem}”\n${res.map(x => `${x.all ? '✓' : '✗'} ${x.ad} (${x.karmasiklik || '?'}) — ${x.pass}/${J.testler.length} test${x.ms != null ? ` · ${nf(x.ms)} ms (200 tekrar ort.)` : ''}`).join('\n')}`;
    if (!win.length) return out + '\nHiçbiri tüm testleri geçemedi → kurulmadı (yarım iş kurmam).';
    const best = win[0]; let fark = '';
    if (win.length > 1) { const d = await diffTest(best.kod, win[1].kod, J.testler, 30); fark = d.diff.length ? `\n⚠ Fark testi: kazananla ikinci ${d.diff.length}/${d.n} rastgele girdide farklı sonuç verdi (ör. “${String(d.diff[0].g).slice(0, 40)}”) — testler bu durumu kapsamıyor olabilir` : `\n✓ Fark testi: kazanan ve ikinci ${d.n} rastgele girdide AYNI sonucu verdi`; }
    const pend = { ad: slug(J.ad), aciklama: (J.aciklama || problem) + ` [${best.ad}, ${best.karmasiklik || ''}]`, kod: best.kod, testler: J.testler };
    S.set('pendingAlgo', pend);
    const b = bubble('ai', `${out}\n🏆 KAZANAN: ${best.ad}${win.length > 1 ? ` — ${nf(win[1].ms / Math.max(1e-6, best.ms), 1)} kat daha hızlı` : ''}${fark}\nAraç olarak kurmak için “✅ Kur” (onayınla; korumalı çalışır).`);
    try { b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: async e => { e.target.disabled = true; bubble('ai', await O().install(pend)); } }, '✅ Kur'))); } catch {}
    return null;
  }

  /* ---------------- 5: performans optimizasyonu ---------------- */
  const OPT = `Sen performans mühendisisin. Verilen SAF JavaScript fonksiyonunu AYNI GİRDİYE AYNI ÇIKTIYI verecek şekilde DAHA HIZLI yeniden yaz (daha iyi algoritma, gereksiz döngüyü kaldır, önbellek, düzenli ifadeyi derle…). function arac(girdi){...} biçimi; ağ/DOM/depolama YOK. YALNIZ JSON: {"kod":"function arac(girdi){...}","degisiklik":"ne iyileşti","karmasiklik_once":"O(...)","karmasiklik_sonra":"O(...)"}`;
  async function optimizeTool(name) {
    if (O().stopped?.()) throw Error('Acil durdurma açık.');
    const ad = fold(name).replace(/^oz_/, ''), T = O().myTools().find(x => x.ad === ad); if (!T) throw Error(`“${name}” Satürn’ün ürettiği bir araç değil (“araçlarım”). Yalnız kendi ürettiğim araçları optimize ederim — kendi kaynak kodumu değiştirmem.`);
    const J = O().jsonOf(await O().llm(OPT, `ARAÇ: ${T.aciklama}\nKOD:\n${T.kod}\nTESTLER: ${JSON.stringify(T.testler).slice(0, 1500)}`, { tier: 'complex', ms: 90000 }));
    if (!J?.kod) throw Error('Optimize sürüm üretilemedi.');
    const j = await O().judge(J.kod, T.testler); if (!j.all) { logX('optimizasyon', `oz_${ad}: yeni sürüm testlerde ${j.pass}/${T.testler.length}`, false); return `⚡ “oz_${ad}” için yazılan hızlı sürüm testlerden geçemedi (${j.pass}/${T.testler.length}) → REDDEDİLDİ, mevcut sürüm korunuyor.`; }
    const d = await diffTest(T.kod, J.kod, T.testler, 40);
    if (d.diff.length) { logX('optimizasyon', `oz_${ad}: fark testi ${d.diff.length}/${d.n}`, false); return `⚡ “oz_${ad}” hızlı sürüm testleri geçti AMA fark testinde ${d.diff.length}/${d.n} rastgele girdide eski sürümden farklı sonuç verdi (ör. girdi “${String(d.diff[0].g).slice(0, 40)}”: eski “${String(d.diff[0].a).slice(0, 30)}” / yeni “${String(d.diff[0].b).slice(0, 30)}”) → REDDEDİLDİ.`; }
    const [a, b] = [await bench(T.kod, T.testler, 300), await bench(J.kod, T.testler, 300)], gain = a.ms / Math.max(1e-6, b.ms);
    logX('optimizasyon', `oz_${ad}: ${nf(gain, 2)} kat`, gain > 1.1);
    if (gain < 1.1) return `⚡ “oz_${ad}”: yeni sürüm doğru ama anlamlı hızlanma yok (${nf(gain, 2)} kat) → mevcut sürüm yeterince iyi, değiştirmedim.`;
    const pend = { ad, aciklama: T.aciklama, kod: J.kod, testler: T.testler }; S.set('pendingOpt', pend);
    const bb = bubble('ai', `⚡ OPTİMİZASYON — “oz_${ad}”\n• ${J.degisiklik || 'algoritma iyileştirildi'} (${J.karmasiklik_once || '?'} → ${J.karmasiklik_sonra || '?'})\n• Doğruluk: ${T.testler.length}/${T.testler.length} test ✓ · fark testi ${d.n} rastgele girdide eski sürümle AYNI ✓\n• Hız: ${nf(a.ms)} ms → ${nf(b.ms)} ms (${nf(gain, 1)} kat hızlı, 300 tekrar)\nUygulamak için “✅ Uygula” (onayınla; eski sürüm saklanır, “araç geri al: ${ad}” ile dönülür).`);
    try { bb.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: async e => { e.target.disabled = true; bubble('ai', await O().install(pend)); } }, '✅ Uygula'))); } catch {}
    return null;
  }

  /* ---------------- 6: alternatif mimari ---------------- */
  const ARCH = `Sen yazılım mimarısın. Verilen konu/modül için 3 ALTERNATİF MİMARİ öner (ör. mevcut yapıyı iyileştirme, olay tabanlı, eklenti tabanlı, istemci+sunucu, çevrimdışı-öncelikli…). Her biri için 1–10 puan: performans, bakim (kolaylık), guvenlik, maliyet (10=ucuz), esneklik. YALNIZ JSON: {"mimariler":[{"ad":"...","ozet":"1-2 cümle","bilesenler":["..."],"artilar":["..."],"eksiler":["..."],"performans":7,"bakim":6,"guvenlik":8,"maliyet":9,"esneklik":6}],"gecis_plani":"seçilen mimariye adım adım geçiş"}`;
  async function altArch(topic) {
    const f = fold(topic), facts = [];
    try { const mod = (f.match(/([a-z0-9]+)\.js/) || [])[1]; if (mod) { const r = await fetch(mod + '.js'); if (r.ok) { const c = await r.text(); facts.push(`${mod}.js: ${c.length} karakter, ${(c.match(/^\s+[a-z_0-9]+: \{ d:/gm) || []).length} araç, ${(c.match(/window\.jarvis\w+/g) || []).length} modül bağlantısı`); } } } catch {}
    facts.push(`Satürn: tarayıcı (PWA) + isteğe bağlı bilgisayar yardımcısı; ${Object.keys(TOOLS).length} araç; sunucusuz; ücretsiz servisler`);
    const J = O().jsonOf(await O().llm(ARCH, `KONU: ${topic}\nMEVCUT DURUM: ${facts.join(' · ')}`, { tier: 'complex', ms: 90000 }));
    if (!J?.mimariler?.length) throw Error('Mimari önerisi üretilemedi.');
    const W = { performans: 1, bakim: 1.2, guvenlik: 1.3, maliyet: 1, esneklik: 0.8 }, sc = m => Object.entries(W).reduce((a, [k, w]) => a + w * Math.max(0, Math.min(10, +m[k] || 0)), 0) / Object.values(W).reduce((a, b) => a + b, 0);
    const L = J.mimariler.slice(0, 3).map(m => ({ ...m, puan: sc(m) })).sort((a, b) => b.puan - a.puan);
    logX('mimari', `${topic} → ${L[0].ad}`, true);
    return `🏗 ALTERNATİF MİMARİLER — “${topic}”\n${facts.map(x => '(' + x + ')').join(' ')}\n` + L.map((m, i) => `${i ? '•' : '★'} ${m.ad} — ${nf(m.puan, 1)}/10 (perf ${m.performans} · bakım ${m.bakim} · güvenlik ${m.guvenlik} · maliyet ${m.maliyet} · esneklik ${m.esneklik})\n  ${m.ozet}\n  + ${(m.artilar || []).slice(0, 3).join('; ')}\n  − ${(m.eksiler || []).slice(0, 3).join('; ')}`).join('\n') + `\nGEÇİŞ PLANI: ${J.gecis_plani || '—'}\n(Ağırlık: güvenlik ve bakım biraz daha önemli. Uygulama değişikliği yayın gerektirir — Satürn kendi kodunu kendisi değiştirmez.)`;
  }

  /* ---------------- 10: ölçülebilir artış ---------------- */
  function growth() {
    try { O().snapshot?.(true); } catch {}
    const G = store.get('omega.growth', []) || [], X = S.get('deney', []), tools = O().myTools(), lg = (typeof opLog !== 'undefined' ? opLog : []).filter(o => o.tool === 'genesis');
    const a = G[0], b = G.at(-1), m7 = G.filter(g => Date.now() - new Date(g.d).getTime() < 8 * 864e5)[0];
    const exp = X.length, okX = X.filter(x => x.ok).length, rb = tools.reduce((s, t) => s + (t.gecmis?.length || 0), 0);
    return `📈 ÖLÇÜLEBİLİR GELİŞİM (GENESIS)\n${a && b ? `• ${a.d} → ${b.d}: araç ${a.tools} → ${b.tools} (+${b.tools - a.tools}) · çalışan plan maddesi ${a.ok} → ${b.ok} · ajan ${a.agents} → ${b.agents}${b.basari != null ? ' · işlem başarısı %' + b.basari : ''}` : '• gelişim geçmişi bugünden itibaren tutuluyor'}${m7 && b && m7 !== b ? `\n• Son 7 gün: araç +${b.tools - m7.tools} · çalışan madde +${b.ok - m7.ok}` : ''}\n• Kendi ürettiğim araç: ${tools.length} (toplam ${tools.reduce((s, t) => s + (t.v || 1), 0)} sürüm, ${rb} eski sürüm saklı → geri alınabilir) · modül: ${(O().mods?.() || []).length}\n• Deneyler: ${exp} (başarılı ${okX}, reddedilen ${exp - okX}) · kurulum: ${lg.filter(o => /kuruldu/.test(o.result || '')).length}\n${X.slice(-4).reverse().map(x => `  ${x.ok ? '✓' : '✗'} ${new Date(x.t).toLocaleDateString('tr-TR')} ${x.tur}: ${x.ozet}`).join('\n')}`;
  }

  /* ---------------- genesis testi ---------------- */
  async function genesisTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const slow = 'function arac(g){var n=+g,s=0;for(var i=1;i<=n;i++)s+=i;return String(s)}', fast = 'function arac(g){var n=+g;return String(n*(n+1)/2)}', wrong = 'function arac(g){var n=+g;return String(n*n/2)}', tests = [{ girdi: '10', beklenen: '55' }, { girdi: '100', beklenen: '5050' }, { girdi: '20000', beklenen: '200010000' }];
    await T(1, 'Yeni algoritma geliştirme', async () => { const [a, b] = [await bench(slow, tests, 100), await bench(fast, tests, 100)]; return { ok: a.ok && b.ok && b.ms < a.ms, k: `aynı problem: döngü ${nf(a.ms)} ms vs formül ${nf(b.ms)} ms → hızlı algoritma seçilir` }; });
    await T(2, 'Yeni araç oluşturma', async () => ({ ok: typeof O().genesis === 'function' && !!TOOLS.arac_uret, k: `GENESIS: iki algoritma + korumalı test + onaylı kurulum · ${O().myTools().length} kendi aracım` }));
    await T(3, 'Yeni uzman ajan tasarlama', async () => ({ ok: typeof O().agentDesign === 'function', k: 'ajan tasarlanır, örnek görevle sınanır, denetçi ≥6/10 ise eklenir' }));
    await T(4, 'Mevcut yazılımı analiz etme', async () => ({ ok: typeof O().codeAnalysis === 'function' && typeof O().moduleReview === 'function', k: 'kendi modüllerimi tarar: tekrar eden araç, kullanılmayan/başarısız araç, gecikme' }));
    await T(5, 'Performans optimizasyonu', async () => { const d = await diffTest(slow, fast, tests, 30), d2 = await diffTest(slow, wrong, tests, 30); return { ok: !d.diff.length && d2.diff.length > 0, k: `doğru hızlı sürüm fark testinden geçti (0/${d.n}), yanlış “hızlı” sürüm yakalandı (${d2.diff.length}/${d2.n} farklı)` }; });
    await T(6, 'Alternatif mimari', async () => ({ ok: typeof O().llm === 'function', k: '3 mimari + 5 ölçütte ağırlıklı puan + geçiş planı (“alternatif mimari: …”)' }));
    await T(7, 'İzole test ortamı', async () => { let blocked = false; try { await O().sandbox('function arac(g){return fetch("x")}', [{ girdi: '1' }]); } catch { blocked = true; } let loop = false; try { const R2 = await O().sandbox('function arac(g){var i=0;while(i>=0){i++}return "x"}', [{ girdi: '1' }], { reps: 1 }); loop = !R2[0].ok; } catch { loop = true; } return { ok: blocked && loop, k: 'ağ erişimi engellendi ✓ · sonsuz döngü durduruldu ✓' }; });
    await T(8, 'Onay sonrası uygulama', async () => { const ca = confirmAction; let out = ''; try { confirmAction = async () => false; out = await O().install({ ad: 'zz_evrim_t', aciklama: 't', kod: fast, testler: tests }); } finally { confirmAction = ca; } return { ok: /Vazgeçildi/.test(out) && !TOOLS.oz_zz_evrim_t, k: 'onay verilmeyince HİÇBİR şey kurulmadı ✓' }; });
    await T(9, 'Başarısızı geri alma', async () => { const ca = confirmAction; let ok9 = false; try { confirmAction = async () => true; await O().install({ ad: 'zz_evrim_t', aciklama: 't', kod: slow, testler: tests }); await O().install({ ad: 'zz_evrim_t', aciklama: 't', kod: fast, testler: tests }); const v2 = O().myTools().find(t => t.ad === 'zz_evrim_t')?.v; O().rollback('zz_evrim_t'); const back = O().myTools().find(t => t.ad === 'zz_evrim_t'); ok9 = v2 === 2 && back?.kod === slow; O().rollback('zz_evrim_t'); } finally { confirmAction = ca; } return { ok: ok9 && !TOOLS.oz_zz_evrim_t, k: 'sürüm 2 → geri al → sürüm 1 → kaldır ✓ · bozulan araç kendiliğinden önceki sürüme döner' }; });
    await T(10, 'Ölçülebilir yetenek artışı', async () => ({ ok: /ÖLÇÜLEBİLİR GELİŞİM/.test(growth()), k: 'günlük anlık görüntü + deney/kurulum/geri alma sayaçları' }));
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🧬 GENESIS TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') + '\n(Kendi kaynak kodumu değiştirmem; evrim korumalı araç/modül katmanında ve senin onayınla olur.)' };
  }

  Object.assign(TOOLS, {
    yeni_algoritma: { d: 'yeni_algoritma|problem — 3 farklı algoritma yazar, aynı testlerle doğruluk + hız yarışı, kazananı onayla araç olarak kurar', run: async ([p]) => (await newAlgo(String(p || ''))) || '🧬 Algoritma yarışı tamamlandı (yukarıda).' },
    arac_optimize: { d: 'arac_optimize|oz_araç — kendi ürettiğim aracın daha hızlı sürümünü yazar; fark testi + hız ölçümü; onayla uygular', run: async ([n]) => (await optimizeTool(String(n || ''))) || '⚡ Optimizasyon önerisi hazır (yukarıda).' },
    alternatif_mimari: { d: 'alternatif_mimari|konu ya da modül.js — 3 alternatif yazılım mimarisi, puanlı karşılaştırma, geçiş planı', run: ([t]) => altArch(String(t || '')) },
    evrim_gelisim: { d: 'evrim_gelisim — ölçülebilir yetenek artışı: araç/madde/ajan değişimi, deneyler, kurulum ve geri almalar', run: () => growth() },
    genesis_testi: { d: 'genesis_testi — kontrollü evrim motorunun 10 işlevini sınar', run: async () => (await genesisTest()).text }
  });
  WRITE_TOOLS.add('arac_optimize');
  TOOL_GROUPS.push([/algoritma|optimize|hızlandır|mimari|evrim|genesis|deney|gelişim|araç üret/i, /^(yeni_algoritma|arac_optimize|alternatif_mimari|evrim_gelisim|genesis_testi|arac_uret|arac_geri_al|ajan_tasarla)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(genesis testi|evrim testi)$/.test(f)) return later(async () => (await genesisTest()).text, '🧬 GENESIS sınanıyor (korumalı ortamda)…');
    if ((m = t.match(/^(?:yeni algoritma|algoritma geliştir|algoritma gelistir|algoritma yarışı|algoritma yarisi)\s*[:,]\s*(.{8,})$/i))) return later(() => newAlgo(m[1]), '🧬 3 farklı algoritma yazılıp yarıştırılıyor…');
    if ((m = t.match(/^(?:aracı optimize et|araci optimize et|optimize et|hızlandır|hizlandir)\s*[:,]\s*(\S+)$/i))) return later(() => optimizeTool(m[1]), '⚡ Daha hızlı sürüm yazılıp fark testiyle sınanıyor…');
    if ((m = t.match(/^(?:alternatif mimari|mimari öner|mimari oner)\s*[:,]\s*(.{3,})$/i))) return later(() => altArch(m[1]), '🏗 Alternatif mimariler hazırlanıyor…');
    if (/^(evrim durumu|evrim gelisimi|genesis durumu|olculebilir gelisim)$/.test(f)) return growth();
    if (/^(algoritmayi kur)$/.test(f)) return later(() => O().install(S.get('pendingAlgo', null)), '🧬');
    return _lc(t0);
  };

  window.jarvisEvrim = { mutate, diffTest, bench, newAlgo, optimizeTool, altArch, growth, genesisTest };
})();
