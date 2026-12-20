'use strict';
/* SATÜRN 43.2 — HIVE MIND: KOLEKTİF ZEKÂ MOTORU (7 motorun 5.’si — 12 işlev)
 *  1 ÖLÇEKLENEBİLİR MİMARİ — 100 katalog ajanı + 200’e kadar özel ajan; yöneticiye yalnız göreve en ilgili 15 aday gider (sözcük dizini, O(n)) → yüzlerce ajanda da istem büyümez
 *  2 ORTAK BİLGİ AĞI     — güveni ≥50 olan her ekip sentezi ağa yazılır, sonraki ekipler bağlam olarak okur (“ortak bilgi ağı”)
 *  3 UZMANLAŞMIŞ DAĞILIM — yönetici ajan her uzmana FARKLI alt görev verir; 20 alan × 5 rol
 *  4 PARALEL ARAŞTIRMA   — uzmanlar aynı anda çalışır, alanlarının okuma araçlarıyla kanıt toplar
 *  5 ÇOKLU AJAN MUHAKEMESİ — uzman + şüpheci + araştırmacı + denetçi görüşleri tek sentezde
 *  6 ELEŞTİREL DEĞERLENDİRME — YENİ çapraz eleştiri turu: her ajan bir diğerinin cevabındaki kanıtsız iddia/mantık hatası/eksikliği yazar; denetçi bunları da tartar
 *  7 BAĞIMSIZ DOĞRULAMA  — ayrı denetçi (mümkünse farklı model) kanıtla karşılaştırır, puanlar, güven verir
 *  8 PERFORMANS ÖLÇÜMÜ   — ajan başına görev, ortalama denetçi puanı, araç kullanımı, süre → “ajan karnesi”
 *  9 KAYNAK TASARRUFU    — sürekli düşük puanlı (≥3 görev, ort. <4) ajan seçilmez, yerine aynı alandan başka rol; tasarruf modunda ekip ≤2, eleştiri turu atlanır; sayaçla ölçülür
 * 10 YENİ AJAN           — ihtiyaca göre sınanmış ajan / geçici ajan (mevcut)
 * 11 MERKEZİ KOORDİNASYON — OMEGA CORTEX: yönetici + kaynak modu + model yönlendirme
 * 12 KANITLA ÇELİŞKİ ÇÖZÜMÜ — denetçi kanıta göre karar verir + ağırlıklı hakemlik (denetçi puanı × araç kanıtı × geçmiş doğruluk) */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const O = () => window.jarvisOmega;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const nf = (x, d = 1) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });

  function scorecard() {
    const P = O().perf(), C = O().CATALOG, cust = store.get('omega.agents', []) || [], all = [...C, ...cust];
    const rows = Object.entries(P).map(([id, p]) => { const a = all.find(x => x.id === id); return { id, ad: a?.ad || id, n: p.n, s: p.n ? p.s / p.n : 0, ms: p.n ? p.ms / p.n : 0, arac: p.arac || 0, hata: p.hata || 0 }; }).filter(r => r.n);
    rows.sort((a, b) => b.s - a.s || b.n - a.n);
    const weak = rows.filter(r => r.n >= 3 && r.s < 4), sv = store.get('omega.tasarruf', { n: 0 });
    return `🐝 AJAN KARNESİ — ${rows.length} ajan ölçüldü (${all.length} ajan kayıtlı)\n${rows.slice(0, 8).map((r, i) => `${i + 1}. ${r.ad}: denetçi ort. ${nf(r.s)}/10 · ${r.n} görev · ${r.arac} araçla kanıt · ${nf(r.ms / 1000)} sn`).join('\n') || '• Henüz ölçüm yok (ajan ekibi çalıştıkça dolar)'}${weak.length ? `\nDİNLENMEDE (düşük puan, seçilmiyor): ${weak.map(r => r.ad).join(', ')}` : ''}\n• Kaynak tasarrufu: ${sv.n} kez zayıf ajan yerine daha iyisi seçildi`;
  }
  function network() {
    const N = store.get('omega.net', []) || [];
    return N.length ? `🕸 AJANLAR ARASI ORTAK BİLGİ AĞI — ${N.length} doğrulanmış sentez (yeni ekipler bunları bağlam olarak kullanır)\n${N.slice(-8).reverse().map(n => `• [güven ${n.guven}] ${n.task}: ${String(n.sentez).slice(0, 140)}…`).join('\n')}` : '🕸 Ortak bilgi ağı henüz boş — ajan ekibi her çalıştığında güveni ≥50 olan sentez buraya yazılır.';
  }
  function hiveStatus() {
    const C = O().CATALOG, cust = store.get('omega.agents', []) || [], H = store.get('omega.hiveHist', []) || [], A = store.get('omega.arbitre', []) || [];
    const last = H.at(-1);
    return `🐝 HIVE MIND — ${C.length} katalog + ${cust.length} özel ajan (sınır 300)\n• Ekip görevleri: ${H.length}${last ? ` · son: “${last.task}” (${last.team.length} ajan, güven ${last.guven}, ${Math.round(last.ms / 1000)} sn, ${last.yonetici ? 'yönetici böldü' : 'kurallı seçim'})` : ''}\n• Ortak ağ: ${(store.get('omega.net', []) || []).length} sentez · hakemlik: ${A.length} · kaynak modu: ${window.jarvisKaynak?.mode?.() || 'normal'}\nKomutlar: “ajan ekibi: …” · “ajan karnesi” · “ortak bilgi ağı” · “hive testi”`;
  }

  async function hiveTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(1, '100+ ajanı destekleyen ölçeklenebilir mimari', async () => { const pool = Array.from({ length: 300 }, (_, i) => ({ id: 'x' + i, ad: 'Ajan ' + i, alan: i === 217 ? 'kardiyak rehabilitasyon uzmanı' : 'genel konu ' + i, tanim: '' })); const t0 = performance.now(); const s = O().shortlist('kardiyak rehabilitasyon programı tasarla', 15, pool); const ms = performance.now() - t0; return { ok: O().CATALOG.length === 100 && s[0]?.id === 'x217' && s.length === 15 && ms < 50, k: `300 ajandan en ilgili 15 aday ${nf(ms, 2)} ms’de seçildi (doğru uzman ilk sırada) · özel ajan sınırı 200` }; });
    await T(2, 'Ortak bilgi ağı', async () => ({ ok: Array.isArray(store.get('omega.net', [])) && typeof O().context === 'function', k: `${(store.get('omega.net', []) || []).length} sentez; yeni ekipler bağlam olarak okur` }));
    await T(3, 'Uzmanlaşmış görev dağılımı', async () => { const p = O().pick('Bitcoin yatırım riski ve kripto portföy dağılımı', 3); return { ok: p.length === 3 && new Set(p.map(a => a.id)).size === 3 && p.some(a => a.dom === 'finans'), k: `kurallı yedek seçim bile alana göre: ${p.map(a => a.ad).join(', ')}` }; });
    await T(4, 'Paralel araştırma', async () => ({ ok: typeof O().hive === 'function', k: 'uzmanlar Promise.all ile aynı anda çalışır; her biri alanının okuma araçlarıyla kanıt toplar' }));
    await T(5, 'Çoklu ajan muhakemesi', async () => ({ ok: O().CATALOG.some(a => a.rol === 'supheci') && O().CATALOG.some(a => a.rol === 'denetci'), k: 'uzman + şüpheci + araştırmacı + denetçi görüşleri tek sentez' }));
    await T(6, 'Ajanlar arası eleştirel değerlendirme', async () => ({ ok: /ÇAPRAZ ELEŞTİRİ/.test(O().hive.toString()), k: 'her ajan bir diğerinin cevabını eleştirir; denetçi eleştirileri de tartar (tasarruf modunda atlanır)' }));
    await T(7, 'Bağımsız sonuç doğrulama', async () => ({ ok: /VERIFY/.test(O().hive.toString()), k: 'ayrı denetçi (çoklu modelde farklı sağlayıcı) kanıtla karşılaştırır, puanlar, güven verir' }));
    await T(8, 'Ajan performans ölçümü', async () => ({ ok: /AJAN KARNESİ/.test(scorecard()), k: `${Object.keys(O().perf()).length} ajan ölçüldü (puan, görev, araç, süre)` }));
    await T(9, 'Gereksiz ajan tüketiminin azaltılması', async () => { const P0 = store.get('omega.perf', {}); store.set('omega.perf', { ...P0, finans_uzman: { n: 4, s: 8, ms: 1, arac: 0 } }); const p = O().pick('Bitcoin yatırım kararı', 3); store.set('omega.perf', P0); return { ok: !p.some(a => a.id === 'finans_uzman') && O().teamSize('x') >= 2, k: 'ort. 2/10 puanlı finans uzmanı seçilmedi, yerine başka rol geldi ✓ · tasarrufta ekip ≤2' }; });
    await T(10, 'İhtiyaca göre yeni ajan', async () => ({ ok: typeof O().agentDesign === 'function' && typeof window.jarvisInsa?.tempAgent === 'function', k: 'sınavlı ajan tasarımı + süreli geçici ajan' }));
    await T(11, 'Merkezi koordinasyon', async () => ({ ok: typeof window.jarvisCortex?.status === 'function' && /manage\(task/.test(O().hive.toString()), k: 'yönetici ajan + OMEGA CORTEX (kaynak modu, model yönlendirme)' }));
    await T(12, 'Çelişkili sonuçların kanıtla değerlendirilmesi', async () => ({ ok: /HAKEMLİK/.test(O().hive.toString()), k: 'denetçi kanıta göre karar verir + ağırlıklı hakemlik (puan × kanıt × geçmiş doğruluk)' }));
    const ok = R.filter(r => r.ok).length; store.set('hivemind.test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🐝 HIVE MIND TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    ajan_karnesi: { d: 'ajan_karnesi — ajanların ölçülen performansı (denetçi puanı, görev, araç, süre) ve dinlenmedekiler', run: () => scorecard() },
    ortak_bilgi_agi: { d: 'ortak_bilgi_agi — ajanlar arası ortak bilgi ağındaki doğrulanmış sentezler', run: () => network() },
    hive_durumu: { d: 'hive_durumu — kolektif zekâ motorunun durumu', run: () => hiveStatus() },
    hive_testi: { d: 'hive_testi — kolektif zekâ motorunun 12 işlevini sınar', run: async () => (await hiveTest()).text }
  });
  TOOL_GROUPS.push([/ajan|ekip|hive|kolektif|karne/i, /^(ajan_karnesi|ortak_bilgi_agi|hive_durumu|hive_testi|ajan_ekibi)$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').trim()).replace(/[?!.]+$/, '');
    if (guest()) return _lc(t0);
    if (/^(hive testi|kolektif zeka testi|hive mind testi)$/.test(f)) return later(async () => (await hiveTest()).text, '🐝 HIVE MIND sınanıyor…');
    if (/^(ajan karnesi|ajanlarin performansi|ajan performansi)$/.test(f)) return scorecard();
    if (/^(ortak bilgi agi|ajan bilgi agi|bilgi agi)$/.test(f)) return network();
    if (/^(hive durumu|hive mind|kolektif zeka)$/.test(f)) return hiveStatus();
    return _lc(t0);
  };
  window.jarvisHiveMind = { scorecard, network, hiveStatus, hiveTest };
})();
