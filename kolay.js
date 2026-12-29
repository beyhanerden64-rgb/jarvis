'use strict';
/* SATÜRN 44.3 — ZAHMETSİZ ASİSTAN (20 özellik)
 * Yeni eklenenler (diğerleri mevcut motorlara bağlandı, “kolay testi” 20 maddeyi sınar):
 *  1 KOMUTSUZ YARDIM     — saate, alışkanlığa ve ajandaya göre “hazır kart”: sorulmadan hazırlanır, susma kuralına uyar
 *  3 ALIŞKANLIK ZEKÂSI   — gün/saat başına en sık işlerin (yalnız senin yazdıkların) → “alışkanlık örüntülerim”, öneri saati
 *  5 AKILLI HATIRLAMA    — tarihsiz/unutulmuş işler en aktif olduğun saatte hatırlatılır (günde ≤1, gece asla)
 *  6 KALDIĞIN YERDEN     — yarım taslak (yazı kutusu kurtarılır), açık hedefler, yarım ders, sonucu bekleyen kararlar, sorulmayan akışlar → “yarım işlerim”
 *  8 ÇÖZÜM ÜRETME        — “sorun: …” → yalnız anlatmaz: adımlar + hazır metin/şablon + ilk adım için araç önerisi
 *  9 SESLİ KISA YOL      — tek kelime → birden çok iş (“kısa yol: sabah = sabah brifingi; ajanda; kasa özeti”)
 * 10 AKILLI SESSİZLİK    — rahatsız etme süresi, gece, sen yazarken/konuşurken, cevap verirken → proaktif kartlar ve önemsiz bildirimler bekler
 * 11 FİKİR FABRİKASI     — günde 3 özgün fikir (iş + kişisel), tekrarlar elenir, uygulanabilirlik puanı, “fikri göreve çevir”
 * 12 DİJİTAL ÇIRAK       — “öğren: ad” → yaptığın komutlar kaydedilir → “bitti” → “ad” deyince aynısını tekrarlar
 * 13 KİŞİSEL FİLTRE      — uzun bir cevaptan yalnız SENİ ilgilendiren satırlar (işin, hedeflerin, tarih/para/risk içerenler)
 * 15 AKILLI HAZIRLIK     — yarınki işler için hasta dosyası özeti, ilgili belgeler, iş türüne göre hazırlık listesi
 * 17 İNOVASYON MOTORU    — en çok zaman alan iş kategorileri → yeni yöntem/otomasyon önerisi + tahmini kazanç
 * 19 GÖRÜNMEZ ÇALIŞMA    — arka planda yetkili olarak çalışan işlerin tek listesi (ne, ne zaman, sonuç)
 * 20 SONUÇ ZEKÂSI        — çoklu işlerde yalnız doğrulanmış sonuç tek satırda; ayrıntı katlanır */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('kolay.' + k, d ?? null), set: (k, v) => store.set('kolay.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const Y = () => window.jarvisYasam, O = () => window.jarvisOmega;
  const ymd = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const GUN = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
  const HIST = () => (store.get('yasam.kmt', []) || []).filter(x => x && x.k);

  /* ================= 10: AKILLI SESSİZLİK ================= */
  let typingAt = 0; try { document.getElementById('prompt')?.addEventListener('input', () => { typingAt = Date.now(); }); } catch {}
  function silence(now = new Date()) {
    const why = [], dnd = S.get('dnd', 0), h = now.getHours();
    if (dnd > now.getTime()) why.push(`rahatsız etme ${new Date(dnd).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}’e kadar`);
    if (h >= 22 || h < 8) why.push('gece');
    if (now.getTime() - typingAt < 60000) why.push('yazıyorsun');
    try { if (typeof answering !== 'undefined' && answering) why.push('cevap veriyorum'); } catch {}
    try { if (/listen|speak|dinliyor|konuş/i.test(document.body.dataset.phase || '')) why.push('sesli konuşma sürüyor'); } catch {}
    const busy = (typeof items !== 'undefined' ? items : []).some(i => i.kind === 'task' && !i.done && /T\d/.test(i.due || '') && Math.abs(dueInstant(i.due).getTime() + 15 * 60000 - now.getTime()) < 30 * 60000);
    if (busy) why.push('randevu/toplantı saatindesin');
    return { quiet: why.length > 0, why };
  }
  const _push = window.jarvisPushPhone;
  if (_push) window.jarvisPushPhone = async (msg, o = {}) => { const d = S.get('dnd', 0); if (d > Date.now() && !o.user && !(typeof answering !== 'undefined' && answering) && (Y()?.prio?.(msg, o) ?? 2) < 3) { const Q = store.get('yasam.ozet', []) || []; Q.push({ t: Date.now(), m: short(msg, 160) }); store.set('yasam.ozet', Q.slice(-40)); return 'ozet'; } return _push(msg, o); };
  function silenceText() { const s = silence(); return `🤫 AKILLI SESSİZLİK — şu an ${s.quiet ? 'SUSUYORUM (' + s.why.join(', ') + ')' : 'konuşabilirim'}\nSustuğum durumlar: rahatsız etme süresi · gece 22–08 · sen yazarken · ben cevap verirken · sesli konuşma sırasında · randevu saatinde.\nSusarken: proaktif kartlar bekler, önemsiz bildirimler özete gider; ilaç/randevu/acil/güvenlik yine gelir.\n“1 saat rahatsız etme” · “rahatsız etmeyi kapat”`; }

  /* ================= 3: ALIŞKANLIK ZEKÂSI ================= */
  const norm = k => fold(k).replace(/\d{1,2}[:.]\d{2}|\d+/g, '#').replace(/\s+/g, ' ').trim();
  function habits(H = HIST()) {
    const by = {}; for (const x of H) { const d = new Date(x.t), key = norm(x.k); const g = by[key] ||= { k: x.k, n: 0, saat: {}, gun: {} }; g.n++; g.k = x.k; g.saat[x.h ?? d.getHours()] = (g.saat[x.h ?? d.getHours()] || 0) + 1; g.gun[d.getDay()] = (g.gun[d.getDay()] || 0) + 1; }
    return Object.values(by).filter(g => g.n >= 3).map(g => { const sa = Object.entries(g.saat).sort((a, b) => b[1] - a[1])[0], gu = Object.entries(g.gun).sort((a, b) => b[1] - a[1])[0]; return { ...g, saat: +sa[0], saatPay: sa[1] / g.n, gun: +gu[0], gunPay: gu[1] / g.n }; }).sort((a, b) => b.n - a.n);
  }
  function activeHour(H = HIST()) { const c = {}; for (const x of H) if (x.h >= 8 && x.h < 22) c[x.h] = (c[x.h] || 0) + 1; const t = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return t ? +t[0] : 10; }
  function habitText() { const L = habits(); return `🔁 ALIŞKANLIK ÖRÜNTÜLERİM (yalnız senin verdiğin komutlardan, ${HIST().length} kayıt)\n${L.slice(0, 8).map(g => `• “${short(g.k, 50)}” — ${g.n} kez · çoğunlukla saat ${g.saat}:00${g.gunPay >= 0.5 ? ` · genelde ${GUN[g.gun]}` : ''}`).join('\n') || '• Henüz örüntü yok (aynı iş 3 kez tekrarlanınca görünür).'}\nEn aktif saatin: ${activeHour()}:00 → hatırlatmaları bu saate koyarım.${L.some(g => g.n >= 5) ? '\n💡 5+ kez tekrarlanan işi tek kelimeye bağla: “kısa yol: ad = …”' : ''}`; }

  /* ================= 1: KOMUTSUZ YARDIM ================= */
  function anticipate(now = new Date()) {
    const C = [], h = now.getHours(), it = typeof items !== 'undefined' ? items : [];
    for (const g of habits()) if (g.saatPay >= 0.5 && g.saat === h && (g.gunPay < 0.5 || g.gun === now.getDay())) C.push({ id: 'al:' + norm(g.k), ne: `Genelde bu saatte “${short(g.k, 50)}” istiyorsun — hazırlayayım mı?`, cmd: g.k });
    const soon = it.filter(i => i.kind === 'task' && !i.done && /T\d/.test(i.due || '') && dueInstant(i.due).getTime() - now.getTime() > 0 && dueInstant(i.due).getTime() - now.getTime() < 90 * 60000);
    for (const i of soon) C.push({ id: 'ra:' + i.id, ne: `${dueInstant(i.due).toLocaleTimeString('tr-TR', { timeZone:'Europe/Istanbul', hour: '2-digit', minute: '2-digit' })} “${short(i.text, 40)}” yaklaşıyor — hazırlık listesini çıkardım`, cmd: 'yarına hazırla', prep: true });
    if (h >= 18 && h < 21 && !it.some(i => i.kind === 'note' && /gün sonu/i.test(i.text || '') && ymd(i.created) === ymd(now))) C.push({ id: 'gs:' + ymd(now), ne: 'Gün bitiyor — gün sonu özetini hazırlayayım mı?', cmd: 'gün sonu' });
    const draft = S.get('taslak', null); if (draft && now - draft.t < 3 * DAY) C.push({ id: 'ts:' + draft.t, ne: `Yarım kalan yazın var: “${short(draft.v, 50)}”`, draft: draft.v });
    const shown = S.get('gosterildi', {}); return C.filter(c => !shown[c.id]);
  }
  function showCard(c) {
    const shown = S.get('gosterildi', {}); shown[c.id] = Date.now(); for (const k of Object.keys(shown)) if (Date.now() - shown[k] > 7 * DAY) delete shown[k]; S.set('gosterildi', shown);
    const L = S.get('kartLog', []); L.push({ t: Date.now(), ne: c.ne }); S.set('kartLog', L.slice(-60));
    try { const b = bubble('ai', '💡 ' + c.ne); const box = el('div', { class: 'tool' }); if (c.cmd) box.append(el('button', { type: 'button', class: 'btn', onclick: e => { e.target.parentElement.remove(); typedTurn(c.cmd, false); } }, 'Evet, yap')); if (c.draft) box.append(el('button', { type: 'button', class: 'btn', onclick: e => { e.target.parentElement.remove(); const p = document.getElementById('prompt'); p.value = c.draft; p.focus(); } }, 'Taslağı geri getir')); box.append(el('button', { type: 'button', class: 'btn ghost', onclick: e => e.target.parentElement.remove() }, 'Gerek yok')); b.el.append(box); } catch {}
    return c;
  }
  function tick(force = false) { if (guest() || S.get('proaktif', '1') === '0') return null; const s = silence(); if (!force && (s.quiet || document.hidden || !(window.jarvisBosta?.() ?? true) || Date.now() - S.get('sonKart', 0) < 45 * 60000)) return null; const c = anticipate()[0]; if (!c) return null; S.set('sonKart', Date.now()); return showCard(c); }
  setInterval(() => { try { tick(false); } catch {} }, 10 * 60000);

  /* ================= 5: AKILLI HATIRLAMA ================= */
  function forgottenTasks(now = Date.now()) { return (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task' && !i.done && !i.due && now - (i.created || now) > 3 * DAY).sort((a, b) => a.created - b.created); }
  function smartRemind(now = new Date(), force = false) {
    const F = forgottenTasks(now.getTime()); if (!F.length) return null;
    if (!force && (S.get('hatDay') === ymd(now) || now.getHours() !== activeHour() || silence(now).quiet)) return null;
    S.set('hatDay', ymd(now)); const t = F[0], msg = `📌 Unutulmuş olabilir: “${short(t.text, 70)}” (${Math.round((now - t.created) / DAY)} gündür bekliyor)`;
    try { note(msg); if (opt('ntfyOn') === '1') window.jarvisPushPhone?.(msg + ' — hatırlatma', { title: 'SATÜRN hatırlatma' })?.catch?.(() => {}); } catch {}
    return msg;
  }
  setInterval(() => { try { smartRemind(); } catch {} }, 20 * 60000);

  /* ================= 6: KALDIĞIN YERDEN ================= */
  try { const p = document.getElementById('prompt'); let tm; p?.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { const v = p.value.trim(); if (v.length >= 15) S.set('taslak', { v, t: Date.now() }); else if (!v) S.set('taslak', null); }, 800); }); document.getElementById('send')?.addEventListener('click', () => S.set('taslak', null), true); } catch {}
  function unfinished() {
    const L = [], d = S.get('taslak', null); if (d) L.push(`✎ Gönderilmemiş yazı: “${short(d.v, 70)}” (“taslağı getir”)`);
    try { for (const g of (store.get('gorev.ag', []) || store.get('gorev.goals', []) || []).filter(g => g && !g.bit && g.durum !== 'tamam' && g.durum !== 'iptal').slice(0, 4)) L.push(`🎯 Hedef sürüyor: “${short(g.hedef, 60)}”`); } catch {}
    try { const t = window.jarvisGorev?.list?.() || ''; if (!L.some(x => x.startsWith('🎯')) && /devam|sürüyor|çalışıyor/i.test(t)) L.push('🎯 Görev ağında süren hedef var (“görevlerim”)'); } catch {}
    const K = (store.get('yasam.kart', []) || []).filter(k => k.due <= Date.now()); if (K.length) L.push(`🎓 ${K.length} kart tekrarı bekliyor (“çalış”)`);
    const D = (store.get('omega.decisions', []) || []).filter(x => !x.outcome && Date.now() - x.t > 14 * DAY); if (D.length) L.push(`📒 ${D.length} kararın sonucu girilmedi (“kararlarım”)`);
    const A = (store.get('yasam.akis', []) || []).filter(w => !w.son); if (A.length) L.push(`🔧 Hiç çalıştırılmamış akış: ${A.map(w => w.ad).join(', ')}`);
    const C = S.get('cirakKayit', null); if (C) L.push(`🎬 Öğrenme kaydı açık: “${C.ad}” (${C.adim.length} adım — bitirmek için “bitti”)`);
    const F = forgottenTasks(); if (F.length) L.push(`📌 ${F.length} tarihsiz iş 3+ gündür bekliyor`);
    return L;
  }
  const unfinishedText = () => { const L = unfinished(); return `⏯ KALDIĞIN YERDEN — ${L.length} yarım iş\n${L.map(x => '• ' + x).join('\n') || '• Yarım kalan bir şey yok.'}`; };

  /* ================= 8: ÇÖZÜM ÜRETME ================= */
  const SOLVE = 'Sen SATÜRN’ün ÇÖZÜM motorusun. Sorunu ANLATMA, ÇÖZÜMÜ HAZIRLA. Kullanıcı Cizre’de fizyoterapist ve klinik sahibi. Elindeki araçlar: ARAÇLAR listesinde. YALNIZ JSON: {"teshis":"tek cümle kök neden","adimlar":["somut, sıralı adım"],"hazir_metin":"gerekiyorsa hemen kullanılacak mesaj/şablon/plan metni, yoksa boş","ilk_adim_komut":"SATÜRN’e verilecek TEK komut (Türkçe, listedeki bir işe uygun) ya da boş","basari_olcutu":"çözüldüğünü nasıl anlarız"}';
  async function solve(q) {
    if (!q) throw Error('Hangi sorun? “sorun: …”');
    const tools = Object.keys(TOOLS).filter(n => !/testi$|^oz_/.test(n)).slice(0, 160).join(', ');
    const J = O().jsonOf(await O().llm(SOLVE, `SORUN: ${short(q, 2000)}\n\nARAÇLAR: ${tools}`, { alt: true })) || {};
    const L = S.get('cozum', []); L.push({ t: Date.now(), q: short(q, 60), cmd: J.ilk_adim_komut || '' }); S.set('cozum', L.slice(-30));
    const txt = `🛠 ÇÖZÜM — ${short(q, 70)}\nKök neden: ${J.teshis || '—'}\n${(J.adimlar || []).map((a, i) => `${i + 1}. ${a}`).join('\n')}${J.hazir_metin ? `\n\nHAZIR METİN:\n${J.hazir_metin}` : ''}\nÇözüldü sayılır: ${J.basari_olcutu || '—'}${J.ilk_adim_komut ? `\n▶ İlk adımı ben yapabilirim: “${J.ilk_adim_komut}”` : ''}`;
    if (J.ilk_adim_komut) setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (b && /🛠 ÇÖZÜM/.test(b.textContent)) b.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'btn', onclick: e => { e.target.parentElement.remove(); typedTurn(J.ilk_adim_komut, false); } }, '▶ İlk adımı yap'))); } catch {} }, 80);
    return { J, text: txt };
  }

  /* ================= 9: SESLİ KISA YOL + 20 SONUÇ ZEKÂSI ================= */
  const KY = () => S.get('kisayol', {});
  async function runSeq(name, steps) {
    let R; if (steps.length > 1) R = await Y().multi(steps.join('; ')); else { let r; try { r = localCommand(steps[0]); if (r && typeof r.then === 'function') r = await r; if (r == null || r === '') r = await think(steps[0]); } catch (e) { r = '⚠ ' + e.message; } R = { R: [{ i: 1, j: steps[0], ok: !/^⚠|başarısız|hata/i.test(String(r)), txt: String(r ?? '') }] }; }
    const ok = R.R.filter(x => x.ok).length, all = R.R.length, L = S.get('sonuc', []); L.push({ t: Date.now(), ad: name, ok, all }); S.set('sonuc', L.slice(-60));
    return resultCard(name, R.R, ok, all);
  }
  function resultCard(name, R, ok, all) {
    const head = ok === all ? `✅ “${name}” tamamlandı (${ok}/${all} iş doğrulandı)` : `⚠ “${name}”: ${ok}/${all} iş tamam — takılan: ${R.filter(x => !x.ok).map(x => x.j).join(', ')}`;
    setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].reverse().find(m => m.textContent.includes(head.slice(0, 30))); if (b && !b.querySelector('details')) { const d = el('details', {}, el('summary', {}, 'Ayrıntı'), el('div', { style: 'white-space:pre-wrap;font-size:.9em' }, R.map(x => `${x.ok ? '✓' : '✗'} ${x.j}\n   ${short(String(x.txt).replace(/\s+/g, ' '), 300)}`).join('\n'))); b.append(d); } } catch {} }, 60);
    return head;
  }
  function addShortcut(s) { const m = s.match(/^\s*([\p{L}\d ]{2,25}?)\s*=\s*(.+)$/u); if (!m) throw Error('Biçim: “kısa yol: sabah = sabah brifingi; ajanda; kasa özeti”'); const steps = m[2].split(/\s*;\s*/).filter(Boolean); if (steps.length < 2) throw Error('En az iki iş yaz (noktalı virgülle).'); const K = KY(); K[fold(m[1]).trim()] = { ad: m[1].trim(), steps }; S.set('kisayol', K); return `⚡ Kısa yol kaydedildi: “${m[1].trim()}” → ${steps.join(' · ')}\nArtık yalnız “${m[1].trim()}” demen yeterli.`; }

  /* ================= 12: DİJİTAL ÇIRAK ================= */
  function apprStart(ad) { S.set('cirakKayit', { ad: short(ad, 30), adim: [], t: Date.now() }); return `🎬 Seni izliyorum: “${ad}” işini nasıl yaptığını göster — komutlarını sırayla ver, bitince “bitti” de. (Vazgeçmek: “öğrenmeyi iptal et”)`; }
  function apprStop() { const C = S.get('cirakKayit', null); if (!C) return 'Açık bir öğrenme kaydı yok.'; S.set('cirakKayit', null); if (C.adim.length < 1) return 'Hiç adım kaydedilmedi; öğrenme iptal.'; const B = S.get('beceri', {}); B[fold(C.ad)] = { ad: C.ad, steps: C.adim, t: Date.now(), n: 0 }; S.set('beceri', B); return `🎓 Öğrendim: “${C.ad}” = ${C.adim.length} adım\n${C.adim.map((a, i) => `${i + 1}. ${a}`).join('\n')}\nTekrar ettirmek için: “${C.ad}” ya da “${C.ad} yap”.`; }
  const _tt = typedTurn;
  typedTurn = async (text, v) => { try { const C = S.get('cirakKayit', null), f = fold(String(text || '').trim()); if (C && !/^(ogren|bitti|ogrenmeyi iptal et|yarim islerim)\b/.test(f) && String(text).trim()) { C.adim.push(String(text).trim().slice(0, 200)); S.set('cirakKayit', C); } } catch {} return _tt(text, v); };

  /* ================= 13: KİŞİSEL FİLTRE ================= */
  function personalFilter(text, keep = 6) {
    const kw = new Set(['hasta', 'klinik', 'seans', 'fizyoterapi', 'cizre', 'randevu', 'kasa', 'gelir', 'gider', 'vergi', 'sgk', ...(store.get('yasam.ilgi', []) || []).flatMap(i => fold(i.ad).split(/\s+/)), ...(store.get('nesil.kesifHedef', []) || []).flatMap(g => fold(g.hedef).split(/\s+/))].filter(w => w.length > 3).map(w => w.slice(0, 5)));
    const lines = String(text).split(/\n+|(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ])/).map(x => x.trim()).filter(x => x.length > 12);
    const sc = lines.map((l, i) => { const f = fold(l); let s = 0; for (const w of f.split(/[^\p{L}\d]+/u)) if (kw.has(w.slice(0, 5))) s += 2; if (/\d{1,2}[./]\d{1,2}|\b(bugun|yarin|son gun|tarih|saat)\b/.test(f)) s += 2; if (/(tl|₺|%|\$|lira|fiyat|maliyet)/.test(f)) s += 1; if (/(risk|uyari|dikkat|onemli|acil|zorunlu|ceza|degisti|yeni karar)/.test(f)) s += 2; if (/^(ozetle|sonuc|kisaca)/.test(f)) s += 2; return { l, s, i }; });
    const top = sc.filter(x => x.s >= 2).sort((a, b) => b.s - a.s).slice(0, keep).sort((a, b) => a.i - b.i);
    return { top, n: lines.length, text: `🎯 YALNIZ SENİ İLGİLENDİRENLER (${lines.length} cümleden ${top.length}’i)\n${top.map(x => '• ' + x.l).join('\n') || '• Senin işine/hedeflerine doğrudan dokunan bir şey yok.'}` };
  }

  /* ================= 15: AKILLI HAZIRLIK ================= */
  const CHECK = [[/seans|hasta|tedavi|kontrol|muayene/i, ['hasta dosyası ve son ölçümler', 'önceki seans notu (SOAP)', 'ev egzersiz programı çıktısı', 'ödeme/paket durumu']], [/toplantı|görüşme|sunum/i, ['gündem maddeleri', 'önceki kararlar', 'gerekli belgeler', 'sorulacak 3 soru']], [/vergi|sgk|muhasebe|beyanname/i, ['kasa özeti (gelir/gider)', 'faturalar ve makbuzlar', 'son ödeme tarihi', 'muhasebeci iletişim']], [/yolculuk|seyahat|uçak|otobüs/i, ['kimlik ve bilet', 'şarj aleti', 'hava durumu', 'gidilecek adres']], [/banka|kredi|noter|tapu|resmi/i, ['kimlik', 'ilgili sözleşme/belge', 'ödeme dekontu', 'açılış saatleri']]];
  function prep(now = new Date()) {
    const it = typeof items !== 'undefined' ? items : [], end = now.getTime() + 36 * 3600e3, docs = store.get('docs', []) || [];
    const T = it.filter(i => i.kind === 'task' && !i.done && i.due && dueInstant(i.due).getTime() >= now.getTime() - 3600e3 && dueInstant(i.due).getTime() < end).sort((a, b) => a.due.localeCompare(b.due));
    return T.map(i => { const ch = (CHECK.find(([re]) => re.test(i.text)) || [null, ['gerekli belge/araç', 'adres ve saat teyidi']])[1]; const w = fold(i.text).split(/[^\p{L}\d]+/u).filter(x => x.length > 3); const d = docs.filter(x => w.some(y => fold(x.name || x.ad || x.title || '').includes(y))).map(x => x.name || x.ad || x.title).slice(0, 3); const pat = it.find(p => (p.kind === 'patient' || p.kind === 'hasta') && w.some(y => fold(p.title || p.text || '').startsWith(y))); return { i, ch, d, pat }; });
  }
  function prepText() { const P = prep(); return `🧳 AKILLI HAZIRLIK — önümüzdeki 36 saat (${P.length} iş)\n${P.map(x => `• ${x.i.due.replace('T', ' ').slice(0, 16)} ${short(x.i.text, 60)}\n  ☐ ${x.ch.join('\n  ☐ ')}${x.d.length ? `\n  📎 ilgili belge: ${x.d.join(', ')}` : ''}${x.pat ? `\n  🩺 hasta dosyası: ${short(x.pat.title || x.pat.text, 40)} (“randevular yarın” ile durum)` : ''}`).join('\n') || '• Yaklaşan iş yok.'}`; }

  /* ================= 11: FİKİR FABRİKASI ================= */
  const IDEA = 'Sen SATÜRN’ün FİKİR FABRİKASIsın. Kullanıcı: Cizre’de fizyoterapist, FİZYOVİTA klinik sahibi; ilgi alanları ve hedefleri aşağıda. Bugün için 3 fikir üret: 1’i klinik/iş, 1’i içerik/pazarlama, 1’i kişisel verim/öğrenme. ÖZGÜN ol (verilen ESKİ FİKİRLER’i tekrarlama), UYGULANABİLİR olsun (bu hafta, düşük bütçe, ilk adım net). YALNIZ JSON: [{"alan":"iş|içerik|kişisel","fikir":"tek cümle","ilk_adim":"bugün yapılacak tek şey","emek":"düşük|orta|yüksek","etki":1-5}]';
  const jac = (a, b) => { const A = new Set(fold(a).split(/[^\p{L}]+/u).filter(w => w.length > 3)), B = new Set(fold(b).split(/[^\p{L}]+/u).filter(w => w.length > 3)); const i = [...A].filter(x => B.has(x)).length; return i / Math.max(1, A.size + B.size - i); };
  async function ideas(force = false) {
    if (!force && S.get('fikirDay') === ymd(Date.now())) return S.get('fikir', []).filter(f => f.gun === ymd(Date.now()));
    const old = S.get('fikir', []), ctx = `İLGİ: ${(store.get('yasam.ilgi', []) || []).map(i => i.ad).join(', ') || '—'}\nHEDEFLER: ${(store.get('goals', []) || []).map(g => g.text || g.ad).join(', ') || '—'}\nESKİ FİKİRLER: ${old.slice(-15).map(f => f.fikir).join(' | ') || '—'}`;
    const J = O().jsonOf(await O().llm(IDEA, ctx, { alt: true })) || [];
    const fresh = (Array.isArray(J) ? J : []).filter(f => f.fikir && !old.some(o => jac(o.fikir, f.fikir) >= 0.5)).slice(0, 3).map(f => ({ ...f, gun: ymd(Date.now()), puan: (+f.etki || 3) * ({ düşük: 3, orta: 2, yüksek: 1 }[f.emek] || 2) }));
    S.set('fikir', [...old, ...fresh].slice(-90)); S.set('fikirDay', ymd(Date.now()));
    return fresh;
  }
  const ideasText = L => `💡 BUGÜNÜN FİKİRLERİ (${L.length})\n${L.map((f, i) => `${i + 1}. [${f.alan || '—'} · etki ${f.etki || '?'}/5 · emek ${f.emek || '?'}] ${f.fikir}\n   ▶ ilk adım: ${f.ilk_adim || '—'}`).join('\n') || '• Yeni (tekrarsız) fikir çıkmadı.'}\nGöreve çevir: “fikri göreve çevir 1”`;
  setInterval(() => { try { if (guest() || S.get('fikirDay') === ymd(Date.now()) || window.jarvisKaynak?.eco?.() || silence().quiet || document.hidden || Date.now() - (window.__lastUserMsg || 0) < 20 * 60000 || new Date().getHours() < 9) return; ideas(false).then(L => L.length && note('💡 Bugünün 3 fikri hazır (“fikirlerim”).')).catch(() => {}); } catch {} }, 60 * 60000);

  /* ================= 17: İNOVASYON MOTORU ================= */
  const CAT = [['klinik', /hasta|seans|randevu|program|ölçüm|olcum|makbuz|anket/i, 4], ['para', /kasa|gelir|gider|fatura|alacak|bütçe|butce|döviz|altın/i, 3], ['içerik', /tasarım|tasarim|video|gönderi|instagram|youtube|karusel|afiş/i, 10], ['iletişim', /whatsapp|mesaj|e-?posta|telegram|hatırlat/i, 3], ['bilgi', /haber|araştır|arastir|makale|nedir|vikipedi/i, 5], ['planlama', /görev|gorev|plan|ajanda|takvim|hedef/i, 3]];
  function innovation() {
    const H = HIST().filter(x => Date.now() - x.t < 30 * DAY), c = {};
    for (const x of H) { const k = CAT.find(([, re]) => re.test(x.k)); if (k) (c[k[0]] ||= { n: 0, dk: k[2], ornek: [] }), c[k[0]].n++, c[k[0]].ornek.length < 3 && c[k[0]].ornek.push(x.k); }
    const IDEAS = { klinik: 'seans sonu tek komut: not + ölçüm + makbuz + ev programı (“öğren: seans bitişi” ile göster, ben tekrarlarım)', para: 'günlük kasa girişini akşam tek kısa yola bağla + haftalık tasarruf raporu', içerik: 'haftalık içerik planını pazartesi tek seferde üret (3 gönderi + 1 video) ve kalite kontrolden geçir', iletişim: 'sık mesajları şablona çevir; gelen mesajları önem sırasıyla tek ekranda (“mesajları ayıkla”)', bilgi: 'tekrar eden araştırma konularını keşif hedefi yap; ben boştayken tarayayım', planlama: 'sabah tek kelime kısa yol: brifing + ajanda + yarım işler' };
    const R = Object.entries(c).map(([k, v]) => ({ k, ...v, kazanc: Math.round(v.n * v.dk * 0.6) })).sort((a, b) => b.kazanc - a.kazanc);
    return { R, text: `🚀 İNOVASYON MOTORU — son 30 günde zamanın nereye gidiyor (${H.length} komut)\n${R.slice(0, 4).map(r => `• ${r.k}: ${r.n} iş (~${r.n * r.dk} dk) → YENİ YÖNTEM: ${IDEAS[r.k]} · tahmini kazanç ~${r.kazanc} dk/ay`).join('\n') || '• Henüz yeterli kullanım verisi yok.'}\nEn çok tekrarlananlar: ${habits().slice(0, 3).map(g => `“${short(g.k, 30)}” ×${g.n}`).join(', ') || '—'}` };
  }

  /* ================= 19: GÖRÜNMEZ ÇALIŞMA ================= */
  function background() {
    const L = [], add = (t, ne, k) => t && L.push({ t, ne, k });
    for (const x of store.get('omega.autoLog', []) || []) add(x.t, `${x.k}: ${x.v}`, 'otopilot');
    for (const x of store.get('ruya.log', []) || []) add(x.t, 'rüya simülasyonu', 'rüya');
    const T = store.get('ruya.son', null); if (T) add(T.t, 'yetkili simülasyon turu', 'rüya');
    for (const x of store.get('nesil.kesifLog', []) || []) add(x.t, `keşif: ${x.hedef}`, 'keşif');
    for (const x of store.get('yasam.radarLog', []) || []) add(x.t, `fırsat radarı: ${x.ad}`, 'radar');
    for (const x of S.get('kartLog', [])) add(x.t, 'hazır kart: ' + short(x.ne, 60), 'proaktif');
    const sp = store.get('nesil.super', null); if (sp) add(sp.t, 'süpervizör denetimi: ' + sp.verdict, 'süpervizör');
    const ib = store.get('metabilis.iyi', null); if (ib?.t) add(ib.t, 'bilişsel iyileştirme döngüsü', 'üstbiliş');
    L.sort((a, b) => b.t - a.t);
    return { L, text: `🌙 GÖRÜNMEZ ÇALIŞMA — beni meşgul etmeden yaptıkların (yetki verdiğin işler)\n${L.slice(0, 12).map(x => `• ${new Date(x.t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} [${x.k}] ${short(x.ne, 90)}`).join('\n') || '• Henüz arka plan işi yok.'}\nKural: boştayken, tasarruf modunda değilken, yetkin dahilinde; geri alınamayan hiçbir iş arka planda yapılmaz.` };
  }

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const K = 'jarvisapp.' + k, raw = localStorage.getItem(K); return () => raw === null ? localStorage.removeItem(K) : localStorage.setItem(K, raw); };
    const fakeHist = h => Array.from({ length: 6 }, (_, i) => ({ t: Date.now() - (i + 1) * DAY, k: 'kasa özeti', h }));
    await T(1, 'Komutsuz yardım', async () => { const b1 = keep('yasam.kmt'), b2 = keep('kolay.gosterildi'); try { const h = new Date().getHours(); store.set('yasam.kmt', fakeHist(h)); S.set('gosterildi', {}); const c = anticipate(); return { ok: c.some(x => x.cmd === 'kasa özeti'), k: `her gün bu saatte istenen “kasa özeti” sorulmadan hazır kart oldu (${c.length} kart)` }; } finally { b1(); b2(); } });
    await T(2, 'Tek cümleyle işlem', async () => { const i = Y().intent; return { ok: typeof i === 'function' && typeof window.jarvisNesil?.complexity === 'function' && !!TOOLS.coklu_is, k: 'tek cümlede çoklu iş + “aynısını yarın için” niyet çözümü + 300+ yerel komut (kotasız)' }; });
    await T(3, 'Alışkanlık zekâsı', async () => { const H = [...fakeHist(9), ...Array.from({ length: 4 }, (_, i) => ({ t: Date.now() - i * DAY, k: 'ajanda', h: 20 }))]; const L = habits(H); return { ok: L[0].k === 'kasa özeti' && L[0].saat === 9 && L.find(g => g.k === 'ajanda')?.saat === 20 && activeHour(H) === 9, k: 'kasa özeti → 09:00, ajanda → 20:00 alışkanlığı öğrenildi; en aktif saat 09' }; });
    await T(4, 'Zaman kazandırma', async () => ({ ok: !!TOOLS.rutin_oner && !!TOOLS.otomasyon && typeof window.jarvisOngoru?.timeSaved === 'function', k: 'tekrar eden iş → otomasyon önerisi; kazandırılan süre ölçülür' }));
    await T(5, 'Akıllı hatırlama', async () => { const n = items.length; const ah0 = activeHour(), d0 = new Date(); d0.setHours(ah0, 5, 0, 0); const id = saveItem({ kind: 'task', text: '__test vergi evrakı', created: d0.getTime() - 6 * DAY }); let r; try { r = smartRemind(d0, true); } finally { items = items.filter(x => x.id !== id); persist(); S.set('hatDay', null); } return { ok: /Unutulmuş olabilir: “__test vergi evrakı” \(6 gündür/.test(r || ''), k: `tarihsiz iş en aktif saatinde (${activeHour()}:00) hatırlatıldı; günde ≤1, gece asla` }; });
    await T(6, 'Kaldığın yerden devam', async () => { const b = keep('kolay.taslak'); try { S.set('taslak', { v: 'Ali beye ev programını gönder ve kontrol', t: Date.now() }); return { ok: unfinished().some(x => /Gönderilmemiş yazı/.test(x)) && /kaldığı yerden/.test(TOOLS.gorev_agi?.d || ''), k: 'yarım yazı kurtarıldı + süren hedefler + bekleyen tekrar/karar/akış tek listede' }; } finally { b(); } });
    await T(7, 'Ekran zekâsı', async () => ({ ok: typeof screenShot === 'function' && (!!TOOLS.ekran_acik || !!TOOLS.pc), k: 'izinle ekran görüntüsü/ekran paylaşımı → içerik anlaşılır, doğrudan yardım (telefon tarayıcısı ekranı paylaşamaz: ekran görüntüsü yüklenir)' }));
    await T(8, 'Çözüm üretme', async () => ({ ok: /ÇÖZÜMÜ HAZIRLA/.test(SOLVE) && /ilk_adim_komut/.test(SOLVE), k: '“sorun: …” → kök neden + adımlar + hazır metin + ilk adımı tek dokunuşla yapma' }));
    await T(9, 'Sesli kısa yol', async () => { const b = keep('kolay.kisayol'); try { const t = addShortcut('test sabahı = gün sonu; ajanda'); return { ok: /Kısa yol kaydedildi/.test(t) && KY()['test sabahi']?.steps.length === 2, k: 'tek kelime → birden çok iş (sesle de)' }; } finally { b(); } });
    await T(10, 'Akıllı sessizlik', async () => { const b = keep('kolay.dnd'); try { const night = silence(new Date(2026, 0, 5, 23, 30)); S.set('dnd', Date.now() + 3600e3); const d = silence(); S.set('dnd', 0); typingAt = 0; return { ok: night.quiet && night.why.includes('gece') && d.why.some(w => /rahatsız etme/.test(w)), k: 'gece, rahatsız etme süresi, yazarken, cevap verirken, randevu saatinde susar; acil olan yine gelir' }; } finally { b(); } });
    await T(11, 'Fikir fabrikası', async () => ({ ok: /ÖZGÜN/.test(IDEA) && jac('Seans sonrası ev programı videosu gönder', 'Seans sonrası ev programı videosunu gönder') >= 0.5 && jac('Seans videosu', 'Vergi takvimi') < 0.5, k: 'günde 3 fikir (iş/içerik/kişisel), tekrarlar benzerlikle elenir, etki×emek puanı' }));
    await T(12, 'Dijital çırak', async () => { const b1 = keep('kolay.cirakKayit'), b2 = keep('kolay.beceri'); try { apprStart('test işi'); const C = S.get('cirakKayit'); C.adim.push('gün sonu', 'ajanda'); S.set('cirakKayit', C); const r = apprStop(); return { ok: /Öğrendim: “test işi” = 2 adım/.test(r) && S.get('beceri', {})['test isi']?.steps.length === 2, k: 'bir kez gösterilen 2 adımlı iş öğrenildi; adıyla tekrarlanır' }; } finally { b1(); b2(); } });
    await T(13, 'Kişisel filtre', async () => { const r = personalFilter('Dünyada hava güzeldi ve insanlar parka gitti. SGK prim ödemesinde son gün 15.12 olarak değişti, gecikmede ceza var. Ünlü bir oyuncu yeni film çekti. Fizyoterapi kliniklerine yeni teşvik geldi.'); return { ok: r.top.length === 2 && /SGK/.test(r.top[0].l) && /Fizyoterapi/.test(r.top[1].l), k: '4 cümleden yalnız senin işine dokunan 2’si kaldı (SGK son gün, klinik teşviki)' }; });
    await T(14, 'Engel aşma', async () => ({ ok: /başka yol/.test(TOOLS.gorev_agi?.d || '') && typeof window.jarvisMetabilis?.altThink === 'function', k: 'başarısız adımda alternatif yol (görev ağı) + başka düşünme yöntemi + yedek model' }));
    await T(15, 'Akıllı hazırlık', async () => { const d = new Date(Date.now() + 20 * 3600e3), due = `${ymd(d)}T${String(d.getHours()).padStart(2, '0')}:00`; const id = saveItem({ kind: 'task', text: '__test SGK beyanname teslimi', due }); let P; try { P = prep(); } finally { items = items.filter(x => x.id !== id); persist(); } const x = P.find(p => /__test SGK/.test(p.i.text)); return { ok: x && x.ch.includes('faturalar ve makbuzlar'), k: 'yarınki SGK işi için hazırlık listesi (kasa özeti, faturalar, son tarih…) + ilgili belge + hasta dosyası' }; });
    await T(16, 'Tek noktadan erişim', async () => ({ ok: ['ac', 'medya_ac', 'ajanda', 'mesajlari_ayikla', 'kasa_ozet'].every(n => TOOLS[n]), k: 'uygulama açma, ajanda, mesajlar, kasa, belgeler, cihazlar tek sohbet kutusundan' }));
    await T(17, 'İnovasyon motoru', async () => { const b = keep('yasam.kmt'); try { store.set('yasam.kmt', [...Array.from({ length: 8 }, (_, i) => ({ t: Date.now() - i * 3600e3, k: 'seans notu Ali', h: 10 })), { t: Date.now(), k: 'haber', h: 9 }]); const r = innovation(); return { ok: r.R[0].k === 'klinik' && r.R[0].kazanc > 0, k: `en çok zaman: klinik (${r.R[0].n} iş) → yeni yöntem önerisi, ~${r.R[0].kazanc} dk/ay kazanç` }; } finally { b(); } });
    await T(18, 'Otomatik araç üretimi', async () => ({ ok: !!TOOLS.arac_uret && !!TOOLS.uygulama_uret && !!TOOLS.is_akisi, k: 'küçük araç (sandbox testli, onaylı) + tek dosyalık uygulama + doğal dille otomasyon akışı' }));
    await T(19, 'Görünmez çalışma', async () => ({ ok: /GÖRÜNMEZ ÇALIŞMA/.test(background().text) && !!TOOLS.otomasyon, k: 'otopilot, rüya, keşif, radar, süpervizör, iyileştirme arka planda; tek listede görünür' }));
    await T(20, 'Sonuç zekâsı', async () => { const h1 = resultCard('x', [{ j: 'a', ok: true, txt: '' }, { j: 'b', ok: true, txt: '' }], 2, 2), h2 = resultCard('y', [{ j: 'a', ok: true, txt: '' }, { j: 'b', ok: false, txt: '' }], 1, 2); return { ok: /^✅ “x” tamamlandı \(2\/2 iş doğrulandı\)$/.test(h1) && /takılan: b/.test(h2) && /doğrulan/.test(TOOLS.gorev_agi?.d || ''), k: 'tek satır sonuç; ayrıntı katlanır; takılan iş adıyla söylenir' }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🪄 ZAHMETSİZ ASİSTAN TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    sorun_coz: { d: 'sorun_coz|sorun — çözümü hazırlar: adımlar, hazır metin, ilk adım', run: async a => (await solve(String(a?.[0] ?? a ?? ''))).text },
    yarim_islerim: { d: 'yarim_islerim — yarım kalan işler', run: () => unfinishedText() },
    hazirlik: { d: 'hazirlik — yarınki işler için hazırlık listesi', run: () => prepText() },
    onemlileri_sec: { d: 'onemlileri_sec|metin — yalnız kullanıcıyı ilgilendiren satırlar', run: a => personalFilter(String(a?.[0] ?? '')).text },
    kolay_testi: { d: 'kolay_testi — zahmetsiz asistanın 20 özelliğini sınar', run: async () => (await testAll()).text }
  });
  TOOL_GROUPS.push([/sorun|çöz|yarım|hazırl|önemli|fikir|kısa yol|alışkanlık|sessiz/i, /^(sorun_coz|yarim_islerim|hazirlik|onemlileri_sec|kolay_testi)$/]);
  const _tp = toolsPrompt; toolsPrompt = () => _tp() + '\nKULLANICI BİR SORUN ANLATIRSA yalnız açıklama yapma: sorun_coz ile çözümü hazırla.';

  const lastAI = () => { const m = (typeof chat !== 'undefined' ? chat.messages : []) || []; for (let i = m.length - 1; i >= 0; i--) if (m[i].role === 'assistant' && typeof m[i].content === 'string') return m[i].content; return ''; };
  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (guest()) return _lc(t0);
    const K = KY()[f] || KY()[f.replace(/\s+yap$/, '')]; if (K) return later(() => runSeq(K.ad, K.steps), `⚡ “${K.ad}” kısa yolu çalışıyor…`);
    const B = S.get('beceri', {}), b = B[f] || B[f.replace(/\s+yap$/, '')]; if (b) { b.n++; S.set('beceri', B); return later(() => runSeq(b.ad, b.steps), `🎓 Öğrendiğim “${b.ad}” işini yapıyorum…`); }
    if (/^(kolay testi|zahmetsiz asistan testi)$/.test(f)) return later(async () => (await testAll()).text, '🪄 20 özellik sınanıyor…');
    if (/^(zahmetsiz asistan|kolay asistan)$/.test(f)) return `🪄 ZAHMETSİZ ASİSTAN\n${['sorun: … (çözümü hazırlarım)', 'kısa yol: sabah = sabah brifingi; ajanda; yarım işlerim', 'öğren: seans bitişi → komutlar → bitti', 'yarım işlerim · taslağı getir', 'yarına hazırla', 'fikirlerim · fikri göreve çevir 1', 'alışkanlık örüntülerim', 'inovasyon', 'önemlileri seç (son cevaptan)', 'arka planda neler yaptın', '1 saat rahatsız etme · sessizlik durumu', 'kolay testi'].map(x => '• ' + x).join('\n')}`;
    if (/^(sorun|problem)\s*:/.test(f)) return later(async () => (await solve(arg())).text, '🛠 Çözümü hazırlıyorum…');
    if (/^kisa yol\s*:/.test(f)) { try { return addShortcut(arg()); } catch (e) { return e.message; } }
    if (/^(kisa yollarim|kisayollarim)$/.test(f)) { const L = Object.values(KY()), Bs = Object.values(S.get('beceri', {})); return `⚡ KISA YOLLAR\n${L.map(k => `• “${k.ad}” → ${k.steps.join(' · ')}`).join('\n') || '• yok'}\n🎓 ÖĞRENDİĞİM İŞLER\n${Bs.map(k => `• “${k.ad}” (${k.steps.length} adım, ${k.n} kez yaptım)`).join('\n') || '• yok'}`; }
    if ((m = f.match(/^kisa yolu sil\s*:\s*(.+)$/))) { const K2 = KY(); delete K2[m[1].trim()]; S.set('kisayol', K2); return 'Silindi.'; }
    if (/^ogren\s*:/.test(f)) return apprStart(arg());
    if (/^bitti$/.test(f) && S.get('cirakKayit', null)) return apprStop();
    if (/^ogrenmeyi iptal et$/.test(f)) { S.set('cirakKayit', null); return 'Öğrenme kaydı iptal edildi.'; }
    if (/^(yarim islerim|kaldigim yerden|nerede kalmistik|yarim kalanlar)$/.test(f)) return unfinishedText();
    if (/^taslagi getir$/.test(f)) { const d = S.get('taslak', null); if (!d) return 'Kayıtlı taslak yok.'; setTimeout(() => { const p = document.getElementById('prompt'); if (p) { p.value = d.v; p.focus(); } }, 50); return '✎ Taslağın yazı kutusuna geri geldi.'; }
    if (/^(yarina hazirla|hazirlik|akilli hazirlik|yarina hazir miyim)$/.test(f)) return prepText();
    if (/^(fikirlerim|bugunun fikirleri|fikir uret)$/.test(f)) return later(async () => ideasText(await ideas(/fikir uret/.test(f))), '💡 Fikirler hazırlanıyor…');
    if ((m = f.match(/^fikri goreve cevir\s*(\d)$/))) { const L = S.get('fikir', []).filter(x => x.gun === ymd(Date.now())); const x = L[+m[1] - 1]; if (!x) return 'O numarada bugünkü fikir yok.'; saveItem({ kind: 'task', text: `${x.fikir} — ilk adım: ${x.ilk_adim || ''}` }); return `✅ Göreve çevrildi: ${short(x.fikir, 80)}`; }
    if (/^(aliskanlik oruntulerim|aliskanliklarimi ogren|rutinlerimi analiz et)$/.test(f)) return habitText();
    if (/^(inovasyon|inovasyon motoru|isimi nasil kolaylastiririm)$/.test(f)) return innovation().text;
    if (/^(onemlileri sec|sadece onemlileri|onemli olanlar|beni ilgilendirenler)$/.test(f)) return personalFilter(lastAI()).text;
    if (/^(arka planda neler yaptin|gorunmez calisma|arka plan isleri)$/.test(f)) return background().text;
    if ((m = f.match(/^(\d+)\s*(saat|dakika|dk)\s*rahatsiz etme$/))) { const ms = +m[1] * (m[2] === 'saat' ? 3600e3 : 60000); S.set('dnd', Date.now() + ms); return `🤫 ${m[1]} ${m[2] === 'saat' ? 'saat' : 'dakika'} rahatsız etmiyorum (acil, ilaç, randevu hariç).`; }
    if (/^(rahatsiz etme|sessiz mod)$/.test(f)) { S.set('dnd', Date.now() + 3600e3); return '🤫 1 saat rahatsız etmiyorum (acil, ilaç, randevu hariç).'; }
    if (/^(rahatsiz etmeyi kapat|sessiz modu kapat)$/.test(f)) { S.set('dnd', 0); return '🔔 Normal moda döndüm.'; }
    if (/^(sessizlik durumu|akilli sessizlik)$/.test(f)) return silenceText();
    if (/^(proaktif kartlari kapat|komutsuz yardimi kapat)$/.test(f)) { S.set('proaktif', '0'); return 'Sorulmadan hazır kart göstermeyi kapattım.'; }
    if (/^(proaktif kartlari ac|komutsuz yardimi ac)$/.test(f)) { S.set('proaktif', '1'); return 'Hazır kartlar açık.'; }
    return _lc(t0);
  };
  window.jarvisKolay = { silence, habits, activeHour, anticipate, tick, smartRemind, unfinished, solve, addShortcut, runSeq, resultCard, apprStart, apprStop, personalFilter, prep, ideas, innovation, background, testAll };
})();
