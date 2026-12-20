'use strict';
/* SATÜRN 44.0 — METACOGNITION: ÜSTBİLİŞ MOTORU (7 motorun 7.’si — 12 işlev)
 * GERÇEK BİLİNÇ İDDİASI YOK: hepsi kayıtlı veriden ve kurallardan hesaplanan işlevsel öz-değerlendirmedir.
 *  1 KARARLARINI DEĞERLENDİRME — sonuçlanan kararlar: tahmin ↔ gerçek, isabet, sistematik yanlılık (iyimser/temkinli), ıskalananlar
 *  2 BİLGİ EKSİĞİ             — yapamadığım istekler + düşük güvenli cevaplar + zayıf alanlar (ustbilis + jarvisGap)
 *  3 MUHAKEME HATASI TESPİTİ  — YENİ, kotasız, her cevapta: hesap hatası, aşırı genelleme/kesinlik, korelasyon→nedensellik,
 *                               kaynaksız istatistik, olasılık toplamı >%100, aynı şey için hem artış hem azalış
 *  4 PERFORMANS ÖLÇME         — performans karnesi (7 gün ↔ önceki 7 gün)
 *  5 GÜVENİLİRLİK             — güven puanı + kalibrasyon (Brier, aşırı güven bandı)
 *  6 BELİRSİZLİK ANALİZİ      — YENİ: bilgi eksikliği / doğal rastlantısallık / model belirsizliği ayrımı + kalibrasyonla düzeltilmiş güven
 *  7 ALTERNATİF YÖNTEMLER     — YENİ: 7 düşünme yöntemi (ilk ilkeler, tersine/ön-otopsi, analoji, şeytanın avukatı, senaryolar, kısıt kaldırma),
 *                               Thompson örneklemesiyle seçim; başarılı iki yöntem birleştirilip YENİ yöntem geliştirilir, sürekli başarısız olan dinlendirilir
 *  8 SINIRLARINI TANIMA       — canlı durumdan sınırlar
 *  9 UZMAN AJAN YARDIMI       — güven düşük / alan zayıf → ajan ekibi (omega) + “uzmana danış”
 * 10 HATALI SONUCU DÜZELTME   — YENİ: tespit edilen hatalarla cevabı yeniden yazdırır; düzeltilmiş hâli yeniden denetlenir, hata azalmadıysa KABUL EDİLMEZ
 * 11 KANITA DAYALI ÖZ DEĞERLENDİRME — YENİ: her ölçüt örnek sayısı + %95 güven aralığı (Wilson); n<5 ise iddia yok
 * 12 SÜREKLİ BİLİŞSEL İYİLEŞTİRME — YENİ: haftalık döngü: en zayıf ölçüt → sınırlı çalışma-anı dersi (istem ipucu, en çok 3);
 *                               sonraki ölçümde kötüleştiyse geri alınır. Kaynak koduna dokunmaz. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('metabilis.' + k, null) ?? d, set: (k, v) => store.set('metabilis.' + k, v) };
  const O = () => window.jarvisOmega, U = () => window.jarvisUstbilis;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, pc = x => '%' + Math.round(x * 100), short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const HONEST = '(İşlevsel öz-değerlendirme: kayıtlı ölçümlerden hesaplanır; bilinç ya da öznel deneyim iddiası yoktur.)';
  const lastQA = () => { const m = (typeof chat !== 'undefined' ? chat.messages : []) || []; let a = null, q = null; for (let i = m.length - 1; i >= 0; i--) { if (!a && m[i].role === 'assistant' && typeof m[i].content === 'string') a = m[i].content; else if (a && m[i].role === 'user') { q = typeof m[i].content === 'string' ? m[i].content : ''; break; } } return { q, a }; };
  const REPORT = /^(📈|🔮|📐|🔬|∫|∂|🧮|📊|⚗️|🧬|🏗|🎨|🐝|🧭|Ω|🎲|🛡|⚙️|🧠|🌙|🪞|🗺|🚧|🔍|♟|⏳|🕸|📒|🤖|✅|⚠)/;

  /* ---------------- 3: muhakeme hatası tespiti (kotasız) ---------------- */
  const SEV = { hesap: 'yüksek', olasilik: 'yüksek', celiski: 'yüksek', nedensellik: 'orta', kaynaksiz: 'orta', genelleme: 'orta' };
  const AD = { hesap: 'Hesap hatası', olasilik: 'Olasılık tutarsızlığı', celiski: 'İç çelişki', nedensellik: 'Korelasyondan nedensellik çıkarma', kaynaksiz: 'Kaynaksız istatistik/araştırma iddiası', genelleme: 'Aşırı genelleme / aşırı kesinlik' };
  function reasonCheck(text) {
    const T = String(text || ''), f = fold(T), F = [];
    const add = (k, ornek) => F.push({ k, ad: AD[k], ag: SEV[k], ornek: short(ornek, 110) });
    try { for (const m of O()?.mathCheck?.(T) || []) add('hesap', `${m.ifade} → doğrusu ${m.dogru}`); } catch {}
    const g = f.match(/\b(her zaman|hicbir zaman|asla|herkes|hic kimse|kesinlikle|yuzde yuz|%\s?100|garantili|garantidir|tartismasiz|suphesiz|kesin olarak)\b/g);
    if (g && !/(olasilik|ihtimal|muhtemel|tahmin)/.test(f.split(/[.!?\n]/).find(x => x.includes(g[0])) || '')) add('genelleme', `“${[...new Set(g)].slice(0, 3).join('”, “')}” — istisna/olasılık belirtilmemiş`);
    const c = f.match(/(birlikte (art|azal|yuksel|dus)\w*|ayni (donemde|zamanda)|iliskili|korelasyon|paralel olarak)[^.!?\n]{0,90}(neden ol|yol ac|sebep ol|kanitli|demek ki|bu yuzden)/);
    if (c) add('nedensellik', c[0] + ' — birlikte görülmek neden olmak değildir');
    const stats = (T.match(/%\s?\d+|\d+\s?%|yüzde\s?\d+/gi) || []).length, claim = /(arastirmalar|calismalar|bilimsel olarak|bilim insanlari)\s+(gosteriyor|gostermistir|kanitlamistir|kanitliyor|ortaya koydu)/.test(f), src = /(https?:\/\/|doi|pmid|kaynak|\[\d+\]|europe ?pmc|pubmed|tuik|who\b|dso\b)/i.test(T);
    if ((claim || stats >= 3) && !src && !/(tahmin|senaryo|olasilik)/.test(f)) add('kaynaksiz', claim ? (f.match(/(arastirmalar|calismalar|bilimsel olarak|bilim insanlari)\s+\S+/) || [''])[0] : `${stats} yüzde/oran verilmiş, kaynak yok`);
    const P = T.split('\n').filter(l => /^\s*([-•*]|\d+[.)])/.test(l) && /(olasılı|ihtimal|şans)/i.test(l)).map(l => (l.match(/%\s?(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s?%/) || []).slice(1).find(Boolean)).filter(Boolean).map(x => +String(x).replace(',', '.'));
    if (P.length >= 2) { const s = P.reduce((a, b) => a + b, 0); if (s > 100.5) add('olasilik', `seçeneklerin olasılık toplamı %${Math.round(s)} (>%100)`); }
    if ((T.match(/%\s?(\d{3,})/g) || []).some(x => +x.replace(/\D/g, '') > 100) && /(olasılı|ihtimal)/i.test(T)) add('olasilik', 'olasılık %100’ü aşıyor');
    if (!/(senaryo|eger|durumunda| ise |iyimser|kotumser|bir yandan)/.test(f)) {
      const up = new Set([...f.matchAll(/(\p{L}{4,})\s+(artar|artacak|artiyor|yukselir|yukselecek|yukseliyor)/gu)].map(m => m[1])), dn = [...f.matchAll(/(\p{L}{4,})\s+(azalir|azalacak|azaliyor|duser|dusecek|dusuyor)/gu)].map(m => m[1]).filter(w => up.has(w));
      if (dn.length) add('celiski', `“${dn[0]}” için hem artış hem azalış söylenmiş`);
    }
    return { flags: F, ciddi: F.filter(x => x.ag === 'yüksek').length };
  }
  const RLOG = () => S.get('rlog', []);
  function logCheck(q, a, R) { if (window.jarvisHassas?.(a)) return; const L = RLOG(); L.push({ t: Date.now(), q: short(q, 70), a: short(a, 60), k: R.flags.map(x => x.k) }); S.set('rlog', L.slice(-120)); }
  const hostOf = a => [...document.querySelectorAll('#feed .msg.ai')].reverse().find(m => m.textContent.includes(String(a).slice(0, 40)));
  function reasonText(a0) {
    const a = a0 ?? lastQA().a; if (!a) return '🧠 Denetlenecek bir cevabım yok — bir şey sor, sonra “muhakeme denetimi” de.';
    const R = reasonCheck(a), L = RLOG().filter(x => Date.now() - x.t < 30 * DAY), cnt = {};
    for (const x of L) for (const k of x.k) cnt[k] = (cnt[k] || 0) + 1;
    return `🧠 MUHAKEME DENETİMİ — son cevabım (kotasız, kurallı)\n${R.flags.length ? R.flags.map(x => `• [${x.ag}] ${x.ad}: ${x.ornek}`).join('\n') + '\n→ “sonucu düzelt” dersen düzeltip yeniden denetlerim.' : '• Kurallarımın yakaladığı bir muhakeme hatası yok (bu, cevabın kesin doğru olduğu anlamına gelmez).'}\nSon 30 gün: ${L.length} cevap denetlendi · ${L.filter(x => x.k.length).length} cevapta işaret${Object.keys(cnt).length ? ' · en sık: ' + Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${AD[k]} (${n})`).join(', ') : ''}`;
  }

  /* ---------------- 10: hatalı sonucu düzeltme ---------------- */
  const FIXP = 'Sen SATÜRN’ün DÜZELTME motorusun. Önceki cevapta tespit edilen sorunlar verilecek. Cevabı DÜZELT: hesapları yeniden yap, aşırı kesin ifadeleri olasılıkla yumuşat, kaynaksız sayıları ya kaldır ya “kaynak doğrulanmadı” diye işaretle, korelasyonu nedensellik gibi sunma, olasılıkları toplam %100’e uydur, çelişkiyi gider. Doğru kısımları KORU, yeni iddia uydurma. YALNIZ JSON: {"duzeltilmis":"tam düzeltilmiş cevap","degisiklikler":["ne değişti"],"hata_yoktu":false}';
  async function correct(q0, a0, { auto = false } = {}) {
    const L0 = lastQA(), q = q0 ?? L0.q ?? '', a = a0 ?? L0.a; if (!a) throw Error('Düzeltilecek bir önceki cevap yok.');
    const R = reasonCheck(a), conf = (store.get('omega.conf', []) || []).at(-1);
    const issues = R.flags.map(x => `- ${x.ad}: ${x.ornek}`).join('\n') || '- Kurallı denetim hata bulmadı; yine de hesap, mantık ve kesinlik açısından kontrol et.';
    const J = O().jsonOf(await O().llm(FIXP, `SORU:\n${short(q, 2500)}\n\nÖNCEKİ CEVAP:\n${short(a, 8000)}\n\nTESPİT EDİLEN SORUNLAR:\n${issues}${conf && conf.g < 60 ? `\nÖlçülen güven düşüktü (${conf.g}/100).` : ''}`, { alt: true })) || {};
    const fixed = String(J.duzeltilmis || '').trim(), R2 = fixed ? reasonCheck(fixed) : null;
    const accept = !!fixed && !J.hata_yoktu && R2.ciddi <= R.ciddi && R2.flags.length <= R.flags.length && (R.flags.length === 0 || R2.flags.length < R.flags.length || (J.degisiklikler || []).length > 0);
    const F = S.get('fix', []); F.push({ t: Date.now(), q: short(q, 60), once: R.flags.length, sonra: R2 ? R2.flags.length : null, kabul: accept, auto }); S.set('fix', F.slice(-60));
    if (accept && R.flags.length) try { saveItem({ kind: 'lesson', text: `Düzeltme dersi (üstbiliş): ${[...new Set(R.flags.map(x => x.ad))].join(', ')} — “${short(q, 60)}” cevabında yakalandı ve düzeltildi.`, src: 'metabilis' }); } catch {}
    if (J.hata_yoktu && !R.flags.length) return '✅ Yeniden denetledim: düzeltilecek bir hata bulamadım. Cevap aynı kalıyor.';
    if (!accept) return `⚠ Düzeltme denemesi KABUL EDİLMEDİ: yeni hâl yeniden denetimde daha iyi çıkmadı (önce ${R.flags.length} işaret, sonra ${R2 ? R2.flags.length : '—'}). Önceki cevabı geçerli sayma; ${R.flags.map(x => x.ad).join(', ') || 'şüpheli kısımlar'} için kaynakla doğrulamak gerekiyor.`;
    return `✏️ DÜZELTİLMİŞ CEVAP (denetim: ${R.flags.length} işaret → ${R2.flags.length})\n${fixed}${(J.degisiklikler || []).length ? '\n\nNe değişti:\n' + J.degisiklikler.slice(0, 6).map(x => '• ' + x).join('\n') : ''}`;
  }

  /* ---------------- 6: belirsizlik analizi ---------------- */
  function uncertainty(a0) {
    const a = a0 ?? lastQA().a; if (!a) return { skor: null, text: '❔ Analiz edilecek bir cevabım yok.' };
    const f = fold(a), cnt = re => (f.match(re) || []).length;
    const hedge = cnt(/\b(muhtemelen|olabilir|belki|tahminen|yaklasik|sanirim|emin degilim|bilinmiyor|net degil|kesin degil)\b/g);
    const fut = cnt(/\b(olasilik\w*|ihtimal\w*|gelecek|tahmin\w*|risk\w*|senaryo\w*|beklenen)\b/g), range = cnt(/\d+\s?[–-]\s?\d+|ile\s+%?\d+\s+arasi/g);
    const src = (a.match(/https?:\/\/|doi|pmid|\[\d+\]|kaynak/gi) || []).length, R = reasonCheck(a);
    const conf = (store.get('omega.conf', []) || []).at(-1), C = O()?.calib?.() || { B: [] };
    const g = conf && Date.now() - conf.t < 30 * 60000 ? conf.g : null, band = g == null ? null : C.B?.find(b => (g >= 80 && /yüksek/.test(b.ad)) || (g >= 60 && g < 80 && /orta/.test(b.ad)) || (g < 60 && /düşük/.test(b.ad)));
    const adj = band && band.n >= 3 && band.gercek != null ? Math.round(band.gercek * 100) : null;
    const H = (store.get('omega.hiveHist', []) || []).at(-1), dis = H && Date.now() - H.t < 30 * 60000 ? (H.celiski || H.celiskiler?.length || 0) : 0;
    const epi = Math.min(100, hedge * 12 + (src ? 0 : 20) + R.flags.length * 15), ale = Math.min(100, fut * 10 + range * 10), mod = Math.min(100, (dis ? 40 : 0) + (g != null ? Math.max(0, 70 - g) : 20));
    const skor = Math.round(0.45 * epi + 0.3 * ale + 0.25 * mod), lvl = skor >= 60 ? 'YÜKSEK' : skor >= 35 ? 'ORTA' : 'DÜŞÜK';
    const fix = [epi >= 40 && 'bilgi eksikliği → kaynaklı araştırma (web/literatür) ya da senden eksik veriyi istemek', ale >= 40 && 'doğal rastlantısallık → tek sayı yerine aralık/senaryo (Monte Carlo) vermek; bu belirsizlik bilgiyle tam kalkmaz', mod >= 40 && 'model belirsizliği → ikinci model / uzman ajan ekibiyle karşılaştırmak'].filter(Boolean);
    const out = { skor, lvl, epi, ale, mod, g, adj };
    const L = S.get('unc', []); L.push({ t: Date.now(), skor }); S.set('unc', L.slice(-60));
    return { ...out, text: `❔ BELİRSİZLİK ANALİZİ — son cevabım: ${lvl} (${skor}/100)\n• Bilgi eksikliği (epistemik): ${epi}/100 — ${hedge} çekince ifadesi, ${src ? src + ' kaynak' : 'kaynak yok'}, ${R.flags.length} muhakeme işareti\n• Doğal rastlantısallık (aleatorik): ${ale}/100 — ${fut} olasılık/gelecek ifadesi, ${range} aralık\n• Model belirsizliği: ${mod}/100 — ${g != null ? `ölçülen güven ${g}/100` : 'güven ölçülmedi'}${dis ? ` · ajan ekibinde ${dis} çelişki` : ''}\n• Kalibrasyonla düzeltilmiş güven: ${adj != null ? `%${adj} (bu güven bandında geçmişte gerçekleşen isabet)` : 'yeterli etiketli geçmiş yok'}\n${fix.length ? 'Azaltmak için: ' + fix.join(' · ') : 'Belirsizlik düşük; ek doğrulama şart değil.'}` };
  }

  /* ---------------- 7: alternatif düşünme yöntemleri ---------------- */
  const BASE = {
    ilk_ilkeler: ['İlk ilkeler', 'Soruyu en temel, tartışılmaz gerçeklerine ayır; varsayımları tek tek sorgula; çözümü bu temellerden yeniden kur.'],
    tersine: ['Tersine düşünme / ön-otopsi', 'Planın/cevabın 6 ay sonra BAŞARISIZ olduğunu varsay; en olası 3–5 başarısızlık nedenini bul; her birine önlem öner; sonra düzeltilmiş öneriyi ver.'],
    analoji: ['Analoji', 'Bu sorunu çözülmüş benzer bir sorunla (başka alandan) eşleştir; benzerlikleri ve FARKLARI açıkça yaz; aktarılabilir çözümü uyarla.'],
    seytan_avukati: ['Şeytanın avukatı', 'Önce en güçlü cevabı ver, sonra ona karşı en güçlü itirazları yaz, sonra itirazları da hesaba katan son kararı ver.'],
    senaryolar: ['Senaryolar', 'İyimser, olası ve kötümser üç senaryo kur; her birine olasılık ver (toplam %100); her senaryoda ne yapılacağını yaz.'],
    kisit: ['Kısıt kaldırma', 'Bütçe, zaman veya alışkanlık kısıtlarından birini kaldırırsan ideal çözüm ne olurdu? Sonra bu ideale gerçek kısıtlarla en yakın uygulanabilir yolu bul.']
  };
  const METH = () => ({ ...BASE, ...S.get('yeniYontem', {}) });
  const ST = () => S.get('ystat', {});
  const beta = (a, b) => { const g = k => { let x = 0; for (let i = 0; i < k; i++) x -= Math.log(Math.random() || 1e-9); return x; }; const x = g(Math.max(1, Math.round(a))), y = g(Math.max(1, Math.round(b))); return x / (x + y); };
  function pickMethod() { const st = ST(), M = METH(); const act = Object.keys(M).filter(k => !st[k]?.dinlen); return act.map(k => [k, beta((st[k]?.a || 0) + 1, (st[k]?.b || 0) + 1)]).sort((x, y) => y[1] - x[1])[0][0]; }
  function rate(k, win) { const st = ST(), x = st[k] ||= { a: 0, b: 0, n: 0 }; x.n++; win ? x.a++ : x.b++; if (x.n >= 5 && x.a / x.n < 0.3 && Object.keys(METH()).filter(m => !st[m]?.dinlen).length > 3) x.dinlen = Date.now(); S.set('ystat', st); return evolveMethods(); }
  function evolveMethods() { // iki başarılı yöntemi birleştirip yeni yöntem geliştirir (en çok 4 birleşik)
    const st = ST(), M = METH(), Y = S.get('yeniYontem', {}); if (Object.keys(Y).length >= 4) return null;
    const good = Object.keys(M).filter(k => st[k]?.n >= 3 && st[k].a / st[k].n >= 0.6 && !k.includes('+')).sort((a, b) => st[b].a / st[b].n - st[a].a / st[a].n);
    if (good.length < 2) return null; const k = good[0] + '+' + good[1]; if (M[k]) return null;
    Y[k] = [`${M[good[0]][0]} + ${M[good[1]][0]}`, `Önce: ${M[good[0]][1]} Sonra aynı soruya: ${M[good[1]][1]} Son olarak iki yaklaşımın ortak sonucunu ver.`]; S.set('yeniYontem', Y);
    const L = S.get('ilog', []); L.push({ t: Date.now(), ne: `yeni düşünme yöntemi geliştirildi: ${Y[k][0]}` }); S.set('ilog', L.slice(-40)); return k;
  }
  async function altThink(q, kind) {
    if (!q) throw Error('Hangi soru? “alternatif düşün: …”');
    const M = METH(), k = kind && M[kind] ? kind : pickMethod(), [ad, how] = M[k];
    const ans = String(await O().llm(`Sen SATÜRN’sün. Bu soruyu şu DÜŞÜNME YÖNTEMİYLE çöz — ${ad}: ${how} Türkçe, öz, sonunda tek cümlelik net sonuç.`, short(q, 3000), { alt: true }) || '').trim();
    const R = reasonCheck(ans); let g = null;
    try { if (!window.jarvisKaynak?.eco?.()) g = (await O().confidence(q, ans, { auto: true })).g; } catch {}
    const win = R.ciddi === 0 && (g == null ? R.flags.length === 0 : g >= 70), nk = rate(k, win), st = ST()[k];
    return `🔀 ALTERNATİF DÜŞÜNME — yöntem: ${ad}${kind ? '' : ' (geçmiş başarıya göre seçildi)'}\n${ans}\n\n— Yöntem sonucu: ${win ? 'başarılı ✓' : 'zayıf'}${g != null ? ` · güven ${g}/100` : ''}${R.flags.length ? ` · muhakeme işareti: ${R.flags.map(x => x.ad).join(', ')}` : ''} · bu yöntemin sicili ${st.a}/${st.n}${nk ? `\n🧪 Yeni yöntem geliştirdim: ${METH()[nk][0]}` : ''}`;
  }
  function methodsText() { const st = ST(), M = METH(); return `🔀 DÜŞÜNME YÖNTEMLERİM (${Object.keys(M).length}; seçim geçmiş başarıya göre, Thompson örneklemesi)\n• doğrudan / derin düşünme / ajan ekibi — omega yöntem öğrenmesi\n` + Object.entries(M).map(([k, [ad]]) => { const x = st[k]; return `• ${ad}${k.includes('+') ? ' (GELİŞTİRİLMİŞ)' : ''}: ${x?.n ? `${x.a}/${x.n} başarılı` : 'henüz denenmedi'}${x?.dinlen ? ' · DİNLENMEDE (sürekli zayıf)' : ''}`; }).join('\n') + '\nKullan: “alternatif düşün: soru” · belirli yöntem: “ön-otopsi ile düşün: …”'; }

  /* ---------------- 1: kendi kararlarını değerlendirme ---------------- */
  function decisionReview() {
    const D = store.get('omega.decisions', []) || [], E = D.filter(d => d.outcome);
    const F = S.get('fix', []), RL = RLOG().filter(x => Date.now() - x.t < 30 * DAY);
    if (!D.length && !RL.length) return { n: 0, text: '⚖ Değerlendirecek karar kaydım henüz yok (“karar simüle et: …” ile verilen kararlar ve denetlenen cevaplar burada değerlendirilir).' };
    const hit = E.filter(d => (d.outcome === 'kotu') === ((d.loss || 0) >= 0.3)), miss = E.filter(d => !hit.includes(d));
    const pred = E.length ? E.reduce((a, d) => a + (d.loss || 0), 0) / E.length : null, act = E.length ? E.filter(d => d.outcome === 'kotu').length / E.length : null;
    const bias = pred == null ? 'sonuç bekleniyor' : Math.abs(pred - act) < 0.1 ? 'yanlılık yok (kalibre)' : pred < act ? 'İYİMSER yanlılık — riskleri düşük görmüşüm' : 'TEMKİNLİ yanlılık — riskleri büyük görmüşüm';
    const L = S.get('dlog', []); if (E.length) { L.push({ t: Date.now(), n: E.length, isabet: hit.length / E.length }); S.set('dlog', L.slice(-30)); }
    return { n: E.length, hit: hit.length, bias, text: `⚖ KENDİ KARARLARIMI DEĞERLENDİRİYORUM\n• Kararlar: ${D.length} · sonuçlanan ${E.length}${E.length ? ` · isabet ${hit.length}/${E.length} (${pc(hit.length / E.length)})` : ''}\n• Tahmin ettiğim kötü bitme ↔ gerçekleşen: ${pred != null ? `${pc(pred)} ↔ ${pc(act)} → ${bias}` : '—'}${miss.length ? '\n• Iskaladıklarım: ' + miss.slice(-3).map(d => `“${short(d.winner, 30)}” (öngörüm %${Math.round((d.loss || 0) * 100)} risk, sonuç: ${d.outcome === 'kotu' ? 'kötü' : 'iyi'})`).join(' · ') : ''}\n• Cevap kararlarım: son 30 günde ${RL.length} cevap denetlendi, ${RL.filter(x => x.k.length).length}’inde muhakeme işareti · düzeltme ${F.filter(x => x.kabul).length}/${F.length} kabul edildi\n${HONEST}` };
  }

  /* ---------------- 11: kanıta dayalı öz değerlendirme ---------------- */
  const wilson = (k, n) => { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), r = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, (c - r) / d), Math.min(1, (c + r) / d)]; };
  function metrics() {
    const since = Date.now() - 30 * DAY, ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => (o.t || 0) >= since || !o.t), tk = ops.filter(o => o.tool && !/öz-denetim|geri bildirim/.test(o.tool));
    const up = store.get('fbUp', 0), dn = store.get('fbDown', 0), C = O()?.calib?.() || { B: [] }, hb = C.B?.find(b => /yüksek/.test(b.ad)) || {};
    const E = (store.get('omega.decisions', []) || []).filter(d => d.outcome), H = (store.get('omega.hiveHist', []) || []).filter(h => h.t >= since), RL = RLOG().filter(x => x.t >= since), F = S.get('fix', []).filter(x => x.t >= since);
    return [
      ['arac', 'Araç işlemlerinin başarısı', tk.filter(o => !/başarısız|iptal/i.test(o.status || '')).length, tk.length],
      ['onay', 'Senin onayın (👍 / tüm geri bildirim)', up, up + dn],
      ['guven', 'Yüksek güvenli cevapların doğru çıkması', Math.round((hb.gercek || 0) * (hb.n || 0)), hb.n || 0],
      ['karar', 'Kararların kötü bitmemesi', E.filter(d => d.outcome !== 'kotu').length, E.length],
      ['ekip', 'Ajan ekibi sentezinin güveni ≥60', H.filter(h => (h.guven || 0) >= 60).length, H.length],
      ['muhakeme', 'Muhakeme işaretsiz cevaplar', RL.filter(x => !x.k.length).length, RL.length],
      ['duzeltme', 'Kabul edilen düzeltmeler', F.filter(x => x.kabul).length, F.length]
    ].map(([id, ad, k, n]) => { const [lo, hi] = wilson(k, n); return { id, ad, k, n, p: n ? k / n : null, lo, hi }; });
  }
  function evidenceSelfEval() {
    const M = metrics(), ok = M.filter(m => m.n >= 5), strong = ok.filter(m => m.lo >= 0.7), weak = ok.filter(m => m.hi < 0.6);
    const out = { M, strong, weak };
    S.set('oz', { t: Date.now(), M: M.map(m => ({ id: m.id, p: m.p, n: m.n })) });
    return { ...out, text: `🔬 KANITA DAYALI ÖZ DEĞERLENDİRME (son 30 gün · %95 güven aralığı)\n${M.map(m => `• ${m.ad}: ${m.n >= 5 ? `${pc(m.p)} (aralık ${pc(m.lo)}–${pc(m.hi)}, n=${m.n})` : `kanıt yetersiz (n=${m.n}) — iddia etmiyorum`}`).join('\n')}\nGÜÇLÜ (alt sınır ≥%70): ${strong.map(m => m.ad).join(', ') || 'kanıtla gösterilebilen yok'}\nZAYIF (üst sınır <%60): ${weak.map(m => m.ad).join(', ') || 'kanıtla gösterilebilen yok'}\n${HONEST}` };
  }

  /* ---------------- 12: sürekli bilişsel iyileştirme ---------------- */
  const HINT = { muhakeme: 'Kesin genelleme yapma; oranlara kaynak ver; korelasyonu nedensellik sanma', onay: 'Önce sonucu söyle, kısa ve doğrudan cevap ver', arac: 'Araç hata verirse bir kez farklı argümanla dene, sonra açıkça söyle', guven: 'Emin olmadığında güvenini düşük belirt', karar: 'Kararlarda kötü senaryo aralığını geniş tut', ekip: 'Çok yönlü sorularda tek görüşle yetinme, ajan_ekibi kullan', duzeltme: 'Hesapları cevaptan önce adım adım kontrol et' };
  const FLAGHINT = { hesap: 'Hesapları cevaptan önce adım adım kontrol et', genelleme: 'Kesin genelleme yapma, istisnayı belirt', nedensellik: 'Korelasyonu nedensellik gibi sunma', kaynaksiz: 'Oran/istatistik verirken kaynak göster ya da doğrulanmadı de', olasilik: 'Seçenek olasılıklarını toplam %100 yap', celiski: 'Aynı şey için çelişen yön söyleme' };
  function improve(force = false) {
    const st = { t: 0, hints: [], last: null, rolled: [], ...S.get('iyi', {}) }, rolled = new Set(st.rolled || []);
    if (!force && Date.now() - st.t < 7 * DAY) return null;
    const M = metrics(), L = S.get('ilog', []), log = ne => L.push({ t: Date.now(), ne });
    if (st.last) { const m = M.find(x => x.id === st.last.id); if (m && m.n >= 5 && st.last.p != null) { if (m.p + 0.02 < st.last.p) { st.hints = st.hints.filter(h => h !== st.last.hint); rolled.add(st.last.hint); log(`geri alındı: “${st.last.hint}” — ${m.ad} ${pc(st.last.p)} → ${pc(m.p)} kötüleşti`); } else log(`ölçüldü: “${st.last.hint}” — ${m.ad} ${pc(st.last.p)} → ${pc(m.p)} ${m.p > st.last.p ? 'iyileşti ✓' : 'aynı'}`); } }
    const cand = M.filter(m => m.n >= 5 && m.p < 0.85).sort((a, b) => a.p - b.p)[0]; let act = null;
    if (cand) {
      let hint = HINT[cand.id];
      if (cand.id === 'muhakeme') { const c = {}; for (const x of RLOG()) for (const k of x.k) c[k] = (c[k] || 0) + 1; const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; if (top) hint = FLAGHINT[top[0]]; }
      if (rolled.has(hint)) hint = rolled.has(HINT[cand.id]) ? null : HINT[cand.id];
      if (!hint) log(`en zayıf ölçüt “${cand.ad}” — denenen dersler işe yaramadı, yeni ders yok (kullanıcı/uzman incelemesi gerek)`);
      else if (!st.hints.includes(hint)) { st.hints = [...st.hints, hint].slice(-3); log(`en zayıf ölçüt “${cand.ad}” (${pc(cand.p)}, n=${cand.n}) → çalışma-anı dersi: “${hint}”`); }
      else log(`en zayıf ölçüt “${cand.ad}” (${pc(cand.p)}) — ders zaten etkin, etkisi ölçülüyor`);
      act = { id: cand.id, p: cand.p, hint };
    } else log('yeterli ölçüm yok ya da tüm ölçütler ≥%85 → değişiklik yapılmadı');
    if (act && !act.hint) act = null; st.rolled = [...rolled].slice(-10); st.t = Date.now(); st.last = act; S.set('iyi', st); S.set('ilog', L.slice(-40));
    return { act, hints: st.hints };
  }
  function improveText() { const st = S.get('iyi', { hints: [] }), L = S.get('ilog', []); return `♻ SÜREKLİ BİLİŞSEL İYİLEŞTİRME (haftalık: ölç → en zayıfa ders → yeniden ölç → kötüleştiyse geri al)\nETKİN DERSLER (istemime eklenir, en çok 3): ${st.hints.length ? st.hints.map(h => '“' + h + '”').join(' · ') : 'yok'}\n${L.length ? 'GÜNLÜK:\n' + L.slice(-8).reverse().map(x => `• ${new Date(x.t).toLocaleDateString('tr-TR')} ${x.ne}`).join('\n') : 'Henüz döngü çalışmadı (“bilişsel iyileştirme yap”).'}\nKaynak koduma dokunmam; dersler yalnız çalışma anında uygulanır, silinebilir: “iyileştirme derslerini sıfırla”.`; }
  setInterval(() => { try { if (!guest() && !document.hidden && !window.jarvisKaynak?.eco?.() && Date.now() - (window.__lastUserMsg || 0) > 10 * 60000) improve(false); } catch {} }, 60 * 60000);

  /* ---------------- otomatik: her cevapta kotasız muhakeme denetimi ---------------- */
  const _think = think;
  think = async (text, o = {}) => {
    const ans = await _think(text, o);
    try {
      const q = typeof text === 'string' ? text.trim() : '';
      if (q && typeof ans === 'string' && ans.length >= 150 && !REPORT.test(ans.trim()) && !o.image && !guest()) {
        const R = reasonCheck(ans); logCheck(q, ans, R);
        const serious = R.flags.filter(x => x.ag === 'yüksek' && x.k !== 'hesap'); /* hesap hatası notunu omega zaten ekliyor */
        if (serious.length) setTimeout(() => { try { hostOf(ans)?.append(el('div', { class: 'meta-reason', style: 'margin-top:6px;font-size:.85em;color:#ff9f43' }, `🧠 Muhakeme denetimi: ${serious.map(x => x.ad + ' — ' + x.ornek).join(' · ')} (“sonucu düzelt” dersen düzeltirim)`)); } catch {} }, 30);
      }
    } catch {}
    return ans;
  };
  const _tp = toolsPrompt;
  toolsPrompt = () => { const h = S.get('iyi', { hints: [] }).hints; return _tp() + (h.length ? `\nÖZ-DERS: ${h.join('; ')}.` : ''); };

  /* ---------------- durum + motor testi ---------------- */
  function status() {
    const RL = RLOG(), F = S.get('fix', []), st = ST(), it = S.get('iyi', { hints: [] }), t = S.get('test', null);
    return `🪞 METACOGNITION — ÜSTBİLİŞ MOTORU\n• Muhakeme denetimi: ${RL.length} cevap (kotasız, her cevapta) · işaretli ${RL.filter(x => x.k.length).length}\n• Düzeltme: ${F.filter(x => x.kabul).length}/${F.length} kabul · düşünme yöntemi: ${Object.keys(METH()).length} (${Object.values(st).reduce((a, x) => a + (x.n || 0), 0)} deneme)\n• Etkin öz-dersler: ${it.hints.length} · son test: ${t ? `${t.ok}/${t.n}` : '—'}\nKomutlar: “muhakeme denetimi” · “belirsizlik analizi” · “sonucu düzelt” · “alternatif düşün: …” · “düşünme yöntemlerim” · “kararlarımı değerlendir” · “öz değerlendirme” · “bilişsel iyileştirme” · “uzmana danış” · “üstbiliş motoru testi”\n${HONEST}`;
  }
  async function engineTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const K = 'jarvisapp.' + k, raw = localStorage.getItem(K); return () => raw === null ? localStorage.removeItem(K) : localStorage.setItem(K, raw); };
    await T(1, 'Kendi kararlarını değerlendirme', async () => { const back = keep('omega.decisions'); store.set('omega.decisions', [{ t: 1, text: 'A', winner: 'A', loss: 0.05, outcome: 'kotu' }, { t: 2, text: 'B', winner: 'B', loss: 0.1, outcome: 'kotu' }, { t: 3, text: 'C', winner: 'C', loss: 0.1, outcome: 'iyi' }]); let r; try { r = decisionReview(); } finally { back(); } return { ok: r.n === 3 && r.hit === 1 && /İYİMSER/.test(r.bias), k: '3 sonuçlanmış karar: isabet 1/3, iyimser yanlılık yakalandı ✓' }; });
    await T(2, 'Bilgi eksikliklerini belirleme', async () => ({ ok: typeof window.jarvisGap === 'function' && /BİLGİ EKSİKLERİM/.test(U().gapsAndTrust()), k: 'yapamadığım istekler + düşük güvenli cevaplar + zayıf alanlar' }));
    await T(3, 'Muhakeme hatalarını tespit etme', async () => { const bad = 'Kahve tüketimi ile uzun ömür birlikte artıyor, demek ki kahve ömrü uzatır. Bu yöntem her zaman işe yarar. 12 + 15 = 29.\n- A olasılığı %60\n- B olasılığı %55', good = 'Gözlemsel çalışmalarda kahve ile ömür arasında ilişki görülmüş; bu nedensellik kanıtı değildir. 12 + 15 = 27.'; const a = reasonCheck(bad).flags.map(x => x.k), b = reasonCheck(good).flags; return { ok: ['nedensellik', 'genelleme', 'hesap', 'olasilik'].every(k => a.includes(k)) && b.length === 0, k: `hatalı metinde ${a.length} tür yakalandı (${a.join(', ')}) · doğru metinde yanlış alarm yok` }; });
    await T(4, 'Kendi performansını ölçme', async () => { const p = U().perfCard(); return { ok: /PERFORMANS KARNEM/.test(p.text), k: `son 7 gün: ${p.R.A.n} cevap ölçüldü, önceki haftayla kıyas` }; });
    await T(5, 'Güvenilirlik değerlendirmesi', async () => { const C = O().calib(); return { ok: typeof O().confidence === 'function' && 'brier' in C && Array.isArray(C.B), k: `güven puanı + kalibrasyon (${C.n} etiketli tahmin, aşırı güven bandı kontrolü)` }; });
    await T(6, 'Belirsizlik analizi', async () => { const hi = uncertainty('Muhtemelen önümüzdeki ay fiyatlar 100–140 arası olabilir; gelecek belirsiz, risk yüksek, tahmin kesin değil.'), lo = uncertainty('Türkiye’nin başkenti Ankara’dır (kaynak: https://tr.wikipedia.org/wiki/Ankara).'); return { ok: hi.skor > lo.skor && hi.epi > lo.epi && hi.ale > lo.ale, k: `belirsiz metin ${hi.skor}/100 ↔ kesin bilgi ${lo.skor}/100 · üç tür ayrı ölçüldü` }; });
    await T(7, 'Alternatif düşünme yöntemleri geliştirme', async () => { const b1 = keep('metabilis.ystat'), b2 = keep('metabilis.yeniYontem'), b3 = keep('metabilis.ilog'); let k, p; try { store.set('metabilis.ystat', { tersine: { a: 4, b: 0, n: 4 }, ilk_ilkeler: { a: 3, b: 1, n: 4 } }); store.set('metabilis.yeniYontem', {}); k = evolveMethods(); p = pickMethod(); } finally { b1(); b2(); b3(); } return { ok: k === 'tersine+ilk_ilkeler' && !!p, k: `${Object.keys(BASE).length} yöntem + başarılı ikisi birleştirilip yeni yöntem geliştirildi (${k}) · seçim Thompson örneklemesiyle` }; });
    await T(8, 'Yeteneklerinin sınırlarını tanıma', async () => { const t = U().limits(); return { ok: /GÜVENLİK KURALLARI/.test(t) && (t.match(/•/g) || []).length >= 10, k: `${(t.match(/•/g) || []).length} sınır canlı durumdan` }; });
    await T(9, 'Gerektiğinde uzman ajanlardan yardım', async () => { const s = O().afterAnswer.toString(); return { ok: /hive\(q\)/.test(s) && /methodFlag/.test(s) && typeof O().hive === 'function', k: 'güven <60 (zayıf alanda <75) → ajan ekibi otomatik · “uzmana danış”' }; });
    await T(10, 'Hatalı sonuçları düzeltme', async () => { const s = correct.toString(); const r = reasonCheck('5 × 4 = 25'); return { ok: r.ciddi === 1 && /R2\.ciddi <= R\.ciddi/.test(s) && /KABUL EDİLMEDİ/.test(s), k: 'hata bulunur → yeniden yazdırılır → düzeltilmiş hâl YENİDEN denetlenir; iyileşmediyse kabul edilmez' }; });
    await T(11, 'Kanıta dayalı öz değerlendirme', async () => { const [lo, hi] = wilson(8, 10), e = evidenceSelfEval(); return { ok: Math.abs(lo - 0.49) < 0.02 && Math.abs(hi - 0.943) < 0.02 && e.M.length === 7 && /kanıt yetersiz|aralık/.test(e.text), k: '7 ölçüt, örnek sayısı + %95 Wilson aralığı; n<5 ise iddia yok' }; });
    await T(12, 'Sürekli bilişsel iyileştirme', async () => { const b = keep('metabilis.iyi'), b2 = keep('metabilis.rlog'), b3 = keep('metabilis.ilog'); let r1, r2, p; try { store.set('metabilis.iyi', null); store.set('metabilis.rlog', Array.from({ length: 10 }, (_, i) => ({ t: Date.now(), k: i < 6 ? ['kaynaksiz'] : [] }))); r1 = improve(true); p = toolsPrompt(); store.set('metabilis.rlog', Array.from({ length: 10 }, (_, i) => ({ t: Date.now(), k: i < 9 ? ['kaynaksiz'] : [] }))); r2 = improve(true); } finally { b(); b2(); b3(); } return { ok: r1.act?.id === 'muhakeme' && /ÖZ-DERS: .*kaynak/.test(p) && !r2.hints.includes(r1.act.hint), k: 'en zayıf ölçüt → çalışma-anı dersi eklendi → sonraki ölçümde kötüleşince GERİ ALINDI ✓' }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🪞 METACOGNITION TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') + '\n' + HONEST };
  }

  Object.assign(TOOLS, {
    muhakeme_denetimi: { d: 'muhakeme_denetimi — son cevabımdaki muhakeme hataları (kotasız)', run: () => reasonText() },
    belirsizlik_analizi: { d: 'belirsizlik_analizi — son cevabın belirsizlik türleri ve azaltma yolu', run: () => uncertainty().text },
    sonucu_duzelt: { d: 'sonucu_duzelt — son cevabı tespit edilen hatalarla düzeltir, yeniden denetler', run: async () => correct() },
    alternatif_dusun: { d: 'alternatif_dusun|soru — farklı düşünme yöntemiyle (ilk ilkeler, ön-otopsi, analoji…) çözer', run: async a => altThink(String(a?.[0] ?? a ?? '').trim()) },
    kararlarimi_degerlendir: { d: 'kararlarimi_degerlendir — geçmiş kararlarımın isabeti ve yanlılığı', run: () => decisionReview().text },
    kanitli_oz_degerlendirme: { d: 'kanitli_oz_degerlendirme — ölçütlerim güven aralığıyla', run: () => evidenceSelfEval().text },
    bilissel_iyilestirme: { d: 'bilissel_iyilestirme — iyileştirme döngüsü ve etkin öz-dersler', run: () => improveText() },
    ustbilis_motoru_testi: { d: 'ustbilis_motoru_testi — üstbiliş motorunun 12 işlevini sınar', run: async () => (await engineTest()).text }
  });
  TOOL_GROUPS.push([/muhakeme|belirsiz|düzelt|alternatif|yöntem|öz değerlendirme|iyileştir|kararlarımı|üstbiliş/i, /^(muhakeme_denetimi|belirsizlik_analizi|sonucu_duzelt|alternatif_dusun|kararlarimi_degerlendir|kanitli_oz_degerlendirme|bilissel_iyilestirme|ustbilis_motoru_testi)$/]);

  const MAP = { 'ilk ilkeler': 'ilk_ilkeler', 'on otopsi': 'tersine', 'tersine dusunme': 'tersine', 'analoji': 'analoji', 'seytanin avukati': 'seytan_avukati', 'senaryolar': 'senaryolar', 'kisit kaldirma': 'kisit' };
  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(ustbilis motoru testi|metacognition testi|metabilis testi)$/.test(f)) return later(async () => (await engineTest()).text, '🪞 Üstbiliş motoru sınanıyor…');
    if (/^(ustbilis motoru|metacognition|metabilis)$/.test(f)) return status();
    if (/^(muhakeme denetimi|muhakeme hatalarin|muhakemeni denetle|cevabini denetle)$/.test(f)) return reasonText();
    if (/^(belirsizlik analizi|ne kadar belirsiz|belirsizligi analiz et)$/.test(f)) return uncertainty().text;
    if (/^(sonucu duzelt|cevabini duzelt|hatani duzelt|cevabi duzelt)$/.test(f)) return later(() => correct(), '✏️ Son cevabımı yeniden denetleyip düzeltiyorum…');
    if (/^(dusunme yontemlerim|dusunme yontemlerin|alternatif yontemler)$/.test(f)) return methodsText();
    if ((m = raw.match(/^(?:alternatif düşün|farklı yöntemle düşün|başka yöntemle düşün)\s*[:,]\s*(.+)$/i))) return later(() => altThink(m[1].trim()), '🔀 Farklı bir düşünme yöntemiyle çözüyorum…');
    if ((m = f.match(/^(ilk ilkeler|on[ -]?otopsi|tersine dusunme|analoji|seytanin avukati|senaryolar|kisit kaldirma) ile dusun\s*[:,]\s*/))) { const q = raw.replace(/^[^:,]+[:,]\s*/, ''); return later(() => altThink(q, MAP[m[1].replace(/-/g, ' ')] || 'tersine'), '🔀 ' + m[1] + ' yöntemiyle düşünüyorum…'); }
    if (/^(kararlarimi degerlendir|kararlarini degerlendir|karar degerlendirmesi)$/.test(f)) return decisionReview().text;
    if (/^(oz degerlendirme|kanita dayali oz degerlendirme|kendini degerlendir)$/.test(f)) return evidenceSelfEval().text;
    if (/^(bilissel iyilestirme|iyilestirme gunlugu)$/.test(f)) return improveText();
    if (/^bilissel iyilestirme yap$/.test(f)) { improve(true); return improveText(); }
    if (/^iyilestirme derslerini sifirla$/.test(f)) { S.set('iyi', { t: Date.now(), hints: [], last: null }); return '♻ Öz-dersler sıfırlandı.'; }
    if (/^(uzmana danis|uzman ajanlara sor|uzmanlara danis)$/.test(f)) { const q = lastQA().q; if (!q) return 'Danışılacak bir önceki soru yok.'; setTimeout(() => O().hive(q).catch(e => bubble('ai', '⚠ ' + e.message)), 20); return '🐝 Son soruyu uzman ajan ekibine danışıyorum…'; }
    return _lc(t0);
  };
  window.jarvisMetabilis = { reasonCheck, reasonText, correct, uncertainty, altThink, methodsText, pickMethod, evolveMethods, decisionReview, metrics, evidenceSelfEval, improve, improveText, wilson, status, engineTest };
})();
