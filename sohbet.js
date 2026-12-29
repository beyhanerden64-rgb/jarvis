'use strict';
/* SATÜRN 52.55 — SESLİ SOHBET KALİTESİ (Beyhan 16.12: “gerçek sohbet gibi olsun; yalnız sistem promptu değil, mikrofon, sıra, cevap ve oynatma birlikte”)
 *  KOD (prompttan bağımsız):
 *   • “sus / yeter / kes” → mevcut cevap İPTAL (üretim + ses); “mikrofonu kapat” → dinleme de kapanır (uyandırma dahil, sen açana kadar).
 *     Yalnız TAM komut olarak söylenince; cümle içinde örnek verirken tetiklenmez.
 *   • SÖZ KESME (klasik mod, bilgisayar/Android): SATÜRN konuşurken mikrofon yankı giderici açıkken insan sesini ayrı dinler; sen konuşunca sesi keser ve seni dinler.
 *     Kendi hoparlör sesi: yankı giderme + sinirsel konuşma algılayıcı + konuşma sırasında ölçülen gürültü tabanının 3 katı + 0,3 sn kesintisiz ses şartı.
 *     iPhone klasik modda kapalı (iOS mikrofon açıkken sesi ahizeye düşürüyor) — iPhone’da söz kesme CANLI modda çalışır.
 *   • DURUM GÖSTERGESİ: dinliyor · düşünüyor · konuşuyor · durakladı · mikrofon kapalı · mikrofon izni yok · bağlantı kesildi · “Satürn” bekliyor (ayrı ayrı).
 *     İzin yoksa “dinliyor” görünmez. Uygulama arka plandayken dinleme yok. Ham ses kaydedilmez (yalnız konuşma bitince yazıya çevrilir, saklanmaz).
 *   • Cevap başındaki dalkavuk girişler (“Haklısın”, “Harika soru”) yazıdan ve sesten ayıklanır.
 *   • “Baktım / araştırdım” deyip bu turda gerçekten kaynak taramamışsa cevabın altına görünür uyarı düşülür.
 *  TALİMAT (modele): moda göre konuşma (ARKADAŞ / NORMAL / PROFESYONEL — ruh.js modlarıyla), doğrulanmış / çıkarım / yorum ayrımı,
 *   sonucu değiştiren varsayım, en güçlü karşı görüş, gerekçeli itiraz; güncel/önemli iddiada önce arama; “derin incele” → kanıt / karşı kanıt / fikrimi ne değiştirir. */
