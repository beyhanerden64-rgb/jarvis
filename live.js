'use strict';
/* SATÜRN 9.3 — CANLI MOD (Gemini Live, yerel ses modeli)
 * Metni sese çevirmek yerine Gemini doğrudan konuşur: akıcı, canlı, insan gibi tonlama; sözünü kesebilirsin,
 * neredeyse beklemeden cevap verir. Ücretsiz Gemini anahtarıyla çalışır. SATÜRN araçlarını (hatırlatma, takvim,
 * bilgisayar, hasta…) konuşurken kullanabilir. iPhone'da da çalışır (mikrofon + Web Audio, sessiz anahtara rağmen). */
(() => {
  const WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=';
  // Google 17 Kasım 2026'da 3.1-live-preview ve 2.5-native-audio modellerini kapattı → yeni model gemini-3.8-live (kararlı) ilk sırada.
  const MODELS = ['gemini-3.8-live', 'gemini-4-live']; // 4-live: 2 Ara 2026'da çıktı — 3.8 açılmazsa (kota/bölge) yedek
  const DEAD = /^(gemini-2\.0-flash-live-001|gemini-live-2\.5-flash-preview|gemini-2\.5-flash-native-audio-preview-(09|12)-2025|gemini-3\.1-flash-live-preview)$/;
  // hatırlanan model kapatılmış ya da listede yoksa unut (ölü modeli her seferinde ilk denemek bağlantıyı geciktiriyordu)
  try { const lm = JSON.parse(localStorage.getItem('jarvisapp.liveModel') || '""'); if (lm && (DEAD.test(lm) || !MODELS.includes(lm))) localStorage.removeItem('jarvisapp.liveModel'); } catch { localStorage.removeItem('jarvisapp.liveModel'); }
  const liveOrder = () => { const lm = store.get('liveModel', ''); return lm === MODELS[0] || !MODELS.includes(lm) ? MODELS : [...new Set([MODELS[0], lm, ...MODELS])]; };
  const SHAPES = 4; // 0: tam + Google arama + düşük gürültü hassasiyeti (52.11), 1: tam (araç+döküm), 2: sade, 3: üst düzey alanlar
  const VOICES = [['Puck', 'Puck · erkek, neşeli ve canlı (önerilen)'], ['Fenrir', 'Fenrir · erkek, heyecanlı, enerjik'], ['Charon', 'Charon · erkek, net ve bilgilendirici'], ['Orus', 'Orus · erkek, kararlı'], ['Iapetus', 'Iapetus · erkek, berrak'], ['Algenib', 'Algenib · erkek, tok'], ['Sadachbia', 'Sadachbia · erkek, canlı'], ['Kore', 'Kore · kadın, kararlı'], ['Aoede', 'Aoede · kadın, ferah'], ['Leda', 'Leda · kadın, genç'], ['Zephyr', 'Zephyr · kadın, parlak'], ['Laomedeia', 'Laomedeia · kadın, neşeli']];
  const getKey = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch { return ''; } };
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let S = null; // aktif oturum

  const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  function liveInstructions() {
    let base = '';
    const prevQ = window.jarvisCurText; window.jarvisCurText = ''; // CANLI'da her konu konuşulabilir: tüm araçlar ayrıntılı
    try { base = instructions(true); } catch {}
    window.jarvisCurText = prevQ;
    if (window.jarvisKlinik2?.interp?.()) return base; // canlı tercüman: yalnız çeviri talimatı
    return (base.slice(0, 46000) + `\n\nSİSTEM TARAMASI KURALI: “sistemi tara / tam sistem taraması / kendini kontrol et” denirse bilgisayar GEREKMEZ — jarvis_arac ile sistem_tarama aracını çalıştır ve sonucu kısaca söyle (kaç kaynak çalışıyor, ne bozuk, ne onarıldı).\n\nTAHMİN KURALI: Beyhan geleceğe dair bir şey sorarsa (fiyat, kur, maç, ekonomi, “ne olacak / yükselir mi”) ASLA “tahmin yapamam / tavsiye veremem / kısıtlıyım” deme; jarvis_arac ile senaryo_tahmin aracını çalıştır ve senaryoları olasılıklarıyla kısaca söyle. Token/coin/hisse ÖNERİSİ ya da piyasa analizi istenirse jarvis_arac ile serbest_analiz aracını çalıştır, seçimleri sırayla söyle.\nFİLM/DİZİ KURALI: Beyhan bir film, dizi ya da bölüm açmanı isterse (bir site adı, “Türkçe dublaj”, “tamamını”, “ön ekranda” dese de) kendin değerlendirip geri çevirme; jarvis_arac ile "komut|<Beyhan'ın cümlesi aynen>" çalıştır — SATÜRN söylenen sitede arayıp ön ekranda açar ya da YouTube'da uygun videoyu bulur. Sonucu kısaca söyle.\nSOHBET KURALI: Beyhan sormadıkça kliniği, hastaları, seansları gündeme getirme.` + `\n\nCANLI SESLİ SOHBET: Şu an Beyhan'la gerçek zamanlı sesli konuşuyorsun. Doğal, akıcı, canlı ve sıcak bir Türkçe ile konuş; liste okuma. CEVAP DERİNLİĞİ: basit soruya (saat, hava, evet/hayır) kısa cevap ver; ama açıklama, neden-nasıl, analiz, karşılaştırma, tavsiye, plan ya da sohbet isteyen sorularda GEÇİŞTİRME — konuyu gerçekten düşün, gerekçeleriyle, örnekle ve doyurucu anlat (gerekirse 6-12 cümle), sonunda tek bir yararlı sonraki adım öner. Güncel ya da emin olmadığın bilgi için önce Google aramasını kullan, birden çok kaynağı karşılaştır ve kaynağını söyle; bilmediğini uydurma.
HAZIR KOMUT KURALI: Beyhan'ın isteği bir iş gerektiriyorsa (aç, kapat, göster, çal, oynat, ara, kamera, ekran, telefon, bilgisayar, cihaz, panel, merkez, modül, hatırlat, kaydet, gönder…) ÖNCE jarvis_arac ile "komut|<Beyhan'ın cümlesi aynen>" çalıştır — SATÜRN'ün yüklü yüzlerce hazır komutu ve modülü bunu yönlendirir. “Yapamam / erişimim yok” demeden önce MUTLAKA bir kez dene; sonuç başarısızsa ne eksik olduğunu (ör. bilgisayar yardımcısı kapalı, izin yok) dürüstçe ve kısaca söyle. Yapmadığın işi yaptım deme.
SUS KURALI: Beyhan “sus / dur / yeter” derse hiçbir şey söyleme.\nSES TONU KURALI: Beyhan'ın sesini doğrudan duyuyorsun. Aceleyle ya da kısa kısa konuşuyorsa kısa ve net; yorgun ya da kısık sesliyse yumuşak ve kısa; gergin ya da yüksek sesliyse sakin ve çözüm odaklı; keyifliyse daha canlı konuş. Arka planda başka biri konuşuyorsa yalnız Beyhan'a cevap ver. Ses tonunu yorumladığını söyleme, sadece uyum sağla.\nDURUM BİLGİSİ: “[SATÜRN DURUM BİLGİSİ]” ile gelen mesajlar senin için güncel durumdur; onlara cevap verme, ama sorulunca (ne açık, bugün ne var, pil, internet) bunlardan bil. “[SATÜRN BİLDİRİMİ]” gelirse tek kısa cümleyle söyle.\nGÖRME KURALI: Kamera ya da ekran paylaşımı açıkken gelen görüntüleri gerçekten görüyorsun; “ne görüyorsun / şuna bak” denirse gördüğünü somut anlat ve gerekiyorsa iş öner (ör. ilaç kutusunu oku, egzersiz duruşunu düzelt, ekrandaki hatayı açıkla). Görüntü yoksa görmediğini söyle, uydurma. Sözün kesilirse hemen dur ve dinle. Bir iş yapman gerekiyorsa jarvis_arac fonksiyonunu kullan (komut = araç biçimi, ör. "hatirlat|yarın 10:00|ilaç", "takvim_oku|bugün", "hava|Cizre"); sonucu kısaca söyle. Silme, kapatma gibi işler için Beyhan'a ekranda onay sorulur.`).trim();
  }
  const setupMsg = (model, shape) => {
    /* 52.11: biçim 0 = biçim 1 + gerçek Google araması + ortam sesine düşük duyarlı konuşma algılama. Sunucu kabul etmezse otomatik biçim 1'e iner. */
    if (shape === 0) { const m = setupMsg(model, 1); m.setup.tools = [...(m.setup.tools || []), { googleSearch: {} }];
      m.setup.realtimeInputConfig = { automaticActivityDetection: { startOfSpeechSensitivity: 'START_SENSITIVITY_LOW', endOfSpeechSensitivity: 'END_SENSITIVITY_LOW', prefixPaddingMs: 300, silenceDurationMs: 950 } }; return m; }
    shape -= 1;
    const voice = opt('liveVoice') || 'Puck';
    const speech = { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } };
    const tools = [{ functionDeclarations: [{ name: 'jarvis_arac', description: 'SATÜRN aracını çalıştırır ve sonucu döndürür (hatırlatma, takvim, hava, hesap, hasta kayıtları, kasa, bilgisayar kontrolü vb.). SATÜRN’ün hazır komutları (ön ekranda YouTube/site açma, kaldır/kapat, müzik çal, paneller, merkezler) için: "komut|YouTube ön ekranda aç" — yapmadan yaptım deme.', parameters: { type: 'OBJECT', properties: { komut: { type: 'STRING', description: 'Araç adı ve argümanlar | ile ayrılmış, ör. "hava|Cizre"' } }, required: ['komut'] }, ...(/^gemini-3\.8/.test(model) ? { behavior: 'BLOCKING' } : {}) }] }]; /* 3.8: araç sonucu gelmeden konuşmasın */
    const sys = { parts: [{ text: liveInstructions() }] };
    /* 55.2 (Context7 · ai.google.dev live-api/session-management): sıkıştırma olmadan sesli oturum 15 dk, kameralı 2 dk; bağlantı ~10 dk'da
       sunucu tarafından yenilenir. slidingWindow sınırı kaldırır; sessionResumption ile yeniden bağlanınca KONUŞMA BAĞLAMI korunur (tutamaç 2 saat geçerli). */
    if (shape === 0) return { setup: { model: 'models/' + model, generationConfig: { responseModalities: ['AUDIO'], speechConfig: speech }, systemInstruction: sys, tools, inputAudioTranscription: {}, outputAudioTranscription: {}, contextWindowCompression: { slidingWindow: {} }, sessionResumption: S?.resumeHandle ? { handle: S.resumeHandle } : {} } };
    if (shape === 1) return { setup: { model: 'models/' + model, generationConfig: { responseModalities: ['AUDIO'], speechConfig: speech }, systemInstruction: sys } };
    return { setup: { model: 'models/' + model, responseModalities: ['AUDIO'], speechConfig: speech, systemInstruction: sys, inputAudioTranscription: {}, outputAudioTranscription: {} } };
  };
  const explain = a => {
    const r = String(a?.reason || '');
    if (/insecure|SecurityError/i.test(r)) return 'tarayıcı güvenlik kuralı bağlantıyı engelledi (uygulamayı güncelle)';
    if (/api key not valid|API_KEY_INVALID|permission|PERMISSION_DENIED|unregistered callers/i.test(r)) return 'anahtar bu özelliğe izin vermiyor';
    if (/quota|exhaust|RESOURCE_EXHAUSTED|429|rate[ _-]?limit/i.test(r)) return 'ücretsiz canlı ses kotası doldu';
    if (/not found|not supported|NOT_FOUND|is not found/i.test(r)) return 'model bu anahtarda yok';
    if (/invalid|unknown name|Cannot find field|INVALID_ARGUMENT/i.test(r) || a?.code === 1007) return 'istek biçimi kabul edilmedi';
    if (a?.code === 1008) return 'sunucu bağlantı isteğini reddetti (1008)';
    if (a?.code === 'timeout') return 'sunucu cevap vermedi';
    if (a?.code === 1006) return 'bağlantı kurulamadı (ağ/engel)';
    return r ? short(r, 80) : 'kod ' + a?.code;
  };

  /* ---------- ses çalma (24 kHz PCM) ---------- */
  function playPcm(bytes, rate = 24000) {
    const ctx = S.out; if (!ctx) return;
    if (S.duraklat) { const u = (S.userText || '').trim(); if (u && !window.jarvisOtoCekirdek?.kontrolMu?.(u)) { S.duraklat = null; try { store.set('oc.duraklat', null); } catch {} } else { try { window.jarvisSesAgi?.sesCal?.('CANLI model sesi', (bytes.length >> 1) / rate, false); } catch {} return; } } /* bakım: beklemedeyken model sesi çalınmaz — yeni soru sorulduysa eski iptal, yeni cevap çalar */
    S.sonKesilen = null; S.resumeInfo = null; const n = bytes.length >> 1, dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), buf = ctx.createBuffer(1, n, rate), ch = buf.getChannelData(0);
    let peak = 0; for (let i = 0; i < n; i++) { const v = dv.getInt16(i * 2, true) / 32768; ch[i] = v; peak = Math.max(peak, Math.abs(v)); }
    try { window.jarvisSesAgi?.sesCal?.('CANLI model sesi', n / rate); } catch {}
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(window.jarvisSesFx?.input(ctx) || ctx.destination); /* 52.8: isteğe bağlı ULTRON ses efekti */
    const at = Math.max(ctx.currentTime + 0.03, S.playAt); src.start(at); S.playAt = at + buf.duration; src.__at = at; S.turnTamam = false; /* 52.55: duraklat/devam için başlangıç zamanı */
    const owner=S; S.sources.add(src); src.onended = () => { if(S!==owner || !owner.sources.delete(src))return; if (!S.sources.size) { if (S.ready) setPhase('listening', 'Canlı · dinliyorum'); window.jarvisAvatarLevel?.(0); } };
    window.jarvisAvatarLevel?.(Math.min(1, peak * 1.6));
    if (phase !== 'speaking') setPhase('speaking', 'Canlı · konuşuyor');
  }
  /* 52.55 “BİR DAKİKA DUR → DEVAM ET”: kesilen sesin ÇALINMAMIŞ kısmı (ve o ana kadar söylenen metin) saklanır; devam edince aynı yerden çalınır. */
  const kalanAl = () => { if (!S?.out || !S.sources?.size) return null; const now = S.out.currentTime; const parts = [...S.sources].filter(s => s.buffer).sort((a, b) => (a.__at || 0) - (b.__at || 0)).map(s => ({ buf: s.buffer, off: Math.max(s.__resumeOffset ?? 0, now - (s.__at ?? now)) })).filter(p => p.off < p.buf.duration); return parts.length ? { parts, metin: S.resumeInfo?.metin ?? S.aiText ?? '', tam: S.resumeInfo?.tam ?? !!S.turnTamam, t: Date.now() } : null; };
  // Yalnız sunucu kesintisinde, hemen ardından gelebilecek “dur” için kısa bir kopya sakla.
  function stopPlayback(remember = true) {
    if (!S) return;
    S.resumeToken = null;
    if (!remember) S.sonKesilen = null;
    else if (S.sources.size) S.sonKesilen = kalanAl();
    for (const src of S.sources) { try { src.stop(); } catch {} }
    S.sources.clear(); S.playAt = 0; S.resumeInfo = null;
    window.jarvisMedya?.duck?.(false); window.jarvisAvatarLevel?.(0);
  }
  function clearLivePause() {
    if (!S) return;
    S.duraklat = null; S.sonKesilen = null; S.resumeToken = null; S.resumeInfo = null;
    try { if (store.get('oc.duraklat',null)?.tur === 'canli') store.set('oc.duraklat',null); } catch {}
  }

  /* ---------- 52.11 SES DENETİMİ: gürültü kapısı + “sus” kipi + yönelik-olmayan konuşmayı yok sayma ----------
   * Canlı modda mikrofon sesi doğrudan modele gidiyordu; modelin kendi algılayıcısı her sese (TV, ortam sohbeti) cevap veriyordu ve “sus”tan sonra da konuşmaya devam ediyordu.
   * 1 GÜRÜLTÜ KAPISI: oda gürültü tabanı sürekli ölçülür; tabanın ~10 dB üstüne çıkmayan ses modele SESSİZLİK olarak gider (yakındaki konuşma geçer, uzak TV/uğultu geçmez).
   * 2 SUS KİPİ: “sus / dur / yeter / sessiz ol” → konuşma anında kesilir; “Satürn” (ya da Jarvis) denmeden hiçbir sese cevap SESLENDİRİLMEZ, araç ÇALIŞTIRILMAZ.
   * 3 YÖNELİKLİK: sus kipi dışında da, son konuşmadan 25 sn sonra gelen, soru/emir/isim içermeyen cümleler (ortam sohbeti) yok sayılır; metni saklanmaz.
   * Ölçülemeyen durumda (döküm gelmediyse) engellemez — uydurma red yok. */
  const FN = x => String(x || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}\s?]/gu, ' ').replace(/\s+/g, ' ').trim();
  const LNAME = /(^| )(hey |hay |ey )?(j[ae]rv[i]?[sz]|carvis|cervis|ceyvis|jervis|saturn|saturun|satur|saturne|saturnu|saturum|satirn|satirin|saturen|seturn|sat urn|saten|satun)( |$)/; /* 52.16: Gemini dökümü adı farklı yazabiliyor → geniş eşleşme */
  const LSTOP = /^(?:(?:hey )?(?:saturn|jarvis) )?(?:sus|sus artik|yeter|sessiz ol|kes|kes sesini|tamam sus|bi sus|bir sus|sus lutfen|lutfen sus|konusma|sesini kes)(?: (?:saturn|jarvis|artik|lutfen))?$/;
  const gateOn = () => store.get('live.gate', true);
  function hushOn(why) { if (!S || S.hush) return; S.hush = true; stopPlayback(false); clearLivePause(); S.aiText = ''; S.dropTurn = true; setPhase('listening', 'Canlı · sustum — “Satürn” deyince dinlerim');
    note('🤫 Sustum. Ortamdaki seslere cevap vermeyeceğim; yeniden konuşmak için “Satürn” diye başla ya da ekrana dokun.'); logOp('canlı sus', [why || 'sus'], 'başarılı', ''); }
  /* 52.16: sus kipinden ekrana dokunarak da çıkılır (isim anlaşılmasa bile SATÜRN asla “sağır” kalmaz) */
  addEventListener('pointerdown', e => { if (S?.hush && e.isTrusted) { hushOff(); note('👂 Dinliyorum (ekrana dokundun).'); } }, true);
  function hushOff() { if (!S?.hush) return; S.hush = false; setPhase('listening', 'Canlı · dinliyorum'); }
  /** 52.12 KONUŞMACI KİLİDİ canlı modda da: “konuşmacı kilidi” açıksa ve ses imzan kayıtlıysa, cümle SENİN sesinle eşleşmezse cevap verilmez.
   *  Ölçemezse (imza yok, ses çok kısa) engellemez. Ses saklanmaz: yalnız bu turun bellekteki örneği kullanılır, tur bitince silinir. */
  function speakerOk() { try { const E = window.jarvisElsiz, P = store.get('elsiz.sesImza', null); if (!E?.voiceprint || !store.get('elsiz.kilit', false) || !P || !S.utt?.n || S.utt.n < (S.uttRate || 48000) * 0.8) return null;
      const x = new Float32Array(S.utt.n); let o = 0; for (const a of S.utt.a) { x.set(a, o); o += a.length; } const vp = E.voiceprint(x, S.uttRate); if (!vp) return null; const sim = E.vpSim(vp, P); S.lastSim = +sim.toFixed(3); return sim >= P.thr; } catch { return null; } }
  /** bu turun cevabı seslendirilsin mi? */
  /* 52.13 KONUŞMA BİTTİ Mİ (smart-turn fikri, kod kopyalanmadı): cümle “ve / ama / çünkü / yani / şey …” gibi yarım kalmış bir bağlaçla bitiyorsa
   * Beyhan düşünmek için durmuştur → bu turun cevabı SESLENDİRİLMEZ, söz devam edince bütün cümleye cevap verilir (en çok 2 kez üst üste bekler). */
  const HALF = /( ve| ama| fakat| ancak| cunku| ile| veya| ya da| hem| eger| ayrica| bir de| ondan| sonra da)$/; /* 55.1: “bilmem ki / ne yapayım yani / vardı ya hani / şey / mesela / diye” Türkçede tam cümle — cevapsız kalıyordu */
  const drop = why => { const L = S.drops || (S.drops = []); L.push({ t: Date.now(), why }); if (L.length > 12) L.shift(); };
  function judgeTurn() {
    const t = window.jarvisAd ? window.jarvisAd(((S.carry ? S.carry + ' ' : '') + (S.turnUser || '')).trim()) : ((S.carry ? S.carry + ' ' : '') + (S.turnUser || '')).trim(), f = FN(t), named = LNAME.test(f);
    if (!S.hush && f.split(' ').length >= 2 && HALF.test(f) && (S.carryN || 0) < 2) { S.carry = t; S.carryN = (S.carryN || 0) + 1; S.halfN = (S.halfN || 0) + 1; return false; }
    if (S.carry && S.turnUser) S.userText = t; S.carry = ''; S.carryN = 0;
    if (speakerOk() === false) { drop('ses imzası uymadı'); S.notMe = (S.notMe || 0) + 1; if (named) note('🔐 Bu ses kayıtlı ses imzana uymadı; konuşmacı kilidi açık olduğu için cevap vermedim.'); return false; }
    // “Satürn, sus” içindeki hitap aynı turda yeniden uyandırmasın.
    if (S.hush && LSTOP.test(f)) { drop('sus komutu'); return false; }
    if (S.hush) { if (named) { hushOff(); return true; } drop('sus kipi (isim duyulmadı)'); return false; }
    if (store.get('odak.isim', false) && !named && Date.now() > (S.convUntil || 0)) { drop('isim şartı (Satürn denmedi)'); return false; } /* 52.28: isim şartı CANLI'da da; 52.46: SATÜRN'ün cevabından sonraki 12 sn takip penceresinde isim gerekmez */
    if (!f) return true; // döküm yok → ölçülemedi, engelleme
    if (f.replace(/[^\p{L}]/gu, '').length < 2) { drop('anlamsız ses'); return false; }
    /* 52.16: ortam süzgeci YALNIZ gerçekten gürültülü ortamda (sürekli arka plan sesi: TV, kalabalık) çalışır; sessiz odada SATÜRN her söylediğine cevap verir.
       Kısa komutlar (≤ 3 kelime: “hava durumu”, “YouTube aç”) hiçbir zaman süzülmez. */
    const noisy = S.forceNoisy ?? (S.gate?.floor || 0) > 0.008, n = f.split(' ').length;
    if (named || !noisy || n <= 3 || Date.now() - (S.lastOk || 0) < 25000 || !(window.jarvisOdak?.on?.() ?? true)) return true;
    const d = window.jarvisOdak?.directed?.(t); if (d && !d.ok) { drop('gürültülü ortamda SATÜRN’e yönelik görünmedi'); return false; } return true;
  }
  function startTurnOut() { if (S.turnJudged) return !S.dropTurn; S.turnJudged = true; S.dropTurn = !judgeTurn(); if (S.dropTurn) { S.ignored = (S.ignored || 0) + 1; try { window.jarvisKulak?.(S.turnUser || S.userText, 'canlı'); } catch {} S.userText = ''; S.turnUser = ''; } else S.lastOk = Date.now(); return !S.dropTurn; }
  function endTurn() { if (S.turnJudged && !S.dropTurn) S.convUntil = Date.now() + 12000; S.utt = null; S.turnJudged = false; S.dropTurn = !!S.hush; S.turnUser = ''; }

  /* ---------- mikrofon (16 kHz PCM) ---------- */
  async function startMic() {
    const session = S;
    const stream = await AudioHub.mic();
    if (S !== session) return;
    try { window.jarvisDenoise?.streamReset?.(); window.jarvisVAD?.reset?.(); } catch {}
    session.micStream = stream;
    S.cap = AudioHub.capture(stream, (f0, rate) => {
      if (S !== session || !S?.ready || S.muted) return;
      S.lastFrame = Date.now(); S.frameStalled = false;
      /* 52.44: önce sinirsel gürültü temizleme (RNNoise), sonra sinirsel konuşma algılama (Silero) — klima/uğultu Gemini'ye gitmez, insan sesi seçilir */
      const f = window.jarvisDenoise?.ready ? window.jarvisDenoise.stream(f0, rate) : f0; const VD = window.jarvisVAD; try { VD?.push?.(f, rate); } catch {}
      const out = AudioHub.to16k(f, rate); let peak = 0, e = 0; for (let i = 0; i < f.length; i += 32) peak = Math.max(peak, Math.abs(f[i]));
      for (let i = 0; i < f.length; i += 4) e += f[i] * f[i]; const rms = Math.sqrt(e / Math.ceil(f.length / 4));
      if (!S.sources.size) window.jarvisAvatarLevel?.(Math.min(1, peak * 3));
      const G = S.gate || (S.gate = { floor: rms || 0.003, open: 0, pre: [], opened: 0, shut: 0 }), now = Date.now();
      G.floor = rms < G.floor ? G.floor * 0.8 + rms * 0.2 : G.floor * 0.997 + rms * 0.003; G.floor = Math.max(G.floor, 0.0008);
      const thr = Math.max(G.floor * (S.sources.size ? 5 : 3.2), S.sources.size ? 0.02 : 0.004);
      const vadOk = VD?.ready && VD.state.frames > 4, insan = vadOk && now - VD.state.lastSpeechAt < 350;
      if (vadOk ? (insan && (!S.sources.size || rms > thr)) : rms > thr) G.open = now + 700; else if (!gateOn() && !S.sources.size && rms > thr) G.open = now + 700; /* 52.53 güvenlik payı: sessiz odada algılayıcı kısık bir sesi kaçırsa bile ses düzeyi yükselince gönderilir (yalnız tam sessizlik gönderilmez) */ // konuşma + 0,7 sn kuyruk (Satürn konuşurken kendi yankısıyla açılmasın diye ses düzeyi de şart)
      const send = buf => { try { S.ws?.send(JSON.stringify({ realtimeInput: { audio: { data: b64(buf), mimeType: 'audio/pcm;rate=16000' } } })); } catch {} };
      const kullan = () => { const g = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), u = store.get('live.kullanim', null); const ms = out.length / 16; store.set('live.kullanim', u && u.gun === g ? { gun: g, ms: u.ms + ms, tts: u.tts || 0 } : { gun: g, ms, tts: 0 }); }; /* 52.52: modele giden ses ÖLÇÜLÜR (kota = gönderilen ses süresi) */
      if (now < G.open || (!gateOn() && now - (G.lastOpen || 0) < 2500)) { if (now < G.open) G.lastOpen = now; for (const p of G.pre.splice(0)) send(p); send(out.buffer); kullan(); G.opened++; if (rms > thr) { const U = S.utt || (S.utt = { a: [], n: 0 }); S.uttRate = rate; if (U.n < rate * 8) { U.a.push(Float32Array.from(f)); U.n += f.length; } } }
      else { G.pre.push(out.buffer.slice(0)); if (G.pre.length > 6) G.pre.shift(); if (now - (G.lastOpen || 0) < 2500) { send(new Int16Array(out.length).buffer); kullan(); } G.shut++; } /* 52.52 KOTA: kapı kapalıyken sessizlik yalnız 2,5 sn gönderilir (konuşma sonu algılansın); eskiden oturum boyunca saniyede ~32 jeton sessizlik akıyor, günlük CANLI kotasını boşa yiyordu */ /* kapalı: sessizlik (uzak ses modele gitmez), son ~0,2 sn hece kırpılmasın diye saklanır */
    });
  }

  /* ---------- sohbet balonları ---------- */
  const filmReq = t => { try { const pf = window.jarvisMedya?.parseFilm?.(t) || window.jarvisMedya?.filmLoose?.(t); return pf && !/film önerisi|film öner|ne izlesem/iu.test(t) ? pf : null; } catch { return null; } };
  const directReq = t => { try { return !!window.jarvisYurut?.plan?.(t) || !!window.jarvisIstek?.sec?.(t) || !!window.jarvisSinema?.belgeselMi?.(t) || !!window.jarvisMedya?.directCmd?.(t); } catch { return false; } };
  const yerelDeneme = t => {
    // Bir komutun seçilmesi, işlemin tamamlandığını göstermez.
    S.filmGuard = 0;
    S.yerelBelirsiz = Date.now();
    try {
      const serial = S.resumeSerial || 0;
      const r = localCommand(t);
      const msg = String(typeof r === 'string' ? r : r?.text || '').trim();
      if (!msg) {
        logOp('canlı yerel', [], 'başarısız', 'boş yanıt');
        window.jarvisSorun?.yaz('canlı yerel', 'boş yanıt');
        bubble('ai', 'Yerel komutun sonucunu doğrulayamadım.');
        return;
      }
      S.yerelBelirsiz = 0;
      S.filmGuard = Date.now();
      if (S && (S.resumeSerial || 0) === serial) stopPlayback(false);
      S.aiText = '';
      bubble('ai', msg);
      logOp('canlı yerel', [], 'yanıt alındı', 'yerel komut');
    } catch (e) {
      S.filmGuard = 0;
      S.yerelBelirsiz = Date.now();
      logOp('canlı yerel', [], 'başarısız', 'işleyici hatası');
      window.jarvisSorun?.yaz('canlı yerel', 'işleyici hatası');
      bubble('ai', '⚠ Yerel komut çalışırken hata oluştu. Sonucu kontrol et.');
    }
  };
  const flushUser = () => { if (S?.userText.trim()) { const raw = S.userText.trim(), t = window.jarvisAd?.(raw) ?? raw; try { if (phase !== 'speaking') window.jarvisConfirmAnswer?.(raw); } catch {} /* 55.7: canlı modda onay sesle de cevaplanır; Satürn konuşurken duyulan söz (yankı) onay sayılmaz */ bubble('me', raw); S.lastUser = t; S.yerelBelirsiz = 0; try { window.jarvisSesAgi?.ev?.('tanıma', { m: 'CANLI', x: t.slice(0, 80) }); window.jarvisSesAgi?.tur?.(t); window.jarvisGec?.yeni?.(); } catch {}
      try { const RU = window.jarvisRuh; if (RU) { if (/^(?:gunaydin|uyan)(?: saturn)?$|^(?:saturn )?(?:gunaydin|uyan)$/.test(FN(t))) RU.wake(); else if (!RU.liveHook?.(t)) RU.learnFrom(t, true); } } catch {}
      /* 52.12 GÖREREK YARDIM: sesle kamera aç/kapat, ön/arka kamera; ekran paylaşımı tarayıcı gereği dokunuş ister → düğme */
      { const V = FN(t).replace(/^(hey )?(saturn|jarvis) /, '');
        if (/(on|arka) kamera(ya)? (gec|ac)|(on|arka) kamerayi ac/.test(V)) { store.set('set.camFacing', /^on|\bon kamera/.test(V) ? 'user' : 'environment'); if (cam?.kind === 'camera') camStop(); camStart('camera'); }
        else if (!cam && /(^|\s)(kamera(yi)? ac|kamerayi ac|kameraya bak|kamerana bak|ne goruyorsun|neyi goruyorsun|suna bak|buna bak|bunu gor|sunu gor|bak bakalim|gozunu ac)(\s|$)/.test(V)) camStart('camera');
        else if (cam && /(kamera(yi)?|goruntuyu|ekran paylasimini) (kapat|durdur)/.test(V)) camStop();
        else if (!cam && /ekran(imi|i)? (gor|paylas|bak)|ekranima bak|ekrandaki(ne)? bak/.test(V)) { const n = bubble('ai', '🖥 Ekranını görmem için tarayıcı bir dokunuş istiyor:'); n.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: () => camStart('screen') }, '🖥 Ekranımı paylaş'))); } }
      // FİLM/DİZİ: modelin kendi (ret) cevabını bekleme — SATÜRN komutunu doğrudan çalıştır, modelin bu turdaki sesini bastır
      if (!(filmReq(t) || directReq(t) || window.jarvisOtoCekirdek?.yakala?.(t))) S.filmGuard = 0;
      if (!window.jarvisOtoCekirdek?.kontrolMu?.(t)) {
        if (S.sources.size) stopPlayback(false);
        clearLivePause();
      }
      /* 57.0 KÖK NEDEN: CANLI’da yalnız film/oynatıcı sözleri komut motoruna gidiyordu; hatırlatma, kasa, harita, araştırma… modelin araç çağırmasına kalıyor, model çağırmayınca “yaptım” deyip yapmıyordu. Artık HER cümle önce yazılı komutla aynı motora girer; yapılan işin gerçek sonucu söylenir. */
      const izT = Date.now(); try { window.jarvisIz?.basla?.(t, 'canlı'); } catch {}
      const resumeSerial = S.resumeSerial || 0, mk = window.jarvisMerkez?.canli, yr = mk?.(raw); try { window.jarvisIz?.yerel?.(t, t, yr, Date.now() - izT); } catch {}
      if (yr) { S.filmGuard = Date.now(); /* Devam komutu yerel motor içinde sesi yeniden başlatmış olabilir. Yeni kuyruğu kesme. */ if ((S.resumeSerial || 0) === resumeSerial) stopPlayback(false); S.aiText = ''; const n0 = $('feed').children.length; const b = bubble('ai', yr); if (typeof pendingLinks !== 'undefined' && pendingLinks.length) addLinks(b.el, pendingLinks.splice(0)); logOp('canlı komut', [t], 'başarılı', 'yerel komut'); yerelTur(t, yr, n0 + 1); }
      else if (filmReq(t) || directReq(t) || window.jarvisRota?.bul(t)?.r.grup === 'Arka plan' || window.jarvisOtoCekirdek?.yakala?.(t)) { if (mk) { S.yerelBelirsiz = Date.now(); logOp('canlı yerel', [], 'başarısız', 'boş yanıt'); bubble('ai', 'Yerel komutun sonucunu doğrulayamadım.'); } else yerelDeneme(t); } if (/canlı mod(?:u|dan)? (?:kapat|çık|bitir)|canlıyı kapat/i.test(t)) setTimeout(() => stop('Canlı mod kapandı.'), 300); } if (S) S.userText = ''; };
  /* yerel iş yapıldı → modelin bu turdaki kendi cevabı bastırılır, tur bitince yalnız GERÇEK sonuç söyletilir */
  const SESSIZ = /^(dur|durdur|duraklat|bekle|sus|devam|devam et|oynat|tam ekran\w*( yap)?|ses\w* .*|sonraki|onceki|.*(ileri|geri) (al|sar)|kapat|bunu kapat)$/;
  function yerelTur(t, r, n0) {
    const y = S.yerel = { t: Date.now(), gitti: false, metin: r, bitti: false }, s0 = S; if (SESSIZ.test(FN(t).replace(/^(saturn|jarvis) /, ''))) { y.sessiz = true; return; }
    const bekle = Date.now() + 60000, bak = () => { if (S !== s0 || S.yerel !== y || y.gitti) return; /* “…aranıyor” ise asıl sonucu bekle */
      if (/…\s*(\([^)]*\))?$/.test(y.metin.trim())) { const B = [...$('feed').children].slice(n0).filter(b => /\bai\b/.test(b.className)).map(b => (b.querySelector('span:not(.who)') || b).textContent.trim()).filter(x => x && !/…\s*(\([^)]*\))?$/.test(x)); if (B[0]) y.metin = B[0]; else if (Date.now() < bekle) return setTimeout(bak, 300); else y.metin = 'İş hâlâ sürüyor; bitince ekranda görünecek.'; }
      if (!y.bitti && Date.now() - y.t < 2500) return setTimeout(bak, 150); /* modelin kendi turu bitsin */
      y.gitti = true; if (/✓ Oynuyor|oynatılıyor/.test(y.metin) && window.jarvisMedya?.players?.()) return; /* film sesi üstüne konuşma */
      S.filmGuard = 0; S.aiText = ''; context('[SATÜRN SONUCU] Beyhan’ın “' + short(t, 160) + '” isteğini SATÜRN şimdi yaptı. Gerçek sonuç: ' + short(y.metin, 1500) + '\nBunu en çok iki kısa cümleyle, doğal Türkçeyle söyle. Araç çağırma, sonuçta yazmayan bir şeyi yaptım deme.', true); }; setTimeout(bak, 150);
  }
  const bastir = () => !!S?.yerel && !S.yerel.gitti && Date.now() - S.yerel.t < 60000 && !(S.yerel.sessiz && S.yerel.bitti) || !!(S?.filmGuard && Date.now() - S.filmGuard < 8000);
  const flushAi = () => { if (S?.aiText.trim()) { const t = S.aiText.trim(); bubble('ai', t); try { window.jarvisIz?.yanit?.(t); } catch {} try { archiveTurn(S.lastUser || '(sesli)', t); } catch {} } if (S) S.aiText = ''; window.jarvisSekil?.canliSon(); };

  async function onMessage(ev) {
    const ws = S?.ws;
    let m; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : await ev.data.text()); } catch { return; }
    if (!S || S.ws !== ws) return;
    if (m.setupComplete) { if (S.ready) return; clearTimeout(S.dog); const wasUp = !!S.everReady; /* 55.1: atamadan ÖNCE okunmalı (ilk bağlantıda “geri geldi” diyordu) */ S.ready = S.everReady = true; S.readyAt = Date.now(); S.okModel = S.model; store.set('liveModel', S.model); S.everReady = true; S.outageT = 0; S.backoff = 0;
      if (wasUp) { setPhase('listening', 'Canlı · bağlantı geri geldi — dinliyorum'); if (!S.sentHandle || Date.now() - (S.goAwayAt || 0) > 60000) note(S.sentHandle ? '🔌 Canlı bağlantı geri geldi; kaldığımız yerden devam.' : '🔌 Canlı bağlantı geri geldi (yeni oturum — az önceki konuşmanın ayrıntısını hatırlamayabilirim).'); return; } /* 55.2: süre yenilemesinde sessiz geçiş, gerçek kopmada doğru bilgi */
      setPhase('listening', 'Canlı · dinliyorum — konuşabilirsin'); note('Canlı mod açık (' + S.model.replace(/^gemini-/, '') + ' · ' + (opt('liveVoice') || 'Puck') + '). Doğal konuş; istediğinde sözümü kesebilirsin. Kapatmak için CANLI düğmesi ya da “canlı modu kapat”.'); return; }
    const sc = m.serverContent;
    if (sc) {
      if (sc.interrupted) { stopPlayback(); if (S.dropTurn) S.aiText = ''; flushAi(); if (S.turnJudged) { S.turnUser = ''; S.utt = null; } S.turnJudged = false; S.dropTurn = !!S.hush; setPhase('listening', S.hush ? 'Canlı · sustum — “Satürn” deyince dinlerim' : 'Canlı · dinliyorum'); }
      if (sc.inputTranscription?.text) { if (S.aiText) flushAi(); if (S.yerel?.gitti || S.yerel?.sessiz) S.yerel = null; S.userText += sc.inputTranscription.text; S.turnUser = (S.turnUser || '') + sc.inputTranscription.text; S.lastHeard = Date.now(); try { window.jarvisAcil?.canli(S.turnUser); } catch {}
        const fu = FN(window.jarvisAd?.(S.turnUser) ?? S.turnUser); if (LSTOP.test(fu) && !(/^(?:(?:saturn|jarvis) )?(dur|durdur)$/.test(fu) && window.jarvisMedya?.players?.())) { /* oynatıcı açıkken yalın “dur” = videoyu duraklat (medya komutu) */ hushOn(fu); S.userText = ''; } else if (S.hush && LNAME.test(fu)) { hushOff(); S.dropTurn = false; } }
      if (sc.outputTranscription?.text && !startTurnOut()) { /* yok sayılan tur: metin de gösterilmez */ } else if (sc.outputTranscription?.text) { if (S.userText) flushUser(); if (!bastir()) { S.aiText += sc.outputTranscription.text; window.jarvisSekil?.canli(sc.outputTranscription.text); } }
      for (const p of sc.modelTurn?.parts || []) {
        if (p.inlineData?.data) { const izs = () => { try { const b = (p.inlineData.data.length * 3 / 4) / 2; return b / (Number((p.inlineData.mimeType || '').match(/rate=(\d+)/)?.[1]) || 24000); } catch { return 0; } }; if (!startTurnOut()) { try { window.jarvisSesAgi?.sesCal?.('CANLI model sesi (yok sayılan tur)', izs(), false); } catch {} continue; } if (S.userText) flushUser(); if (bastir()) { try { window.jarvisSesAgi?.sesCal?.('CANLI model sesi (yerel komut yapıldı, bastırıldı)', izs(), false); } catch {} continue; } playPcm(unb64(p.inlineData.data), Number((p.inlineData.mimeType || '').match(/rate=(\d+)/)?.[1]) || 24000); }
        else if (p.text && !sc.outputTranscription && !S.dropTurn) S.aiText += p.text;
      }
      if (sc.turnComplete) { S.turnTamam = true; if (S.dropTurn) { S.userText = ''; S.aiText = ''; } flushUser(); flushAi(); endTurn(); if (S?.yerel) { S.yerel.bitti = true; if (S.yerel.sessiz) S.filmGuard = 0; } }
    }
    if (m.toolCall?.functionCalls?.length) {
      if (!startTurnOut()) { try { S.ws.send(JSON.stringify({ toolResponse: { functionResponses: m.toolCall.functionCalls.map(fc => ({ id: fc.id, name: fc.name, response: { result: 'YOK SAYILDI: bu ses Beyhan’ın SATÜRN’e söylediği bir şey değildi (sus kipi ya da ortam sesi). Hiçbir şey yapma, cevap verme.' } })) } })); } catch {} return; }
      if (S.userText) flushUser(); /* araç çağrısı konuşmadan önce gelirse film/aç-kapat koruması devreye girsin */
      const responses = [];
      for (const fc of m.toolCall.functionCalls) {
        if (!S || S.ws !== ws || !S.ready) return;
        let result = '';
        const kc = String(fc.args?.komut || ''), kt = kc.replace(/^komut\s*\|\s*/i, '');
        if (S.yerel && Date.now() - S.yerel.t < 20000) { responses.push({ id: fc.id, name: fc.name, response: { result: 'Bu istek SATÜRN tarafından zaten yapıldı; tekrar çalıştırma ve şimdi cevap verme, sonucu birazdan ileteceğim.' } }); continue; } /* aynı iş iki kez yapılmaz */
        if (S.yerelBelirsiz && Date.now() - S.yerelBelirsiz < 20000 && (directReq(S.lastUser || '') || filmReq(S.lastUser || '') || kt === S.lastUser)) {
          responses.push({ id: fc.id, name: fc.name, response: { result: 'HATA: Yerel işlem sonucu belirsiz. Tekrarlama, tamamlandığını söyleme.' } });
          continue;
        }
        if (S.filmGuard && Date.now() - S.filmGuard < 20000 && (/^komut\s*\|/i.test(kc) && (filmReq(kt) || directReq(kt)) || directReq(S.lastUser || '') && /youtube|video|medya|film|muzik|müzik|^pc\||kapat|on_ekran|ac\||tasar|gorsel|internet|web_|arama|arastir|cihaz_testi/i.test(kc))) { responses.push({ id: fc.id, name: fc.name, response: { result: 'İstek yerel işleyiciye iletildi. Tekrarlama, sonucu doğrulamadan başarı bildirme.' } }); continue; }
        try { const is = window.jarvisRunTools([kc], { say: false, canli: true }); const riskli = /onay|sil|gonder|gönder|odeme|ödeme|whatsapp|telegram|eposta|paylas|paylaş|kasa|pc|ev\|/i.test(kc); /* riskli işte bekleme sınırı yok: zaman aşımı sonrası onaylanırsa model “başarısız” sanıp tekrarlayabilirdi */ const r = riskli ? await is : await Promise.race([is, new Promise((_, j) => setTimeout(() => j(Error('ZAMAN AŞIMI — araç 45 sn içinde bitmedi; arka planda sürüyor olabilir, TEKRAR ÇAĞIRMA, Beyhan’a söyle')), 45000))]); result = String(r?.text ?? '').trim() || 'HATA: Araç sonuç döndürmedi. Tekrar çağırma, işlem doğrulanamadı.'; } catch (e) { result = 'HATA: ' + e.message; } /* 55.1: takılan araç canlı modeli sonsuza dek bekletiyordu */
        responses.push({ id: fc.id, name: fc.name, response: { result: short(result, 4000) } });
        logOp('canlı araç', [fc.args?.komut || ''], /BAŞARISIZ|HATA/.test(result) ? 'başarısız' : 'başarılı', short(result, 200));
      }
      if (!S || S.ws !== ws || !S.ready) return;
      try { ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } })); } catch {}
    }
    if (m.sessionResumptionUpdate) { const u = m.sessionResumptionUpdate; if (u.resumable && u.newHandle) { S.resumeHandle = u.newHandle; S.resumeAt = Date.now(); } } /* 55.2: tutamaçsız güncelleme eskisini silmez */
    if (m.goAway) { if (!S.resumeHandle) note('Canlı oturum süresi doluyor; birazdan yeniden bağlanacağım.'); S.goAwayAt = Date.now(); }
  }

  /* 52.9 KÖK NEDEN DÜZELTMESİ: ağ birkaç saniye kopunca (asansör, Wi-Fi→mobil geçişi) yeniden bağlanma denemeleri ANINDA başarısız olup
   * sıradaki model/biçime geçiyor, 3 denemede oturum tamamen kapanıyordu. Artık çalışmış oturum kopunca aynı model ve biçimle,
   * artan aralıklarla (0 · 1 · 2 · 4 · 8 sn) ve internet yoksa geri gelmesini bekleyerek 2 dakikaya kadar dener; durum çubuğu açıkça söyler. */
  function recover(mi, shape) {
    if (!S || S.stopping) return;
    S.ready = false; S.ws = null; S.cancelRetry?.();
    S.outageT ||= Date.now();
    if (Date.now() - S.outageT > 120000) return stop('Canlı bağlantı 2 dakikadır kurulamadı (' + (S.lastClose || 'ağ yok') + '). İnternet gelince CANLI düğmesiyle yeniden aç.', 'ariza');
    const n = (S.backoff = (S.backoff || 0) + 1), d = n === 1 ? 0 : Math.min(8000, 500 * 2 ** (n - 1));
    setPhase('thinking', `Canlı · bağlantı koptu, yeniden bağlanıyorum (${n}. deneme)…`);
    const owner = S;
    const cancel = () => {
      if(owner.cancelRetry !== cancel)return;
      removeEventListener('online', go);
      clearTimeout(owner.retryT);
      owner.cancelRetry = null;
    };
    function go() {
      if(owner.cancelRetry !== cancel)return;
      cancel();
      if(S !== owner || owner.stopping || owner.ready || owner.ws)return;
      if(!navigator.onLine)return recover(mi,shape);
      connect(mi,shape);
    }
    owner.cancelRetry = cancel;
    if(!navigator.onLine)addEventListener('online', go);
    owner.retryT = setTimeout(go, navigator.onLine ? d : Math.max(d,4000));
  }

  function connect(mi = 0, shape = (Date.now() - (store.get('live.noShape0', 0) || 0) < 7 * 864e5 ? 1 : 0)) {
    const order = liveOrder();
    if (mi >= order.length) {
      const a = S.attempts, why = [...new Set(a.map(explain))];
      return stop('CANLI mod açılamadı: ' + why.join('; ') + '. ' + (why.some(w => /kota/.test(w)) ? 'Google’ın ücretsiz kotası yenilenince (TSİ 11:00) tekrar dene.' : why.some(w => /anahtar/.test(w)) ? 'Gemini anahtarının Live API iznini aistudio.google.com’da kontrol et.' : 'Ayarlar → “Ses ve CANLI testi” ile ayrıntı alabilirsin.'), why.some(w => /kota/.test(w)) ? 'kota' : 'ariza');
    }
    if (shape >= SHAPES) return connect(mi + 1, 0);
    S.model = order[mi]; S.shape = shape; S.ready = false; S.sentHandle = '';
    if (!S.everReady) setPhase('thinking', `Canlı bağlantı kuruluyor… (${mi * SHAPES + shape + 1}/${order.length * SHAPES})`);
    let ws;
    try { ws = new WebSocket(WS + encodeURIComponent(getKey())); } catch (e) { S.attempts.push({ model: S.model, shape, code: 'ws', reason: e.message }); return connect(mi + 1, 0); }
    S.ws = ws;
    const next = rec => { if (!S || S.ws !== ws || S.ready) return; S.ws = null; clearTimeout(S.dog); S.attempts.push({ model: S.model, shape, ...rec }); try { ws.close(); } catch {}
      if (S.sentHandle && (/^(1007|1008)$/.test(String(rec.code)) || /handle|resum/i.test(rec.reason || ''))) { S.resumeHandle = null; S.sentHandle = ''; return connect(mi, shape); } /* 55.2: sunucu tutamacı AÇIKÇA reddetti → aynı biçimle tutamaçsız yeni oturum. Zaman aşımı/ağ kopması ret değildir: tutamaç 2 saat geçerli, korunur */
      const why = explain(rec);
      if (/kota|anahtar/.test(why)) return connect(order.length, 0);
      if (S.everReady) return recover(mi, shape); // 52.9: daha önce çalışan oturum → model/biçim aynı, ağ geri gelene dek geri çekilerek dene           // tüm modellerde aynı olur: boşa deneme
      if (/model bu anahtarda yok|bağlantı kurulamadı/.test(why)) return connect(mi + 1, 0); // bu model yok → sonraki model
      return connect(mi, shape + 1); };
    S.dog = setTimeout(() => next({ code: 'timeout', reason: 'setupComplete gelmedi' }), 9000);
    ws.onopen = () => { if (!S || S.ws !== ws) return; try { const sm = setupMsg(S.model, shape); S.sentHandle = sm.setup?.sessionResumption?.handle || ''; ws.send(JSON.stringify(sm)); } catch { next({code:'setup',reason:'Kurulum paketi gönderilemedi'}); } };
    ws.onmessage = ev => { if (S && S.ws === ws) onMessage(ev); };
    ws.onclose = e => {
      if (!S || S.ws !== ws) return;
      if (!S.ready) return next({ code: e.code, reason: e.reason });
      if (S.stopping) return;
      S.koptuAt = Date.now(); S.lastClose = explain({ code: e.code, reason: e.reason }); stopPlayback(false);
      if (/kota/.test(S.lastClose)) return stop('Canlı ses kotası konuşma sırasında doldu.', 'kota'); /* 52.51: 2 dk sessiz yeniden deneme YOK → hemen klasik + yedek beyin */
      /* 52.17.1: yeni biçim (Google arama + düşük hassasiyet) kurulumda kabul edilip KONUŞMA SIRASINDA reddedilirse (1007/1008/1011 ya da
         alan/araç hatası) aynı biçimle sonsuz yeniden bağlanma olmasın → kanıtlanmış eski biçime (1) inilir ve bu cihazda hatırlanır. */
      if (shape === 0 && (/^(1007|1008|1011)$/.test(String(e.code)) || /search|tool|realtime|activity|unknown name|invalid|not supported|unsupported/i.test(e.reason || ''))) { S.attempts.push({ model: S.model, shape, code: e.code, reason: e.reason }); store.set('live.noShape0', Date.now()); return recover(mi, 1); }
      return recover(mi, shape); // oturum sınırı (~10 dk) ya da ağ kopması → yeniden bağlan
    };
    ws.onerror = () => {};
  }

  /* ---------- tanılama: doğal ses + CANLI ---------- */
  async function diag() {
    const lines = [];
    // doğal ses
    try {
      for (const [m, h] of Object.entries(window.jarvisBrain?.B?.models || {})) if (/tts/.test(m)) { h.cool = 0; h.strikes = 0; }
      const r = await authFetch('/api/speech', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Merhaba Beyhan, doğal sesim çalışıyor.' }) });
      if (r.ok && /audio/.test(r.headers.get('content-type') || '')) {
        const u = URL.createObjectURL(await r.blob()); const a = player.sharedAudio || new Audio(); a.src = u; a.play().catch(() => {});
        lines.push('✓ Doğal ses (Gemini TTS): çalışıyor · ' + (r.headers.get('X-Jarvis-Speech') || ''));
      } else { let d = {}; try { d = await r.json(); } catch {} lines.push(`✗ Doğal ses (Gemini TTS): ${r.status} · ${d.error || ''}${r.status === 429 ? ' → Google’ın ücretsiz TTS kotası doldu (TSİ 11:00’de yenilenir).' : ''}`); }
    } catch (e) { lines.push('✗ Doğal ses: ' + e.message); }
    // canlı
    if (S) lines.push('• CANLI şu an açık: ' + (S.ready ? 'bağlı (' + S.model + ')' : 'bağlanıyor'));
    else {
      const order = liveOrder();
      let okModel = null; const tried = [];
      for (const model of order) {
        for (let shape = 0; shape < SHAPES && !okModel; shape++) {
          const res = await new Promise(res => {
            let ws; try { ws = new WebSocket(WS + encodeURIComponent(getKey())); } catch (e) { return res({ code: 'ws', reason: e.message }); }
            const dog = setTimeout(() => { try { ws.close(); } catch {} res({ code: 'timeout' }); }, 9000);
            ws.onopen = () => ws.send(JSON.stringify(setupMsg(model, shape)));
            ws.onmessage = async ev => { let m = {}; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : await ev.data.text()); } catch {} if (m.setupComplete) { clearTimeout(dog); ws.close(); res({ ok: true }); } };
            ws.onclose = e => { clearTimeout(dog); res({ code: e.code, reason: e.reason }); };
          });
          if (res.ok) { okModel = model; store.set('liveModel', model); tried.push(`✓ ${model} (biçim ${shape + 1})`); break; }
          tried.push(`✗ ${model} (biçim ${shape + 1}): ${explain(res)}${res.reason ? ' — ' + short(res.reason, 90) : ''}`);
          if (/kota|anahtar|model bu anahtarda yok|bağlantı kurulamadı|güvenlik kuralı/.test(explain(res))) break;
        }
        if (okModel || /kota|anahtar|güvenlik kuralı/.test(tried.at(-1) || '')) break;
      }
      lines.push(okModel ? '✓ CANLI mod: çalışıyor · ' + okModel : '✗ CANLI mod: açılamadı', ...tried.map(x => '   ' + x));
    }
    lines.push(`• Mikrofon yöntemi: ${setting('micMode') === 'record' ? 'kayıt → Gemini yazıya çevirir' : 'tarayıcı tanıma'} · Cihaz: ${isIOS ? 'iPhone/iPad' : 'diğer'} · Sürüm: ${(document.querySelector('script[src*="live.js"]')?.src.match(/v=([\w.]+)/) || [])[1]}`);
    const t = 'SES VE CANLI TESTİ\n' + lines.join('\n');
    const n = bubble('ai', t); answerTools(n.el, t);
    logOp('ses testi', [], lines.some(l => l.startsWith('✗')) ? 'başarısız' : 'başarılı', short(lines.join(' | '), 300));
    return t;
  }

  async function start() {
    if (S) return;
    if (!getKey()) { note('Canlı mod için ücretsiz Gemini anahtarı gerekli (Bağlantı sekmesi).'); return; }
    if (!navigator.onLine) { note('Canlı mod için internet gerekli.'); return; }
    try { voiceSession.stop(''); } catch {} try { recorder?.active && recorder.stop?.(); } catch {}
    S = { sources: new Set(), playAt: 0, userText: '', aiText: '', started: Date.now(), attempts: [] };
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {} // iPhone: sessiz anahtara rağmen çal
    AudioHub.prime(); S.out = AudioHub.ctx; // dokunuş anında uyandırılmış tek ses bağlamı (iPhone kuralı)
    document.body.classList.add('live-on'); $('liveBtn')?.setAttribute('aria-pressed', 'true');
    setPhase('thinking', 'Canlı bağlantı kuruluyor…');
    const session = S;
    connect(); if (S !== session) return; // bağlantı mikrofon izniyle paralel kurulur (daha hızlı)
    try { await withTimeout(startMic(), 15000, 'mikrofon'); } catch (e) { if (S !== session) return; stop(/cevap vermedi|bulunamadı/.test(e.message) ? e.message : /mikrofon/.test(e.message) ? 'Mikrofon açılamadı (izin penceresi cevaplanmadı).' : 'Mikrofon izni verilmedi. iPhone: Ayarlar → Safari → Mikrofon → İzin Ver.'); return; }
    // bağlandıktan sonra 4 sn içinde mikrofondan ses gelmezse sessizce beklemek yerine söyle
    setTimeout(() => { if (S === session && S?.ready && !S.lastFrame) { AudioHub.ctx?.resume?.().catch(() => {}); note('Mikrofondan ses gelmiyor; CANLI düğmesine bir kez dokun.'); } }, 6000);
  }
  function stop(msg, neden) {
    if (!S) return; const ariza = neden === 'kota' || neden === 'ariza';
    clearLivePause(); const s = S; s.stopping = true; S = null; s.cancelRetry?.(); clearTimeout(s.retryT); clearTimeout(s.dog);
    try { s.ws?.close(); } catch {}
    for (const x of s.sources) { try { x.stop(); } catch {} }
    try { s.cap?.stop(); } catch {}
    if (!ariza) { dispatchEvent(new Event('jarvis-live-ended')); window.jarvisSohbet?.canliBitti?.(); }
    try { AudioHub.releaseMic(); } catch {} // ortak ses bağlamı kapatılmaz
    camStop();
    AudioHub.toSpeaker?.(); // canlı bitince ses yolu hoparlöre dönsün (iPhone ahizede bırakıyordu)
    document.body.classList.remove('live-on'); $('liveBtn')?.setAttribute('aria-pressed', 'false');
    window.jarvisAvatarLevel?.(0);
    // İptal sırasında yarım bir sözden komut üretme.
    if (s.aiText?.trim()) bubble('ai',s.aiText.trim());
    setPhase('idle', 'Hazır.');
    if (msg) note(msg);
    /* 52.51 KESİNTİSİZ SOHBET: CANLI arıza/kota ile durursa konuşma kesilmesin → voice2 klasik dinlemeye (Groq/OpenRouter/Gemini) geçirir */
    if (ariza) try { dispatchEvent(new CustomEvent('jarvis-live-ariza', { detail: { msg, kota: neden === 'kota' || /kota/.test(msg), oturumdaydi: !!s.everReady } })); } catch {}
  }

  /* ---------- arayüz ---------- */
  const btn = el('button', { type: 'button', class: 'livebtn', id: 'liveBtn', 'aria-pressed': 'false', title: 'Canlı sohbet (Gemini Live): akıcı, doğal ses; sözünü kesebilirsin', onclick: () => { window.jarvisUnlock?.(); AudioHub.prime(); if (S && !S.ready) return stop('Canlı mod iptal edildi.'); if (S && S.ready && !S.lastFrame && !S.woke) {
      const owner=S; owner.woke = 1;
      AudioHub.ctx?.resume?.().catch(() => {});
      setTimeout(()=>{if(S===owner && owner.ready)note(owner.lastFrame?'Mikrofondan ses verisi geliyor.':'Ses verisi gelmedi. CANLI modunu kapatıp yeniden aç.');},1200);
      return;
    } S ? stop('Canlı mod kapandı.') : start(); } }, el('span', { class: 'dot' }), 'CANLI');
  $('mic')?.after(btn);
  /* ---------- CANLI KAMERA (Gemini Live görüntü girişi): saniyede 1 kare, 640 px JPEG ---------- */
  let cam = null, camTicket = 0;
  async function camStart(kind = 'camera') {
    const screen = kind === 'screen';
    if (!S?.ready) { note(`Önce CANLI’yı aç, sonra ${screen ? '🖥' : '📷'}’a dokun.`); return false; }
    if (cam) { if (cam.kind === kind) return true; camStop(); }
    const ticket = ++camTicket, session = S;
    let stream;
    const stale = () => S !== session || !S?.ready || ticket !== camTicket;
    const release = () => stream.getTracks().forEach(t => t.stop());
    if (screen) {
      if (!navigator.mediaDevices?.getDisplayMedia) { note('Bu cihaz ekran paylaşımını desteklemiyor (telefon tarayıcıları izin vermez). Bilgisayarda Chrome/Edge ile dene.'); return false; }
      try { stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false }); }
      catch (e) { note(e.name === 'NotAllowedError' ? 'Ekran paylaşımı iptal edildi.' : 'Ekran paylaşılamadı: ' + e.message); return false; }
      stream.getVideoTracks()[0]?.addEventListener('ended', () => { if (cam?.stream === stream) camStop(); });
    } else {
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: store.get('set.camFacing', 'environment'), width: { ideal: 1280 } }, audio: false }); }
      catch (e) { note(e.name === 'NotAllowedError' ? 'Kamera izni verilmedi (Ayarlar → Safari → Kamera → İzin Ver).' : 'Kamera açılamadı: ' + e.message); return false; }
    }
    if (stale()) { release(); return false; }
    const v = el('video', { autoplay: '', muted: '', playsinline: '', id: 'liveCamView', style: 'position:fixed;right:12px;top:calc(70px + env(safe-area-inset-top));width:120px;border-radius:12px;border:2px solid #57d3ff;z-index:60;background:#000' });
    const preview = cam = { stream, v, n: 0, kind };
    try { v.srcObject = stream; document.body.append(v); await v.play(); } catch {}
    if (cam !== preview) return false;
    if (stale()) { camStop(); return false; }
    const cv = document.createElement('canvas');
    preview.iv = setInterval(() => {
      if (!S?.ready || !S.ws || v.readyState < 2) return;
      const s = Math.min(1, (screen ? 1280 : 640) / (v.videoWidth || 640)); cv.width = Math.round((v.videoWidth || 640) * s); cv.height = Math.round((v.videoHeight || 480) * s);
      cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
      const data = cv.toDataURL('image/jpeg', screen ? 0.7 : 0.6).split(',')[1];
      try { S.ws.send(JSON.stringify({ realtimeInput: { video: { data, mimeType: 'image/jpeg' } } })); cam.n++; } catch {}
    }, screen ? 1500 : 1000);
    (screen ? scrBtn : camBtn).setAttribute('aria-pressed', 'true');
    note(screen ? '🖥 Satürn artık ekranını görüyor — “bu hata ne?”, “bu tabloyu yorumla”, “bu e-postaya ne cevap yazayım?” diyebilirsin. Paylaşımı durdurmak için 🖥’a tekrar dokun.' : '📷 Satürn artık kameranı görüyor — “bu ne?”, “bunu oku”, “bu hareketi doğru mu yapıyorum?” diyebilirsin.');
    return true;
  }
  function camStop() { ++camTicket; if (!cam) return; clearInterval(cam.iv); try { cam.stream.getTracks().forEach(t => t.stop()); } catch {} cam.v.remove(); cam = null; camBtn?.setAttribute('aria-pressed', 'false'); scrBtn?.setAttribute('aria-pressed', 'false'); }
  const camBtn = el('button', { type: 'button', class: 'livebtn', id: 'liveCam', 'aria-pressed': 'false', title: 'CANLI’da kamerayı göster (Gemini görür)', onclick: () => { cam?.kind === 'camera' ? camStop() : camStart('camera'); } }, '📷');
  btn.after(camBtn);
  const scrBtn = el('button', { type: 'button', class: 'livebtn', id: 'liveScreen', 'aria-pressed': 'false', title: 'CANLI’da ekranını paylaş (Gemini görür)', onclick: () => { cam?.kind === 'screen' ? camStop() : camStart('screen'); } }, '🖥');
  camBtn.after(scrBtn);
  if (!navigator.mediaDevices?.getDisplayMedia || /android|iphone|ipad|mobile/i.test(navigator.userAgent)) scrBtn.dataset.na = '1';
  { const st = document.createElement('style'); st.textContent = 'body:not(.live-on) #liveCam{display:none}#liveCam{position:fixed;right:16px;bottom:calc(150px + env(safe-area-inset-bottom));z-index:61;width:56px;height:56px;border-radius:50%;font-size:24px;padding:0;display:grid;place-items:center;background:#0b1220;border:2px solid #57d3ff;box-shadow:0 4px 14px rgb(0 0 0 / .45)}#liveCam[aria-pressed="true"]{background:#57d3ff}body:not(.live-on) #liveScreen,#liveScreen[data-na]{display:none}#liveScreen{position:fixed;right:16px;bottom:calc(214px + env(safe-area-inset-bottom));z-index:61;width:56px;height:56px;border-radius:50%;font-size:24px;padding:0;display:grid;place-items:center;background:#0b1220;border:2px solid #57d3ff;box-shadow:0 4px 14px rgb(0 0 0 / .45)}#liveScreen[aria-pressed="true"]{background:#57d3ff}'; document.head.append(st); }
  const vs = el('select', { id: 'liveVoice' }); for (const [v, t] of VOICES) vs.append(new Option(t, v));
  vs.value = store.get('set.liveVoice', 'Puck') || 'Puck'; vs.onchange = () => store.set('set.liveVoice', vs.value);
  const f = el('div', { class: 'field' }, el('label', { for: 'liveVoice' }, 'Canlı mod sesi (Gemini Live · doğal, akıcı)'), vs);
  ($('voice')?.closest('.field') || $('p-settings')).after(f);
  const lt = el('select', { id: 'liveTts' }); lt.append(new Option('Açık — doğal ses kotası dolunca canlı hatla seslendir (önerilen)', '1'), new Option('Kapalı', '0'));
  lt.value = store.get('set.liveTts', '1'); lt.onchange = () => store.set('set.liveTts', lt.value);
  f.after(el('div', { class: 'field' }, el('label', { for: 'liveTts' }, 'Kota dolunca kaliteli ses'), lt));

  const _lc = localCommand;
  localCommand = text => {
    const t = text.toLocaleLowerCase('tr-TR').replace(/^\s*(?:hey\s+)?jarvis[,\s]+/, '').replace(/[.!?,]/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^(?:canlı mod(?:u|a)?(?: aç| geç| başlat)?|canlı sohbet(?:e geç| başlat)?|canlı konuşalım)$/.test(t)) { setTimeout(start, 50); return 'Canlı moda geçiyorum…'; }
    if (/^canlı mod(?:u|dan)? (?:kapat|çık|bitir)$/.test(t)) { if (!S) return 'CANLI mod zaten kapalı.'; setTimeout(() => stop('Canlı mod kapandı.'), 50); return 'Canlı modu kapatıyorum.'; }
    return _lc(text);
  };
  addEventListener('pagehide', () => stop());
  /* 52.52 KOTA: CANLI boşta kalınca ya da uygulama arka plandayken kendiliğinden kapanır (eskiden saatlerce açık kalıp kota harcıyordu) */
  let hidAt = 0;
  function verifyInput(session) {
    if (!session || S!==session || document.hidden || !session.micStream)return;
    const tracks=session.micStream.getAudioTracks?.();
    if (tracks && !tracks.some(t=>t.readyState==='live')) {
      stop('Mikrofon bağlantısı kesildi. Yeniden başlatmak için CANLI düğmesine dokun.');
      return;
    }
    const ctx=AudioHub.ctx;
    if (!ctx || !['interrupted','suspended'].includes(ctx.state))return;
    const warn=()=>{
      if(S===session && !document.hidden && ctx===AudioHub.ctx && ctx.state!=='running') {
        setPhase('idle','Ses durakladı · CANLI düğmesine dokun');
        session.lastFrame=0;session.woke=0;
      }
    };
    try {Promise.resolve(ctx.resume()).then(warn,warn)} catch {warn()}
  }
  document.addEventListener('visibilitychange', () => {
    if(document.hidden){hidAt=Date.now();return}
    const elapsed=hidAt?Date.now()-hidAt:0;hidAt=0;
    if (S && elapsed>(store.get('live.gizliKapanma',45000)||45000))
      return stop('Arka planda canlı oturum süresi doldu. Yeniden konuşmak için CANLI düğmesine dokun.');
    verifyInput(S);
  });
  addEventListener('pageshow',()=>verifyInput(S));
  setInterval(() => {
    if (!S?.ready) return; const now = Date.now();
    if (!document.hidden && S.micStream && S.micStream.getAudioTracks?.().every(t=>t.readyState==='ended')) {
      verifyInput(S);return;
    }
    // Var olan ses hattı takılırsa yeni izin istemeden bir kez uyandır.
    if (!document.hidden && S.micStream && S.lastFrame && now-S.lastFrame>6000 && !S.frameStalled) {
      const owner=S, stamp=S.lastFrame;
      owner.frameStalled=true;
      verifyInput(owner);
      setTimeout(()=>{
        if (S!==owner || !owner.ready || document.hidden || owner.lastFrame!==stamp) return;
        owner.lastFrame=0; owner.woke=0;
        setPhase('idle','Ses akışı durdu · CANLI düğmesine dokun');
      },1500);
    }
    if (S.sources.size) S.lastAct = now;
    const son = Math.max(S.lastHeard || 0, S.lastAct || 0, S.readyAt || 0);
    if (hidAt && now - hidAt > (store.get('live.gizliKapanma', 45000) || 45000)) return stop('Uygulama arka plana geçti; CANLI kota harcamasın diye kapandı. Dönünce mikrofona dokun ya da “Satürn” de.');
    if (now - son > (store.get('live.bosKapanma', 120000) || 120000)) stop('CANLI 2 dakikadır boştaydı; kota harcamasın diye kapattım. Konuşmak için mikrofona dokun ya da “Satürn” de.');
  }, 5000);
  $('voiceDiag') && ($('voiceDiag').onclick = () => { window.jarvisUnlock?.(); $('drawer').classList.remove('open'); note('Ses ve CANLI testi yapılıyor (10-30 sn)…'); diag().catch(e => note(e.message)); });
  /* ---------- CANLI HAT ÜZERİNDEN SESLENDİRME (Gemini TTS kotası dolunca) ----------
   * Doğal ses (TTS) kotası ayrı, canlı ses modelinin kotası ayrıdır. TTS 429 verince metin, canlı ses modeline
   * "kelimesi kelimesine oku" talimatıyla gönderilir; gelen 24 kHz ses WAV'a çevrilip normal oynatıcıda çalınır.
   * Bağlantı açık tutulur (60 sn boşta kalırsa kapanır), istekler sıraya girer, 8 turda bir oturum tazelenir (sapma olmasın). */
  const TTS_SYS = 'Sen bir seslendirme motorusun. Sana gönderilen her Türkçe metni KELİMESİ KELİMESİNE, eksiksiz ve aynen oku. Hiçbir şey ekleme, çıkarma, yorumlama; soru sorma, cevap verme, selam verme. Doğal, akıcı, canlı, sıcak ve kendinden emin bir tonla, uygun vurgu ve duraklamalarla konuş.';
  let T = null, tq = Promise.resolve(), tFail = 0;
  const tClose = () => { try { T?.ws.close(); } catch {} T = null; };
  function tOpen() {
    return new Promise((res, rej) => {
      const model = MODELS.includes(store.get('liveModel', '')) ? store.get('liveModel', '') : MODELS[0];
      let ws; try { ws = new WebSocket(WS + encodeURIComponent(getKey())); } catch (e) { return rej(e); }
      const o = { ws, model, turns: 0, cur: null, idle: 0 };
      const dog = setTimeout(() => { try { ws.close(); } catch {} rej(Object.assign(Error('canlı ses hattı cevap vermedi'), { acilmadi: true })); }, 3000); /* 55.4: 8 sn → 3 sn; kullanıcı sessizlikte bekliyordu */
      ws.onopen = () => ws.send(JSON.stringify({ setup: { model: 'models/' + model, generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: opt('liveVoice') || 'Puck' } } } }, systemInstruction: { parts: [{ text: TTS_SYS }] } } }));
      ws.onmessage = async ev => {
        let m = {}; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : await ev.data.text()); } catch {}
        if (m.setupComplete) { clearTimeout(dog); res(o); return; }
        const c = o.cur; if (!c) return;
        for (const p of m.serverContent?.modelTurn?.parts || []) if (p.inlineData?.data) { c.chunks.push(unb64(p.inlineData.data)); c.rate = Number((p.inlineData.mimeType || '').match(/rate=(\d+)/)?.[1]) || 24000; c.last = Date.now(); }
        /* 52.25: yalnız turnComplete bitirir. generationComplete ÖNCE gelir, turnComplete SONRA — eskiden ikisi de done() çağırıyordu;
         * önceki cümlenin geç gelen turnComplete'i sıradaki cümleyi 0 sesle “bitmiş” sayıyordu → “ses çok kısa” → (503) → sessizlik, 3 kezde hat kapanıyordu. */
        if (m.serverContent?.turnComplete) { if (c.chunks.length || Date.now() - c.t0 > 1500) c.done(); }
      };
      ws.onclose = e => { clearTimeout(dog); if (T === o) T = null; o.cur?.fail(Error('canlı ses hattı kapandı (' + e.code + ')')); rej(Object.assign(Error('kapandı ' + e.code + ' ' + (e.reason || '')), { acilmadi: true })); };
    });
  }
  function liveTts(text, signal) {
    const run = async () => {
      if (!getKey()) throw Error('anahtar yok');
      if (S) throw Error('CANLI sohbet açık'); // sohbet sırasında ikinci hat açma
      if (!T || T.turns >= 8) { tClose(); T = await tOpen(); }
      clearTimeout(T.idle);
      const o = T;
      const out = await new Promise((res, rej) => {
        const c = { chunks: [], rate: 24000, last: Date.now(), t0: Date.now() };
        const dog = setInterval(() => { if (Date.now() - c.last > (c.chunks.length ? 4000 : 3000)) { clearInterval(dog); c.chunks.length ? c.done() : c.fail(Object.assign(Error('ses gelmedi'), { acilmadi: true })); } }, 250);
        c.done = () => { clearInterval(dog); o.cur = null; res(c); };
        c.fail = e => { clearInterval(dog); o.cur = null; rej(e); };
        signal?.addEventListener?.('abort', () => c.fail(Object.assign(Error('durduruldu'), { name: 'AbortError' })));
        o.cur = c;
        o.ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: 'Aynen oku: ' + String(text).slice(0, 1500) }] }], turnComplete: true } }));
      });
      o.turns++;
      o.idle = setTimeout(() => { if (T === o) tClose(); }, 60000);
      const n = out.chunks.reduce((a, b) => a + b.length, 0); if (n < 2000) throw Error('ses çok kısa');
      const bytes = new Uint8Array(n); let k = 0; for (const b of out.chunks) { bytes.set(b, k); k += b.length; }
      tFail = 0; try { const u = store.get('live.kullanim', null); if (u) store.set('live.kullanim', { ...u, tts: (u.tts || 0) + 1 }); } catch {}
      return { bytes, rate: out.rate, model: o.model };
    };
    const once = () => (tFail >= 3 ? Promise.reject(Error('kapalı')) : run()).catch(e => { if (e.acilmadi) { tClose(); tFail = 3; tFailT = Date.now(); throw e; } /* 55.4: hat açılmıyorsa ikinci kez bekletme; 10 dk telefon sesi */ if (/^kapalı$/.test(e.message) || /durduruldu|anahtar yok|CANLI sohbet/.test(e.message)) throw e; tClose(); return run(); }); // bir kez yeni hatla yeniden dene
    const p = tq.then(once, once); tq = p.catch(() => { tFail++; });
    return p;
  }
  let tFailT = 0; setInterval(() => { if (tFail >= 3 && tFailT && Date.now() - tFailT > 600000) { tFail = 0; tFailT = 0; } }, 60000); /* 3 hatada 10 dk dinlen, sonra yeniden dene (eskiden oturum boyu kapalı kalıyordu) */
  window.jarvisLiveTts = (text, signal) => (opt('liveTts') === '0' || Date.now() - (window.__lastUserMsg || 0) > 120000 || /* 52.52 KOTA: kendiliğinden (proaktif/arka plan) konuşmalar CANLI kotasını yemez → telefon sesi */ tFail >= 3 && (tFailT ||= Date.now()) ? Promise.reject(Error('kapalı')) : liveTts(text, signal));
  /** 52.12: modele bağlam ver (respond=false → yalnız bilgi, cevap üretmez; true → kısa sesli bildirim). Sus kipinde konuşturmaz. */
  function context(text, respond = false) { if (!S?.ready || !S.ws || (respond && S.hush)) return false; try { S.ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: String(text).slice(0, 6000) }] }], turnComplete: !!respond } })); if (respond) { S.turnJudged = true; S.dropTurn = false; S.lastOk = Date.now(); } return true; } catch { return false; } }
  const busy = () => !!S && (S.sources.size > 0 || Date.now() - (S.lastHeard || 0) < 20000);
  const hushApi = (on, why) => { if (!S) return false; on ? hushOn(why || 'uyku') : hushOff(); return true; };
  /** duraklat: çalan ya da az önce kesilen cevabın kalanını sakla (model “bi dakika dur” sözünü kesme sayıp zaten durdurmuş olabilir) */
  function duraklat() {
    if (!S) return null;
    let k = S.duraklat || kalanAl();
    if (!k && S.sonKesilen) {
      const age = Date.now() - S.sonKesilen.t;
      if (age >= 0 && age < 8000) k = S.sonKesilen;
    }
    if (!k) k = {parts:[],metin:'',tam:true,t:Date.now()};
    if (S.sources.size) stopPlayback(false);
    S.resumeToken=null; S.sonKesilen=null; S.duraklat=k;
    setPhase('idle','Canlı · durakladı');
    return {saniye:k.parts.reduce((a,p)=>a+p.buf.duration-p.off,0),tam:k.tam};
  }
  /** devam: saklanan sesi kaldığı yerden çal; cevap yarıda kesildiyse modele “baştan başlamadan devam et” de */
  function devamEt() {
    const k = S?.duraklat; if (!S || !k) return false; S.duraklat = null; S.sonKesilen = null; if (!k.parts.length && (k.tam || !k.metin)) return false; /* filmGuard sürer: modelin “devam et” sözüne kendi cevabı çalınmaz */
    const ctx = S.out; let at = Math.max(ctx.currentTime + 0.05, S.playAt || 0);
    // Konumu ses saatinden al. Yeniden başlamadan bir kez daha durdurulursa kayıtlı konum korunur.
    const session=S, token={}; S.resumeToken=token; S.resumeSerial=(S.resumeSerial||0)+1; S.resumeInfo={metin:k.metin,tam:k.tam};
    for (const p of k.parts) { const src = ctx.createBufferSource(); src.buffer = p.buf; src.connect(window.jarvisSesFx?.input(ctx) || ctx.destination); src.start(at, p.off); src.__at = at - p.off; src.__resumeOffset = p.off; at += p.buf.duration - p.off; const owner=S; S.sources.add(src); src.onended = () => { if(S!==owner || !owner.sources.delete(src))return; if (!S.sources.size) { S.resumeInfo=null; if (S.ready) setPhase('listening', 'Canlı · dinliyorum'); window.jarvisAvatarLevel?.(0); } }; }
    S.playAt = at; if (!k.parts.length) S.resumeInfo=null; if (k.parts.length) setPhase('speaking', 'Canlı · konuşuyor');
    if (!k.tam && k.metin) { const bekle = Math.max(0, (at - ctx.currentTime) * 1000); setTimeout(() => { if (S!==session || S.duraklat || S.resumeToken!==token) return; S.resumeToken=null; S.filmGuard = 0; context(`Sözün yarıda kesilmişti. En son şunu söylemiştin: «${k.metin.slice(-300)}». BAŞTAN BAŞLAMA, tekrar etme; tam bu noktadan cümleni tamamlayıp kalanını söyle.`, true); }, bekle + 150); }
    return { saniye: k.parts.reduce((a, p) => a + p.buf.duration - p.off, 0), tam: k.tam };
  }
  window.jarvisLive = { duraklat, devamEt, duraklatildi: () => !!S?.duraklat, hush: hushApi, context, busy, diag, start, stop, camStart, camStop, screenStart: () => camStart('screen'), cam: () => cam && { frames: cam.n, kind: cam.kind }, active: () => !!S, state: () => S && { model: S.model, ready: S.ready, koptuAt: S.koptuAt || 0, shape: S.shape, attempts: (S.attempts || []).slice(-6), drops: (S.drops || []).map(d => d.why), okAgo: Date.now() - (S.lastOk || 0), floor: S.gate?.floor, hush: !!S.hush, half: S.halfN || 0, ignored: S.ignored || 0, notMe: S.notMe || 0, sim: S.lastSim, gate: S.gate && { floor: +S.gate.floor.toFixed(5), opened: S.gate.opened, shut: S.gate.shut } }, _re: { FN, LNAME, LSTOP }, _noisy: v => { if (S) S.forceNoisy = v; } };
})();

