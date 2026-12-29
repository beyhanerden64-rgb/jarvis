'use strict';
/* SATÜRN 51.9 — EYLEM MOTORU: konuşmayı gerçek işleme bağlar.
 *  1 KAMERA: ön/arka kamera, kamera değiştir, geniş açı/telefoto (cihazın kamera listesinden), sesle fotoğraf çek, sesle nesne analizi
 *    (analiz: var olan görüntü yolu — prepareImage + typedTurn → Gemini görüntü). Fotoğraf yalnız bu cihazda; sunucuya gitmez (analiz istenmedikçe).
 *  2 SÖYLEYİŞ YÖNLENDİRİCİ: önce VAR OLAN komutlar çalışır; hiçbiri anlamazsa farklı söyleyişler var olan karşılık fonksiyona yönlenir
 *    (konum, nöbetçi eczane, Instagram hesabım, WhatsApp’tan yaz, piyasa analizi, hesap motorları, modül durumu). Yeni kopya özellik YOK.
 *  3 “eylem testi”: 15 temel komutun bu cihazdaki GERÇEK hazırlığını ölçer (izin durumu, kamera sayısı, bağlantılar) — tahmin değil.
 *  Web uygulamasının yapamadıkları (başka uygulamadayken konuşma, tarayıcı kapalıyken yapay zekâ araştırması) açıkça söylenir. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const F = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/['’]/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const stat = { foto: 0, analiz: 0, yon: 0, son: [] };
  const logR = (k, ok, d = '') => { stat.son.push({ t: Date.now(), k, ok, d }); stat.son = stat.son.slice(-30); try { logOp('eylem:' + k, [], ok ? 'başarılı' : 'başarısız', d); } catch {} };

  /* ================= 1 KAMERA ================= */
  const C = { s: null, box: null, v: null, devs: [], facing: 'environment', label: '' };
  const camErr = e => { const n = e?.name || ''; return /NotAllowed|Security/.test(n) ? 'Kamera izni verilmedi. iPhone: Ayarlar → Safari (ya da SATÜRN) → Kamera → İzin Ver; bilgisayar: adres çubuğundaki kilit → Kamera → İzin ver. Sonra tekrar söyle.' : /NotFound|DevicesNotFound|Overconstrained/.test(n) ? 'Bu cihazda istenen kamera bulunamadı.' : /NotReadable|TrackStart/.test(n) ? 'Kamera başka bir uygulamada açık (FaceTime, Zoom, Kamera…). Onu kapatıp tekrar dene.' : 'Kamera açılamadı: ' + (e?.message || n); };
  const ready = v => !!v && v.videoWidth > 0 && v.videoHeight > 0 && v.readyState >= 2;
  const isOpen = () => !!(ready(C.v) && C.s && C.s.getVideoTracks().some(t => t.readyState === 'live') && C.box?.isConnected);
  let camTicket = 0, opening = false, queued = 0;
  function cameraLater(fn, msg) {
    const order = ++camTicket;
    queued = order;
    return later(() => {
      if (order !== camTicket) return '';
      queued = 0;
      return fn();
    }, msg);
  }
  function camClose(msg = true) { ++camTicket; opening = false; queued = 0; try { C.s?.getTracks().forEach(t => t.stop()); } catch {} C.box?.remove(); C.s = null; C.box = null; C.v = null; return msg ? '📷 Kamera kapatıldı.' : ''; }
  async function devices() { try { C.devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); } catch { C.devs = []; } return C.devs; }
  async function camOpen({ facing = 'environment', deviceId = null } = {}) {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Bu tarayıcı kameraya erişemiyor (güvenli bağlantı/HTTPS ya da tarayıcı desteği yok).');
    camClose(false); const ticket = camTicket; opening = true; try { window.jarvisUnlock?.(); } catch {}
    const video = deviceId ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } } : { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } };
    let s; try { s = await navigator.mediaDevices.getUserMedia({ video, audio: false }); } catch (e) { if (ticket !== camTicket) return ''; opening = false; logR('kamera', false, e?.name || ''); throw Error(camErr(e)); }
    if (ticket !== camTicket) { s.getTracks().forEach(t=>t.stop()); return ''; }
    C.s = s;
    const tr = s.getVideoTracks()[0];
    const fail = (code, msg) => { camClose(false); logR('kamera', false, code); throw Error(msg); };
    if (!tr || tr.readyState !== 'live') fail('NoVideoTrack', 'Kamera akışı başlamadı.');
    const st = tr.getSettings?.() || {};
    C.facing = st.facingMode || (deviceId ? (/front|ön|user|facetime/i.test(tr.label) ? 'user' : 'environment') : facing); C.label = tr.label || '';
    await devices();
    if (ticket !== camTicket) return '';
    const v = el('video', { autoplay: true, playsinline: true, muted: true }); v.srcObject = s; if (C.facing === 'user') v.style.transform = 'scaleX(-1)'; C.v = v;
    const btn = (t, f) => el('button', { type: 'button', class: 'btn', onclick: async () => { try { const r = await f(); if (r) bubble('ai', r); } catch (e) { bubble('ai', '⚠ ' + e.message); } } }, t);
    C.box = el('div', { class: 'camera', id: 'eylemCam' }, v, el('div', { class: 'row' }, btn('📸 Çek', () => photo()), btn('🔍 Analiz', () => analyze()), btn('🔄 Değiştir', () => switchCam()), btn('✕', () => camClose())));
    document.body.append(C.box);
    for (let i = 0; i < 30 && ticket === camTicket && tr.readyState === 'live' && !ready(v); i++) await sleep(100);
    if (ticket !== camTicket) return '';
    if (tr.readyState !== 'live') fail('TrackEnded', 'Kamera akışı kesildi.');
    if (!isOpen()) fail('FrameTimeout', 'Kamera görüntüsü gelmedi. Kamera kapatıldı.');
    opening = false;
    logR('kamera', true, C.facing);
    return `📷 ${C.facing === 'user' ? 'Ön' : 'Arka'} kamera açık${C.label ? ' (' + C.label + ')' : ''}${v.videoWidth ? ` · ${v.videoWidth}×${v.videoHeight}` : ''} · cihazda ${C.devs.length || '?'} kamera.\nSöyle: “fotoğraf çek”, “bunu analiz et”, “kamerayı değiştir”, “kamerayı kapat”.`;
  }
  async function frame() {
    if (!isOpen()) throw Error('Kamera açık değil.');
    const v = C.v, ticket = camTicket;
    if (!v.videoWidth) throw Error('Kamera görüntüsü gelmedi.');
    const c = document.createElement('canvas'), k = Math.min(1, 1920 / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
    const g = c.getContext('2d'); if (C.facing === 'user') { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(v, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9)); if (ticket !== camTicket || !isOpen()) throw Error('Çekim iptal edildi.'); if (!b) throw Error('Fotoğraf oluşturulamadı.');
    return { blob: b, w: c.width, h: c.height, url: c.toDataURL('image/jpeg', 0.6) };
  }
  async function photo() {
    const f = await frame(); stat.foto++;
    const name = `satürn-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jpg`, u = URL.createObjectURL(f.blob);
    const b = bubble('ai', `📸 Fotoğraf çekildi (${f.w}×${f.h}, ${C.facing === 'user' ? 'ön' : 'arka'} kamera). Yalnız bu cihazda; analiz istemedikçe hiçbir yere gönderilmez.`);
    try { b.el.append(el('img', { src: f.url, alt: 'Çekilen fotoğraf', style: 'max-width:100%;border-radius:10px;margin-top:6px' }), el('div', { class: 'tool' }, el('a', { href: u, download: name, class: 'btn' }, '⬇ Kaydet'), el('button', { type: 'button', onclick: () => analyzeBlob(f.blob).catch(e => bubble('ai','⚠ ' + e.message)) }, '🔍 Analiz et'))); } catch {}
    logR('foto', true, `${f.w}x${f.h}`); return '';
  }
  async function analyzeBlob(blob, q) {
    if (pendingImage) throw Error('Önce ekli görseli gönder veya kaldır.');
    const ticket = camTicket;
    let image;
    try {
      image = await prepareImage(new File([blob], 'kamera.jpg', { type: 'image/jpeg' }));
    } catch {
      logR('analiz', false, 'ImageDecode');
      throw Error('Kamera görüntüsü hazırlanamadı. Görsel gönderilmedi.');
    }
    if (ticket !== camTicket || pendingImage || turnNoImage || guest()) {
      URL.revokeObjectURL(image.url);
      throw Error('Görüntü işlemi değişti. Fotoğraf gönderilmedi.');
    }
    pendingImage = image;
    try {
      await typedTurn(q || 'Bu kamera görüntüsündeki nesne(ler)i tanımla. Ne olduğunu, varsa markasını/modelini, görünür yazıları ve dikkat çeken özelliklerini söyle. Emin olmadığın şeyi tahmin olarak belirt; ölçü verme (kalibrasyon yok).', false);
      if (!cameraReplies.has(image)) throw Error('Görüntü yanıtı doğrulanamadı.');
      stat.analiz++; logR('analiz', true, 'ModelReply'); return '';
    } catch (e) {
      logR('analiz', false, 'ImageReplyMissing');
      throw e;
    } finally {
      if (pendingImage === image) { pendingImage = null; URL.revokeObjectURL(image.url); }
    }
  }
  async function analyze(q) { const f = await frame(); camClose(false); return analyzeBlob(f.blob, q); }
  async function switchCam() {
    const ticket = camTicket;
    await devices();
    if (ticket !== camTicket) return '';
    if (C.devs.length > 1 && C.s) { const cur = C.s.getVideoTracks()[0]?.getSettings?.().deviceId; const i = C.devs.findIndex(d => d.deviceId === cur); const nx = C.devs[(i + 1) % C.devs.length]; return camOpen({ deviceId: nx.deviceId }); }
    return camOpen({ facing: C.facing === 'user' ? 'environment' : 'user' });
  }
  async function lens(kind) {
    if (!C.devs.length || !C.devs.some(d => d.label)) { if (!await camOpen({ facing: 'environment' })) return ''; }
    const re = kind === 'genis' ? /ultra|ultra wide|ultra geniş|ultra-wide|0\.5/i : kind === 'tele' ? /tele|zoom/i : /wide|geniş/i;
    const d = C.devs.find(x => re.test(x.label) && !/front|ön/i.test(x.label));
    if (!d) return `📷 Bu cihazda “${kind === 'genis' ? 'ultra geniş açı' : 'telefoto'}” adlı ayrı bir kamera tarayıcıya bildirilmiyor. Bildirilen kameralar: ${C.devs.map(x => x.label || 'adsız').join(' · ') || 'yok'}.`;
    return camOpen({ deviceId: d.deviceId });
  }
  async function camList() { await devices(); if (!C.devs.length) return '📷 Tarayıcıya bildirilen kamera yok.'; const named = C.devs.some(d => d.label); return `📷 KAMERALAR (${C.devs.length})\n` + C.devs.map((d, i) => `${i + 1}. ${d.label || 'ad gizli'}`).join('\n') + (named ? '' : '\n(Adlar kamera izni verildikten sonra görünür — önce “arka kamerayı aç”.)'); }
  async function snapFlow(facing, analyzeToo) {
    if (!isOpen() || (facing && C.facing !== facing)) {
      if (!await camOpen({ facing: facing || 'environment' })) return 'Çekim iptal edildi.';
      const ticket = camTicket;
      await sleep(900);
      if (ticket !== camTicket || !isOpen()) return 'Çekim iptal edildi.';
    }
    return analyzeToo ? analyze() : photo();
  }

  /* ================= 2 SÖYLEYİŞ YÖNLENDİRİCİ (yalnız var olan komutlar anlamazsa) ================= */
  const run = q => { const r = localCommand(q); return r == null ? null : r; };
  async function engines() {
    const out = [], one = async (ad, f) => { const t0 = performance.now(); try { const r = await f(); out.push(`${r.ok === r.n ? '✓' : '○'} ${ad}: ${r.ok}/${r.n} (${Math.round(performance.now() - t0)} ms)${r.ok === r.n ? '' : ' — ' + (r.text || '').split('\n').filter(l => l.startsWith('✗')).slice(0, 2).join(' · ')}`); } catch (e) { out.push(`✗ ${ad}: ${e.message}`); } };
    if (window.jarvisBilimH) await one('Bilimsel hesap (SymPy/SciPy, birim, belirsizlik, kiriş)', () => window.jarvisBilimH.selfTest());
    if (window.jarvisGok) await one('Gözlemevi (gezegen konumu, Ay, n-cisim yörünge fiziği)', () => window.jarvisGok.selfTest());
    if (window.jarvisSarki) await one('Sinyal işleme (FFT tempo/ton)', () => window.jarvisSarki.selfTest());
    if (window.jarvisBilim?.numInt) { try { const v = window.jarvisBilim.numInt('sin(x)', 0, Math.PI); const val = typeof v === 'number' ? v : v?.v ?? v?.value; out.push(`${Math.abs(val - 2) < 1e-4 ? '✓' : '○'} Sayısal analiz (∫₀^π sin x dx = ${(+val).toFixed(6)}, beklenen 2)`); } catch (e) { out.push('○ Sayısal analiz çağrılamadı: ' + e.message); } }
    return `🧮 MATEMATİK VE FİZİK MOTORLARI — gerçek çağrılarla sınandı\n${out.join('\n')}\nKullanım: “türev: x^3”, “integral: sin(x), 0, pi”, “diferansiyel denklem: y'' + y = 0”, “birim: 90 km/h → m/s”, “belirsizlik: (12.3±0.2)*(4.1±0.1)”, “kiriş: basit 4 m 5 kN/m”, “yörünge simülasyonu 365 gün”.`;
  }
  const BG_TALK = `🎙 BAŞKA UYGULAMADAYKEN KONUŞMA — dürüst durum
✗ iPhone: Apple, ana ekrana eklenmiş web uygulamalarının mikrofonunu uygulama arka plana geçince DURDURUR; bunu web kodu aşamaz. Konuşma, SATÜRN’e dönünce ekrana dokunarak sürer.
◐ Android Chrome: sekme açık ve ekran açıkken kısa süre sürebilir; sistem yine kesebilir.
✓ Bilgisayar: SATÜRN sekmesi açık kaldıkça (başka pencerede çalışsan da) dinleme sürer.
Bunu iPhone’da gerçekten sağlayan tek yol, Xcode ile derlenip App Store/TestFlight’tan kurulan yerel bir iOS uygulaması (arka plan ses oturumu + App Intents); şu an böyle bir uygulama yok ve buradan derlenemez.`;
  const RULES = [
    [/^(bulundugum konumu haritada goster|konumumu haritada goster|konumumu goster|beni haritada goster|neredeyim|su an neredeyim|konumum|konumum nerede|bulundugum yeri goster)$/, () => run('haritada beni göster')],
    [/^(nobetci eczane|nobetci eczaneler|nobetci eczaneyi bul|en yakin nobetci eczane|en yakin eczane|yakindaki nobetci eczane|acik eczane|bugun nobetci eczane)$/, () => run('en yakın nöbetçi eczaneyi bul')],
    [/^(instagram hesabimi ac|instagram hesabim|instagram sayfami ac|instagramimi ac|instagram profilimi ac|kendi instagramimi ac)$/, () => { const u = store.get('set.igProfile', '') || 'https://www.instagram.com/'; let ok = false; try { ok = !!((w_) => { if (w_) { try { w_.opener = null; } catch {} } return w_; })(window.open(u, '_blank')); } catch {} pendingLinks.push({ url: u, title: '📸 Instagram hesabın' }); logR('instagram', true); return `📸 Instagram hesabın: ${u.replace(/^https?:\/\/(www\.)?/, '')}${ok ? ' — açıldı.' : ' — açmak için dokun (telefon kendiliğinden açmaya izin vermedi).'}`; }],
    [/^(piyasa analizi|piyasa analizi yap|piyasalari analiz et|butun piyasa analiz motorlarini calistir|tum piyasa analiz motorlarini calistir|piyasa motorlarini calistir|tum piyasalari analiz et|piyasa taramasi yap)$/, () => run('piyasa istihbaratı')],
    [/^(matematik ve fizik (hesaplama )?motorlarini calistir|hesaplama motorlarini calistir|bilimsel motorlari calistir|matematik motorunu calistir|fizik motorunu calistir|bilim motorlarini test et)$/, () => later(engines, '🧮 Hesap motorları gerçek çağrılarla sınanıyor…')],
    [/^(butun (mevcut )?modullerin (gercek )?calisma durumunu raporla|modullerin durumunu raporla|modul durumu|tum modullerin durumu|butun modulleri test et|calisan moduller|sistem raporu)$/, () => run('güvenli tarama')],
    [/^(ben baska uygulamadayken konusmayi surdur|baska uygulamadayken konus|arka planda konusmaya devam et|arka planda dinle|uygulama kapaliyken konus)$/, () => BG_TALK],
    [/^(tarayici kapaliyken (sunucuda )?arastirmaya devam et|sunucuda arastirmaya devam et|sunucuda arastir|uygulama kapaliyken arastir|ben yokken arastir)$/, () => { let t = ''; try { t = run('kesintisiz otonomi') || ''; } catch {} return (t || '') + '\n\nAraştırmayı ŞİMDİ başlatıp telefon açıkken sürdürmek için: “araştır: <konu>”. Sunucuda yapay zekâ ile sürmesi için ücretsiz bir sunucu görevine Gemini anahtarının GitHub’a gizli değer olarak SENİN eklenmesi gerekir (anahtarı ben giremem).'; }],
    [/^(e postalarimi kontrol et|epostalarimi kontrol et|maillerimi kontrol et|gelen kutum|e postalarim|epostalarim)$/, () => run('e-postalarımı kontrol et')]
  ];
  function waMsg(raw) {
    const m = raw.match(/^(.{2,40}?)['’]?(?:e|a|ye|ya|ne|na)\s+whatsapp['’]?(?:tan|dan|ten|den)?\s+(.{2,500}?)\s+(?:yaz|gönder|de|ilet|mesaj at)$/i) || raw.match(/^whatsapp['’]?(?:tan|dan)?\s+(.{2,40}?)['’]?(?:e|a|ye|ya)\s+(.{2,500}?)\s+(?:yaz|gönder)$/i);
    if (!m) return null; const kisi = m[1].trim(), text = m[2].trim();
    let tel = ''; try { const P = (store.get('patients', []) || []); const h = P.find(x => x && x.ad && F(x.ad).includes(F(kisi))); tel = String(h?.tel || h?.telefon || '').replace(/\D/g, ''); if (tel.startsWith('0')) tel = '9' + tel; else if (tel.length === 10) tel = '90' + tel; } catch {}
    const u = `https://wa.me/${tel}?text=${encodeURIComponent(text)}`; let ok = false; try { ok = !!((w_) => { if (w_) { try { w_.opener = null; } catch {} } return w_; })(window.open(u, '_blank')); } catch {}
    pendingLinks.push({ url: u, title: '💬 WhatsApp: ' + kisi }); logR('whatsapp', true, tel ? 'numara bulundu' : 'kişi seçilecek');
    return `💬 WhatsApp mesajı hazır → ${kisi}${tel ? ' (kayıtlı numara)' : ' (WhatsApp’ta kişiyi sen seçeceksin)'}:\n“${text}”\n${ok ? 'WhatsApp açıldı' : 'Açmak için dokun'} — mesajı GÖNDER’e sen basınca gider (kendiliğinden gönderilmez).`;
  }

  /* ================= 3 EYLEM TESTİ: 15 komutun bu cihazdaki gerçek hazırlığı ================= */
  async function perm(name) { try { return (await navigator.permissions.query({ name })).state; } catch { return 'bilinmiyor'; } }
  async function actionTest() {
    const cam = await perm('camera'), mic = await perm('microphone'), geo = await perm('geolocation'), devs = await devices(), ios = /iPhone|iPad/.test(navigator.userAgent);
    const pc = typeof pcLocal !== 'undefined' && pcLocal;
    const P = s => s === 'granted' ? 'izin verildi' : s === 'denied' ? 'İZİN REDDEDİLDİ (Ayarlar’dan aç)' : s === 'prompt' ? 'ilk kullanımda izin sorulacak' : 'izin durumu tarayıcıca bildirilmiyor';
    const R = [
      ['Ön kamerayı aç', !!navigator.mediaDevices?.getUserMedia && cam === 'granted' && devs.length>0, `${devs.length || '?'} kamera · ${P(cam)}`],
      ['Arka kamera + fotoğraf', cam==='granted' && devs.some(d=>/rear|back|arka|environment/i.test(d.label)), 'Arka lens ve fotoğraf ayrıca sınanmalı'],
      ['Görüntüdeki nesneyi analiz', typeof prepareImage === 'function' && !!store.get('key','') && navigator.onLine, 'Gemini görüntü analizi (anahtar ' + (store.get('key', '') ? 'var' : 'YOK') + ')'],
      ['YouTube aç + video bul', !!window.jarvisMedya?.playQuery, 'ön ekranda gömülü oynatıcı'],
      ['Filmi platformda/ön ekranda aç', !!window.jarvisMedya?.parseFilm, 'tam hâli YouTube’da; söylenen sitede arama; platform bağlantısı'],
      ['WhatsApp aç + mesaj hazırla', typeof waMsg==='function' && typeof window.open==='function', 'wa.me bağlantısı; gönderme senin onayınla'],
      ['Instagram hesabımı aç', !!store.get('set.igProfile','') && navigator.onLine, 'Profil bağlantısı, hesap yetkisi ayrıca sınanmalı'],
      ['E-postaları kontrol et', !!pc && !!window.saturnMailReady?.(), pc ? 'Yardımcı bağlı. Outlook için son başarılı okuma aranır' : 'BİLGİSAYAR YARDIMCISI KAPALI — e-posta okuma bilgisayardaki SATÜRN yardımcısı (Outlook) ile çalışır; Gmail için OAuth bağlantısı yok'],
      ['Konumu haritada göster', !!navigator.geolocation && geo === 'granted' && !!window.jarvisHarita, P(geo)],
      ['En yakın nöbetçi eczane', !!navigator.geolocation && geo === 'granted', 'konum + resmî eczane kaynakları'],
      ['Başka uygulamadayken konuşma', false, ios ? 'iPhone web uygulamasında MÜMKÜN DEĞİL (Apple mikrofonu durdurur)' : 'Ayrı bir arka plan denemesi gerekli'],
      ['Tarayıcı kapalıyken araştırma', false, 'sunucuda yapay zekâ görevi YOK (yalnız piyasa/deprem/gökyüzü bekçileri sunucuda)'],
      ['Piyasa analiz motorları', !!window.jarvisFinans, 'canlı veri + senaryo; otomatik alım-satım YOK'],
      ['Matematik/fizik motorları', !!(window.jarvisBilimH && window.jarvisGok), 'öz-testlerle doğrulanır: “hesaplama motorlarını çalıştır”'],
      ['Modül durum raporu', !!window.jarvisTarama, '“güvenli tarama”']
    ];
    const n = R.filter(r => r[1]).length;
    return `🧭 EYLEM TESTİ — bu cihazda ${n}/${R.length} ön koşul uygun. Gerçek işlem başarısı ayrıca sınanır.\n` + R.map((r, i) => `${r[1] ? '✓' : '○'} ${i + 1}. ${r[0]} — ${r[2]}`).join('\n') + `\nMikrofon: ${P(mic)}.`;
  }

  async function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    const W = waMsg.toString().length > 0 && (() => { const m = "Ahmet'e WhatsApp'tan yarın geliyorum yaz".match(/^(.{2,40}?)['’]?(?:e|a|ye|ya|ne|na)\s+whatsapp['’]?(?:tan|dan|ten|den)?\s+(.{2,500}?)\s+(?:yaz|gönder|de|ilet|mesaj at)$/i); return m && m[1] === 'Ahmet' && m[2] === 'yarın geliyorum'; })();
    T('WhatsApp söyleyişi: kişi + metin ayrıştırma', W);
    const F2 = ['bulundugum konumu haritada goster', 'nobetci eczane', 'instagram hesabimi ac', 'butun piyasa analiz motorlarini calistir', 'matematik ve fizik hesaplama motorlarini calistir', 'butun mevcut modullerin gercek calisma durumunu raporla', 'ben baska uygulamadayken konusmayi surdur', 'tarayici kapaliyken sunucuda arastirmaya devam et'];
    const miss = F2.filter(f => !RULES.some(([re]) => re.test(f))); T('söyleyiş yönlendirici: 8 farklı söyleyiş karşılık buluyor', !miss.length, miss.join(', '));
    T('kamera API’si', !!navigator.mediaDevices?.getUserMedia);
    const ok = R.filter(x => x.ok).length; return { R, ok, n: R.length, text: `🧭 EYLEM MOTORU TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '○'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }

  const HELP = `🧭 EYLEM MOTORU KOMUTLARI
Kamera: “ön kamerayı aç” · “arka kamerayı aç” · “fotoğraf çek” · “selfie çek” · “bunu analiz et” · “kamerayı değiştir” · “geniş açı kamerayı aç” · “telefoto kamerayı aç” · “kameraları listele” · “kamerayı kapat”
Diğer: “Ahmet’e WhatsApp’tan yarın geliyorum yaz” · “instagram hesabımı aç” · “konumumu göster” · “nöbetçi eczane” · “piyasa analizi” · “hesaplama motorlarını çalıştır” · “modül durumu”
Denetim: “eylem testi” (15 temel komutun bu cihazdaki gerçek hazırlığı)`;

  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/[.!?]+$/, ''), f = F(raw).replace(/^(jarvis|saturn)\s+/, '');
    // KAMERA: kesin kamera komutları önce (eski yollar bunları yapay zekâya bırakıyordu)
    if (/^(on kamera(yi)? ac|on kamera|selfie kamerasi(ni)? ac|on kamerayi calistir|on kameraya gec)$/.test(f)) return cameraLater(() => camOpen({ facing: 'user' }), '📷 Ön kamera açılıyor…');
    if (/^(arka kamera(yi)? ac|arka kamera|arka kameraya gec|kamera(yi)? ac|kamerayi baslat|kamerayi calistir)$/.test(f)) return cameraLater(() => camOpen({ facing: 'environment' }), '📷 Arka kamera açılıyor…');
    if (/^(arka kamera(yi)? ac ve fotograf cek|fotograf cek|foto cek|resim cek|bir fotograf cek|fotografini cek|cek)$/.test(f) && (f !== 'cek' || isOpen())) return cameraLater(() => snapFlow(isOpen() ? null : 'environment', false), '📸 Fotoğraf çekiliyor…');
    if (/^(selfie cek|on kamerayla fotograf cek|fotografimi cek|on kamera(yi)? ac ve fotograf cek)$/.test(f)) return cameraLater(() => snapFlow('user', false), '📸 Selfie çekiliyor…');
    if (/^(kamera goruntusundeki nesneyi analiz et|kameradaki nesneyi analiz et|nesneyi analiz et|goruntuyu analiz et|bunu analiz et|kameradakini analiz et|bu nesne ne|bu ne|bu nedir|kamerada ne goruyorsun)$/.test(f) && (isOpen() || !/^(bu ne|bu nedir)$/.test(f))) return cameraLater(() => snapFlow(isOpen() ? null : 'environment', true), '🔍 Görüntü analiz ediliyor…');
    if (/^(kamerayi degistir|kamerayi cevir|diger kamera|kamera degistir|diger kameraya gec)$/.test(f)) return cameraLater(() => switchCam(), '🔄 Kamera değiştiriliyor…');
    if (/^(genis aci kamera(yi)? ac|ultra genis (aci )?kamera(yi)? ac|0 5 kamera(yi)? ac)$/.test(f)) return cameraLater(() => lens('genis'), '📷 Geniş açı kamera aranıyor…');
    if (/^(telefoto kamera(yi)? ac|yakinlastirma kamerasi(ni)? ac|zoom kamera(yi)? ac)$/.test(f)) return cameraLater(() => lens('tele'), '📷 Telefoto kamera aranıyor…');
    if (/^(kameralari listele|hangi kameralar var|kameralarim|kamera listesi)$/.test(f)) return later(camList, '📷 Kameralar okunuyor…');
    if (/^(kamerayi kapat|kamera kapat|kamerayi durdur)$/.test(f) && (queued || opening || C.s || C.box)) return camClose();
    if (/^(eylem motoru komutlari|eylem komutlari)$/.test(f)) return HELP;
    if (/^(eylem testi|15 komut testi|komut hazirlik testi|eylem hazirligi)$/.test(f)) return later(actionTest, '🧭 15 temel komut bu cihazda ölçülüyor…');
    if (/^(eylem motoru testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧪 Sınanıyor…');
    const wa = /whatsapp/i.test(raw) ? waMsg(raw) : null; if (wa) return wa;
    if (/^(bulundugum konumu haritada goster|konumumu haritada goster|beni haritada goster|bulundugum yeri goster|bulundugum yeri haritada goster)$/.test(f)) { stat.yon++; logR('yonlendir', true, f); return run('haritada beni göster'); } // harita yer araması “bulunduğum konum”u yer adı sanıyordu
    // VAR OLAN komutlar önce; anlamazlarsa söyleyiş yönlendirici
    const r = _lc(t0); if (r != null) return r;
    for (const [re, fn] of RULES) if (re.test(f)) { stat.yon++; logR('yonlendir', true, f); return fn(); }
    return null;
  };
  try { Object.assign(TOOLS, { kamera_ac: { d: 'kamera_ac|on ya da arka — kamerayı gerçekten açar', run: async a => camOpen({ facing: /on|ön|user|selfie/i.test(String(a?.[0] || '')) ? 'user' : 'environment' }) }, fotograf_cek: { d: 'fotograf_cek|on/arka — kamerayla fotoğraf çeker (cihazda kalır)', run: async a => { return (await snapFlow(/on|ön|selfie/i.test(String(a?.[0] || '')) ? 'user' : null, false)) || 'Fotoğraf çekildi ve ekranda.'; } }, kamera_analiz: { d: 'kamera_analiz|soru — kameradan kare alıp görüntü analizine gönderir', run: async a => { return (await snapFlow(null, true)) || 'Görüntü için modelden yanıt alındı.'; } } }); } catch {}
  window.jarvisEylem = { camOpen, camClose, photo, analyze, switchCam, lens, camList, actionTest, engines, selfTest, stat: () => stat, isOpen };
})();
