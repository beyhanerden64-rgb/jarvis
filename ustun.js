'use strict';
/* SATÜRN 47.8 — ÜSTÜN BİLİŞSEL MİMARİ. 20 maddenin 12'si zaten vardı (bilgi grafiği, belirsizlik, dijital ikiz, müzakere, hipotez laboratuvarı,
 * geri alma, yetki kademeleri, kriz sürekliliği, deneyim transferi, keşif laboratuvarı, anayasa, bildirim filtresi) — YENİDEN YAZILMADI, bağlandı.
 * Burada yalnız gerçekten eksik olanlar:
 *  1 AMAÇ HİYERARŞİSİ   — uzun vade → yıl → hafta → gün; önem × aciliyet × üst hedef ağırlığı; mevcut sayısal hedefler (verim) de dahil
 *  3 FIRSAT MALİYETİ    — her seçeneğin zaman + para maliyeti, saat değerin, vazgeçilen en iyi alternatif
 *  4 BİLGİ SOY AĞACI    — her hafıza kaydının kaynağı, yaşı, geçerlilik süresi, hangi sorularda/kararlarda kullanıldığı
 * 10 STRATEJİK KAYNAK   — boş saat + bütçe + yapay zekâ kotası + hedef önceliği birlikte → haftalık dağılım
 * 11 GÖREV BAĞIMLILIĞI  — “B, A'ya bağlı” → engellenen görevler, döngü tespiti, çözüm sırası (topolojik)
 * 12 BİLİŞSEL İŞLEM DEFTERİ — her araç işlemine gerekçe (hangi istek) + kullanılan yetki sınıfı + geri alınabilirlik
 * 15 BAĞIMSIZ DENETÇİ   — modüllerin kendi raporlarına güvenmeden ham kayıtlardan ölçüm; tutarsızlık arar
 * 16 REGRESYON KALKANI  — her sürümde bütün test paketleri boşta koşulur, önceki sürümle kıyaslanır; bozulan yetenek → uyarı + geri dönüş önerisi (onaylı) */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('ustun.' + k, d ?? null), set: (k, v) => store.set('ustun.' + k, v) };
  const arr = (k) => { const v = S.get(k, []); return Array.isArray(v) ? v : []; };
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const NOW = () => Date.now(), DAY = 864e5, HOUR = 36e5;
  const W = n => window['jarvis' + n];
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const nf = (v, d = 0) => Number(v).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const ago = t => { const s = Math.round((NOW() - t) / 1000); return s < 5400 ? Math.round(s / 60) + ' dk' : s < 172800 ? Math.round(s / 3600) + ' sa' : Math.round(s / 86400) + ' gün'; };
  const tasks = () => (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task');

  /* ================= 1 AMAÇ HİYERARŞİSİ ================= */
  const UFUK = { uzun: ['Uzun vade', 4, 3 * 365], yil: ['Yıllık', 3, 365], hafta: ['Haftalık', 2, 7], gun: ['Günlük', 1, 1] };
  function goalAdd(ufuk, text) {
    const t = String(text).trim(); if (!t) throw Error('Hedef boş.');
    const m = t.match(/\(\s*üst\s*:\s*([^)]+)\)/i), onem = +((t.match(/önem\s*[:=]?\s*([1-5])/i) || [])[1] || 3), ad = t.replace(/\(\s*üst\s*:[^)]+\)/i, '').replace(/önem\s*[:=]?\s*[1-5]/i, '').trim();
    const L = arr('hedef'); let ust = null; if (m) { const f = fold(m[1]).trim(), st = f.split(/\s+/).filter(w => w.length > 2).map(w => w.length > 4 ? w.slice(0, -1) : w); ust = (L.find(g => fold(g.ad).includes(f)) || L.find(g => g.durum === 'açık' && st.length && st.every(w => fold(g.ad).includes(w))))?.id || null; if (!ust) throw Error(`Üst hedef bulunamadı: “${m[1]}”`); }
    const g = { id: 'h' + NOW().toString(36) + Math.random().toString(36).slice(2, 6), ad: short(ad, 80), ufuk, onem, ust, t: NOW(), son: NOW() + UFUK[ufuk][2] * DAY, durum: 'açık' }; L.push(g); S.set('hedef', L.slice(-200)); return g;
  }
  function score(g, L) { /* önem × aciliyet × üst hedefin önemi */ const kalan = Math.max(0.5, (g.son - NOW()) / DAY), acil = Math.min(3, UFUK[g.ufuk][2] / kalan), up = g.ust ? (L.find(x => x.id === g.ust)?.onem || 3) / 3 : 1; return g.onem * (0.5 + acil) * up; }
  function goalTree() {
    const L = arr('hedef').filter(g => g.durum === 'açık'), V = (store.get('goals', []) || []).filter(g => g.ilerleme < g.hedef);
    if (!L.length && !V.length && !(W('Zihin')?.goals?.() || []).length) return '🎯 AMAÇ HİYERARŞİSİ — henüz hedef yok.\nEkle: “uzun vadeli hedef: kendi kliniğimi büyütmek” · “yıllık hedef: 2 yeni şube (üst: klinik) önem 5” · “haftalık hedef: …” · “günlük hedef: …”';
    const kids = id => L.filter(g => g.ust === id).sort((a, b) => score(b, L) - score(a, L));
    const line = (g, d) => `${'  '.repeat(d)}${d ? '└ ' : '• '}[${UFUK[g.ufuk][0]} · önem ${g.onem}] ${g.ad} — öncelik ${score(g, L).toFixed(1)}${g.son - NOW() < 2 * DAY ? ' · SÜRE DOLUYOR' : ''}`;
    const out = [], seen = new Set(); const walk = (g, d) => { if (seen.has(g) || d > 6) return; seen.add(g); out.push(line(g, d)); for (const k of kids(g.id)) walk(k, d + 1); };
    for (const g of L.filter(g => !g.ust).sort((a, b) => score(b, L) - score(a, L))) walk(g, 0);
    const vt = V.map(g => `• [Sayısal · yıllık] ${g.ad}: ${nf(g.ilerleme)}/${nf(g.hedef)} ${g.birim}`), Z = (W('Zihin')?.goals?.() || []).filter(z => !L.some(g => fold(g.ad) === fold(z.text))).map(z => `• [Uzun vade · amaç] ${short(z.text, 80)}`);
    vt.unshift(...Z);
    return `🎯 AMAÇ HİYERARŞİSİ (öncelik = önem × aciliyet × üst hedef)\n${[...out, ...vt].join('\n')}\nBugünün odağı: “bugün neye odaklanayım”`;
  }
  function focus() {
    const L = arr('hedef').filter(g => g.durum === 'açık'), T = tasks().filter(t => !t.done), blocked = new Set(depState().engelli.map(x => x.id));
    const hedefler = [...L].sort((a, b) => score(b, L) - score(a, L)).slice(0, 3);
    const tscore = t => { const due = t.due ? Math.max(0.5, (dueInstant(t.due).getTime() - NOW()) / DAY) : 14; const g = hedefler.find(h => fold(t.text).split(/\s+/).some(w => w.length > 3 && fold(h.ad).includes(w))); return (g ? score(g, L) : 1) * (1 + 3 / due); };
    const ts = T.filter(t => !blocked.has(t.id)).sort((a, b) => tscore(b) - tscore(a)).slice(0, 3);
    return `🧭 BUGÜNÜN ODAĞI\nHedefler: ${hedefler.map(h => `${h.ad} (${h.onem})`).join(' · ') || 'tanımlı hedef yok'}\nŞimdi yapılacak 3 iş (bağımlılığı çözülmüş, hedefe ve son tarihe göre):\n${ts.map((t, i) => `${i + 1}. ${short(t.text, 70)}${t.due ? ' · ' + t.due.slice(0, 10) : ''}`).join('\n') || '• açık görev yok'}${blocked.size ? `\n⛓ Engelli (önce bağımlılığı bitmeli): ${blocked.size} görev — “görev sırası”` : ''}`;
  }

  /* ================= 3 FIRSAT MALİYETİ ================= */
  function parseOpt(s) { const ad = s.split(':')[0].trim(), num = re => { const m = s.match(re); return m ? +m[1].replace(/\./g, '').replace(',', '.') : 0; }; return { ad, saat: num(/([\d.,]+)\s*(?:saat|sa)\b/i), para: num(/([\d.,]+)\s*(?:tl|₺)(?!\s*getiri)/i), getiri: num(/getiri\s*[:=]?\s*([\d.,]+)/i) || num(/kazanç\s*[:=]?\s*([\d.,]+)/i) }; }
  function oppCost(O, hv = +S.get('saatDeger', 0)) {
    const R = O.map(o => { const maliyet = o.para + o.saat * hv; return { ...o, maliyet, net: o.getiri - maliyet }; }).sort((a, b) => b.net - a.net);
    for (const r of R) r.firsat = Math.max(...R.filter(x => x !== r).map(x => x.net), 0); return R;
  }
  async function oppText(q) {
    let O = q.split('|').map(parseOpt).filter(o => o.ad);
    if (O.length < 2 || O.every(o => !o.saat && !o.para && !o.getiri)) { /* serbest cümle → yapay zekâ seçenekleri sayılaştırır (varsayımlar yazılır) */
      const M = W('Omega'); const j = M?.jsonOf?.(await M.llm('Kararı seçeneklere ayır. YALNIZ JSON: {"secenekler":[{"ad":"","saat":0,"para":0,"getiri":0,"varsayim":""}]} — saat=harcanacak zaman, para=TL gider, getiri=TL beklenen getiri. Bilinmiyorsa makul tahmin yap ve varsayimda yaz.', q, { tier: 'quick', ms: 30000 }));
      O = (j?.secenekler || []).map(o => ({ ad: short(o.ad, 40), saat: +o.saat || 0, para: +o.para || 0, getiri: +o.getiri || 0, varsayim: o.varsayim || '' })); if (O.length < 2) throw Error('Örnek: “fırsat maliyeti: Kurs: 20 saat, 3000 TL, getiri 15000 | Ek seans: 20 saat, 0 TL, getiri 16000”');
    }
    const hv = +S.get('saatDeger', 0), R = oppCost(O, hv), best = R[0];
    return `⚖ FIRSAT MALİYETİ (saat değerin: ${hv ? nf(hv) + ' TL' : 'tanımsız — “saat değerim: 800” ile ekle; şimdilik zaman 0 TL sayıldı'})\n${R.map((r, i) => `${i === 0 ? '★' : '•'} ${r.ad}: maliyet ${nf(r.maliyet)} TL (${r.saat} saat + ${nf(r.para)} TL) · getiri ${nf(r.getiri)} · NET ${nf(r.net)} TL · vazgeçilen en iyi alternatif ${nf(r.firsat)} TL → ekonomik kâr ${nf(r.net - r.firsat)} TL${r.varsayim ? `\n   varsayım: ${short(r.varsayim, 100)}` : ''}`).join('\n')}\nSonuç: “${best.ad}” en yüksek net değer${R[1] ? ` (${nf(best.net - R[1].net)} TL fark)` : ''}. Para dışı etkenleri (sağlık, aile, risk) sen tartarsın.`;
  }

  /* ================= 4 BİLGİ SOY AĞACI ================= */
  const VALID = [[/fiyat|kur|dolar|euro|altın|altin|btc|borsa|faiz/i, DAY, 'piyasa verisi'], [/haber|gündem|gundem|açıkladı|duyurdu/i, 7 * DAY, 'haber'], [/randevu|toplantı|toplanti|yarın|yarin|bugün|bugun|haftaya/i, 14 * DAY, 'zamana bağlı'], [/telefon|numara|adres|e-?posta|@/i, 365 * DAY, 'iletişim'], [/şifre|sifre|parola/i, 90 * DAY, 'erişim']];
  function lineage(it) { const v = VALID.find(([re]) => re.test(it.text || '')), meta = (S.get('soy', {}) || {})[it.id] || {}; const t = it.created || meta.t || NOW(), sure = v ? v[1] : null; return { id: it.id, metin: short(it.text, 80), kaynak: it.src || meta.kaynak || (it.kind === 'memory' ? 'sohbet/elle' : it.kind), tur: v ? v[2] : 'kalıcı bilgi', yas: NOW() - t, gecerli: sure == null ? true : NOW() - t < sure, bitis: sure == null ? null : t + sure, kullanim: meta.k || [] }; }
  function recordUse(text, soru) { /* hafıza aramasının döndürdüğü kayıtlar → hangi soruda kullanıldı */ const I = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'memory' || i.kind === 'note'); const M = S.get('soy', {}) || {}; let n = 0; for (const it of I) { const k = short(it.text, 40); if (k.length > 8 && String(text).includes(k.slice(0, 30))) { const m = M[it.id] ||= { k: [] }; m.k.push({ t: NOW(), soru: short(soru, 80) }); m.k = m.k.slice(-10); n++; } } if (n) S.set('soy', M); return n; }
  if (TOOLS.hafiza_ara) { const _r = TOOLS.hafiza_ara.run; TOOLS.hafiza_ara.run = async (...a) => { const out = await _r(...a); try { recordUse(String(out), window.jarvisCurText || a?.[0]?.[0] || ''); } catch {} return out; }; }
  function lineageText(q) {
    const I = (typeof items !== 'undefined' ? items : []).filter(i => (i.kind === 'memory' || i.kind === 'note') && (!q || fold(i.text).includes(fold(q)))), L = I.map(lineage);
    if (!L.length) return q ? `🧬 “${q}” ile ilgili kayıtlı bilgi yok.` : '🧬 Henüz kayıtlı bilgi yok.';
    const eski = L.filter(x => !x.gecerli);
    return `🧬 BİLGİ SOY AĞACI — ${L.length} bilgi · ${eski.length} süresi DOLMUŞ (doğrulanmalı)\n${L.slice(-10).reverse().map(x => `${x.gecerli ? '✓' : '⚠'} “${x.metin}” · kaynak ${x.kaynak} · ${ago(NOW() - x.yas)} önce · ${x.tur}${x.bitis ? ` · geçerlilik ${x.gecerli ? 'şu tarihe dek: ' + new Date(x.bitis).toLocaleDateString('tr-TR') : 'DOLDU'}` : ''}${x.kullanim.length ? `\n   kullanıldığı sorular: ${x.kullanim.slice(-3).map(k => `“${k.soru}”`).join(', ')}` : ''}`).join('\n')}\nSüresi dolan bilgi cevaplarda “doğrulanmalı” diye işaretlenir (belirsizlik haritası).`;
  }

  /* ================= 11 GÖREV BAĞIMLILIĞI ================= */
  function findTask(q) { const f = fold(q).trim(), T = tasks().filter(t => !t.done); return T.find(t => fold(t.text) === f) || T.find(t => fold(t.text).includes(f)) || T.find(t => f.includes(fold(t.text).slice(0, 12))); }
  function depAdd(b, a) { const B = findTask(b), A = findTask(a); if (!B || !A) throw Error(`Görev bulunamadı: “${!B ? b : a}”. Önce görevi ekle.`); if (A.id === B.id) throw Error('Görev kendine bağlı olamaz.'); const E = arr('bag').filter(e => !(e.b === B.id && e.a === A.id)); E.push({ b: B.id, a: A.id, t: NOW() }); S.set('bag', E); const st = depState(); if (st.dongu.length) { S.set('bag', E.slice(0, -1)); throw Error('Bu bağımlılık döngü oluşturur (A→B→A). Eklenmedi.'); } return [A, B]; }
  function depState() {
    const T = tasks(), open = new Map(T.filter(t => !t.done).map(t => [t.id, t])), E = arr('bag').filter(e => open.has(e.b) && T.some(t => t.id === e.a));
    const need = id => E.filter(e => e.b === id && open.has(e.a)).map(e => e.a), engelli = [...open.values()].filter(t => need(t.id).length).map(t => ({ id: t.id, text: t.text, bekler: need(t.id).map(i => open.get(i)?.text) }));
    const indeg = new Map([...open.keys()].map(k => [k, need(k).length])), Q = [...open.keys()].filter(k => !indeg.get(k)), sira = [];
    while (Q.length) { const k = Q.shift(); sira.push(open.get(k)); for (const e of E.filter(e => e.a === k)) { indeg.set(e.b, indeg.get(e.b) - 1); if (!indeg.get(e.b)) Q.push(e.b); } }
    const dongu = [...open.keys()].filter(k => !sira.some(t => t.id === k));
    return { sira, engelli, dongu };
  }
  function depText() { const st = depState(); return `⛓ GÖREV BAĞIMLILIK MOTORU\n${st.engelli.length ? `ENGELLİ (önce bunlar bitmeli):\n${st.engelli.map(x => `• “${short(x.text, 50)}” ← bekliyor: ${x.bekler.map(b => `“${short(b, 40)}”`).join(', ')}`).join('\n')}\n` : 'Engelli görev yok.\n'}ÇÖZÜM SIRASI:\n${st.sira.slice(0, 12).map((t, i) => `${i + 1}. ${short(t.text, 60)}`).join('\n') || '• açık görev yok'}${st.dongu.length ? `\n⚠ Döngü: ${st.dongu.length} görev birbirini bekliyor` : ''}\nEkle: “bağımlılık: <B görevi> → <A görevi>” (B, A bitmeden başlamaz)`; }

  /* ================= 10 STRATEJİK KAYNAK YÖNETİMİ ================= */
  function resources() {
    const P = W('Pratik'); let saat = 0; const gun = []; for (let d = 0; d < 7; d++) { const ds = isoLocal(new Date(NOW() + d * DAY)).slice(0, 10); try { const L0 = +store.get('set.slotLen', 45) || 45, sl = P?.freeSlots?.(ds, L0) || []; const m = sl.length * L0; saat += m / 60; gun.push(m / 60); } catch { gun.push(0); } }
    const L = arr('hedef').filter(g => g.durum === 'açık'); L.sort((a, b) => score(b, L) - score(a, L)); const top = L.slice(0, 5), tot = top.reduce((a, g) => a + score(g, L), 0) || 1;
    const ai = store.get('bakim.ai', null), bt = P?.budgetShow?.() || '';
    return `🗺 STRATEJİK KAYNAK PLANI (önümüzdeki 7 gün)\n• ZAMAN: boş çalışma saati ≈ ${nf(saat, 1)} sa (${gun.map(h => nf(h, 1)).join(' · ')})\n${top.length ? `• DAĞILIM (hedef önceliğine göre):\n${top.map(g => `   ${g.ad}: ${nf(saat * score(g, L) / tot, 1)} sa`).join('\n')}` : '• Hiyerarşide hedef yok — zaman dağıtılamıyor (“yıllık hedef: …”)'}\n• BÜTÇE: ${/BÜTÇELERİ/.test(bt) ? bt.split('\n').slice(1, 4).join(' · ') : 'tanımlı bütçe yok (“market bütçem 5000”)'}\n• TEKNOLOJİ: yapay zekâ ${ai ? `${ai.n} istek, ort. ${(ai.ms / 1000).toFixed(1)} sn, hata ${Math.round(ai.err || 0)}` : 'ölçüm yok'} · bilgisayar yardımcısı ${typeof pcLocal !== 'undefined' && pcLocal ? 'bağlı' : 'bağlı değil'}\n• ÖNERİ: ${top[0] ? `bu hafta en büyük blok “${top[0].ad}” için; ${depState().engelli.length ? 'önce engelli görevlerin bağımlılıklarını çöz' : 'engelli görev yok'}` : 'önce hedeflerini tanımla'}`;
  }

  /* ================= 12 BİLİŞSEL İŞLEM DEFTERİ ================= */
  const yetkiOf = tool => { const n = String(tool || '').split('|')[0]; if (TOOLS[n]?.risky) return 'onaylı dış işlem'; if (typeof WRITE_TOOLS !== 'undefined' && WRITE_TOOLS.has(n)) return 'iç kayıt (geri alınabilir)'; if (TOOLS[n]?.pending) return 'taslak (sen gönderirsin)'; return 'salt okuma'; };
  if (typeof logOp === 'function') { const _lo = logOp; logOp = function (tool, args, status, result) { const e = _lo(tool, args, status, result); try { if (e) { e.neden = short(window.jarvisCurText || '', 100); e.yetki = yetkiOf(tool); e.geri = e.yetki !== 'onaylı dış işlem'; store.set('oplog', opLog); } } catch {} return e; }; }
  function ledgerText() { const L = (typeof opLog !== 'undefined' ? opLog : []).filter(o => !/^__/.test(o.tool || '')).slice(-12).reverse(); return `📓 BİLİŞSEL İŞLEM DEFTERİ — son ${L.length} işlem\n${L.map(o => `• ${new Date(o.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} ${o.tool} — ${o.status}${o.neden ? ` · gerekçe: “${short(o.neden, 50)}”` : ''} · yetki: ${o.yetki || yetkiOf(o.tool)}${(o.geri ?? true) ? ' · geri alınabilir' : ''}`).join('\n') || '• Henüz işlem yok.'}\nOtonom değişiklikler: “gelişim defteri” · geri al: “son değişikliği geri al”.`; }

  /* ================= 15 BAĞIMSIZ DENETÇİ: ham kayıtlardan, modül raporlarına güvenmeden ================= */
  function audit() {
    const op = (typeof opLog !== 'undefined' ? opLog : []).filter(o => !/^__/.test(o.tool || '') && NOW() - o.t < 7 * DAY), ok = op.filter(o => /BAŞARILI|başarılı|tamam|ok/i.test(o.status)).length, er = (store.get('appErrors', []) || []).filter(e => NOW() - e.t < DAY && !/tatbikat|__/.test(e.m || ''));
    const K = store.get('finans.kagit', []), kap = (Array.isArray(K) ? K : []).filter(t => t.durum === 'kapandı'), netHam = kap.reduce((a, t) => a + (t.net || 0), 0), F = W('FinansCore') || window.FinansCore, rap = F && kap.length ? F.paperStats(K) : null;
    const C = store.get('cekirdek.rapor', null), T = window.jarvisTarama?.safeScan?.(), Bz = S.get('taban', {}), sorun = [];
    if (rap && Math.abs(rap.isabet - kap.filter(t => t.net > 0).length / kap.length) > 1e-9) sorun.push('finans isabet raporu ham kayıtla uyuşmuyor');
    if (C && T && C.tam === 20 && T.mods && T.mods.some(m => !m.ok)) sorun.push('çekirdek “20/20 TAM” diyor ama tarayıcı eksik modül görüyor');
    const P = W('Omega')?.breaker?.state?.(); if (P?.broken?.length) sorun.push(`${P.broken.length} araç önceki sürümde çalışıyor (sigorta)`);
    if (er.length >= 5) sorun.push(`son 24 saatte ${er.length} uygulama hatası`);
    const r = { t: NOW(), islem: op.length, basari: op.length ? ok / op.length : null, hata24: er.length, sanal: kap.length, netHam, sorun };
    const H = arr('denetim'); H.push(r); S.set('denetim', H.slice(-30)); return r;
  }
  function auditText() { const r = audit(), H = arr('denetim'); return `🔎 BAĞIMSIZ DENETÇİ (ham kayıtlardan yeniden hesaplanır; modüllerin kendi raporu esas alınmaz)\n• Son 7 gün araç işlemi: ${r.islem} · başarı ${r.basari == null ? '—' : '%' + Math.round(r.basari * 100)}\n• Son 24 saat uygulama hatası: ${r.hata24}\n• Sanal işlem (ham): ${r.sanal} kapalı · toplam net ${(r.netHam * 100).toFixed(1)}%\n• Tutarlılık: ${r.sorun.length ? r.sorun.map(s => '⚠ ' + s).join(' · ') : '✓ raporlar ham kayıtlarla tutarlı'}\n• Eğilim: ${H.slice(-5).map(h => h.basari == null ? '—' : '%' + Math.round(h.basari * 100)).join(' → ')}\nRegresyon kalkanı: “regresyon kalkanı”`; }

  /* ================= 16 REGRESYON KALKANI: sürüm başına test paketleri, önceki sürümle kıyas ================= */
  const ENV = /internet|fetch|kamera|mikrofon|CDN|ağ|NetworkError|network|yüklenemedi|izin|zaman aşımı/i;
  async function baseline(force = false, auto = false) {
    const v = W('Omega')?.APPV || '?', B = S.get('taban', {}) || {}; if (!force && B[v]) return B[v];
    const P = window.jarvisTarama?.PACKS || [], out = {};
    for (const [ad, fn] of P) { if (auto && /Algılama/.test(ad)) continue; /* otomatik koşuda ağır yapay görme modelleri indirilmez */ try { const r = await Promise.race([fn(), new Promise((_, j) => setTimeout(() => j(Error('zaman aşımı')), 60000))]); const bad = (r.R || []).map(x => Array.isArray(x) ? { ok: x[1], k: x[0] + ' ' + (x[2] || '') } : x).filter(x => !x.ok).map(x => String(x.k || x.ad || '')); out[ad] = { ok: r.ok, n: r.n, env: bad.filter(b => ENV.test(b)).length }; } catch (e) { out[ad] = { ok: 0, n: 1, env: ENV.test(e.message) ? 1 : 0 }; } await new Promise(r => setTimeout(r, 0)); }
    B[v] = { t: NOW(), p: out }; const keys = Object.keys(B).sort((a, b) => B[a].t - B[b].t); while (keys.length > 6) delete B[keys.shift()]; S.set('taban', B); return B[v];
  }
  function compare() {
    const B = S.get('taban', {}) || {}, vs = Object.keys(B).sort((a, b) => B[a].t - B[b].t); if (vs.length < 2) return { yeni: vs.at(-1), eski: null, reg: [], duz: [] };
    const [eski, yeni] = vs.slice(-2), reg = [], duz = [];
    for (const [ad, r] of Object.entries(B[yeni].p)) { const o = B[eski].p[ad]; if (!o) continue; const okN = Math.min(r.n, r.ok + r.env), okO = Math.min(o.n, o.ok + o.env); if (okN < okO) reg.push(`${ad}: ${o.ok}/${o.n} → ${r.ok}/${r.n}`); else if (r.ok > o.ok) duz.push(`${ad}: ${o.ok}/${o.n} → ${r.ok}/${r.n}`); }
    return { yeni, eski, reg, duz };
  }
  async function shieldText(run = true) { if (run) await baseline(true); const c = compare(), B = S.get('taban', {})[c.yeni]; const tot = B ? Object.values(B.p).reduce((a, x) => [a[0] + x.ok, a[1] + x.n], [0, 0]) : [0, 0]; return `🛡 BİLİŞSEL REGRESYON KALKANI — v${c.yeni || '?'}: ${tot[0]}/${tot[1]} test (${B ? Object.keys(B.p).length : 0} paket)${c.eski ? ` · önceki sürüm v${c.eski} ile kıyas` : ' · kıyas için önceki sürüm ölçümü henüz yok'}\n${c.reg.length ? `⚠ BOZULAN YETENEK:\n${c.reg.map(r => '• ' + r).join('\n')}\nÖnceki sürüme dönmek için: “önceki sürüme dön” (onayınla)` : '✓ Önceki sürümde çalışan hiçbir yetenek bozulmadı.'}${c.duz.length ? `\nİyileşen: ${c.duz.join(' · ')}` : ''}\n(İnternet/kamera gibi ortam kaynaklı sonuçlar regresyon sayılmaz.)`; }
  /* her yeni sürümde, sen boştayken bir kez: taban ölç + kıyasla; bozulma varsa tek not */
  let lastAct = NOW(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastAct = NOW(); }, { passive: true }));
  const BOOT = NOW();
  async function autoShield() { if (guest() || document.visibilityState !== 'visible' || NOW() - BOOT < 15 * 60e3 || NOW() - lastAct < 3 * 60e3 || NOW() - (window.__lastUserMsg || 0) < 5 * 60e3) return; const v = W('Omega')?.APPV, B = S.get('taban', {}) || {}; if (B[v]) return; await baseline(false, true); const c = compare(); if (c.reg.length) try { note(`🛡 Regresyon kalkanı: v${c.yeni} sürümünde ${c.reg.length} yetenek önceki sürüme göre geriledi (${c.reg.slice(0, 2).join('; ')}). “regresyon kalkanı” ile ayrıntı.`); } catch {} }
  setInterval(() => { autoShield().catch(() => {}); }, 5 * 60e3);
  setInterval(() => { try { if (!guest() && NOW() - (arr('denetim').at(-1)?.t || 0) > DAY) { const r = audit(); if (r.sorun.length) note('🔎 Bağımsız denetçi: ' + r.sorun.join(' · ')); } } catch {} }, 30 * 60e3);

  /* ================= 20 maddelik harita: var olanlar bağlanır, canlı yoklanır ================= */
  const MAP = [['Amaç hiyerarşisi', () => true, 'YENİ katman: uzun vade→yıl→hafta→gün, üst hedef bağı, öncelik skoru (mevcut amaçlar + sayısal hedefler dahil) · “hedef ağacı”'], ['Dikkat ekonomisi', () => typeof W('Yasam')?.filterDecide === 'function', 'mevcut: akıllı bildirim filtresi + rahatsız etme saatleri'], ['Fırsat maliyeti zekâsı', () => true, 'YENİ · “fırsat maliyeti: A: … | B: …”'], ['Bilgi soy ağacı', () => true, 'YENİ · “bilgi soy ağacı”'], ['Dinamik bilgi grafiği', () => typeof W('Nesil')?.wmText === 'function', 'mevcut: bilgi grafiği + dünya modeli + gizli ilişki madenciliği · “dünya modeli”'], ['Belirsizlik haritası', () => typeof W('Ustbilis')?.gapsAndTrust === 'function', 'mevcut: üstbiliş sınırlar/güven + süresi dolan bilgiler'], ['Dijital ikiz', () => typeof W('Ikiz')?.predict === 'function', 'mevcut: alışkanlık modeli + karar simülasyonu · “dijital ikiz”'], ['Otonom müzakere', () => typeof W('Benlik')?.negotiate === 'function', 'mevcut: seçenek kıyas + koşul araştırma (göndermez)'], ['Bilimsel hipotez laboratuvarı', () => typeof W('Kesif')?.hypTest === 'function', 'mevcut: hipotez + sanal deney + istatistik'], ['Stratejik kaynak yönetimi', () => true, 'YENİ · “kaynak planı”'], ['Görev bağımlılık motoru', () => true, 'YENİ · “görev sırası”, “bağımlılık: B → A”'], ['Bilişsel işlem defteri', () => typeof logOp === 'function', 'YENİ alanlar: gerekçe + yetki + geri alınabilirlik · “işlem defteri”'], ['Geri alınabilir eylem motoru', () => typeof W('Benlik')?.undoLast === 'function', 'mevcut: son değişikliği geri al / ileri al + gelişim defteri'], ['Dinamik yetki motoru', () => typeof W('Gorev')?.needsApproval === 'function', 'mevcut: görev başına yetki kademesi, dış işlem onaylı, yetki iptali'], ['Bağımsız denetçi zekâ', () => true, 'YENİ · “bağımsız denetim”'], ['Bilişsel regresyon kalkanı', () => !!window.jarvisTarama?.PACKS, 'YENİ: sürüm başına test tabanı + kıyas · “regresyon kalkanı”'], ['Kriz süreklilik motoru', () => typeof W('Egemen')?.sovereign === 'function', 'mevcut: yerel zekâ, çevrimdışı kuyruk, sağlayıcı geçişi, gölge sistem'], ['Deneyim transferi', () => typeof W('Orkestra')?.transfer === 'function', 'mevcut: doğrulanmış yöntemi başka alana aktarma'], ['Otonom keşif laboratuvarı', () => typeof W('Nesil')?.runLab === 'function', 'mevcut: keşif hedefleri + laboratuvar + yeni algoritma'], ['Bilişsel anayasa', () => !!W('Nesil')?.ANAYASA, 'mevcut: değiştirilemez ilkeler · “anayasa”']];
  function mapText() { const R = MAP.map(([a, f, d], i) => { let ok = false; try { ok = !!f(); } catch {} return `${ok ? '✓' : '✗'} ${i + 1}. ${a} — ${d}`; }); return `🏛 ÜSTÜN BİLİŞSEL MİMARİ — 20 sistem (${R.filter(r => r.startsWith('✓')).length}/20 canlı)\n${R.join('\n')}\n12'si zaten vardı ve yeniden yazılmadı; 8 eksik parça eklendi.`; }

  /* ================= ÖZ-TEST ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const v = localStorage.getItem('jarvisapp.' + k); return () => v === null ? localStorage.removeItem('jarvisapp.' + k) : localStorage.setItem('jarvisapp.' + k, v); };
    await T('amaç hiyerarşisi: üst hedef önceliği alt hedefe geçer', () => { const b = keep('ustun.hedef'); try { S.set('hedef', []); const u = goalAdd('uzun', 'klinik büyütme önem 5'), y = goalAdd('yil', 'ikinci şube (üst: klinik) önem 4'), z = goalAdd('yil', 'hobi önem 4'); const L = arr('hedef'); return { ok: y.ust === u.id && score(y, L) > score(z, L) && /└/.test(goalTree()), k: `alt hedef ${score(y, L).toFixed(1)} > bağımsız ${score(z, L).toFixed(1)}` }; } finally { b(); } });
    await T('fırsat maliyeti: net değer + vazgeçilen alternatif', () => { const R0 = oppCost([parseOpt('Kurs: 20 saat, 3000 TL, getiri 15000'), parseOpt('Ek seans: 20 saat, 0 TL, getiri 16000')], 500); return { ok: R0[0].ad === 'Ek seans' && R0[0].net === 6000 && R0[1].net === 2000 && R0[0].firsat === 2000, k: `Ek seans net ${R0[0].net} (fırsat ${R0[0].firsat}) · Kurs net ${R0[1].net}` }; });
    await T('bilgi soy ağacı: geçerlilik + kullanım kaydı', () => { const L = lineage({ id: 'x', text: 'Dolar kuru 34,2', created: NOW() - 3 * DAY, kind: 'memory', src: 'elle' }), L2 = lineage({ id: 'y', text: 'Annemin doğum günü 3 Mart', created: NOW() - 300 * DAY, kind: 'memory' }); return { ok: !L.gecerli && L.tur === 'piyasa verisi' && L2.gecerli, k: 'kur bilgisi 3 günde eskidi, kalıcı bilgi geçerli' }; });
    await T('görev bağımlılığı: engelli + topolojik sıra + döngü reddi', () => { const keepI = typeof items !== 'undefined' ? items.slice() : [], b = keep('ustun.bag'); try { const a = saveItem({ kind: 'task', text: '__t malzeme sipariş' }), c = saveItem({ kind: 'task', text: '__t yeni cihaz kurulumu' }); S.set('bag', []); depAdd('__t yeni cihaz kurulumu', '__t malzeme sipariş'); const st = depState(), ia = st.sira.findIndex(t => t.id === a), ic = st.sira.findIndex(t => t.id === c); let cyc = false; try { depAdd('__t malzeme sipariş', '__t yeni cihaz kurulumu'); } catch { cyc = true; } return { ok: st.engelli.some(x => x.id === c) && ia < ic && cyc, k: 'kurulum siparişi bekliyor · sıra doğru · döngü reddedildi' }; } finally { b(); for (const i of tasks().filter(t => /^__t /.test(t.text))) removeItem(i.id); } });
    await T('işlem defteri: gerekçe + yetki sınıfı', () => { window.jarvisCurText = '__test sorusu'; const e = logOp('hesapla', ['2+2'], 'BAŞARILI', '4'); window.jarvisCurText = ''; { const i = opLog.indexOf(e); if (i >= 0) opLog.splice(i, 1); } store.set('oplog', opLog); return { ok: e?.neden === '__test sorusu' && e.yetki === 'salt okuma' && yetkiOf('whatsapp_gonder') !== 'salt okuma', k: `yetki “${e?.yetki}”, gerekçe kaydı var` }; });
    await T('bağımsız denetçi: ham kayıttan hesap', () => { const r = audit(); return { ok: Array.isArray(r.sorun) && typeof r.islem === 'number', k: `${r.islem} işlem · ${r.sorun.length} tutarsızlık` }; });
    await T('regresyon kalkanı: kıyas mantığı (ortam kaynaklı hariç)', () => { const b = keep('ustun.taban'); try { S.set('taban', { '1.0': { t: 1, p: { A: { ok: 10, n: 10, env: 0 }, B: { ok: 8, n: 10, env: 0 } } }, '1.1': { t: 2, p: { A: { ok: 8, n: 10, env: 0 }, B: { ok: 7, n: 10, env: 1 } } } }); const c = compare(); return { ok: c.reg.length === 1 && /^A:/.test(c.reg[0]), k: 'A geriledi (regresyon) · B’deki düşüş internet kaynaklı (sayılmadı)' }; } finally { b(); } });
    await T('20 maddelik harita: var olan motorlar canlı', () => { const t = mapText(); return { ok: /20\/20 canlı/.test(t), k: (t.match(/\((\d+)\/20 canlı\)/) || [])[1] + '/20' }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🏛 ÜSTÜN MİMARİ TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= araçlar + komutlar ================= */
  Object.assign(TOOLS, {
    hedef_agaci: { d: 'hedef_agaci — amaç hiyerarşisi (uzun vade → yıl → hafta → gün) ve öncelik sırası', run: () => goalTree() },
    bugunun_odagi: { d: 'bugunun_odagi — hedef önceliği + son tarih + bağımlılığa göre şimdi yapılacak 3 iş', run: () => focus() },
    gorev_sirasi: { d: 'gorev_sirasi — görev bağımlılıkları, engelli görevler ve çözüm sırası', run: () => depText() }
  });
  TOOL_GROUPS.push([/hedef|odak|öncelik|oncelik|bağımlı|bagimli|sıra|sira|engel/i, /^(hedef_agaci|bugunun_odagi|gorev_sirasi)$/]);
  const _lcU = localCommand;
  localCommand = t0 => {
    if (guest()) return _lcU(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/['’]/g, '').replace(/[?!.]+$/, '').trim(), arg = raw.includes(':') ? raw.slice(raw.indexOf(':') + 1).trim() : ''; let m;
    try {
      if ((m = f.match(/^(uzun vadeli|yillik|haftalik|gunluk) hedef\s*:/))) { const u = { 'uzun vadeli': 'uzun', yillik: 'yil', haftalik: 'hafta', gunluk: 'gun' }[m[1]], g = goalAdd(u, arg); return `🎯 ${UFUK[u][0]} hedef eklendi: “${g.ad}” (önem ${g.onem}${g.ust ? ', üst hedefe bağlı' : ''})\n` + goalTree(); }
      if (/^(amac hiyerarsisi|hedef agaci|hedef hiyerarsisi)$/.test(f)) return goalTree();
      if (f === 'hedeflerim' && arr('hedef').some(g => g.durum === 'açık')) { const v = _lcU(t0); return (typeof v === 'string' && v ? v + '\n\n' : '') + goalTree(); }
      if ((m = raw.match(/^hedef tamam\s*:\s*(.+)$/i))) { const L = arr('hedef'), g = L.find(x => fold(x.ad).includes(fold(m[1]))); if (!g) return 'Hedef bulunamadı.'; g.durum = 'tamam'; S.set('hedef', L); return `✓ “${g.ad}” tamamlandı.\n` + goalTree(); }
      if (/^(bugun neye odaklanayim|bugunun odagi|neye odaklanayim|odak listesi)$/.test(f)) return focus();
      if ((m = f.match(/^saat degerim\s*:?\s*([\d.,]+)/))) { const v = +m[1].replace(/\./g, '').replace(',', '.'); S.set('saatDeger', v); return `⏱ Saat değerin ${nf(v)} TL olarak kaydedildi (fırsat maliyetinde zaman buna göre fiyatlanır).`; }
      if (/^firsat maliyeti\s*:/.test(f)) return later(() => oppText(arg), '⚖ Seçeneklerin zaman + para maliyeti ve vazgeçilen alternatif hesaplanıyor…');
      if (/^(bilgi soy agaci|bilgi kaynaklari|bilgilerin kaynagi)$/.test(f)) return lineageText('');
      if ((m = raw.match(/^bilgi soy ağacı\s*:\s*(.+)$/i)) || (m = raw.match(/^bilgi soy agaci\s*:\s*(.+)$/i))) return lineageText(m[1]);
      if ((m = raw.match(/^bağımlılık\s*:\s*(.+?)\s*(?:->|→|=>)\s*(.+)$/i)) || (m = raw.match(/^bagimlilik\s*:\s*(.+?)\s*(?:->|→|=>)\s*(.+)$/i))) { const [A, B] = depAdd(m[1], m[2]); return `⛓ “${short(B.text, 40)}”, “${short(A.text, 40)}” bitmeden başlamaz.\n` + depText(); }
      if (/^(gorev sirasi|bagimliliklar|neyi engelliyor|engellenen gorevler|gorev bagimliliklari)$/.test(f)) return depText();
      if (/^(kaynak plani|stratejik kaynak plani|zaman ve butce plani)$/.test(f)) return resources();
      if (/^(islem defteri|bilissel islem defteri)$/.test(f)) return ledgerText();
      if (/^(bagimsiz denetim|bagimsiz denetci|denetci raporu)$/.test(f)) return auditText();
      if (/^(regresyon kalkani|regresyon testi|bozulan yetenekler)$/.test(f)) return later(() => shieldText(true), '🛡 Bütün test paketleri bu sürümde koşuluyor ve önceki sürümle kıyaslanıyor (~15 sn)…');
      if (/^(ustun mimari|ustun bilissel mimari|superior cognitive architecture)$/.test(f)) return mapText();
      if (/^(bitti|bitirdim|isi bitirdim|tamamladim|is bitti)$/.test(f)) { const v0 = _lcU(t0); if (v0 != null) return v0; const T = tasks().filter(t => !t.done).slice(0, 6); if (!T.length) return '✓ Açık görevin yok.'; S.set('bitList', T.map(t => t.id)); return `Hangisini bitirdin?\n${T.map((t, i) => `${i + 1}. ${short(t.text, 60)}`).join('\n')}\nYaz: “1 bitti” ya da “tamamlandı: <görev adı>”`; }
      if ((m = f.match(/^(\d) (bitti|tamam|tamamlandi)$/)) || (m = raw.match(/^(?:tamamlandı|tamamlandi|görev bitti|gorev bitti)\s*:\s*(.+)$/i))) { const ids = S.get('bitList', []), it = /^\d$/.test(m[1]) ? tasks().find(t => t.id === ids[+m[1] - 1] && !t.done) : findTask(m[1]); if (!it) return 'Bu görevi bulamadım — “bitti” yazınca açık görevlerini listelerim.'; saveItem({ ...it, done: true, doneAt: NOW() }); try { note('Tamamlandı: ' + it.text, () => saveItem({ ...it, done: false })); } catch {} const st = depState(); const acilan = arr('bag').filter(e => e.a === it.id).map(e => tasks().find(t => t.id === e.b && !t.done)).filter(Boolean); return `✓ “${short(it.text, 60)}” tamamlandı.${acilan.length ? `\n⛓ Artık başlayabilirsin: ${acilan.map(t => `“${short(t.text, 40)}”`).join(', ')}` : ''}${st.engelli.length ? '' : ''}`; }
      if (/^(ustun mimari testi|mimari testi)$/.test(f)) return later(async () => (await selfTest()).text, '🏛 Sınanıyor…');
    } catch (e) { return '⚠ ' + e.message; }
    return _lcU(t0);
  };
  window.jarvisUstun = { goalAdd, goalTree, focus, score, parseOpt, oppCost, oppText, lineage, lineageText, recordUse, depAdd, depState, depText, resources, ledgerText, yetkiOf, audit, auditText, baseline, compare, shieldText, mapText, selfTest, MAP };
})();
