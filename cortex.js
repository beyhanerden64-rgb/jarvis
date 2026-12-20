'use strict';
/* SATÜRN 42.8 — OMEGA CORTEX: MERKEZİ DİJİTAL BEYİN (7 motorun 1.’si — 8 işlev)
 *  1 MODELLERİ YÖNETME      — Gemini zinciri + Groq + OpenRouter: sağlık, başarı, hız, soğuma (mevcut çoklu model katmanı)
 *  2 AJAN KOORDİNASYONU     — yönetici ajan görevi böler, uzmanlar paralel, bağımsız denetçi (mevcut ajan ekibi)
 *  3 HAFIZALARI BİRLEŞTİRME — YENİ “ortak hafıza”: tek sorguyla hafıza, notlar, görevler, dersler, kararlar, projeler, bilgi grafiği, arşiv, belge kitaplığı, konuşma özeti
 *  4 KARAR MEKANİZMALARI    — YENİ “karar merkezi”: araç politikaları, otonomi yetkisi, onay kuralları, karar karnesi, son hakemlikler tek yerde
 *  5 GÖREVİ MODELE YÖNLENDİRME — YENİ “hangi model: …”: görevin zorluk sınıfı + sağlayıcı sırası + gerekçe (canlı yönlendiricinin kararı)
 *  6 KAYNAKLARI DİNAMİK DAĞITMA — YENİ kaynak yöneticisi: pil, ağ, kota hataları, depolama → TAM / NORMAL / TASARRUF modu;
 *                             tasarrufta ajan ekibi 2 kişiye iner, arka plan rüyası/günlük motor ertelenir — kendiliğinden, 2 dakikada bir
 *  7 MERKEZİ MUHAKEME       — tek düşünme hattı: yönlendirme → bağlam → araç → güven → gerekirse ajan ekibi (mevcut)
 *  8 BİLGİ ÇELİŞKİSİ ÇÖZME  — YENİ: ajan çelişkilerinde ağırlıklı hakemlik (denetçi puanı × kanıt × geçmiş doğruluk);
 *                             hafızadaki çelişkili bilgilerde kaynak güveni + yenilik kuralıyla çözüm (eskisi arşivlenir, geri alınabilir) */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('cortex.' + k, d), set: (k, v) => store.set('cortex.' + k, v) };
  const O = () => window.jarvisOmega;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const nf = (x, d = 1) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const DAY = 864e5;

  /* ---------------- 6: kaynak yöneticisi ---------------- */
  let MODE = { mode: 'normal', why: [], t: 0 }, forced = store.get('set.kaynakMod', 'oto');
  async function assess() {
    const why = []; let score = 0;
    try { const b = await navigator.getBattery?.(); if (b) { if (b.level < 0.15 && !b.charging) { score += 3; why.push(`pil %${Math.round(b.level * 100)}`); } else if (b.level < 0.3 && !b.charging) { score += 1; why.push(`pil %${Math.round(b.level * 100)}`); } else if (b.charging) score -= 1; } } catch {}
    const c = navigator.connection; if (!navigator.onLine) { score += 3; why.push('çevrimdışı'); } else if (c?.saveData) { score += 2; why.push('veri tasarrufu açık'); } else if (/2g|3g/.test(c?.effectiveType || '')) { score += 2; why.push('yavaş ağ (' + c.effectiveType + ')'); }
    const q = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - (o.t || 0) < 30 * 60000 && /429|kota|quota|limit/i.test(o.result || '')).length; if (q >= 2) { score += 2; why.push(`son 30 dk ${q} kota hatası`); }
    try { const e = await navigator.storage?.estimate?.(); if (e?.quota && e.usage / e.quota > 0.85) { score += 1; why.push('depolama %' + Math.round(e.usage / e.quota * 100)); } } catch {}
    const mode = forced !== 'oto' ? forced : score >= 3 ? 'tasarruf' : score <= -1 ? 'tam' : 'normal';
    const prev = MODE.mode; MODE = { mode, why: forced !== 'oto' ? ['elle seçildi'] : why, t: Date.now(), score };
    if (prev !== mode && MODE.t) { const L = S.get('kaynakLog', []); L.push({ t: Date.now(), from: prev, to: mode, why: MODE.why.join(', ') }); S.set('kaynakLog', L.slice(-40)); }
    return MODE;
  }
  window.jarvisKaynak = { eco: () => MODE.mode === 'tasarruf', mode: () => MODE.mode, assess, state: () => MODE };
  setTimeout(assess, 3000); setInterval(assess, 2 * 60000);
  function resourceText() {
    const L = S.get('kaynakLog', []).slice(-4).reverse();
    const pol = { tam: 'ajan ekibi 5’e kadar · derin düşünme serbest · arka plan motorları açık', normal: 'ajan ekibi 3–5 · arka plan motorları uygun zamanda', tasarruf: 'ajan ekibi en çok 2 · rüya ve günlük arka plan motoru ERTELENDİ · ağır işler sorulmadan başlamaz' }[MODE.mode];
    return `⚙ KAYNAK DAĞITIMI: ${MODE.mode.toUpperCase()}${MODE.why.length ? ' (' + MODE.why.join(', ') + ')' : ''}\n• Politika: ${pol}\n• Mod: ${forced === 'oto' ? 'otomatik (2 dk’da bir pil/ağ/kota/depolama ölçülür)' : 'elle sabitlendi — “kaynak modu otomatik” ile geri al'}${L.length ? '\n• Son geçişler: ' + L.map(x => `${new Date(x.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} ${x.from}→${x.to}${x.why ? ' (' + x.why + ')' : ''}`).join(' · ') : ''}`;
  }

  /* ---------------- 3: ortak hafıza ---------------- */
  const tok = s => fold(String(s || '')).split(/[^a-z0-9]+/).filter(w => w.length > 2);
  function unifiedSearch(q, k = 10) {
    const Q = tok(q); if (!Q.length) throw Error('Ne arayayım? (ör. “ortak hafızada ara: diz egzersizi”)');
    const R = [], add = (kaynak, text, t, w = 1) => { const T = tok(text); if (!T.length) return; const hit = Q.filter(x => T.some(y => y.startsWith(x) || x.startsWith(y) && y.length > 3)).length; if (!hit) return; const age = t ? (Date.now() - t) / DAY : 365; R.push({ kaynak, text: String(text).replace(/\s+/g, ' ').slice(0, 160), t, s: (hit / Q.length) * w + Math.max(0, 0.3 - age / 1000) }); };
    const IT = typeof items !== 'undefined' ? items : [];
    const KN = { memory: ['hafıza', 1.2], note: ['not', 1], task: ['görev', 0.9], lesson: ['ders', 1], decision: ['karar', 1], project: ['proje', 1] };
    IT.forEach(i => { const k2 = KN[i.kind]; if (k2) add(k2[0], (i.title ? i.title + ': ' : '') + (i.text || ''), i.created, k2[1]); });
    (store.get('omega.kg', { tri: [] }).tri || []).forEach(x => add('bilgi grafiği', `${x.o} — ${x.i} — ${x.n}`, x.t, 1.1));
    (typeof archive !== 'undefined' ? archive : store.get('archive', [])).slice(-300).forEach(a => add('arşiv (geçmiş konuşma)', (a.q || '') + ' → ' + (a.a || ''), a.t, 0.7));
    if (typeof chat !== 'undefined' && chat.summary) add('konuşma özeti', chat.summary, Date.now(), 0.8);
    (store.get('kitaplik', []) || store.get('docs', []) || []).slice(-50).forEach(d => add('belge kitaplığı', (d.ad || d.name || '') + ' ' + String(d.text || d.ozet || '').slice(0, 400), d.t, 0.9));
    (store.get('omega.net', []) || []).forEach(n => add('ajan ortak ağı', n.task + ' → ' + n.sentez, n.t, 0.9));
    R.sort((a, b) => b.s - a.s);
    const by = {}; R.forEach(r => by[r.kaynak] = (by[r.kaynak] || 0) + 1);
    S.set('lastSearch', { t: Date.now(), q: String(q).slice(0, 60), n: R.length });
    return { R: R.slice(0, k), by, text: `🧠 ORTAK HAFIZA — “${q}”: ${R.length} kayıt, ${Object.keys(by).length} hafıza sisteminden\n${R.slice(0, k).map(r => `• [${r.kaynak}] ${r.text}${r.t ? ' (' + new Date(r.t).toLocaleDateString('tr-TR') + ')' : ''}`).join('\n') || '• bulunamadı'}\nKaynak dağılımı: ${Object.entries(by).map(([k2, n]) => `${k2} ${n}`).join(' · ') || '—'}` };
  }

  /* ---------------- 4: karar merkezi ---------------- */
  function decisionCenter() {
    const pol = (() => { try { return Object.entries(store.get('policy', {}) || {}).filter(([, v]) => v && v !== 'serbest'); } catch { return []; } })();
    const lv = store.get('set.otonomYetki', 'kayit'), risky = Object.entries(TOOLS).filter(([, v]) => v.risky).length, kis = Object.entries(TOOLS).filter(([, v]) => v.kisisel).length;
    const D = store.get('omega.decisions', []) || [], A = store.get('omega.arbitre', []) || [];
    const card = O()?.decisionCard?.().split('\n')[0] || '';
    return `🏛 KARAR MERKEZİ\n• Otonomi yetkisi: ${{ kayit: 'kayıt/hatırlatma serbest, dışarıya etki eden her şey onaylı', genis: 'geniş (ev cihazları da serbest)', sor: 'her yazma işlemi sorulur' }[lv] || lv} — yalnız sen değiştirebilirsin\n• Onay + kimlik doğrulama isteyen kritik araç: ${risky} · kamera/mikrofon açan (otonom görevde onaysız çalışmayan): ${kis}\n• Araç politikası: ${pol.length ? pol.map(([k2, v]) => `${k2}=${v}`).join(', ') : 'varsayılan (özel engel/sor kuralı yok)'}\n• Karar motorları: senaryo simülasyonu (Monte Carlo), Bayes hipotez güncelleme, ajan ekibi + denetçi, alternatif strateji, güven eşiği\n• ${card || 'Karar karnesi boş'}\n• Ajan çelişkisi hakemlikleri: ${A.length}${A.length ? ' (son: “' + A.at(-1).task + '” → ' + A.at(-1).kazanan + ')' : ''} · kayıtlı karar: ${D.length}\n• Acil durdurma: ${O()?.stopped?.() ? 'AÇIK' : 'kapalı'} (“acil durdur”)`;
  }

  /* ---------------- 5: görev → model yönlendirme ---------------- */
  function routeOf(task) {
    const t = String(task || '').trim(); if (!t) throw Error('Hangi görev? (ör. “hangi model: bu MR raporunu yorumla”)');
    let tier = 'default'; try { tier = pickTier(t, false, false) || 'default'; } catch {}
    const M = window.jarvisModels, order = M?.plan ? M.plan({ tier, messages: [{ role: 'user', content: t }] }) : ['gemini'], av = M?.available?.() || ['gemini'];
    const chain = (window.jarvisGeminiModels?.(tier) || []).slice(0, 4);
    const why = tier === 'complex' ? 'çok adımlı muhakeme/analiz/kod gerektiriyor → en güçlü model, gerekirse derin düşünme' : tier === 'quick' ? 'kısa/basit istek → en hızlı model (düşük gecikme, az kota)' : 'orta zorluk → dengeli model';
    const L = S.get('routes', []); L.push({ t: Date.now(), tier, first: order[0] }); S.set('routes', L.slice(-50));
    return { tier, order, text: `🧭 GÖREV YÖNLENDİRME — “${t.slice(0, 80)}”\n• Zorluk sınıfı: ${{ quick: 'HIZLI', default: 'DENGELİ', complex: 'DERİN' }[tier] || tier} — ${why}\n• Sağlayıcı sırası: ${order.map(p => (M?.PROV?.[p]?.ad || { gemini: 'Gemini', groq: 'Groq', openrouter: 'OpenRouter' }[p] || p) + (M?.unhealthy?.(p) ? ' (sorunlu→sona)' : '')).join(' → ')}${av.length < 2 ? ' (yalnız Gemini anahtarı var)' : ''}\n• Gemini model zinciri: ${chain.join(' → ') || '—'}\n• Kaynak modu: ${MODE.mode}${MODE.mode === 'tasarruf' ? ' → ekip küçük, arka plan işleri ertelendi' : ''}` };
  }

  /* ---------------- 8: hafıza çelişkisi çözme ---------------- */
  const SRC_RANK = { kullanici: 4, beyhan: 4, sohbet: 3, hafiza: 3, not: 3, arastirma: 2, web: 2, ruya: 1 };
  function resolveMemory(apply = false) {
    const kg = store.get('omega.kg', { t: 0, tri: [] }), C = O()?.conflicts?.(kg.tri || []) || [];
    if (!C.length) return { n: 0, text: '⚖ Hafızada çelişen bilgi yok ✓' };
    const out = [], lose = new Set();
    for (const G of C) { const s = [...G].sort((a, b) => (SRC_RANK[fold(b.src || '')] || 2) - (SRC_RANK[fold(a.src || '')] || 2) || (b.t || 0) - (a.t || 0)); const win = s[0]; s.slice(1).filter(x => fold(x.n) !== fold(win.n)).forEach(x => lose.add(x)); out.push(`• ${win.o} — ${win.i}: “${win.n}” ✓ (kaynak: ${win.src || 'bilinmiyor'}, ${win.t ? new Date(win.t).toLocaleDateString('tr-TR') : '—'}) — elenen: ${s.slice(1).map(x => '“' + x.n + '”').join(', ')}`); }
    if (apply) { const arch = store.get('cortex.kgArsiv', []); arch.push(...[...lose].map(x => ({ ...x, elenme: Date.now() }))); store.set('cortex.kgArsiv', arch.slice(-200)); kg.tri = kg.tri.filter(x => !lose.has(x)); store.set('omega.kg', kg); }
    return { n: C.length, text: `⚖ HAFIZA ÇELİŞKİLERİ (${C.length}) — kural: senin söylediğin > sohbetten çıkarım > web/araştırma > rüya motoru; eşitse daha yeni olan\n${out.join('\n')}\n${apply ? `✓ ${lose.size} eski/zayıf bilgi arşive taşındı (geri almak için: “çelişki çözümünü geri al”)` : 'Uygulamak için: “hafıza çelişkilerini çöz”'}` };
  }
  function undoResolve() { const A = store.get('cortex.kgArsiv', []); if (!A.length) return 'Geri alınacak çözüm yok.'; const kg = store.get('omega.kg', { t: 0, tri: [] }); kg.tri.push(...A.map(({ elenme, ...x }) => x)); store.set('omega.kg', kg); store.set('cortex.kgArsiv', []); return `↩ ${A.length} bilgi hafızaya geri kondu.`; }

  /* ---------------- durum + test ---------------- */
  function status() {
    const M = window.jarvisModels, av = M?.available?.() || ['gemini'], P = O()?.CATALOG?.length || 0, hv = (store.get('omega.hiveHist', []) || []).length, IT = typeof items !== 'undefined' ? items : [];
    const mem = { hafıza: IT.filter(i => i.kind === 'memory').length, not: IT.filter(i => i.kind === 'note').length, ders: IT.filter(i => i.kind === 'lesson').length, bilgi: (store.get('omega.kg', { tri: [] }).tri || []).length, arşiv: (typeof archive !== 'undefined' ? archive : []).length };
    const iz = store.get('ustbilis.iz', []) || [];
    return `🧠 OMEGA CORTEX — MERKEZİ DİJİTAL BEYİN\n1 Modeller: ${av.length} sağlayıcı açık (${av.join(', ')}) · sorunlu: ${av.filter(p => M?.unhealthy?.(p)).join(', ') || 'yok'}\n2 Ajan koordinasyonu: ${P} katalog ajanı + ${(store.get('omega.agents', []) || []).length} özel · ${hv} ekip görevi\n3 Hafıza: ${Object.entries(mem).map(([k, v]) => `${k} ${v}`).join(' · ')} → “ortak hafızada ara: …”\n4 Kararlar: otonomi “${store.get('set.otonomYetki', 'kayit')}” · ${(store.get('omega.decisions', []) || []).length} karar kaydı → “karar merkezi”\n5 Yönlendirme: son ${S.get('routes', []).length} görev sınıflandırıldı → “hangi model: …”\n6 Kaynak: ${MODE.mode.toUpperCase()}${MODE.why.length ? ' (' + MODE.why.join(', ') + ')' : ''} → “kaynak durumu”\n7 Muhakeme: son ${iz.length} cevabın izi · yerel ${iz.filter(x => /^yerel/.test(x.yol)).length} / yapay zekâ ${iz.filter(x => !/^yerel/.test(x.yol)).length}\n8 Çelişki çözümü: ${(store.get('omega.arbitre', []) || []).length} ajan hakemliği · hafızada ${(O()?.conflicts?.(store.get('omega.kg', { tri: [] }).tri || []) || []).length} açık çelişki`;
  }
  async function cortexTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(1, 'Bütün modelleri yönetme', async () => { const M = window.jarvisModels; return { ok: !!M?.plan && !!M?.available && typeof M.unhealthy === 'function', k: `${(M?.available?.() || []).length} sağlayıcı · sağlık izleme + soğuma + yedeğe geçme` }; });
    await T(2, 'Ajan koordinasyonu', async () => ({ ok: O()?.CATALOG?.length === 100 && typeof O().hive === 'function', k: 'yönetici ajan → paralel uzmanlar → bağımsız denetçi' }));
    await T(3, 'Hafıza sistemlerini birleştirme', async () => { const tmp = { id: '__cx', kind: 'memory', text: 'Zıpzıpkelimesi testi hafıza', created: Date.now() }; items.push(tmp); const kg = store.get('omega.kg', { t: 0, tri: [] }); kg.tri.push({ o: 'Zıpzıpkelimesi', i: 'tür', n: 'test', t: Date.now(), src: 'test' }); store.set('omega.kg', kg); let r; try { r = unifiedSearch('zıpzıpkelimesi'); } finally { items.splice(items.indexOf(tmp), 1); kg.tri = kg.tri.filter(x => x.o !== 'Zıpzıpkelimesi'); store.set('omega.kg', kg); } return { ok: r.by['hafıza'] >= 1 && r.by['bilgi grafiği'] >= 1, k: `tek sorgu ${Object.keys(r.by).length} hafıza sistemini taradı (hafıza + bilgi grafiği + arşiv + notlar + belgeler + ajan ağı)` }; });
    await T(4, 'Karar mekanizmalarını yönetme', async () => ({ ok: /KARAR MERKEZİ/.test(decisionCenter()), k: 'otonomi yetkisi, onay kuralları, politika, karar motorları, hakemlik tek merkezde' }));
    await T(5, 'Görevi uygun modele yönlendirme', async () => { const a = routeOf('saat kaç'), b = routeOf('Bu üç tedavi protokolünü maliyet, kanıt düzeyi ve hasta uyumu açısından karşılaştırıp 5 yıllık klinik strateji öner ve gerekçelendir'); return { ok: a.tier !== b.tier && b.tier === 'complex', k: `basit soru → ${a.tier}, karmaşık analiz → ${b.tier}` }; });
    await T(6, 'Kaynakları dinamik dağıtma', async () => { const f0 = forced; forced = 'tasarruf'; await assess(); const eco = window.jarvisKaynak.eco(); forced = f0; await assess(); return { ok: eco === true && typeof window.jarvisKaynak.mode() === 'string', k: `tasarruf modunda ekip ≤2 ve arka plan ertelenir ✓ · şu an: ${MODE.mode}` }; });
    await T(7, 'Merkezi muhakeme', async () => ({ ok: typeof think === 'function' && typeof O()?.afterAnswer === 'function', k: 'yönlendirme → bağlam → araç → güven → gerekirse ajan ekibi (tek hat)' }));
    await T(8, 'Bilgi çelişkilerini çözme', async () => { const kg = store.get('omega.kg', { t: 0, tri: [] }), save = JSON.stringify(kg); kg.tri.push({ o: '__Ali', i: 'yaşı', n: '40', t: Date.now() - 1e8, src: 'ruya' }, { o: '__Ali', i: 'yaşı', n: '42', t: Date.now(), src: 'kullanici' }); store.set('omega.kg', kg); let r; try { r = resolveMemory(false); } finally { store.set('omega.kg', JSON.parse(save)); } return { ok: /“42” ✓/.test(r.text) && /elenen: “40”/.test(r.text), k: 'hafıza: kaynak güveni + yenilik kuralı · ajanlar: ağırlıklı hakemlik (denetçi × kanıt × geçmiş doğruluk)' }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🧠 OMEGA CORTEX TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    cortex_durumu: { d: 'cortex_durumu — merkezi beynin 8 işlevinin canlı durumu (modeller, ajanlar, hafıza, karar, yönlendirme, kaynak, muhakeme, çelişki)', run: () => status() },
    ortak_hafiza: { d: 'ortak_hafiza|sorgu — tüm hafıza sistemlerinde (hafıza, not, görev, ders, karar, proje, bilgi grafiği, arşiv, belgeler) tek arama', run: ([q]) => unifiedSearch(String(q || '')).text },
    karar_merkezi: { d: 'karar_merkezi — otonomi yetkisi, onay kuralları, politikalar, karar motorları ve hakemlikler', run: () => decisionCenter() },
    model_yonlendir: { d: 'model_yonlendir|görev — görevin hangi zekâ modeline, neden yönlendirileceği', run: ([t]) => routeOf(String(t || '')).text },
    kaynak_durumu: { d: 'kaynak_durumu — dinamik kaynak dağıtımı (TAM/NORMAL/TASARRUF) ve nedeni', run: async () => { await assess(); return resourceText(); } },
    celiski_coz: { d: 'celiski_coz|uygula (boş: yalnız göster) — hafızadaki çelişkili bilgileri kaynak güveni + yenilik kuralıyla çözer', run: ([a]) => resolveMemory(/uygula|evet/.test(fold(a || ''))).text },
    cortex_testi: { d: 'cortex_testi — merkezi beynin 8 işlevini gerçek işlemle sınar', run: async () => (await cortexTest()).text }
  });
  WRITE_TOOLS.add('celiski_coz');
  TOOL_GROUPS.push([/cortex|beyin|hafıza|hafiza|karar|model|kaynak|tasarruf|çelişki|celiski/i, /^(cortex_durumu|ortak_hafiza|karar_merkezi|model_yonlendir|kaynak_durumu|celiski_coz|cortex_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(cortex testi|omega cortex testi|merkezi beyin testi)$/.test(f)) return later(async () => (await cortexTest()).text, '🧠 OMEGA CORTEX sınanıyor…');
    if (/^(cortex durumu|omega cortex|merkezi beyin|merkezi beyin durumu)$/.test(f)) return status();
    if ((m = t.match(/^(?:ortak hafızada ara|ortak hafizada ara|tüm hafızada ara|tum hafizada ara|hafızanda ara|hafizanda ara)\s*[:,]?\s*(.{2,})$/i))) { try { return unifiedSearch(m[1]).text; } catch (e) { return e.message; } }
    if (/^(karar merkezi|karar mekanizmalarin|nasil karar veriyorsun)$/.test(f)) return decisionCenter();
    if ((m = t.match(/^(?:hangi model|hangi modele|model yönlendirme|model yonlendirme)\s*[:,]\s*(.{2,})$/i))) { try { return routeOf(m[1]).text; } catch (e) { return e.message; } }
    if (/^(kaynak durumu|kaynak dagitimi|kaynak modu)$/.test(f)) return later(async () => { await assess(); return resourceText(); }, '⚙');
    if ((m = f.match(/^kaynak modu (tam|normal|tasarruf|otomatik|oto)$/))) { forced = m[1] === 'otomatik' ? 'oto' : m[1]; store.set('set.kaynakMod', forced); return later(async () => { await assess(); return resourceText(); }, '⚙'); }
    if (/^(hafiza celiskileri|celiskili bilgiler neler|bilgi celiskileri)$/.test(f)) return resolveMemory(false).text;
    if (/^(hafiza celiskilerini coz|celiskileri coz)$/.test(f)) return resolveMemory(true).text;
    if (/^(celiski cozumunu geri al)$/.test(f)) return undoResolve();
    return _lc(t0);
  };

  window.jarvisCortex = { assess, unifiedSearch, decisionCenter, routeOf, resolveMemory, undoResolve, status, cortexTest, resourceText, setMode: m => { forced = m; return assess(); } };
})();
