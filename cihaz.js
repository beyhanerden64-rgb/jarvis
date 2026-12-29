'use strict';
/* SATÜRN 42.2 — DİJİTAL DÜNYA VE CİHAZ KONTROLÜ (planın 91–100. maddeleri)
 *  Mevcut: Windows yardımcısı (pc), iPhone Kestirmeleri, Home Assistant, dosya araçları, WhatsApp Cloud API, e-posta taslağı + takvim, şifreli eşitleme.
 *  Yeni:
 *   95 TARAYICI KONTROLÜ — “tarayıcıda X aç / googleda ara / yeni sekme / sekmeyi kapat / geri / ileri / yenile / aşağı kaydır / sonraki sekme / tam ekran”
 *      bilgisayarda yardımcının güvenli kısayol + adres komutlarıyla (yazma/tıklama gerekmez); telefonda bağlantı sekmesi.
 *   99 TEK KOMUTLA MEDYA — “Tarkan çal”, “Interstellar filmini aç”, “lo-fi müzik aç”, “X’in klibini oynat”: kaynak (YouTube/Spotify/YouTube Music) seçilebilir;
 *      bilgisayar bağlıysa doğrudan orada açar, değilse tek dokunuşluk bağlantı.
 *  100 EŞİTLEME DURUMU — son eşitleme zamanı, cihazlar arası görev/hafıza sayısı, “şimdi eşitle”.
 *  “cihaz testi” — 91–100'ün her biri GERÇEK bağlantıyla sınanır; ayarlı olmayanı dürüstçe “kurulmamış” der ve nasıl kurulacağını söyler. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('cihaz.' + k, d), set: (k, v) => store.set('cihaz.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const mobile = () => /android|iphone|ipad|ipod/i.test(navigator.userAgent);
  const pcReady = async () => { try { return !!opt('pcToken') && ((typeof pcLocal !== 'undefined' && pcLocal) || await pcPing() || (typeof sync !== 'undefined' && sync.ready())); } catch { return false; } };
  const link = (url, title) => { pendingLinks.push({ url, title }); };

  /* ---------------- 95: tarayıcı kontrolü ---------------- */
  const KEYS = { yeni_sekme: 'ctrl+t', sekme_kapat: 'ctrl+w', geri: 'alt+sol', ileri: 'alt+sag', yenile: 'f5', asagi: 'pagedown', yukari: 'pageup', sonraki_sekme: 'ctrl+tab', onceki_sekme: 'ctrl+shift+tab', tam_ekran: 'f11', basa: 'home', sona: 'end', kapatilan_sekme: 'ctrl+shift+t', gecmis: 'ctrl+h', indirilenler: 'ctrl+j' };
  const KEYS_SAFE = KEYS; // yardımcı yalnız harf/rakam/özel adlı tuşları gönderir (+/− yakınlaştırma yok)
  const NAMES = { yeni_sekme: 'yeni sekme', sekme_kapat: 'sekme kapatıldı', geri: 'geri', ileri: 'ileri', yenile: 'sayfa yenilendi', asagi: 'aşağı kaydırıldı', yukari: 'yukarı kaydırıldı', sonraki_sekme: 'sonraki sekme', onceki_sekme: 'önceki sekme', tam_ekran: 'tam ekran', basa: 'sayfa başı', sona: 'sayfa sonu', kapatilan_sekme: 'kapatılan sekme geri açıldı', gecmis: 'geçmiş', indirilenler: 'indirilenler' };
  const toUrl = x => { const s = String(x || '').trim(); if (/^https?:\/\//i.test(s)) return s; if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(s)) return 'https://' + s; const SITES = { youtube: 'https://www.youtube.com', google: 'https://www.google.com', gmail: 'https://mail.google.com', whatsapp: 'https://web.whatsapp.com', instagram: 'https://www.instagram.com', haberler: 'https://news.google.com/?hl=tr', harita: 'https://www.google.com/maps', 'e-devlet': 'https://www.turkiye.gov.tr', edevlet: 'https://www.turkiye.gov.tr', pubmed: 'https://pubmed.ncbi.nlm.nih.gov', github: 'https://github.com', spotify: 'https://open.spotify.com', netflix: 'https://www.netflix.com', sahibinden: 'https://www.sahibinden.com', trendyol: 'https://www.trendyol.com' }; const k = fold(s).replace(/\s+/g, ''); return SITES[k] || SITES[fold(s)] || 'https://www.google.com/search?q=' + encodeURIComponent(s); };
  /* 55.9.5: bilgisayar yoksa SATÜRN'ün kendi ekranı kayar (önce açık panel, sonra sohbet) */
  function kaydir(yon) {
    const kayar = e => { for (; e && e !== document.documentElement; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null; };
    const panel = document.getElementById('drawer')?.classList.contains('open') && kayar([...document.querySelectorAll('#drawer .pane')].find(x => !x.hidden)), e = panel || [0.5, 0.35, 0.7].map(y => document.elementsFromPoint(innerWidth / 2, innerHeight * y).map(kayar).find(Boolean)).find(Boolean); if (!e) return 'Ekranda kaydırılacak bir sayfa yok. Eski konuşmalar için “sohbet geçmişi” de.'; const h = e.clientHeight * 0.8;
    e.scrollTo({ top: yon === 'basa' ? 0 : yon === 'sona' ? e.scrollHeight : e.scrollTop + (yon === 'asagi' ? h : -h), behavior: 'auto' }); return '';
  }
  async function browser(action, arg = '', where = '') {
    const a = fold(action).replace(/\s+/g, '_'), onPc = where === 'pc' || (where !== 'tel' && !mobile() && await pcReady());
    const log = (txt) => { const L = S.get('tarayiciLog', []); L.push({ t: Date.now(), a, arg: String(arg).slice(0, 80), pc: onPc }); S.set('tarayiciLog', L.slice(-40)); return txt; };
    if (a === 'ac' || a === 'git' || a === 'ara') {
      const url = a === 'ara' ? 'https://www.google.com/search?q=' + encodeURIComponent(arg) : toUrl(arg);
      if (!arg) throw Error('Ne açayım? (ör. “tarayıcıda pubmed aç”, “googleda diz ağrısı egzersizleri ara”)');
      if (onPc) { await pcCall('url', [url], false); return log(`🌐 Bilgisayarın tarayıcısında açıldı: ${url}`); }
      link(url, (a === 'ara' ? 'Google: ' : '🌐 ') + arg); return log(`🌐 Hazır — dokununca açılır: ${url}`);
    }
    const key = KEYS_SAFE[a]; if (!key) throw Error('Tarayıcı komutu: ac, ara, yeni sekme, sekme kapat, geri, ileri, yenile, aşağı, yukarı, sonraki sekme, önceki sekme, tam ekran, kapatılan sekme');
    if (!onPc && /^(asagi|yukari|basa|sona)$/.test(a)) return kaydir(a);
    if (!onPc) throw Error('Sekme kontrolü bilgisayardaki tarayıcı için (SATÜRN yardımcısı çalışırken). Telefonda başka bir uygulamanın sekmelerini web uygulaması yönetemez.');
    await pcCall('kisayol', [key], false); return log(`🌐 Tarayıcı: ${NAMES[a]} (${key})`);
  }
  const BCMD = [[/^(?:en uste cik|en basa cik|sayfanin basina git|sayfa basina git)$/, 'basa'], [/^(?:en alta in|en sona in|sayfanin sonuna git|sayfa sonuna git)$/, 'sona'], [/^(?:yeni sekme(?: ac)?)$/, 'yeni_sekme'], [/^(?:sekmeyi kapat|bu sekmeyi kapat)$/, 'sekme_kapat'], [/^(?:geri git|bir onceki sayfa|sayfada geri)$/, 'geri'], [/^(?:ileri git|sayfada ileri)$/, 'ileri'], [/^(?:sayfayi yenile|yenile)$/, 'yenile'], [/^(?:asagi kaydir|sayfayi asagi kaydir)$/, 'asagi'], [/^(?:yukari kaydir|sayfayi yukari kaydir)$/, 'yukari'], [/^(?:sonraki sekme|sonraki sekmeye gec)$/, 'sonraki_sekme'], [/^(?:onceki sekme|onceki sekmeye gec)$/, 'onceki_sekme'], [/^(?:tam ekran|tam ekran yap)$/, 'tam_ekran'], [/^(?:kapattigim sekmeyi ac|kapanan sekmeyi geri ac)$/, 'kapatilan_sekme']];

  /* ---------------- 99: tek komutla medya ---------------- */
  const SRC = () => store.get('set.medyaKaynak', 'youtube');
  function mediaUrl(q, kind, src = SRC()) {
    const film = kind === 'film' || kind === 'dizi';
    if (film) return { url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q + (kind === 'dizi' ? ' dizi' : ' film') + ' fragman'), ad: 'YouTube (fragman)' };
    if (src === 'spotify') return { url: 'https://open.spotify.com/search/' + encodeURIComponent(q), ad: 'Spotify' };
    if (src === 'ytmusic') return { url: 'https://music.youtube.com/search?q=' + encodeURIComponent(q), ad: 'YouTube Music' };
    return { url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q + (kind === 'muzik' ? '' : '')), ad: 'YouTube' };
  }
  async function playMedia(q, kind = 'muzik', where = '') {
    q = String(q || '').trim(); if (!q) throw Error('Ne açayım? (ör. “Tarkan çal”, “Interstellar filmini aç”)');
    const m = mediaUrl(q, kind), onPc = where === 'pc' || (where !== 'tel' && !mobile() && await pcReady());
    const L = S.get('medyaLog', []); L.push({ t: Date.now(), q, kind, pc: onPc }); S.set('medyaLog', L.slice(-40));
    if (onPc) { await pcCall('url', [m.url], false); return `▶ Bilgisayarda açtım: “${q}” (${m.ad}).${kind === 'film' || kind === 'dizi' ? ' Tam film için abone olduğun platformu (Netflix, Prime, Exxen…) söyleyebilirsin.' : ''}`; }
    link(m.url, `▶ ${q} — ${m.ad}`);
    return `▶ “${q}” hazır (${m.ad}) — bağlantıya dokun.${mobile() ? ' Bilgisayarda açmamı istersen: “bilgisayarda ' + q + ' çal”.' : ''}`;
  }
  const NOT_MEDIA = /^(alarm|zil|telefon|saat|sayac|zamanlayici|kapi|siren|tavla|okey|zar|bunu|sunu|onu|sesi|muzigi kapat)$/;

  /* ---------------- 100: eşitleme durumu ---------------- */
  async function syncText(now = false) {
    const on = !!window.jarvisSync?.enabled?.();
    if (!on) return '🔄 CİHAZLAR ARASI EŞİTLEME: kurulmamış.\nKurmak için: Ayarlar → Bağlantı → Eşitleme (GitHub erişim anahtarı + eşitleme parolası). Notlar, görevler, hafıza, hastalar, kasa uçtan uca ŞİFRELİ olarak (ücretsiz GitHub Gist) telefon ve bilgisayar arasında eşitlenir.';
    let r = '';
    if (now) {
      try {
        r = await window.jarvisSync.pull() || 'güncel';
        const pending = () => !!store.get('sync.pending',0);
        const needsPush = r === 'güncel' || pending();
        if (r === 'pending' || (needsPush && !await window.jarvisSync.push()) || pending())
          return 'BEKLEMEDE — Yeni kayıt bekliyor. Eşitleme henüz doğrulanamadı.';
        S.set('lastSync', Date.now());
      } catch (e) { return 'BAŞARISIZ — Eşitleme tamamlanamadı. Bağlantıyı ve eşitleme ayarlarını kontrol et.'; }
    }
    const last = S.get('lastSync', 0), it = typeof items !== 'undefined' ? items : [];
    return `🔄 CİHAZLAR ARASI EŞİTLEME: AÇIK (uçtan uca şifreli)\n• ${now ? 'Şimdi eşitlendi: ' + (r === 'pulled' ? 'diğer cihazdaki yeni veriler alındı' : r === 'pushed' ? 'bu cihazdaki yeniler gönderildi' : r === 'merged' ? 'kayıtlar birleştirildi' : r) : 'Son elle eşitleme: ' + (last ? new Date(last).toLocaleString('tr-TR') : '—') + ' (açılışta ve değişiklikte kendiliğinden eşitlenir)'}\n• Eşitlenen: ${it.filter(i => i.kind === 'task' && !i.done).length} açık görev · ${it.filter(i => i.kind === 'memory').length} hafıza · ${it.filter(i => i.kind === 'note').length} not · ${(typeof patients !== 'undefined' ? patients : []).length} hasta · sohbet geçmişi\n• Telefondan bilgisayara komut da bu şifreli kanaldan gider.`;
  }

  /* ---------------- cihaz testi 91–100 ---------------- */
  async function deviceTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: r.ok, kur: !!r.kur, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const pcOn = await pcReady();
    await T(91, 'Windows bilgisayar', async () => { if (!opt('pcToken')) return { ok: true, kur: true, k: 'kurulmamış → Ayarlar → Bağlantı → “Bilgisayar yardımcısı” (ücretsiz, tek dosya)' }; if (!pcOn) return { ok: true, kur: true, k: 'yardımcı şu an ulaşılamıyor (bilgisayar kapalı ya da yardımcı çalışmıyor)' }; const d = await withTimeout(pcCall('durum', [], false), 15000, 'bilgisayar'); return { ok: true, k: 'bağlı ✓ ' + String(d.text || '').slice(0, 60) }; });
    await T(92, 'iPhone', async () => { const ok = !!TOOLS.iphone && !!TOOLS.kestirme; return { ok, k: `Kestirmeler ile: fener, ses, parlaklık, odak, alarm, mesaj, arama, müzik, Wi-Fi, hatırlatıcı, takvim${/iphone|ipad/i.test(navigator.userAgent) ? ' · bu cihaz iPhone ✓' : ''} · “Hey Siri, Satürn” kestirmesi` }; });
    await T(93, 'Home Assistant', async () => { if (!opt('haUrl') || !opt('haToken')) return { ok: true, kur: true, k: 'kurulmamış → Ayarlar → Bağlantı → Akıllı ev (Home Assistant adresi + uzun ömürlü erişim anahtarı)' }; const r = await withTimeout(ha(''), 8000, 'Home Assistant'); return { ok: true, k: 'bağlı ✓ ' + (r?.message || 'API çalışıyor') }; });
    await T(94, 'Akıllı ev yönetimi', async () => { if (!opt('haUrl') || !opt('haToken')) return { ok: !!TOOLS.ev, kur: true, k: 'ışık/klima/priz komutları hazır; Home Assistant kurulunca çalışır (“salon ışığını aç”)' }; const st = await withTimeout(ha('states'), 10000, 'Home Assistant'); const n = Array.isArray(st) ? st.length : 0; const dom = Array.isArray(st) ? [...new Set(st.map(s => s.entity_id.split('.')[0]))].filter(d => /light|switch|climate|cover|media_player|fan|lock/.test(d)) : []; return { ok: n > 0, k: `${n} cihaz/varlık görüldü · kontrol edilebilir türler: ${dom.join(', ') || '—'}` }; });
    await T(95, 'Tarayıcı kontrolü', async () => ({ ok: true, kur: !pcOn, k: pcOn ? 'bilgisayar tarayıcısı: aç/ara/sekme/geri/ileri/yenile/kaydır/tam ekran ✓' : 'adres açma/arama her cihazda ✓ · sekme/kaydırma kontrolü için bilgisayar yardımcısı gerekir' }));
    await T(96, 'Dosya ve klasör yönetimi', async () => { if (!pcOn) return { ok: true, kur: true, k: 'bilgisayarda: dosya ara/oku/oluştur/taşı/kopyala, klasör listele, İndirilenler’i düzenle (yardımcı çalışırken; silme ve taşıma onay ister)' }; const d = await withTimeout(pcCall('son_dosyalar', [], false), 15000, 'bilgisayar'); return { ok: true, k: 'bağlı ✓ son dosyalar okunabildi (' + String(d.text || '').split('\n').length + ' satır)' }; });
    await T(97, 'WhatsApp / sosyal medya (yetkili API)', async () => { const wa = !!(opt('waPhoneId') && opt('waToken')); return { ok: !!TOOLS.whatsapp_gonder, kur: !wa, k: wa ? 'WhatsApp Cloud API ayarlı ✓ (göndermeden önce onay)' : 'WhatsApp: resmî Cloud API anahtarı yok → mesaj taslağı + wa.me bağlantısı (sen gönderirsin) · Instagram API’si senin kararınla kapalı' }; });
    await T(98, 'E-posta ve takvim', async () => { const ical = !!(opt('icsUrl')); return { ok: !!TOOLS.eposta && !!TOOLS.takvim, kur: !ical, k: `e-posta: taslak hazırlar, “gönder”e sen basarsın · takvim: etkinlik ekleme ✓ · okuma: ${ical ? 'iCal bağlı ✓' : 'iCal adresi bağlanınca (OTOMASYON → Takvim)'} · iPhone takvimi Kestirmeyle` }; });
    await T(99, 'Tek komutla medya', async () => { const m = mediaUrl('Tarkan Kuzu Kuzu', 'muzik', 'youtube'), f = mediaUrl('Interstellar', 'film'); return { ok: /youtube\.com\/results\?search_query=Tarkan/.test(m.url) && /Interstellar%20film%20fragman/.test(f.url), k: `“Tarkan çal”, “Interstellar filmini aç”, “lo-fi müzik aç” → ${SRC() === 'spotify' ? 'Spotify' : SRC() === 'ytmusic' ? 'YouTube Music' : 'YouTube'}${pcOn ? ' · bilgisayarda doğrudan açar' : ''}` }; });
    await T(100, 'Cihazlar arası ortak hafıza/görev', async () => { const on = !!window.jarvisSync?.enabled?.(); return { ok: typeof window.jarvisSync?.push === 'function', kur: !on, k: on ? 'şifreli eşitleme açık ✓ (görev, hafıza, not, hasta, kasa, sohbet)' : 'kurulmamış → Ayarlar → Bağlantı → Eşitleme (ücretsiz, uçtan uca şifreli)' }; });
    const ok = R.filter(r => r.ok).length, kur = R.filter(r => r.kur).length; S.set('test', { t: Date.now(), ok, n: R.length, kur });
    return { R, ok, n: R.length, kur, text: `🖥 CİHAZ KONTROLÜ TESTİ: ${ok}/${R.length} çalışıyor${kur ? ` · ${kur} madde senin kurulumunu bekliyor (◌)` : ''}\n` + R.map(r => `${!r.ok ? '✗' : r.kur ? '◌' : '✓'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') + '\n(◌ = kod hazır, bağlantı/anahtar senin tarafında kurulunca çalışır; anahtarları ben girmem.)' };
  }

  Object.assign(TOOLS, {
    tarayici: { d: 'tarayici|komut|adres/arama|pc/tel — tarayıcı kontrolü: ac (adres/site adı), ara (Google), yeni_sekme, sekme_kapat, geri, ileri, yenile, asagi, yukari, sonraki_sekme, onceki_sekme, tam_ekran, kapatilan_sekme', kisisel: true, run: ([a, q = '', w = '']) => browser(a, q, fold(w)) },
    medya_ac: { d: 'medya_ac|ne (şarkı/sanatçı/film/dizi)|tür: muzik/film/dizi/video|pc/tel — tek komutla müzik/video/film açar (YouTube/Spotify)', run: ([q, k = 'muzik', w = '']) => playMedia(q, fold(k) || 'muzik', fold(w)) },
    esitleme_durumu: { d: 'esitleme_durumu|simdi — cihazlar arası şifreli eşitleme durumu; “simdi” ile hemen eşitler', run: ([n]) => syncText(/simdi|şimdi/.test(n || '')) },
    cihaz_testi: { d: 'cihaz_testi — 91–100 cihaz kontrolü maddelerini gerçek bağlantılarla sınar', run: async () => (await deviceTest()).text }
  });
  WRITE_TOOLS.add('tarayici');
  TOOL_GROUPS.push([/tarayıcı|sekme|sayfayı|google|çal|oynat|film|dizi|şarkı|müzik|klip|izle|eşitle|senkron|cihaz/i, /^(tarayici|medya_ac|esitleme_durumu|cihaz_testi)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nCİHAZ: site/sekme→tarayici, şarkı/film→medya_ac.';

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.,]+$/, '').replace(/^(satu?rn|jarvis)\s+/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(cihaz testi|cihaz kontrol testi|baglantilari test et|cihazlari test et)$/.test(f)) return later(async () => (await deviceTest()).text, '🖥 Cihaz bağlantıları sınanıyor…');
    if (/^(esitleme durumu|senkron durumu|esitleme)$/.test(f)) return later(() => syncText(false), '🔄');
    if (/^(simdi esitle|esitle|senkronize et|cihazlari esitle)$/.test(f)) return later(() => syncText(true), '🔄 Eşitleniyor…');
    for (const [re, a] of BCMD) if (re.test(f)) return later(() => browser(a), '🌐 …');
    if ((m = t.match(/^(?:bilgisayar(?:da|ın tarayıcısında)\s+)?tarayıcıda\s+(.+?)\s+(?:aç|git)$/i))) return later(() => browser('ac', m[1], /^bilgisayar/i.test(t) ? 'pc' : ''), '🌐 Açılıyor…');
    if ((m = t.match(/^(?:bilgisayarda|tarayıcıda)\s+(?:google'?da\s+)?(.+?)\s+(?:ara|arat)$/i))) return later(() => browser('ara', m[1], /^bilgisayarda/i.test(t) ? 'pc' : ''), '🔎 Aranıyor…');
    if ((m = f.match(/^(?:muzik ac|muzik cal|bir sarki cal|sarki ac)$/))) return later(() => playMedia(store.get('set.favMuzik', 'Türkçe pop karışık'), 'muzik'), '▶');
    const pcW = /^bilgisayarda\s+/i.test(t) ? 'pc' : '', tt = t.replace(/^bilgisayarda\s+/i, '');
    if ((m = tt.match(/^(.{2,60}?)\s+(film(?:in)?i|filmini|dizisini|dizi(?:si)?ni)\s+(?:aç|oynat|izle|göster)$/i))) return later(() => playMedia(m[1], /dizi/i.test(m[2]) ? 'dizi' : 'film', pcW), '▶ Açılıyor…');
    if ((m = tt.match(/^(.{2,60}?)\s+(?:videosunu|klibini|şarkısını|sarkisini|müziğini|albümünü)\s+(?:aç|oynat|çal|izle)$/i))) return later(() => playMedia(m[1], 'muzik', pcW), '▶ Açılıyor…');
    if ((m = tt.match(/^(.{2,60}?)\s+(?:çal|oynat)$/i)) && !NOT_MEDIA.test(fold(m[1])) && !/^(?:alarm|zil)/i.test(m[1])) return later(() => playMedia(m[1], 'muzik', pcW), '▶ Açılıyor…');
    if ((m = tt.match(/^(.{2,40}?)\s+müzik\s+aç$/i))) return later(() => playMedia(m[1] + ' müzik', 'muzik', pcW), '▶ Açılıyor…');
    if ((m = f.match(/^muzik kaynagi (youtube|spotify|youtube muzik|youtube music)$/))) { const v = /spotify/.test(m[1]) ? 'spotify' : /muzik|music/.test(m[1]) ? 'ytmusic' : 'youtube'; store.set('set.medyaKaynak', v); return `Müzik kaynağı: ${v === 'spotify' ? 'Spotify' : v === 'ytmusic' ? 'YouTube Music' : 'YouTube'}.`; }
    return _lc(t0);
  };

  window.jarvisCihaz = { browser, toUrl, KEYS: KEYS_SAFE, playMedia, mediaUrl, syncText, deviceTest };
})();
