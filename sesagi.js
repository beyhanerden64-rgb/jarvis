'use strict';
/* SATÜRN 52.48 — KONUŞMA AĞI KARA KUTUSU + TAM TARAMA (mevcut ses hattı testinin ve ses trafiğinin ÜSTÜNE)
 *  Her konuşma turunun her halkası zaman damgasıyla kaydedilir: 🎤 mikrofon/tanıma → 🎯 odak kararı → 🧠 yapay zekâ isteği (sağlayıcı, durum, süre)
 *  → 💬 cevap balonu → 🔊 seslendirme (hangi motor, başladı mı, bitti mi, hata). Sadece olay bilgisi tutulur; ses kaydı tutulmaz.
 *  • Bir soru 25 sn içinde cevapsız/sessiz kalırsa SATÜRN SUSMAZ: nerede takıldığını ekrana yazar (ve mümkünse cihaz sesiyle söyler).
 *  • “neden cevap vermedin / neden konuşmadın” → son turun tanısı. “konuşma kara kutusu” → son 8 tur.
 *  • “konuşma ağını tara” → canlı uçtan uca tarama: mikrofon izni + ses seviyesi, konuşma tanıma, yapay zekâ (Gemini → yedek beyin), seslendirme zinciri. */
(() => {
  const T = { turns: [], ev: [] }, MAXT = 25, now = () => Date.now();
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const cur = () => T.turns[T.turns.length - 1];
  const ev = (k, d = {}) => { const e = { t: now(), k, ...d }; T.ev.push(e); if (T.ev.length > 300) T.ev.shift(); const c = cur(); if (c && now() - c.t < 90000) (c.ev ||= []).push(e); return e; };

  /* ---- halkalar ---- */
  if (typeof bubble === 'function' && !bubble.__sa) {
    const b0 = bubble; bubble = function (kind, text, ...r) { if (window.jarvisGecmisBasiliyor) return b0.call(this, kind, text, ...r); let ret; try { ret = b0.call(this, kind, text, ...r); } finally { try {
      if (kind === 'me' && !/\(otomatik\)\s*$/.test(String(text || ''))) { T.turns.push({ t: now(), text: String(text || '').slice(0, 120), ev: [], voice: T.ev.some(e => (e.k === 'tanıma' || e.k === 'mik') && now() - e.t < 10000) || !!window.jarvisLive?.active?.() }); if (T.turns.length > MAXT) T.turns.shift(); ev('soru', { x: MASK(text) }); }
      else if (kind === 'ai') { const c = cur(); if (c && now() - c.t < 120000) (c.els ||= []).push(ret?.el || null); }
      else if (/^(note|error|sys)$/.test(kind) && /⚠|hata|kota|başarısız|ulaşılamadı/i.test(String(text || ''))) ev('uyarı', { x: String(text).slice(0, 120) });
    } catch {} } return ret; }; bubble.__sa = true;
  }
  /* cevap: turun yapay zekâ balonlarının GÜNCEL metni (akışla sonradan dolar) */
  const BADT = /^\s*(SATÜRN)?\s*(⚠|🔎|Bağlantı kesildi|Cevap veremedim|.*sınırına takıldım|.*EGEMEN MOD|.*kota\S*\s.{0,20}(doldu|dolu)|.*ulaşılamadı|.*yanıt vermedi)/i;
  function answer(c) { const t = (c.els || []).map(e => (e?.textContent || '').replace(/Kopyala.*$/s, '').trim()).filter(x => x && !/^(SATÜRN)?\s*(…|Bakıyorum)/.test(x))[0] || ''; /* turun İLK gerçek cevabı (sonradan gelen kartlar sayılmaz) */ return { t, ok: t.length > 2 && !BADT.test(t) && !/^(SATÜRN)?\s*(…|Bakıyorum)/.test(t) }; }
  const PROV = u => /generativelanguage/.test(u) ? (/tts|audio|speech/i.test(u) ? 'Gemini ses' : /bidi|Live/i.test(u) ? 'Gemini CANLI' : 'Gemini') : /groq/.test(u) ? 'Groq' : /openrouter/.test(u) ? 'OpenRouter' : /pollinations/.test(u) ? 'Yedek beyin' : null;
  if (!window.fetch.__sa) { const f0 = window.fetch; window.fetch = async function (u, o) { const url = String(u?.url || u || ''), p = PROV(url); if (!p) return f0.apply(this, arguments); const t0 = now();
      try { const r = await f0.apply(this, arguments); ev('yz', { p, st: r.status, ms: now() - t0 }); return r; } catch (e) { ev('yz', { p, st: 0, ms: now() - t0, hata: e.name === 'AbortError' ? 'iptal/zaman aşımı' : e.message }); throw e; } };
    window.fetch.__sa = true; }
  try { const ss = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { try { if (u && /[\p{L}\d]/u.test(u.text || '') && u.volume !== 0) { const e = ev('ses', { m: 'cihaz sesi', d: 'istendi' }); u.addEventListener?.('start', () => { e.d = 'çaldı'; }); u.addEventListener?.('error', x => { e.d = 'hata: ' + (x.error || '?'); }); } } catch {} return ss(u); }; } catch {}
  const wrapP = (obj, name, label) => { try { const f = obj?.[name]; if (typeof f !== 'function' || f.__sa) return; obj[name] = function (...a) { const e = ev('ses', { m: label, d: 'istendi' }); let r; try { r = f.apply(this, a); } catch (x) { e.d = 'hata: ' + x.message; throw x; }
      if (r?.then) r.then(() => { if (e.d === 'istendi') e.d = 'bitti'; }, x => { e.d = 'hata: ' + (x?.message || x); }); return r; }; obj[name].__sa = true; } catch {} };
  setTimeout(() => { try { wrapP(window.JarvisSpeechPlayer?.prototype || (typeof JarvisSpeechPlayer !== 'undefined' ? JarvisSpeechPlayer.prototype : null), 'speak', 'doğal ses (Gemini)'); } catch {} wrapP(window.jarvisYerelSes, 'speak', 'yerel Türkçe ses'); }, 1500);
  { const SRc = window.SpeechRecognition || window.webkitSpeechRecognition; if (SRc?.prototype?.start && !SRc.prototype.__sa) { SRc.prototype.__sa = true; const os = SRc.prototype.start;
      SRc.prototype.start = function (...a) { if (!this.__saL && typeof this.addEventListener === 'function') { this.__saL = true; this.addEventListener('start', () => ev('mik', { d: 'dinliyor' })); this.addEventListener('error', e => ev('mik', { d: 'hata: ' + e.error }));
        this.addEventListener('result', e => { const r = e.results?.[e.results.length - 1]; if (r?.isFinal) ev('tanıma', { x: MASK(r[0]?.transcript) }); }); }
        try { return os.apply(this, a); } catch (x) { ev('mik', { d: 'başlatılamadı: ' + x.message }); throw x; } }; } }
  // Mikrofon işlevi salt okunursa yalnız bu tanı adımını atla.
  try {
    const media = navigator.mediaDevices;
    if (media?.getUserMedia && !media.getUserMedia.__sa) {
      const g0 = media.getUserMedia.bind(media);
      const observe = async c => {
        try {
          const s = await g0(c);
          if (c?.audio) ev('mik', { d: 'mikrofon açıldı' });
          return s;
        } catch (e) {
          if (c?.audio) ev('mik', { d: 'mikrofon AÇILAMADI: ' + e.name });
          throw e;
        }
      };
      observe.__sa = true;
      if (!Reflect.set(media, 'getUserMedia', observe)) T.micObserver = 'readonly';
    }
  } catch { T.micObserver = 'unavailable'; }
  let odakSon = 0; setInterval(() => { try { const s = window.jarvisOdak?.stat; if (s && s.son && s.son !== odakSon) { odakSon = s.son; ev('odak', { d: 'yok sayıldı: ' + s.sebep }); } const L = window.jarvisLive?.state?.()?.drops; if (L?.length) { const d = L[L.length - 1]; if (d.t !== T.ld) { T.ld = d.t; ev('odak', { d: 'CANLI yok saydı: ' + d.why }); } } } catch {} }, 1500);

  /* ---- tanı ---- */
  function diagnose(c) {
    if (!c) { const m = T.ev.filter(e => e.k === 'mik').slice(-1)[0], o = T.ev.filter(e => e.k === 'odak').slice(-1)[0], tn = T.ev.filter(e => e.k === 'tanıma').slice(-1)[0];
      if (m && /audio-capture/.test(m.d)) return { yer: '🎤 mikrofon', neden: m.d, cozum: 'Ses alınamadı. Diğer ses oturumlarını kapatıp mikrofona tekrar dokun.' };
      if (m && /AÇILAMADI|not-allowed|service-not-allowed|audio-capture/.test(m.d)) return { yer: '🎤 mikrofon', neden: m.d, cozum: 'Mikrofon izni: iPhone Ayarlar → Safari → Mikrofon → İzin ver (ya da adres çubuğundaki aA → Web sitesi ayarları). Sonra sayfayı yenile.' };
      if (o && (!tn || o.t >= tn.t)) return { yer: '🎯 odak', neden: o.d, cozum: /isim/.test(o.d) ? 'Cümleye “Satürn” ile başla ya da “isim şartını kaldır” de.' : 'Sorunu doğrudan bana yönelt (“Satürn, …”). Konuşmacı kilidi açıksa yalnız senin sesine cevap veririm.' };
      if (tn) return { yer: '🎤 tanıma', neden: `“${tn.x}” duyuldu ama soruya dönüşmedi`, cozum: 'Uyandırma kelimesiyle tekrar dene: “Satürn, …”.' };
      return { yer: '—', neden: 'Bu oturumda henüz konuşma turu yok', cozum: '“konuşma ağını tara” ile uçtan uca dene.' }; }
    const A = answer(c); if (A.ok && !c.ai) c.ai = (c.ev || []).filter(e => e.k === 'yz').slice(-1)[0]?.t || now();
    if (!A.ok) c.ai = 0;
    const E = c.ev || [], yz = E.filter(e => e.k === 'yz' && !/ses|CANLI/.test(e.p)), ses = E.filter(e => e.k === 'ses'), ok = yz.filter(e => e.st >= 200 && e.st < 300);
    if (!c.ai) {
      if (yz.some(e => e.st === 429) && !ok.length) return { yer: '🧠 yapay zekâ', neden: 'Gemini ücretsiz kotası dolu (429)' + (yz.some(e => e.p === 'Yedek beyin') ? ', yedek beyin de cevap vermedi' : ''), cozum: 'Kota TSİ 11:00’de yenilenir. Yedek beyin açık olmalı (“yedek beyni aç”); istersen Ayarlar’a ücretsiz Groq anahtarı ekle.' };
      if (yz.length && !ok.length) return { yer: '🧠 yapay zekâ', neden: yz.map(e => `${e.p} ${e.st || e.hata}`).join(' · '), cozum: 'İnternet bağlantısını kontrol et; “konuşma ağını tara”.' };
      if (!yz.length && now() - c.t < 25000) return { yer: '⏳', neden: 'cevap hâlâ hazırlanıyor', cozum: '' };
      return { yer: '💬 cevap', neden: (A.t ? `cevap hatalı: “${A.t.slice(0, 60)}”` : 'soru alındı ama cevap balonu oluşmadı') + (yz.length ? '' : ' (yapay zekâya hiç istek gitmedi)'), cozum: '“konuşma ağını tara” ile ölç; ekran görüntüsünü bana gönder.' };
    }
    const dt = ((c.ai - c.t) / 1000).toFixed(1), pr = ok.slice(-1)[0]?.p || 'yerel komut';
    if (!ses.length && !c.voice) return { yer: '✓', neden: `tur tamam: cevap ${dt} sn (${pr}); yazıyla sorulduğu için seslendirme gerekmedi`, cozum: '' };
    if (!ses.length) { const v = (() => { try { return JSON.parse(localStorage.getItem('jarvisapp.set.voice') || '""'); } catch { return ''; } })();
      return { yer: '🔊 seslendirme', neden: `cevap ${dt} sn’de geldi (${pr}) ama HİÇ seslendirilmedi` + (v === 'off' || v === 'none' ? ' — sesli yanıt KAPALI' : ''), cozum: '“sesli yanıtı aç” ya da “ses hattını test et”. Yazıyla sorduysan sessiz kalmam normaldir.' }; }
    const bad = ses.filter(e => /hata/.test(e.d)), good = ses.filter(e => /çaldı|bitti/.test(e.d));
    if (!good.length && !bad.length) return { yer: '⏳', neden: 'Ses istendi, oynatma doğrulanmadı', cozum: '' };
    if (!good.length && bad.length) return { yer: '🔊 seslendirme', neden: bad.map(e => `${e.m}: ${e.d}`).join(' · '), cozum: 'Telefonun sesini/sessiz anahtarını kontrol et; “ses hattını test et”.' };
    return { yer: '✓', neden: `tur tamam: cevap ${dt} sn (${pr}), ses: ${ses.map(e => `${e.m} ${e.d}`).join(', ')}`, cozum: '' };
  }
  const dText = d => `${d.yer === '✓' ? '✅' : '🔎'} ${d.yer === '✓' ? 'Son turda sorun yok' : 'Takıldığı yer: ' + d.yer} — ${d.neden}${d.cozum ? '\n➜ ' + d.cozum : ''}`;
  function blackbox() {
    const L = T.turns.slice(-8); if (!L.length) return '📼 Konuşma kara kutusu boş (bu oturumda soru yok).\n' + dText(diagnose(null));
    return '📼 KONUŞMA KARA KUTUSU (son ' + L.length + ' tur)\n' + L.map(c => { const d = diagnose(c); return `• ${new Date(c.t).toLocaleTimeString('tr-TR')} “${c.text.slice(0, 40)}” → ${d.yer === '✓' ? '✓ ' + d.neden.replace('tur tamam: ', '') : '✗ ' + d.yer + ': ' + d.neden}`; }).join('\n');
  }
  /* bekçi: cevapsız/sessiz kalan tur → SATÜRN susmaz, sebebini söyler */
  setInterval(() => { const c = cur(); if (!c || c.uyar || now() - c.t < 25000 || now() - c.t > 120000) return; const d = diagnose(c); if (d.yer === '✓' || d.yer === '⏳') return; if (c.ai && !/seslendirme/.test(d.yer)) return;
    c.uyar = true; if (/seslendirme/.test(d.yer) && !c.voice) return; /* yazıyla sorulana sessiz cevap normal */ try { bubble('note', '🔎 ' + (c.ai ? 'Cevabı seslendiremedim' : 'Cevap veremedim') + ': ' + d.neden + (d.cozum ? ' — ' + d.cozum : '')); } catch {} }, 5000);

  /* ---- uçtan uca tarama ---- */
  async function tara() {
    const R = [], add = (ad, ok, k) => R.push(`${ok === true ? '✓' : ok === false ? '✗' : '•'} ${ad}${k ? ' — ' + k : ''}`);
    try { const p = await navigator.permissions?.query?.({ name: 'microphone' }); add('mikrofon izni', p ? p.state !== 'denied' : null, p ? p.state : 'tarayıcı söylemiyor'); } catch { add('mikrofon izni', null, 'sorgulanamadı'); }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); ac.createMediaStreamSource(s).connect(an); const a = new Float32Array(2048); let pk = 0; const t0 = now();
      while (now() - t0 < 1200) { await new Promise(r => setTimeout(r, 100)); an.getFloatTimeDomainData(a); for (const v of a) pk = Math.max(pk, Math.abs(v)); } s.getTracks().forEach(t => t.stop()); ac.close?.();
      add('mikrofon sesi alıyor', pk > 0.0005, `tepe seviye ${pk.toFixed(4)}${pk < 0.002 ? ' (çok sessiz — mikrofon kapalı/kısık olabilir)' : ''}`); } catch (e) { add('mikrofon açılıyor', false, e.name + ' — izin ver ve sayfayı yenile'); }
    add('konuşma tanıma', !!(window.SpeechRecognition || window.webkitSpeechRecognition) || null, (window.SpeechRecognition || window.webkitSpeechRecognition) ? 'tarayıcıda var' : 'tarayıcıda yok → kayıt + sunucu tanıma kullanılır');
    try { const t0 = now(); const r = await api('/api/chat', { method: 'POST', body: JSON.stringify({ tier: 'quick', system: 'Sadece “tamam” yaz.', messages: [{ role: 'user', content: 'test' }], maxTokens: 20 }) }); const t = (await r.text()).replace(/\u0000ERR:/, '⚠ ');
      add('yapay zekâ cevap veriyor', r.ok && !/^⚠/.test(t) && t.trim().length > 0, `${now() - t0} ms · ${window.jarvisLastProvider ? 'sağlayıcı: ' + (window.jarvisLastProvider === 'pollinations' ? 'YEDEK BEYİN (Gemini kotası dolu)' : window.jarvisLastProvider) : ''} · “${t.slice(0, 40)}”`); } catch (e) { add('yapay zekâ cevap veriyor', false, e.message); }
    try { const h = await window.jarvisSesTrafik?.hatTest?.(); if (h) add('seslendirme zinciri', !/✗/.test(String(h.text || h)), String(h.text || h).split('\n').filter(l => /[✓✗]/.test(l)).slice(0, 4).join(' · ')); else add('seslendirme zinciri', null, 'test yok'); } catch (e) { add('seslendirme zinciri', false, e.message); }
    try { const L = window.jarvisLive?.state?.(); if (L) add('CANLI mod', L.ready !== false, `${L.model || ''} · düşürülen tur ${L.drops?.length || 0}`); } catch {}
    const k = R.filter(x => x.startsWith('✗')).length;
    return `🛰 KONUŞMA AĞI TARAMASI — ${k ? k + ' sorun' : 'sorun yok'}\n${R.join('\n')}\n${dText(diagnose(cur()))}`;
  }

  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0);
    if (/^(neden cevap vermedin|neden konusmadin|neden sustun|niye cevap vermedin|niye konusmuyorsun|neden konusmuyorsun|neden sesin yok|nerede takildin)$/.test(f)) { const L = T.turns; let c = L[L.length - 1]; if (c && /neden|niye|takildin|sesin yok/.test(F(c.text))) c = L[L.length - 2]; return dText(diagnose(c || null)); }
    if (/^(konusma kara kutusu|kara kutu|son konusmalar nasil gitti)$/.test(f)) return blackbox();
    if (/^(deneme izini ac|deneme izi ac|deneme izini goster|test izini ac)$/.test(f)) return izPanel(true);
    if (/^(deneme izini kapat|deneme izi kapat|test izini kapat)$/.test(f)) return izPanel(false);
    if (/^(konusma agini tara|ses agini tara|iletisim agini tara|konusma zincirini tara|ses konusma taramasi)$/.test(f)) return later(tara, '🛰 Konuşma ağı uçtan uca taranıyor (mikrofon 1 sn dinlenir, 1 kısa yapay zekâ isteği yapılır)…');
    if (/^yedek beyni (kapat|devre disi birak)$/.test(f)) { store.set('set.yedekBeyin', '0'); return '🧠 Yedek beyin KAPALI: Gemini kotası dolunca yalnız yerel komutlara cevap veririm.'; }
    if (/^yedek beyni (ac|etkinlestir)$/.test(f)) { store.set('set.yedekBeyin', '1'); return '🧠 Yedek beyin AÇIK: Gemini kotası dolarsa ücretsiz yedek modelle konuşmaya devam ederim (TC/IBAN/kart/şifre gizlenerek; görsel ve aramalar yedeğe gitmez).'; }
    return _lc(t0);
  };
  /* ---- bakım 2026-12-17 · DENEME İZİ: algıladı → komut kararı → başlatılan işlem → çalınan ses ----
   * Yalnız bu sekmenin belleğinde (son 300 olay); localStorage'a, sunucuya, buluta HİÇBİR ŞEY yazılmaz. Ham ses tutulmaz.
   * Varsayılan KAPALI (arayüz değişmez). Görünür yapmak: adrese ?iz=1 ekle ya da “deneme izini aç”. Metinler kısaltılır; anahtar/uzun rakam dizileri maskelenir. */
  const MASK = s => String(s || '').replace(/(AIza|gsk_|sk-or-v1-|sk-or-|sk-ant-|sk-)[\w-]{4,}/g, '$1***').replace(/\d[\d .-]{4,}\d/g, '•••').replace(/\s+/g, ' ').trim().slice(0, 90);
  const ozet = r => MASK(typeof r === 'string' ? r : r?.text || (r ? JSON.stringify(r) : '')).slice(0, 70);
  let derin = 0, aktif = null; /* aktif: kullanıcının (yazı/ses/CANLI) şu anki cümlesi — yalnız ONUN kararı “karar” sayılır; modüllerin arka plan çağrıları “iç” */
  const tur = t => { aktif = { f: F(t), t: now() }; };
  const lcSar = () => { try { if (typeof localCommand !== 'function' || localCommand.__iz) return; const lc = localCommand;
      const w = function (t, ...a) { derin++; let r, hata; try { r = lc.call(this, t, ...a); return r; } catch (e) { hata = e; throw e; } finally { derin--; if (!derin) try { const x = MASK(t); const kul = aktif && now() - aktif.t < 20000 && F(t) === aktif.f; if (x) ev(kul ? 'karar' : 'iç', hata ? { x, d: 'HATA: ' + MASK(hata.message) } : r ? { x, d: 'KOMUT', s: ozet(r) } : { x, d: 'komut değil → yapay zekâya/sohbete' }); } catch {} } };
      w.__iz = true; localCommand = w; } catch {} };
  const rtSar = () => { try { const f = window.jarvisRunTools; if (typeof f !== 'function' || f.__iz) return; const w = async function (calls, ...a) { try { for (const c of [].concat(calls || [])) ev('işlem', { d: 'araç: ' + MASK(typeof c === 'string' ? c : c?.komut || JSON.stringify(c)) }); } catch {} return f.call(this, calls, ...a); }; w.__iz = true; window.jarvisRunTools = w; } catch {} };
  try { if (!window.open.__iz) { const o0 = window.open; window.open = function (u, ...a) { try { let h = ''; try { h = new URL(String(u), location.href).host; } catch {} ev('işlem', { d: 'yeni pencere/uygulama: ' + (h || '(boş)') }); } catch {} return o0.call(this, u, ...a); }; window.open.__iz = true; } } catch {}
  /* CANLI model sesi: parça parça gelir → tek satırda toplanır (süre) */
  const sesCal = (m, sn, cal = true) => { try { const s = T.ev[T.ev.length - 1]; const d0 = cal ? 'çaldı' : 'bekletmede — ÇALINMADI'; if (s && s.k === 'ses' && s.m === m && s.d0 === d0 && now() - s.son < 3000) { s.sn += sn; s.son = now(); s.d = `${d0} (${s.sn.toFixed(1)} sn)`; return; } const e = ev('ses', { m, d0, sn, son: now() }); e.d = `${d0} (${sn.toFixed(1)} sn)`; } catch {} };
  const IK = { soru: '🗣 algıladı (tur)', 'tanıma': '🎤 tanıdı', mik: '🎙 mikrofon', odak: '🎯 yok saydı', karar: '⚖ karar', 'işlem': '⚙ işlem', yz: '🧠 yapay zekâ', ses: '🔊 çaldı', uyarı: '⚠ uyarı' };
  const satir = e => { const z = new Date(e.t).toLocaleTimeString('tr-TR'), k = IK[e.k] || e.k;
    if (e.k === 'karar') return `${z} ${k}: “${e.x}” → ${e.d}${e.s ? ' — ' + e.s : ''}`;
    if (e.k === 'yz') return `${z} ${k}: ${e.p} ${e.st || ''}${e.hata ? ' ' + MASK(e.hata) : ''} ${e.ms} ms`;
    if (e.k === 'ses') return `${z} 🔊 ses: ${e.m} — ${e.d}`;
    return `${z} ${k}${e.m && e.k !== 'ses' ? ' [' + e.m + ']' : ''}: ${MASK(e.x || e.d || '')}`; };
  const izMetni = (n = 40) => '🧪 SATÜRN DENEME İZİ (' + (navigator.userAgent.match(/iPhone|iPad|Android|Windows|Macintosh|Linux/)?.[0] || 'cihaz') + ' · ' + (window.jarvisLive?.active?.() ? 'CANLI' : 'klasik') + ')\n' + T.ev.filter(e => e.k !== 'iç').slice(-n).map(satir).join('\n');
  let pan = null, panT = 0;
  function izPanel(ac) {
    if (!ac) { clearInterval(panT); pan?.remove(); pan = null; return '🧪 Deneme izi paneli kapandı (bellekteki iz sekme kapanınca silinir).'; }
    if (pan) return '🧪 Deneme izi zaten açık.';
    pan = document.createElement('div'); pan.id = 'denemeIzi'; pan.setAttribute('role', 'log');
    pan.style.cssText = 'position:fixed;left:6px;right:6px;bottom:6px;max-height:38vh;z-index:2147483000;background:rgba(6,10,20,.88);color:#cfe3ff;font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;border:1px solid rgba(140,180,255,.35);border-radius:10px;padding:6px 8px;overflow:auto;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)';
    const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:6px;align-items:center;margin-bottom:4px;position:sticky;top:0';
    const bt = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'font:inherit;color:#cfe3ff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);border-radius:6px;padding:2px 7px'; b.onclick = f; return b; };
    const ttl = document.createElement('b'); ttl.textContent = '🧪 Deneme izi (yalnız bellekte)'; ttl.style.flex = '1';
    const pre = document.createElement('pre'); pre.style.cssText = 'margin:0;white-space:pre-wrap;word-break:break-word';
    bar.append(ttl, bt('Kopyala', async () => { try { await navigator.clipboard.writeText(izMetni(120)); ttl.textContent = '🧪 Kopyalandı'; } catch { ttl.textContent = '🧪 Kopyalanamadı — ekran görüntüsü al'; } }), bt('Temizle', () => { T.ev.length = 0; }), bt('✕', () => izPanel(false)));
    pan.append(bar, pre); document.body.append(pan);
    const ciz = () => { if (!pan) return; pre.textContent = T.ev.filter(e => e.k !== 'iç').slice(-40).map(satir).join('\n') || '(henüz olay yok — konuş ya da yaz)'; pan.scrollTop = pan.scrollHeight; };
    ciz(); panT = setInterval(ciz, 700);
    return '🧪 Deneme izi açık: algılanan söz, komut kararı, başlatılan işlem ve çalınan ses alttaki panelde görünür. Hiçbiri kaydedilmez.';
  }
  const ttSar = () => { try { if (typeof typedTurn !== 'function' || typedTurn.__iz) return; const t0 = typedTurn; const w = function (text, ...a) { try { tur(text); } catch {} return t0.call(this, text, ...a); }; w.__iz = true; typedTurn = w; } catch {} };
  const kur = () => { ttSar(); lcSar(); rtSar(); try { if (new URLSearchParams(location.search).has('iz')) izPanel(true); } catch {} };
  if (document.readyState === 'complete') setTimeout(kur, 0); else window.addEventListener('load', () => setTimeout(kur, 0), { once: true });
  setTimeout(() => { ttSar(); lcSar(); rtSar(); }, 4000); /* geç yüklenen sarmalayıcılardan sonra da en dışta kal */

  window.jarvisSesAgi = { T, diagnose, blackbox, tara, ev, sesCal, izPanel, izMetni, MASK, tur };
})();
