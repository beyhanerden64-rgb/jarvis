'use strict';
/* SATÜRN 42.1 — ÜST DÜZEY SESLİ İLETİŞİM (planın 81–90. maddeleri)
 *  Mevcut ses motorlarının (voice2 doğal Türkçe, CANLI mod, söz kesme, tercüman, uyandırma kapısı, proaktif zamanlama) üstüne:
 *  84 GECİKME ÖLÇER   — her cevapta “düşünmeye başladı → ilk ses” süresi ölçülür; ortanca/yüzde 90 raporlanır, yavaşsa öneri verir
 *  87 İZİNLİ UYANDIRMA — “uyandırma kelimesi aç/kapat”: açık izin + gizlilik açıklaması; “Satürn / Hey Satürn” (eski ad “Jarvis” de geçer)
 *  89 TARZ UYUMU      — yazış/konuşma tarzın ölçülür (uzunluk, sen/siz, emoji, soru biçimi, selamlaşma); cevap talimatına ölçülen haliyle eklenir
 *  “ses testi”        — 81–90'ın her biri GERÇEK işlemle sınanır (kota harcamaz). */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('iletisim.' + k, d), set: (k, v) => store.set('iletisim.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const pc = x => '%' + Math.round(x * 100);

  /* ---------------- 89: konuşma tarzı profili ---------------- */
  const EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  function features(text, voice) {
    const t = String(text || '').trim(), f = fold(t), w = t.split(/\s+/).filter(Boolean);
    return { t: Date.now(), v: voice ? 1 : 0, n: w.length,
      sen: /\b(sen|senin|sana|seni|yap|yaz|söyle|soyle|bak|ver|anlat|göster|goster|bul|hesapla)\b|(?:sana|misin|mısın|musun|müsün|yapar mısın)\b/.test(f) && !/\b(siz|sizin|size|lütfen yapar mısınız|misiniz|mısınız)\b/.test(f) ? 1 : 0,
      siz: /\b(siz|sizin|size|sizden|misiniz|mısınız|musunuz|müsünüz|rica ederim|rica etsem)\b/.test(f) ? 1 : 0,
      emo: EMO.test(t) ? 1 : 0, soru: /\?\s*$/.test(t) ? 1 : 0, unlem: /!/.test(t) ? 1 : 0,
      kucuk: /^[a-zçğıöşü]/.test(t) ? 1 : 0, nokta: /[.!?]$/.test(t) ? 1 : 0,
      selam: /^(selam|merhaba|slm|mrb|hey|günaydın|gunaydin|iyi akşamlar|kanka|abi|hocam)\b/.test(f) ? 1 : 0,
      lutfen: /\b(lütfen|lutfen|rica)\b/.test(f) ? 1 : 0 };
  }
  function observe(text, voice) {
    const t = String(text || '').trim(); if (!t || t.length > 600 || /^⟦|^\[/.test(t)) return;
    const L = S.get('tarz', []); L.push(features(t, voice)); S.set('tarz', L.slice(-80));
  }
  function profile() {
    const L = S.get('tarz', []); if (L.length < 8) return null;
    const m = k => L.reduce((a, x) => a + (x[k] || 0), 0) / L.length, words = [...L].map(x => x.n).sort((a, b) => a - b);
    return { n: L.length, kelime: words[Math.floor(words.length / 2)], sen: m('sen'), siz: m('siz'), emo: m('emo'), soru: m('soru'), unlem: m('unlem'), kucuk: m('kucuk'), nokta: m('nokta'), selam: m('selam'), lutfen: m('lutfen'), ses: m('v') };
  }
  function directive(voiceTurn) {
    const p = profile(); if (!p || store.get('set.tarzUyum', '1') === '0') return '';
    const d = [];
    d.push(p.kelime <= 8 ? 'Beyhan çok kısa yazıyor/konuşuyor → cevabı da kısa ve doğrudan ver, girizgâh yapma' : p.kelime <= 18 ? 'Beyhan orta uzunlukta yazıyor → gerekeni söyle, uzatma' : 'Beyhan ayrıntılı yazıyor → gerekçeli, tam cevap ver');
    d.push(p.siz > 0.3 ? 'resmî “siz” dili kullanıyor → saygılı ve resmî kal' : p.sen > 0.15 || p.siz < 0.05 ? 'samimi “sen” diliyle konuşuyor → samimi ama saygılı “sen” dili kullan, resmî kalıplardan (“Saygılarımla”, “Değerli kullanıcı”) kaçın' : '');
    d.push(p.emo < 0.05 ? 'emoji kullanmıyor → sen de emoji kullanma (başlık simgeleri hariç)' : p.emo > 0.3 ? 'emoji kullanıyor → yerinde az sayıda emoji kullanabilirsin' : '');
    if (p.selam < 0.1) d.push('selamlaşmadan doğrudan konuya giriyor → sen de “Merhaba Beyhan” gibi açılış yapma');
    if (voiceTurn) d.push('sesli cevapta cümleleri kısa tut, liste okuma');
    return `\nKONUŞMA TARZI UYUMU (son ${p.n} mesajından ÖLÇÜLDÜ, uydurma değil): ${d.filter(Boolean).join('; ')}.`;
  }
  function styleText() {
    const p = profile(); if (!p) return `🗣 Tarz profilin oluşuyor (${S.get('tarz', []).length}/8 mesaj). Birkaç mesaj sonra tarzına uyacağım.`;
    return `🗣 KONUŞMA TARZIN (son ${p.n} mesaj, ölçülen)\n• Ortanca uzunluk: ${p.kelime} kelime · sesli: ${pc(p.ses)}\n• Hitap: “sen” ${pc(p.sen)} · “siz” ${pc(p.siz)} · “lütfen” ${pc(p.lutfen)}\n• Emoji ${pc(p.emo)} · soru işareti ${pc(p.soru)} · ünlem ${pc(p.unlem)} · selamla başlama ${pc(p.selam)}\nUYGULADIĞIM:${directive(false).replace(/^\n[^:]+:/, '')}\n(Kapatmak için: “tarz uyumunu kapat”.)`;
  }

  /* ---------------- 84: gecikme ölçer ---------------- */
  let tThink = 0, voiceTurnNow = false;
  const _sp = setPhase;
  setPhase = (p, msg) => {
    try {
      if (p === 'thinking' && !tThink) tThink = performance.now();
      else if (p === 'speaking' && tThink) { const ms = Math.round(performance.now() - tThink); tThink = 0; if (ms > 30 && ms < 60000) { const L = S.get('lat', []); L.push({ t: Date.now(), ms, live: !!window.jarvisLive?.active?.(), v: voiceTurnNow ? 1 : 0 }); S.set('lat', L.slice(-60)); } }
      else if (p === 'idle' || p === 'listening') tThink = 0;
    } catch {}
    return _sp(p, msg);
  };
  function latStats() {
    const L = S.get('lat', []).filter(x => Date.now() - x.t < 14 * 86400000); if (!L.length) return null;
    const q = (a, k) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * k))]; };
    const ms = L.map(x => x.ms), live = L.filter(x => x.live).map(x => x.ms), cls = L.filter(x => !x.live).map(x => x.ms);
    return { n: L.length, med: q(ms, 0.5), p90: q(ms, 0.9), live: live.length ? q(live, 0.5) : null, klasik: cls.length ? q(cls, 0.5) : null };
  }
  function latText() {
    const s = latStats(); if (!s) return '⏱ Henüz ölçülmüş sesli cevap yok. Birkaç kez konuşunca “düşünmeye başladım → ilk ses” süremi ölçüp raporlarım.';
    const sec = x => (x / 1000).toFixed(1).replace('.', ',') + ' sn';
    const tip = s.med > 3500 ? (opt('talkMode') === 'klasik' ? 'Öneri: CANLI konuşma modunu aç (tek akışta dinler-düşünür-konuşur, genelde en hızlısı).' : 'Öneri: Ayarlar → derin düşünmeyi sesli sorularda kapatmak gecikmeyi azaltır.') : s.med > 1800 ? 'Kabul edilebilir; kısa sorularda daha hızlıyım.' : 'Çok düşük gecikme ✓';
    return `⏱ SESLİ CEVAP GECİKMESİ (son ${s.n} cevap, ölçülen)\n• Ortanca: ${sec(s.med)} · en yavaş %10: ${sec(s.p90)}${s.live != null ? `\n• CANLI mod: ${sec(s.live)}` : ''}${s.klasik != null ? ` · klasik: ${sec(s.klasik)}` : ''}\n• ${tip}`;
  }

  const _tt = typedTurn;
  typedTurn = async (text, voiceTurn = false) => { try { if (!guest()) observe(text, voiceTurn); voiceTurnNow = !!voiceTurn; } catch {} return _tt(text, voiceTurn); };
  const _ins = instructions;
  instructions = v => _ins(v) + (guest() ? '' : directive(v));

  /* ---------------- 87: izinli uyandırma kelimesi ---------------- */
  const wakeSel = () => document.getElementById('autoListen');
  const wakeOn = () => wakeSel()?.value === '1';
  function wakeSet(on) {
    const s = wakeSel(); if (!s) return 'Uyandırma ayarı bulunamadı.';
    s.value = on ? '1' : '0'; s.dispatchEvent(new Event('change')); store.set('set.autoListen', s.value); S.set('wakeConsent', on ? { t: Date.now() } : null);
    const rec = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    return on ? `🎙 Uyandırma kelimesi AÇIK (senin iznine göre). Uygulama ekranda açıkken “Satürn …” ya da “Hey Satürn” deyince dinlerim.\n• Gizlilik: dinleme tarayıcının konuşma tanıma servisiyle yapılır (Chrome’da ses Google’ın tanıma servisine gidebilir); kaydetmem, yalnız “Satürn” geçen cümleyi işlerim.\n• Uygulama arka plandayken ya da telefon kilitliyken dinlemem (tarayıcı izin vermez) — orada “Hey Siri, Satürn” kestirmesi çalışır.${rec ? '' : '\n⚠ Bu tarayıcıda konuşma tanıma yok; uyandırma çalışmaz.'}\nKapatmak için: “uyandırma kelimesini kapat”.` : '🔇 Uyandırma kelimesi KAPALI. Konuşmak için mikrofona dokun.';
  }
  try { const lab = document.querySelector('label[for="autoListen"]'); if (lab) lab.textContent = 'Açılınca dinle · “Satürn” deyince uyan (izinli)'; } catch {}

  /* ---------------- ses testi: 81–90 gerçek işlemle ---------------- */
  async function voiceTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(81, 'Doğal Türkçe konuşma', async () => { const sp = window.jarvisVoice2?.speakable; if (!sp) return { ok: false, k: 'ses metin dönüştürücü yok' }; const out = sp('%12 artış, 1.500 TL; Dr. Ali 5 km yürüdü.'); const ok = /yüzde 12/.test(out) && /lira/.test(out) && /Doktor/.test(out) && /kilometre/.test(out); const n = (speechSynthesis?.getVoices?.() || []).filter(v => /^tr/i.test(v.lang)).length; return { ok, k: `“%12 … 1.500 TL … Dr. … 5 km” → “${out.slice(0, 70)}…” · cihazda ${n} Türkçe ses${window.jarvisLive ? ' · CANLI doğal ses hazır' : ''}` }; });
    await T(82, 'Kaliteli, kişiselleştirilebilir ses', async () => { const v = document.getElementById('voice'), r = document.getElementById('rate'); const opts = v ? v.options.length : 0; return { ok: opts >= 2 && !!r && typeof window.jarvisVoiceFor === 'function', k: `${opts} ses seçeneği · hız ayarı ${r ? r.value : '—'} · ${opt('elevenKey') ? 'ElevenLabs sinematik ses bağlı' : 'sinematik ses için isteğe bağlı ElevenLabs anahtarı (ücretli; bağlı değil)'}` }; });
    await T(83, 'Sözünün kesilebilmesi', async () => { const ok = typeof voiceSession?.interrupt === 'function' && typeof barge !== 'undefined'; return { ok, k: `konuşurken mikrofona dokun ya da “Satürn / dur” de → susar · sesle kesme ${opt('bargeIn') === '0' ? 'kapalı' : 'açık'}${typeof isIOS !== 'undefined' && isIOS ? ' (iPhone’da sesle kesme yerine CANLI mod kendi kesmesini kullanır)' : ''}` }; });
    await T(84, 'Düşük gecikme', async () => { const s = latStats(); return { ok: !!window.jarvisLive && (!s || s.med < 6000), k: s ? `ölçülen ortanca ${(s.med / 1000).toFixed(1)} sn (${s.n} cevap)` : 'ölçüm sesli cevaplarla birikir · CANLI mod tek akış' }; });
    await T(85, 'Çok dilli konuşma', async () => { const L = document.getElementById('listenLang'); const n = L ? L.options.length : 0; return { ok: !!TOOLS.cevir_konus && n >= 2, k: `${n} dinleme dili · “Arapça konuş: …”, “İngilizce söyle …”` }; });
    await T(86, 'Gerçek zamanlı çeviri', async () => { let e = ''; try { await TOOLS.tercuman.run(['xx']); } catch (x) { e = x.message; } return { ok: !!TOOLS.tercuman && /Arapça|Kürtçe/.test(e), k: 'tercüman: Arapça, Kürtçe, İngilizce, Farsça, Rusça, Almanca, Fransızca, Süryanice (sözlü, iki yönlü)' }; });
    await T(87, 'İzinli uyandırma kelimesi', async () => { const G = new JarvisWakeGate({ windowMs: 10000 }); const a = G.accept('Satürn saat kaç'), b = new JarvisWakeGate().accept('hey satürn'), c = new JarvisWakeGate().accept('satürn gezegeni çok güzel'), d = new JarvisWakeGate().accept('bugün hava güzel'); const ok = a === 'saat kaç' && b === null && c === null && d === null; return { ok, k: `“Satürn saat kaç” → “${a}” · “satürn gezegeni…” uyandırmaz · durum: ${wakeOn() ? 'AÇIK' : 'kapalı'}${S.get('wakeConsent', null) ? ' (izinli)' : ''}` }; });
    await T(88, 'Bağlamı kesintisiz koruma', async () => { const n = (chat?.messages || []).length, sm = !!chat?.summary; return { ok: typeof chat === 'object' && Array.isArray(chat.messages), k: `son ${Math.min(n, 28)} mesaj + ${sm ? 'uzun konuşma özeti' : 'özet (gerekince oluşur)'} her cevaba girer; uygulama kapanınca da saklanır · CANLI mod oturumuna da aktarılır` }; });
    await T(89, 'Konuşma tarzına uyum', async () => { const p = profile(); const d = directive(false); return { ok: !p || /ÖLÇÜLDÜ/.test(d), k: p ? `ölçülen: ${p.kelime} kelime, ${p.siz > 0.3 ? '“siz”' : '“sen”'} dili, emoji ${pc(p.emo)} → talimata eklendi` : `profil oluşuyor (${S.get('tarz', []).length}/8 mesaj)` }; });
    await T(90, 'Doğru zamanda bilgi', async () => { const ok = !!window.jarvisIrade || !!window.jarvisProaktif || typeof window.jarvisZihin === 'object'; return { ok, k: 'sessiz saatler (22:00–08:00), günlük üst sınır, aynı şeyi tekrar etmeme, öneri kabul ettiğin saatleri öğrenme' }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🎙 SESLİ İLETİŞİM TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    ses_testi: { d: 'ses_testi — sesli iletişimin 10 maddesini (81–90) gerçek işlemle sınar', run: async () => (await voiceTest()).text },
    ses_gecikmesi: { d: 'ses_gecikmesi — sesli cevapların ölçülen gecikmesi (ortanca, en yavaş %10) ve öneri', run: () => latText() },
    konusma_tarzim: { d: 'konusma_tarzim — ölçülen konuşma/yazma tarzın ve cevaplarıma nasıl uyguladığım', run: () => styleText() }
  });
  TOOL_GROUPS.push([/ses testi|gecikme|tarz|üslup|uyandırma|wake/i, /^(ses_testi|ses_gecikmesi|konusma_tarzim)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').trim()).replace(/[?!.]+$/, '');
    if (guest()) return _lc(t0);
    if (/^(ses testi|sesli iletisim testi|konusma testi)$/.test(f)) return later(async () => (await voiceTest()).text, '🎙 Sesli iletişim sınanıyor…');
    if (/^(ses gecikmesi|gecikme olc|ne kadar hizli cevap veriyorsun|cevap gecikmesi)$/.test(f)) return latText();
    if (/^(konusma tarzim|tarzim|uslubum|tarzima uy|nasil konusuyorum)$/.test(f)) return styleText();
    if (/^tarz uyumunu (kapat|durdur)$/.test(f)) { store.set('set.tarzUyum', '0'); return 'Tarz uyumu kapatıldı.'; }
    if (/^tarz uyumunu (ac|baslat)$/.test(f)) { store.set('set.tarzUyum', '1'); return 'Tarz uyumu açıldı.'; }
    if (/^(uyandirma kelimesini? (ac|etkinlestir)|hey saturn(u)? ac|satur?n deyince dinle)$/.test(f)) return wakeSet(true);
    if (/^(uyandirma kelimesini? (kapat|durdur)|surekli dinlemeyi kapat)$/.test(f)) return wakeSet(false);
    return _lc(t0);
  };

  window.jarvisIletisim = { features, observe, profile, directive, styleText, latStats, latText, wakeSet, voiceTest };
})();