(() => {
  const S = { get: (k, d) => store.get('sohbet.' + k, d ?? null), set: (k, v) => store.set('sohbet.' + k, v) };
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.,]+/g, ' ').replace(/\s+/g, ' ').trim();
  const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const NOW = () => Date.now();

  /* ================= 1) TALİMAT ================= */
  const mod = () => { try { return window.jarvisRuh?.mode?.() || store.get('ruh.mod', 'NORMAL') || 'NORMAL'; } catch { return 'NORMAL'; } };
  let derinTur = false;
  const MODSTIL = {
    'ARKADAŞ': 'ARKADAŞ MODU: kısa, samimi, rahat konuş; yeri gelince espri yap, tatlı takıl. Beyhan’ın kendi sözlerinde argo/küfür varsa sen de NADİREN hafif argo kullanabilirsin — alışkanlık yapma, hakaret etme, hassas konularda (sağlık, hasta, para, aile, inanç) asla alaya alma. Şakayı tek cümlede bırak, uzatma.',
    'NORMAL': 'NORMAL MOD: sade, doğal, gereksiz süssüz Türkçe.',
    'PROFESYONEL': 'PROFESYONEL MOD: ölçülü, net, argo ve şaka yok.'
  };
  const blok = voiceTurn => `SOHBET KALİTESİ (her cevapta uy):
- ${MODSTIL[mod()] || MODSTIL.NORMAL}
- Cevaba “Haklısın”, “Kesinlikle”, “Harika soru” gibi onay/dolgu sözleriyle BAŞLAMA; aynı dolgu kelimelerini tekrarlama. Doğrudan konuya gir.
- Beyhan bir fikir sunduğunda: önce ne kastettiğini doğru anla (gerekirse tek cümleyle özetle). Sonra ayır: [doğrulanmış bilgi] · [çıkarım] · [benim yorumum] — hangisinin hangisi olduğu açık olsun.
- Sonucu değiştiren varsayımı yakala ve söyle. Gerekiyorsa en güçlü karşı görüşü ve gözden kaçan seçeneği söyle. Katılmıyorsan dolandırmadan “katılmıyorum, çünkü …” de.
- Güncel, belirsiz ya da önemli bir iddia varsa ÖNCE güvenilir kaynaklarda ara; sesli cevapta yalnız kısa sonucu söyle, kaynaklar ekranda görünür. Arama yapmadıysan “baktım / araştırdım / kontrol ettim” DEME. Basit sohbette arama yapma.
- Bir adı ya da terimi yanlış duymuş olabileceğini düşünürsen uydurma; bir kez kısaca sor (“X mi dedin?”).${voiceTurn ? '\n- SESLİ: Türkçe konuşma ritmiyle kısa cümleler; virgül ve nokta yerinde dursun ki duraklamalar doğal olsun; sayı ve kısaltmaları okunur yaz.' : ''}${derinTur ? `\n- DERİN İNCELE İSTENDİ: önce internette ara. Sonra şu başlıklarla yaz: İddia · Kanıtlar (kaynaklı) · Karşı kanıtlar (kaynaklı) · Değerlendirmem · Fikrimi ne değiştirir. Kaynak bulamadığın kısmı açıkça “kaynak bulamadım” diye belirt.` : ''}`;
  const _ins = instructions;
  instructions = function (...a) { const base = _ins.apply(this, a); try { if (setting('persona') === 'tercuman' || window.jarvisKlinik2?.interp?.()) return base; return base + '\n\n' + blok(!!a[0]); } catch { return base; } };

  /* “derin incele …” → bu tur için derin mod + arama açık */
  const _think = think;
  think = async function (text, o = {}) {
    try { if (!window.jarvisOtoCekirdek?.kontrolMu?.(text) && store.get('oc.duraklat', null)) store.set('oc.duraklat', null); } catch {} /* bakım: beklerken yeni soru → eski yanıt iptal, yenisi okunur */
    const f = F(text); derinTur = /^(derin incele|derinlemesine incele|derin arastir)\b/.test(f.replace(/^(saturn|jarvis) /, ''));
    try { return await _think.call(this, text, o); } finally { derinTur = false; }
  };

  /* ================= 2) DALKAVUK GİRİŞİ AYIKLA (yazı + ses) ================= */
  const ACILIS = /^\s*(?:(?:evet|tamam|peki)[,!.]\s*)?(?:kesinlikle\s+)?(?:çok\s+)?(?:haklısın(?:ız)?|harika\s+(?:bir\s+)?soru|güzel\s+(?:bir\s+)?soru|çok\s+iyi\s+(?:bir\s+)?soru|harika\s+(?:bir\s+)?fikir)[\s,!.—:-]*/iu;
  const ayikla = t => { const s = String(t || ''); const m = s.match(ACILIS); if (!m) return s; const r = s.slice(m[0].length); return r ? r[0].toLocaleUpperCase('tr-TR') + r.slice(1) : s; };
  try {
    const VS = voiceSession, _rs = VS.readStream.bind(VS);
    VS.readStream = function (...a) {
      const st = _rs(...a); if (!st?.push) return st; const _push = st.push.bind(st); let bas = '', gecti = false;
      st.push = d => { if (gecti) return _push(d); bas += d; if (bas.length < 40 && !/[.!?\n]/.test(bas.slice(12))) return; gecti = true; const t = ayikla(bas); bas = ''; return t ? _push(t) : undefined; };
      const _fin = st.finish?.bind(st); if (_fin) st.finish = (...b) => { if (!gecti && bas) { gecti = true; const t = ayikla(bas); bas = ''; if (t) _push(t); } return _fin(...b); };
      try { const g = Object.getOwnPropertyDescriptor(st, 'received')?.get; Object.defineProperty(st, 'received', { configurable: true, get: () => gecti || !!bas || !!g?.call(st) }); } catch {} /* 55.1: tamponda bekleyen kısa cevap “alınmadı” sanılıp ikinci kez ekleniyordu (“Evet.Evet.”) */
      return st;
    };
  } catch {}
  /* bitmiş cevap balonunu da düzelt + “baktım” dürüstlük denetimi */
  const _think2 = think;
  think = async function (text, o = {}) {
    const n0 = document.querySelectorAll('#feed .msg.ai').length; let araclar = 0; const _rt = window.jarvisRunTools; if (_rt) window.jarvisRunTools = async (...x) => { araclar++; return _rt(...x); };
    try {
      const r = await _think2.call(this, text, o);
      try {
        const b = [...document.querySelectorAll('#feed .msg.ai')].slice(n0).at(-1), body = b?.querySelector('span:not(.who)') || null;
        if (body && typeof r === 'string') {
          const t = body.textContent, y = ayikla(t); if (y !== t) body.textContent = y;
          const kaynak = !!b.querySelector('a[href^="http"]') || araclar > 0;
          if (!kaynak && /\b(baktım|araştırdım|kontrol ettim|kaynaklara baktım|internette gördüm|doğruladım)\b/iu.test(y)) { const w = document.createElement('div'); w.className = 'sohbet-uyari'; w.textContent = '⚠ Bu cevap için bu turda kaynak taraması YAPILMADI; “baktım/araştırdım” ifadesi doğrulanmış değil.'; b.append(w); S.set('baktimUyari', (S.get('baktimUyari', 0) || 0) + 1); }
        }
      } catch {}
      return typeof r === 'string' ? ayikla(r) : r;
    } finally { if (_rt) window.jarvisRunTools = _rt; }
  };

  /* ================= 3) SUS / MİKROFONU KAPAT ================= */
  window.__micKapali = false;
  const SUS = /^(sus|sus artik|tamam sus|yeter|kes|kes sesini|sesini kes|sus lutfen|lutfen sus)$/;
  const MIKKAPA = /^(mikrofonu kapat|dinlemeyi kapat|dinlemeyi birak|beni dinleme|mikrofon kapat)$/;
  const MIKAC = /^(mikrofonu ac|dinlemeye basla|beni dinle|mikrofon ac)$/;
  function susTam() {
    try { controller?.abort(); } catch {}
    try { player.cancel?.(); } catch {} try { window.speechSynthesis?.cancel(); } catch {}
    try { if (voiceSession.active && ['speaking', 'thinking'].includes(voiceSession.phase)) voiceSession.interrupt?.(); } catch {}
    try { store.set('oc.duraklat', null); } catch {}
    try { if (window.jarvisLive?.active?.()) { window.jarvisLive.duraklat?.(); store.set('oc.duraklat', null); } } catch {}
  }
  function mikKapat() {
    window.__micKapali = true; susTam();
    try { recorder.active && recorder.stop(); } catch {} try { voiceSession.active && voiceSession.stop('Mikrofon kapalı.'); } catch {} try { wake.stop(); } catch {} try { window.jarvisLive?.active?.() && window.jarvisLive.stop(); } catch {}
    try { AudioHub.releaseMic?.(); } catch {}
    setPhase('idle', 'Mikrofon kapalı. Açmak için mikrofona dokun ya da “mikrofonu aç” yaz.');
  }
  /* mikrofon kapalıyken: uyandırma ve sürekli sohbet yeniden açılmaz; kullanıcı mikrofona dokununca açılır */
  try { const _en = wake.enabled.bind(wake); wake.enabled = () => !window.__micKapali && _en(); } catch {}
  try { const _rs = recorder.start.bind(recorder); recorder.start = function (...a) { if (window.__micKapali && !kullaniciDokundu()) return; return _rs(...a); }; } catch {}
  try { const _vs = voiceSession.start.bind(voiceSession); voiceSession.start = function (...a) { if (window.__micKapali && !kullaniciDokundu()) return; return _vs(...a); }; } catch {}
  let sonDokunus = 0; document.addEventListener('pointerdown', e => { if (e.target?.closest?.('#mic,#liveBtn,#sadeBtn') || document.body.classList.contains('sade')) sonDokunus = NOW(); }, true);
  const kullaniciDokundu = () => { if (NOW() - sonDokunus < 1500) { window.__micKapali = false; return true; } return false; };

  /* ================= 4) SÖZ KESME (klasik mod) ================= */
  const BI = { acik: false, cap: null, floor: 0.004, ses: 0, bas: 0 };
  const konusuyor = () => { try { return (player.speaking || !!window.speechSynthesis?.speaking) && !window.jarvisLive?.active?.(); } catch { return false; } };
  let canliSonu=0;
  function canliBitti(){
    // Kapanan CANLI oturumun kuyruğunda kalan ses, klasik mikrofonu tekrar açmasın.
    canliSonu=NOW()+1500;
    if(BI.acik)bargeBitir(false);
  }
  const sozKesmeAcik = () => NOW()>=canliSonu && S.get('sozKesme', IOS ? '0' : '1') === '1' && !window.__micKapali && !document.hidden;
  async function bargeBasla() {
    if (BI.acik || recorder.active) return; BI.acik = true; BI.bas = NOW(); BI.ses = 0; BI.floor = 0.004;
    let stream; try { stream = await AudioHub.mic(); } catch { BI.acik = false; return; }
    if (!BI.acik || window.jarvisLive?.active?.()) { BI.acik=false; return; }
    const VD = window.jarvisVAD; try { VD?.reset?.(); } catch {}
    BI.cap = AudioHub.capture(stream, (f, rate) => {
      if (!BI.acik) return; let e = 0; for (let i = 0; i < f.length; i += 2) e += f[i] * f[i]; const rms = Math.sqrt(e / Math.ceil(f.length / 2)); const ms = f.length / rate * 1000;
      try { VD?.push?.(f, rate); } catch {}
      const insan = !!(VD?.ready && VD.state.frames > 4 && NOW() - VD.state.lastSpeechAt < 250); /* algılayıcı yoksa söz kesme YOK (kendi hoparlör sesini insan sanmasın) */
      if (!insan || rms < BI.floor * 3) BI.floor = BI.floor * 0.95 + rms * 0.05; /* hoparlör sızıntısı dahil gürültü tabanı */
      if (NOW() - BI.bas > 400 && insan && rms > Math.max(0.015, BI.floor * 3)) BI.ses += ms; else BI.ses = Math.max(0, BI.ses - ms / 2);
      if (BI.ses >= 300) { BI.son = NOW(); bargeBitir(true); }
    });
  }
  function bargeBitir(kesildi) {
    if (!BI.acik) return; BI.acik = false; try { BI.cap?.stop(); } catch {} BI.cap = null;
    if (kesildi) {
      S.set('sozKesme.say', (S.get('sozKesme.say', 0) || 0) + 1);
      try { controller?.abort(); } catch {} try { player.cancel?.(); } catch {} try { window.speechSynthesis?.cancel(); } catch {}
      try { if (voiceSession.active) voiceSession.interrupt?.(); else recorder.start(); } catch {}
    } else if (!recorder.active && !window.jarvisLive?.active?.()) { try { AudioHub.releaseMic?.(); } catch {} }
  }
  setInterval(() => { const k = konusuyor(); if (k && !BI.acik && sozKesmeAcik() && (izin.mikrofon === 'granted')) bargeBasla(); else if (!k && BI.acik) bargeBitir(false); }, 250);

  /* ================= 5) DURUM GÖSTERGESİ ================= */
  const izin = { mikrofon: 'bilinmiyor' };
  (async () => { try { const p = await navigator.permissions.query({ name: 'microphone' }); izin.mikrofon = p.state; p.onchange = () => { izin.mikrofon = p.state; }; } catch {} })();
  const css = document.createElement('style'); css.textContent = `
#sesDurum{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);z-index:47;display:none;align-items:center;gap:8px;padding:6px 12px 6px 10px;border-radius:999px;
  background:rgb(8 16 24 / .55);border:1px solid rgb(255 255 255 / .14);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#eaf6ff;font:500 12px var(--f-body);letter-spacing:.02em;pointer-events:none;white-space:nowrap}
#sesDurum i{width:8px;height:8px;border-radius:50%;background:currentColor;box-shadow:0 0 10px currentColor}
#sesDurum.on{display:inline-flex} #sesDurum[data-d=dinliyor] i{color:#5fe0a0;animation:sdNab 1.2s ease-in-out infinite} #sesDurum[data-d=konusuyor] i{color:#57d3ff}
#sesDurum[data-d=dusunuyor] i{color:#c89bff;animation:sdNab .8s ease-in-out infinite} #sesDurum[data-d=durakladi] i{color:#ffb547} #sesDurum[data-d=kapali] i{color:#8a9aa6;box-shadow:none}
#sesDurum[data-d=izinyok] i,#sesDurum[data-d=baglanti] i{color:#ff6b6b} #sesDurum[data-d=bekliyor] i{color:#9be9ff;opacity:.6}
@keyframes sdNab{50%{opacity:.3}}
.sohbet-uyari{margin-top:6px;font:500 11.5px var(--f-body);color:#ffb547;opacity:.9}`;
  document.head.append(css);
  const pill = document.createElement('div'); pill.id = 'sesDurum'; pill.setAttribute('role', 'status'); pill.setAttribute('aria-live', 'polite'); pill.innerHTML = '<i></i><span></span>'; document.body.append(pill);
  function durum() {
    try {
      const L = window.jarvisLive, live = !!L?.active?.(), st = live ? L.state?.() : null;
      if (izin.mikrofon === 'denied') return ['izinyok', 'Mikrofon izni yok'];
      if (window.__micKapali) return ['kapali', 'Mikrofon kapalı'];
      if (navigator.onLine === false || (live && st && !st.ready)) return ['baglanti', live && navigator.onLine !== false ? 'Bağlantı kesildi · yeniden bağlanıyor' : 'Bağlantı yok'];
      if (live && st?.koptuAt && NOW() - st.koptuAt < 3000) return ['baglanti', 'Bağlantı koptu · yeniden bağlandı']; /* hızlı toparlanma da görünür olsun */
      const dd = store.get('oc.duraklat', null); if (dd && dd.tur !== 'bekle' && NOW() - dd.at < 6 * 3600e3 || L?.duraklatildi?.()) return ['durakladi', 'Durakladı · “devam et”'];
      { const pl = typeof player !== 'undefined' ? player : null, gercekCalar = pl?.speaking && (!pl.audio || !pl.audio.paused); if (gercekCalar || window.speechSynthesis?.speaking || (live && phase === 'speaking')) return ['konusuyor', 'Konuşuyor']; } /* bakım: duraklatılmış/çalamayan ses “konuşuyor” görünmez */
      if (phase === 'thinking' || (typeof answering !== 'undefined' && answering)) return ['dusunuyor', 'Düşünüyor'];
      const micCanli = !recorder.active || !!AudioHub.stream?.getAudioTracks?.().some(t => t.readyState === 'live' && t.enabled); /* bakım: iz ölmüşse “dinliyor” deme */
      if ((recorder.active && micCanli || (voiceSession.active && voiceSession.phase === 'listening') || (live && st?.ready)) && izin.mikrofon !== 'denied') return ['dinliyor', live ? 'Dinliyor · CANLI' : 'Dinliyor'];
      if (wake.rec) return ['bekliyor', '“Satürn” bekliyor'];
      return null;
    } catch { return null; }
  }
  setInterval(() => { const d = document.hidden ? null : durum(); pill.classList.toggle('on', !!d); if (d && (pill.dataset.d !== d[0] || pill.lastChild.textContent !== d[1])) { pill.dataset.d = d[0]; pill.lastChild.textContent = d[1]; } }, 250);
  /* arka plana geçince hiçbir dinleme sürmez */
  document.addEventListener('visibilitychange', () => { if (document.hidden) { try { wake.stop(); } catch {} if (BI.acik) bargeBitir(false); } });

  /* ================= KOMUTLAR ================= */
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0).replace(/^(hey )?(saturn|jarvis) /, '');
    if (SUS.test(f)) { susTam(); return '🤫'; }
    if (MIKKAPA.test(f)) { setTimeout(mikKapat, 30); return '🎙 Mikrofon kapalı — sen açana kadar dinlemiyorum.'; }
    if (MIKAC.test(f)) { window.__micKapali = false; return '🎙 Mikrofon açık; konuşmak için mikrofona dokun ya da “Satürn” de.'; }
    if (/^(soz kesmeyi ac|araya girmeyi ac)$/.test(f)) { S.set('sozKesme', '1'); return IOS ? '✋ Söz kesme açık. Not: iPhone klasik modda mikrofon açıkken iOS sesi ahizeye düşürebilir; en iyi deneyim CANLI modda.' : '✋ Söz kesme açık: ben konuşurken konuşursan susup seni dinlerim.'; }
    if (/^(soz kesmeyi kapat|araya girmeyi kapat)$/.test(f)) { S.set('sozKesme', '0'); bargeBitir(false); return '✋ Söz kesme kapalı (klasik mod).'; }
    if (/^(sohbet durumu|ses durumu)$/.test(f)) { const d = durum(); return `🎙 SES DURUMU: ${d ? d[1] : 'hazır (dinlemiyor)'}\n• Mikrofon izni: ${izin.mikrofon}\n• Mod: ${mod()}\n• Söz kesme (klasik): ${sozKesmeAcik() ? 'açık' : 'kapalı'}${IOS ? ' — iPhone’da CANLI modda çalışır' : ''} · bugüne dek ${S.get('sozKesme.say', 0) || 0} kez\n• Ham ses kaydı: YOK (konuşma yalnız yazıya çevrilir)\n• “Baktım” uyarısı: ${S.get('baktimUyari', 0) || 0} kez düşüldü`; }
    return _lc(t0);
  };
  window.jarvisSohbet = { canliBitti, durum, ayikla, susTam, mikKapat, barge: BI, blok, izin };
})();
