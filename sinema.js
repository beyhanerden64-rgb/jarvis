'use strict';
/* SATÜRN 56 — SİNEMA: ücretsiz ve yetkili film/dizi bulma, oynatma, doğrulama ve sözlü denetim.
 *  Kimlik    : Wikidata (Türkçe + orijinal ad, yıl, süre, tür, resmî video/arşiv kimlikleri)
 *  Kaynaklar : 1) Wikimedia Commons, Internet Archive, hak sahibinin doğrulanmış YouTube kanalı  2) ücretsiz/reklamlı platform  3) ücretsiz üyelik (tabii)
 *              4) kayıtlı abonelikler (doğrudan içerik sayfası)  5) Jellyfin / bilgisayardaki arşiv  6) kiralama-satın alma: yalnız bilgi
 *  Döngü     : anla → planla → uygula → DOĞRULA (süre ilerliyor mu) → nedenini sınıflandır → sıradaki yol → sonucu bildir. “dur” hemen keser.
 *  Sınır     : korsan kaynak, DRM ve ücret duvarı aşma YOK; satın alma YOK. Doğrulanmayan oynatma “oynuyor” diye bildirilmez. */
(() => {
  const S = { get: (k, d) => { const v = store.get('sinema.' + k, d ?? null); return v == null ? d : v; }, set: (k, v) => store.set('sinema.' + k, v) };
  const M = () => window.jarvisMedya, R = s => (window.jarvisRakam ? window.jarvisRakam(String(s)) : String(s)) || String(s);
  const F = s => fold(String(s || '')).replace(/['’]/g, '').replace(/[^\p{L}\d+ ]/gu, ' ').replace(/\s+/g, ' ').trim();
  const T = s => [...new Set(F(s).split(' ').filter(Boolean))], kisa = (s, n = 60) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), mobil = () => ios() || /android|mobile/i.test(navigator.userAgent);
  const sure = (p, ms, ad) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(Error(ad + ' zaman aşımı')), ms))]);
  const J = async (u, ms = 9000) => { const r = await sure(fetch(u), ms, 'kaynak'); if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); };
  const saat = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
  const later = (fn, msg) => { const gk = window.jarvisGec?.al?.(); setTimeout(async () => { let t; try { t = await fn(); } catch (e) { t = '⚠ ' + neden(e.message).metin; } if (!t) return; window.jarvisGec?.bas?.(gk); const b = bubble('ai', typeof t === 'string' ? t : t.text); if (t.links?.length) addLinks(b.el, t.links); }, 20); return msg; };
  const pc = async () => { try { return typeof pcLocal !== 'undefined' && !!pcLocal; } catch { return false; } };

  /* ================= NEDEN OLMADI: dürüst sınıflandırma ================= */
  const SINIF = [
    ['oturum', 'Oturum açılmamış', /oturum|giri[sş] (yap|gerek|iste)|login|sign.?in|\b401\b/i], ['abonelik', 'Abonelik yok', /abone|ücretli|subscription|\b402\b/i],
    ['bolge', 'Bölgesel kısıtlama', /bölge|ülke(n|de)|region|geo|\b451\b/i], ['guvenlik', 'Güvenlik ya da hukuki kısıtlama', /\bdrm\b|korsan|telif|güvenlik kalkan/i],
    ['platform', 'Platform otomasyona/gömmeye izin vermiyor', /gömül|gömme|embed|YouTube hata (101|150)|izin vermiyor|robot|bot koruma|captcha/i],
    ['izin', 'Cihaz izni ya da dokunuş gerekiyor', /NotAllowed|dokun|izin (verilmedi|gerek)|permission|autoplay|otomatik oynatma/i],
    ['entegrasyon', 'Eksik bağlantı', /kurulu değil|bağlı değil|yardımcı|desteklemiyor|tanımlı değil|kurulmamış/i], ['bulunamadi', 'Kaynakta yok', /bulunamad|yok$|kısa parça|eşleşm|boş/i]];
  function neden(h) { const m = String(h || 'bilinmeyen'), s = SINIF.find(x => x[2].test(m)); return s ? { tur: s[0], ad: s[1], metin: `${s[1]}: ${kisa(m, 160)}` } : { tur: 'teknik', ad: 'Teknik hata', metin: `Teknik hata: ${kisa(m, 160)}` }; }
  const gizle = s => /parola|sifre|şifre|password|bearer|cookie|authorization|api[ _-]?key|[?&]token=|oturum kod/i.test(String(s)) ? 'gizli' : String(s || '').replace(/(sk-|AIza|ghp_|gsk_|api_key=|token=|Token=")[\w-]+/gi, '$1•••').replace(/https?:\/\/\S+/g, u => { try { return new URL(u).hostname; } catch { return ''; } });
  function yaz(is, ad, ok, h) { const L = S.get('gunluk', []); L.push({ t: Date.now(), is: kisa(gizle(is), 60), ad, ok, ...(ok ? {} : { n: neden(h).tur, h: kisa(gizle(h), 100) }) }); S.set('gunluk', L.slice(-80)); }

  /* ================= GÖREV DÖNGÜSÜ ================= */
  let nesil = 0, calisan = null;
  // Geç dönen bir arama, kullanıcının az önce gördüğü numaralı listeyi değiştiremez.
  let listeNo = 0;
  const iptal = () => { const v = calisan; listeNo++; nesil++; calisan = null; return v; };
  /** Y: [{ ad, kaynak, sira, kos(durdu) → { ok, yari, metin, links } }]. Önce sıra, eşitlikte bu cihazda en çok tutan yol. En çok 8 deneme (sonsuz döngü yok). */
  async function dongu(is, Y, n) {
    const B = S.get('basari', {}), D = []; let yari = null;
    Y = Y.map((y, i) => ({ y, i })).sort((a, b) => a.y.sira - b.y.sira || (B[b.y.kaynak] || 0) - (B[a.y.kaynak] || 0) || a.i - b.i).map(x => x.y);
    for (const y of Y.slice(0, 8)) {
      if (n !== nesil) return { iptal: true, D };
      try {
        const r = await sure(y.kos(() => n !== nesil), y.ms || 45000, y.ad); if (n !== nesil) { try { r?.w && M().closeWin(r.w); } catch {} return { iptal: true, D }; }
        if (r?.ok) { B[y.kaynak] = Math.min(50, (B[y.kaynak] || 0) + 1); S.set('basari', B); yaz(is, y.ad, true); return { ok: true, y, r, D }; }
        if (r?.yari && (!yari || r.dur)) { yari = { y, r }; if (r.dur) { yaz(is,y.ad,false,r.hata); break; } }
        D.push({ ad: y.ad, h: r?.hata || 'oynatma başlamadı' }); yaz(is, y.ad, false, r?.hata || 'oynatma başlamadı');
      } catch (e) { D.push({ ad: y.ad, h: e.message }); yaz(is, y.ad, false, e.message); }
    }
    return { ok: false, yari, D };
  }

  /* ================= KİMLİK (Wikidata) ================= */
  const WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&';
  const TURLER = { Q11424: 'film', Q24869: 'film', Q29168811: 'film', Q202866: 'film', Q24862: 'film', Q506240: 'film', Q93204: 'belgesel', Q226730: 'film', Q18011172: 'film', Q20650540: 'film', Q5398426: 'dizi', Q1259759: 'dizi', Q581714: 'dizi', Q63952888: 'dizi', Q21191270: 'bölüm' };
  const YILRE = /\b(18[89]\d|19\d\d|20[0-3]\d)\b/;
  async function tani(q0, dizi = false) {
    const yil = +(q0.match(YILRE) || [])[1] || null, q = yil && F(q0) !== String(yil) ? q0.replace(YILRE, ' ').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim() : q0.trim(), an = F(q0) + (dizi ? '|d' : ''), O = S.get('kimlik', {});
    if (O[an] && Date.now() - O[an].at < 14 * 864e5) return O[an];
    const bos = { adlar: [q], ad: q, yil, tur: dizi ? 'dizi' : 'film', yt: [], arsiv: [], commons: [], turler: [] };
    try {
      const st = Object.keys(TURLER).slice(0, 14).map(k => 'P31=' + k).join('|'), ids = new Set();
      const A = await Promise.allSettled([J(WD + 'action=query&list=search&srlimit=12&srprop=&srsearch=' + encodeURIComponent(`haswbstatement:${st} ${q}`)), J(WD + 'action=wbsearchentities&language=tr&uselang=tr&limit=8&search=' + encodeURIComponent(q)), J(WD + 'action=wbsearchentities&language=en&limit=8&search=' + encodeURIComponent(q))]);
      for (const x of A[0].value?.query?.search || []) ids.add(x.title); for (const i of [1, 2]) for (const x of A[i].value?.search || []) ids.add(x.id);
      if (!ids.size) return bos;
      const E = (await J(WD + 'action=wbgetentities&props=labels|aliases|claims|sitelinks&languages=tr|en&ids=' + [...ids].slice(0, 26).join('|'), 12000)).entities || {};
      const c = (e, p) => (e.claims?.[p] || []).filter(x => x.rank !== 'deprecated').map(x => x.mainsnak?.datavalue?.value).filter(v => v != null), Q = T(q), fq = F(q);
      const L = Object.values(E).map(e => {
        const tur = c(e, 'P31').map(v => TURLER[v.id]).find(Boolean); if (!tur) return null;
        const tr = e.labels?.tr?.value, en = e.labels?.en?.value, orj = c(e, 'P1476')[0]?.text, adlar = [...new Set([tr, orj, en].filter(Boolean).map(x => x.replace(/\s*\((?:film|dizi|\d{4}).*\)$/i, '')))], tum = [...adlar, ...(e.aliases?.tr || []).map(x => x.value), ...(e.aliases?.en || []).map(x => x.value)].map(F);
        const y = Math.min(...c(e, 'P577').map(v => +String(v.time).slice(1, 5)).filter(x => x > 1880)), link = Object.keys(e.sitelinks || {}).length;
        const kap = Math.max(0, ...tum.map(a => { const X = a.split(' '); return Q.filter(w => X.includes(w)).length / Math.max(Q.length, X.length); }));
        const p = (tum.includes(fq) ? 4 : kap >= 0.75 ? 2 : kap >= 0.5 ? 0.5 : -9) + Math.log10(link + 1) * 1.6 + (yil ? (y === yil ? 3 : Math.abs(y - yil) === 1 ? 1.5 : -4) : 0) + ((tur === 'dizi') === dizi ? 0.8 : -0.8);
        const dk = c(e, 'P2047').map(v => +v.amount * (v.unit?.endsWith('Q11574') ? 1 / 60 : v.unit?.endsWith('Q25235') ? 60 : 1)).filter(x => x > 0);
        return { p, id: e.id, ad: tr || (/[a-z]/i.test(orj || '') ? orj : en) || orj, orj: orj || en, adlar, yil: isFinite(y) ? y : null, tur, sure: dk.length ? Math.min(...dk) * 60 : 0, yt: c(e, 'P1651'), arsiv: c(e, 'P724'), kamu: c(e, 'P6216').some(v => v.id === 'Q19652'), commons: c(e, 'P10').filter(x => !/trailer|teaser|clip|fragman|excerpt/i.test(x)), turler: c(e, 'P136').map(v => v.id), dil: c(e, 'P364').map(v => v.id) };
      }).filter(x => x && x.p > 1).sort((a, b) => b.p - a.p);
      if (!L.length) return bos; const k = { ...L[0], at: Date.now(), kesin: true, benzer: L.slice(1, 3).map(x => `${x.ad}${x.yil ? ' (' + x.yil + ')' : ''}`) }; delete k.p; if (!k.adlar.some(a => F(a) === fq)) k.adlar.push(q);
      O[an] = k; S.set('kimlik', Object.fromEntries(Object.entries(O).sort((a, b) => b[1].at - a[1].at).slice(0, 60))); return k;
    } catch { return bos; }
  }

  /* ================= KENDİ OYNATICIMIZ (<video>) ================= */
  const acik = () => (M()?.W || []).filter(w => !w.closed && (w.video || (w.type === 'yt' && w.yt))).sort((a, b) => b.z - a.z)[0] || null;
  const srtVtt = s => 'WEBVTT\n\n' + String(s).replace(/\r/g, '').replace(/^WEBVTT[^\n]*\n+/, '').replace(/(\d\d:\d\d:\d\d),(\d{3})/g, '$1.$2');
  async function oynat({ url, ad, kaynakUrl, alt = [], anahtar, enAz = 1200, durdu = () => false, tam = true }) {
    if(durdu())return {ok:false,hata:'iptal'};
    const m = M(), w = m.openWin({ type: 'web', title: ad }); for (const x of m.W.filter(x => x !== w && !x.closed && (x.type === 'yt' || x.video || x.mode === 'film'))) m.closeWin(x);
    w.mode = 'film'; w.url = kaynakUrl || url; w.tl.textContent = w.title = kisa(ad, 80); w.sinema = { anahtar, ad };
    const v = el('video', { src: url, controls: true, playsinline: true, autoplay: true, preload: 'auto', 'x-webkit-airplay': 'allow' }); w.body.replaceChildren(v); w.video = v; m.maximize(w, true); w.stat.replaceChildren(el('span', { class: 'b' }, '⏳ film yükleniyor'));
    for (const a of alt) { const tr = el('track', { kind: 'subtitles', label: a.ad, srclang: a.dil, src: a.url }); v.append(tr); }
    const G = S.get('gecmis', []).find(x => x.anahtar === anahtar), bas = G && G.t > 30 && !G.bitti ? G.t : 0; if (bas) v.addEventListener('loadedmetadata', () => { try { v.currentTime = bas; } catch {} }, { once: true });
    const r = await new Promise(ok => {
      const z = setTimeout(() => son({ ok: false, hata: 'film yüklenmesi zaman aşımına uğradı' }), 32000); let bitti = false; function son(x) { if (bitti) return; bitti = true; clearTimeout(z); ok(x); }
      const kisaMi = () => isFinite(v.duration) && v.duration > 0 && v.duration < enAz; let ilk = null;
      v.addEventListener('error', () => son({ ok: false, hata: 'film dosyası açılamadı (' + (v.error?.message || 'biçim desteklenmiyor') + ')' }));
      v.addEventListener('loadedmetadata', () => { if (kisaMi()) son({ ok: false, hata: `tam film değil, ${saat(v.duration)} süreli kısa parça` }); });
      v.addEventListener('timeupdate', () => { if (durdu()) return son({ ok: false, hata: 'durduruldu' }); if (kisaMi()) return; if (ilk == null) ilk = v.currentTime; if (v.currentTime > ilk + 0.7) { w.verified = true; w.stat.replaceChildren(...(v.muted ? [el('span', { class: 'b' }, '🔇 sessiz başladı — “sesi aç” de')] : [])); son({ ok: true }); } });
      v.addEventListener('loadeddata', () => { v.play().catch(() => { v.muted = true; v.play().catch(() => son({ ok: false, dokun: true, hata: 'otomatik oynatma için ekrana bir kez dokunman gerekiyor' })); }); });
    });
    if (!r.ok && !r.dokun) { m.closeWin(w); return r; }
    izle(w); if (tam && r.ok && !w.closed) { try { await m.fullscreen(w,true); } catch {} }
    return { ...r, w, sure: v.duration, bas };
  }
  /* kaldığın dakika */
  function kaydet(w) { try { const s = w.sinema; if (!s) return; const t = w.video ? w.video.currentTime : w.yt?.getCurrentTime?.(), d = w.video ? w.video.duration : w.yt?.getDuration?.(); if (!(t > 5)) return; const L = S.get('gecmis', []).filter(x => x.anahtar !== s.anahtar); L.unshift({ anahtar: s.anahtar, ad: s.ad, q: s.q || s.ad, url: s.url, kaynakUrl: s.kaynakUrl, vid: s.vid, t: Math.floor(t), sure: isFinite(d) ? Math.floor(d) : 0, at: Date.now(), bitti: isFinite(d) && d > 60 && t > d - 90 }); S.set('gecmis', L.slice(0, 40)); } catch {} }
  function izle(w) { clearInterval(w.sTick); w.sTick = setInterval(() => { if (w.closed) return clearInterval(w.sTick); kaydet(w); }, 5000); }
  addEventListener('pagehide', () => { const w = acik(); if (w) kaydet(w); });

  /* ================= KAYNAKLAR ================= */
  const kapsar = (baslik, adlar) => { const X = T(baslik); return Math.max(0, ...adlar.map(a => { const A = T(a).filter(w => !/^(the|a|an|of|ve|bir)$/.test(w)); return A.length ? A.filter(w => X.includes(w)).length / A.length : 0; })); };
  const uygunSure = (s, k) => s >= (k.sure ? Math.max(1200, k.sure * 0.6) : k.tur === 'dizi' ? 1200 : 2400) && s <= (k.sure ? k.sure * 1.6 + 600 : 6 * 3600);
  /* hak sahibi / yayıncı kanalları. YouTube'un “doğrulanmış” işareti hak sahipliğini kanıtlamaz; bu yüzden hem işaret hem bu liste aranır */
  const RESMI = /^(arzu film|fanatik film( yerli| yabanci)?|besiktas kultur merkezi( bkm)?|bkm( .*)?|trt( .*)?|kanal d|atv|star tv|show tv|now( tv)?|puhutv|mosfilm.*|blender( studio)?|korean classic film|dw documentary|dw belgesel|national geographic( turkiye)?|filmrise( .*)?|popcornflix( .*)?)$/;
  const resmi = v => !!v.dog && RESMI.test(F(v.ch));
  const PARCA = /fragman|trailer|teaser|inceleme|analiz|ozet|recap|sahne|klip|kamera arkasi|roportaj|review|reaction|explained|canli yayin/;
  const turkce = dil => /^(?:tr|tur)(?:[-_]|$)/i.test(String(dil || ''));
  const filmPuani = v => {
    const t = F(v.title);
    return (/turkce dublaj|turkish dub/.test(t) ? 8 : /turkce alt ?yazi|turkish sub/.test(t) ? 5 : 0)
      + (/1080p?|full hd/.test(t) ? 2 : 0);
  };
  function oynaticiBilgi(w, altyaziTercihi) {
    let tr = false, h = 0;
    try { h = Number(w.video?.videoHeight) || ({hd1080:1080,hd720:720,hd1440:1440,hd2160:2160,large:480,medium:360})[w.yt?.getPlaybackQuality?.()] || 0; } catch {}
    try {
      const A = Array.from(w.video?.audioTracks || []), a = A.find(x=>turkce(x.language));
      if (a && !altyaziTercihi && !a.enabled) { a.enabled = true; if (a.enabled) for (const t of A) if (t!==a) t.enabled=false; }
      tr = !!a?.enabled || turkce(w.yt?.getAudioTrack?.()?.languageCode);
    } catch {}
    return {tr, bilgi:(h ? h+'p' : 'Çözünürlük doğrulanamadı')+(tr ? ' · Türkçe ses' : '')};
  }
  async function ytBul(k, dub) {
    const S1 = [...new Set([`${k.ad} ${k.tur === 'dizi' ? '1. bölüm' : 'full film'}${dub ? ' türkçe dublaj' : ''}`, k.orj && F(k.orj) !== F(k.ad) ? `${k.orj} full movie` : null, k.tur === 'dizi' ? null : k.ad + (dub ? ' full film' : ' full film türkçe dublaj')].filter(Boolean))];
    const L = (await Promise.allSettled(S1.map(q => M().ytSearch(q)))).flatMap(x => x.value || []), g = new Set();
    return L.filter(v => !g.has(v.id) && g.add(v.id) && !PARCA.test(F(v.title)) && kapsar(v.title, k.adlar) >= 0.99 && uygunSure(v.sec || 0, k) && (k.tur !== 'dizi' || /bolum/.test(F(v.title)) && !/\bfilm/.test(F(v.title)))).map(v => ({ ...v, resmi: resmi(v) })).sort((a,b)=>filmPuani(b)-filmPuani(a));
  }
  async function ytOynat(v, k, etiket) {
    const m = M(); const r = await m.playYT(v, { kind: 'film', list: [], q: '' }), w = r.w; if (!w) throw Error('YouTube oynatıcısı açılmadı');
    let d = 0; try { d = w.yt?.getDuration?.() || 0; } catch {}
    if (d && !uygunSure(d, k)) { m.closeWin(w); return { ok: false, hata: `tam film değil, ${saat(d)} süreli kısa parça` }; }
    const L = [{ url: 'https://www.youtube.com/watch?v=' + v.id, title: '▶ YouTube uygulamasında aç' }];
    if (r.err) { m.closeWin(w); return { ok: false, yari: true, hata: 'YouTube hata ' + r.err + ' (gömmeye izin vermiyor)', metin: `▶ ${etiket}: tam film hak sahibinin YouTube kanalında ama YouTube burada oynatmadı. Bağlantıya dokun, YouTube’da başlar.`, links: L }; }
    w.sinema = { anahtar: 'yt:' + v.id, ad: k.ad, q: k.ad, vid: v.id }; izle(w); m.maximize(w, true);
    if (r.ok && !w.closed) { try { await m.fullscreen(w,true); } catch {} return { ok: true, w, sure: d, links: [] }; }
    return { ok: false, yari: true, dur: r.blocked, w, hata: r.blocked ? 'otomatik oynatma için ekrana bir kez dokunman gerekiyor' : 'YouTube oynatması doğrulanamadı', metin: r.blocked ? `▶ ${etiket} ekranda; başlaması için bir kez dokun.` : `▶ ${etiket} ekranda açıldı ama oynadığını doğrulayamadım.`, links: L };
  }
  async function commonsBilgi(dosya) {
    const d = await J('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=videoinfo&viprop=derivatives|url|size|timedtext&titles=' + encodeURIComponent('File:' + dosya)), vi = Object.values(d.query?.pages || {})[0]?.videoinfo?.[0]; if (!vi) throw Error('Commons dosyası bulunamadı');
    const test = document.createElement('video'), en = 1080, V = (vi.derivatives || []).filter(x => /^video\//.test(x.type) && !/mpegurl|dash/.test(x.type) && test.canPlayType(x.type)).map(x => ({ url: x.src, h: x.height || +(x.transcodekey?.match(/(\d+)p/) || [])[1] || 0 })).filter(x => x.h <= en).sort((a, b) => b.h - a.h);
    if (!V.length) throw Error('bu tarayıcı Commons video biçimini desteklemiyor');
    const alt = (vi.timedtext || []).filter(x => /vtt/.test(x.type || x.src)).map(x => ({ dil: x.srclang, ad: x.label || x.srclang, url: x.src })).sort((a, b) => (b.dil === 'tr') - (a.dil === 'tr'));
    return { url: V[0].url, h: V[0].h, sure: vi.duration, alt };
  }
  async function arsivBilgi(id) {
    const j = await J('https://archive.org/metadata/' + encodeURIComponent(id), 12000); if (j.is_dark || !j.files) throw Error('arşivde kapalı');
    const sn = x => /^\d+(\.\d+)?$/.test(String(x || '')) ? +x : String(x || '').split(':').reduce((a, b) => a * 60 + (+b || 0), 0), en = 1080;
    const V = j.files.filter(x => /\.(mp4|m4v|webm)$/i.test(x.name) && !/trailer|sample|clip/i.test(x.name)).map(x => ({ n: x.name, s: sn(x.length), h: +x.height || 0, b: +x.size || 0 })).filter(x => (!x.s || x.s > 1200) && x.b < 4e9).sort((a, b) => (b.h <= en) - (a.h <= en) || b.h - a.h || Math.abs(a.b - 6e8) - Math.abs(b.b - 6e8)); if (!V.length) throw Error('arşivde oynatılabilir tam film bulunamadı');
    const yol = n => n.split('/').map(encodeURIComponent).join('/'), alt = [];
    for (const f of j.files.filter(x => /\.(srt|vtt)$/i.test(x.name)).sort((a, b) => /(^|[._ -])(tr|tur|turkish|turkce)([._ -]|$)/i.test(b.name) - /(^|[._ -])(tr|tur|turkish|turkce)([._ -]|$)/i.test(a.name)).slice(0, 4)) { try { const t = await (await sure(fetch(`https://cors.archive.org/cors/${encodeURIComponent(id)}/${yol(f.name)}`), 8000, 'altyazı')).text(); if (!/-->/.test(t)) continue; const dil = /(^|[._ -])(tr|tur|turkish|turkce|türkçe)([._ -]|$)/i.test(f.name) ? 'tr' : (f.name.match(/[._ -](tr|tur|en|eng|de|fr|es|ar)[._ -]/i) || [, /turk/i.test(f.name) ? 'tr' : 'en'])[1].slice(0, 2).toLowerCase(); alt.push({ dil, ad: dil === 'tr' ? 'Türkçe' : dil, url: URL.createObjectURL(new Blob([srtVtt(t)], { type: 'text/vtt' })) }); } catch {} }
    const m = j.metadata || {}; return { url: `https://archive.org/download/${encodeURIComponent(id)}/${yol(V[0].n)}`, h: V[0].h, alt, lisans: String(m.licenseurl || ''), koleksiyon: [].concat(m.collection || []).join(' '), yil: +String(m.year || m.date || '').slice(0, 4) || 0 };
  }

  /* Arşive yükleyen herkes “serbest lisans” yazabiliyor (2017 yapımı “Ayla” öyle yüklenmişti). Kabul: 1930 ve öncesi, Wikidata'da “kamu malı” diye işaretli filmin bağlı kaydı ya da arşivin seçilmiş uzun film koleksiyonundaki kamu malı eski film */
  const yetkili = (k, id, b) => { const y = k.yil || b?.yil; return !!y && y <= 1930 || k.kamu && k.arsiv.includes(id) || !!b && !!y && y < 1978 && /publicdomain/i.test(b.lisans) && /\bfeature_films\b/.test(b.koleksiyon); };

  /* ---- Türkiye'de nerede: herkese açık sayfadaki yapılandırılmış veri ---- */
  const UCRETSIZ_UYE = /tabii/i, UCRETSIZ = /puhutv|pluto|plex|youtube|trt izle|rakuten.*(free|ücretsiz)/i;
  // Başka bir site bir platformun adını taşısa bile o platform adına oturum açtırma.
  const YAYINCI=[
    [/netflix/i,['netflix.com']], [/prime video|amazon/i,['primevideo.com','amazon.com','amazon.com.tr']],
    [/disney/i,['disneyplus.com']], [/youtube/i,['youtube.com','youtu.be']], [/apple/i,['tv.apple.com','itunes.apple.com']],
    [/\bmax\b|hbo/i,['max.com','hbomax.com']], [/mubi/i,['mubi.com']], [/\btod\b/i,['todtv.com.tr']],
    [/tv ?\+|tv plus|turkcell/i,['tvplus.com.tr']], [/tabii/i,['tabii.com']], [/plex/i,['plex.tv']],
    [/puhu/i,['puhutv.com']], [/gain/i,['gain.tv']], [/exxen/i,['exxen.com']], [/blutv/i,['blutv.com']],
    [/pluto/i,['pluto.tv']], [/rakuten/i,['rakuten.tv']], [/filmzie/i,['filmzie.com']], [/tubi/i,['tubitv.com']], [/trt/i,['trtizle.com','tabii.com','trt.net.tr']]
  ];
  function yayinci(ad,url){
    try{
      const u=new URL(url),liste=YAYINCI.find(([r])=>r.test(ad))?.[1];
      return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&(!window.jarvisYurut||window.jarvisYurut.publicUrl(url))&&liste?.some(h=>u.hostname===h||u.hostname.endsWith('.'+h));
    }catch{return false}
  }
  function teklifOku(html) {
    const out = []; for (const m of String(html).matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) { let d; try { d = JSON.parse(m[1]); } catch { continue; } for (const e of d['@graph'] || [d]) { if (!/Movie|TVSeries|TVSeason/.test(String(e['@type']))) continue; out.ad ||= e.name; out.orj ||= e.alternateName; out.yil ||= +String(e.dateCreated || e.datePublished || '').slice(0, 4) || 0;
      for (const a of [].concat(e.potentialAction || [])) { const o = [].concat(a.expectsAcceptanceOf || [])[0] || {}, url = a.target?.urlTemplate, ad = o.offeredBy?.name || o.seller?.name || ''; if (!yayinci(ad,url)) continue; const fn = String(o.businessFunction || ''); out.push({ ad, url, fiyat: +o.price || 0, tur: /Sell/.test(fn) ? 'satin' : /Lease/.test(fn) ? 'kira' : UCRETSIZ_UYE.test(ad) ? 'uye' : Object.values(ABONE).some(r => r.test(ad)) ? 'abone' : !+o.price || UCRETSIZ.test(ad) ? 'ucretsiz' : 'abone' }); } } }
    return out;
  }
  const jina = async (u, ms = 14000) => { const r = await sure(fetch('https://r.jina.ai/' + u, { headers: { 'X-Return-Format': 'html' } }), ms, 'okuma geçidi'); if (!r.ok) throw Error('okuma geçidi HTTP ' + r.status); return r.text(); };
  async function neredeIzlenir(k) { /* sitenin arama sayfası sonucu sonradan yüklüyor (hep aynı popüler liste geliyor); sayfa adresi filmin adından kurulur, yıl ve adla doğrulanır */
    const O = S.get('nerede', {}), an = k.id || F(k.ad); if (O[an] && Date.now() - O[an].at < 2 * 864e5) return O[an].L.filter(o=>yayinci(o.ad,o.url));
    const tip = k.tur === 'dizi' ? 'dizi' : 'film', adres = a => T(a).join('-'), kok = [...new Set([k.ad, k.orj, ...k.adlar].filter(Boolean).slice(0, 4).map(adres).filter(x => x.length > 1))], X = [...new Set([...kok.slice(0, 2), ...(k.yil ? [`${kok[0]}-${k.yil}`] : []), ...kok.slice(0, 2).map(x => x.replace(/([a-z])\1/g, '$1'))])].slice(0, 5);
    let hata = null; const al = async yol => { const L = teklifOku(await jina('https://www.justwatch.com' + yol)); if (!L.ad || (k.yil && L.yil && Math.abs(L.yil - k.yil) > 1) || Math.max(...[L.ad, L.orj].filter(Boolean).map(a => kapsar(a, k.adlar))) < 0.6) return null; return [...L].filter((x, i, A) => A.findIndex(y => y.ad === x.ad && y.tur === x.tur) === i); };
    const R = (await Promise.allSettled(X.map(x => al(`/tr/${tip}/${x}`)))); let D = null; for (const r of R) { if (r.status === 'rejected') hata = r.reason; else if (r.value && (!D || r.value.length > D.length)) D = r.value; }
    if (!D) throw hata || Error('platform listesi okunamadı'); O[an] = { at: Date.now(), L: D }; S.set('nerede', Object.fromEntries(Object.entries(O).slice(-40))); return D;
  }
  const jwLink = k => ({ url: 'https://www.justwatch.com/tr/arama?q=' + encodeURIComponent(k.ad), title: '🔎 Hangi platformda? (JustWatch)' });
  const ABONE = { tabii:/tabii/i, netflix: /netflix/i, prime: /^(amazon )?prime video/i, disney: /disney/i, max: /hbo|\bmax\b/i, exxen: /exxen/i, tod: /\btod\b/i, gain: /\bgain\b/i, mubi: /mubi/i, apple: /apple tv\+?$/i, tvplus: /^tv ?\+|turkcell/i };
  const aboneMi = ad => (store.get('medya.abonelik', []) || []).some(a => ABONE[a]?.test(ad));
  function sayfa(o, k, giris) { /* resmî içerik sayfası: gömülebilen ön ekranda, diğeri kendi sekmesinde/uygulamasında */
    const m = M(), L = [{ url: o.url, title: `🎬 ${o.ad}: ${kisa(k.ad, 30)}` }];
    if (/tabii|puhu/i.test(o.ad)) { const w = m.openWin({ type: 'web', title: `${k.ad} · ${o.ad}` }); m.liveLoad(w, o.url); try { w.body.querySelector('iframe')?.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-presentation'); } catch {} /* açılır pencere ve yönlendirme kapalı */ m.maximize(w, true); return { ok: false, yari: true, dur: true, w, hata: giris ? 'oturum açman gerekebilir' : 'oynatma sitenin kendi oynatıcısında', metin: `🎬 ${k.ad} — ${o.ad} sayfası ön ekranda.${giris ? ' Ücretsiz üyelikle giriş ister.' : ''} Oynatmayı oradaki ▶ başlatır; başladığını doğrulayamam.`, links: L }; }
    let ok = false; if (navigator.userActivation?.isActive) { try { const a = window.open(o.url, '_blank'); ok = !!a; try { if (a) a.opener = null; } catch {} } catch {} }
    return { ok: false, yari: true, dur: ok, hata: ok ? 'Oturum ve oynatma doğrulanamadı' : 'İçerik sayfasına geçmek için dokunman gerekiyor', metin: `🎬 ${k.ad} — ${o.ad}${aboneMi(o.ad) ? ' (aboneliğin kayıtlı)' : ''}. ${ok ? 'İçerik sayfası açıldı' : 'Bağlantıya dokun, doğrudan filmin sayfası açılır'}; oturumun açıksa izlersin.`, links: L };
  }

  /* ---- Jellyfin (kendi medya sunucun; resmî API) ---- */
  const jf = () => S.get('jellyfin', null);
  const jfBas = a => `MediaBrowser Client="SATURN", Device="SATURN", DeviceId="${a.dev}", Version="1"${a.token ? `, Token="${a.token}"` : ''}`;
  async function jfGiris(url, ad, sifre) { url = String(url || '').trim().replace(/\/+$/, ''); if (!/^https?:\/\//.test(url)) throw Error('Sunucu adresi http ile başlamalı'); const a = { url, dev: S.get('jfDev', null) || Math.random().toString(36).slice(2, 14) }; S.set('jfDev', a.dev); const r = await sure(fetch(url + '/Users/AuthenticateByName', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: jfBas(a) }, body: JSON.stringify({ Username: ad, Pw: sifre || '' }) }), 12000, 'Jellyfin'); if (!r.ok) throw Error(r.status === 401 ? 'Jellyfin oturum açılmadı: kullanıcı adı ya da parola yanlış' : 'Jellyfin HTTP ' + r.status); const j = await r.json(); S.set('jellyfin', { ...a, token: j.AccessToken, uid: j.User.Id, ad: j.User.Name }); return j.User.Name; } /* parola saklanmaz; yalnız sunucunun verdiği anahtar */
  async function jfAra(q) { const a = jf(); if (!a) throw Error('Jellyfin bağlı değil'); const r = await sure(fetch(`${a.url}/Users/${a.uid}/Items?Recursive=true&IncludeItemTypes=Movie,Episode,Video&Fields=MediaSources&Limit=12&SearchTerm=${encodeURIComponent(q)}`, { headers: { Authorization: jfBas(a) } }), 12000, 'Jellyfin'); if (r.status === 401) throw Error('Jellyfin oturumu kapanmış'); if (!r.ok) throw Error('Jellyfin HTTP ' + r.status); return (await r.json()).Items || []; }
  async function jfOynat(it, durdu) { const a = jf(), ms = it.MediaSources?.[0] || {}, alt = (ms.MediaStreams || []).filter(x => x.Type === 'Subtitle' && x.IsTextSubtitleStream).map(x => ({ dil: (x.Language || 'und').slice(0, 2).replace('tu', 'tr'), ad: x.DisplayTitle || x.Language, url: `${a.url}/Videos/${it.Id}/${ms.Id}/Subtitles/${x.Index}/Stream.vtt?api_key=${a.token}` })).sort((x, y) => (y.dil === 'tr') - (x.dil === 'tr')); return oynat({ url: `${a.url}/Videos/${it.Id}/stream?static=true&mediaSourceId=${ms.Id || it.Id}&api_key=${a.token}`, ad: `${it.Name}${it.ProductionYear ? ' (' + it.ProductionYear + ')' : ''}`, kaynakUrl: a.url, alt, anahtar: 'jf:' + it.Id, enAz: 1, durdu }); }
  function jfPanel() { const m = M(), w = m.openWin({ type: 'web', title: 'Jellyfin bağlantısı' }), a = el('input', { placeholder: 'https://sunucu-adresi:8096', style: 'width:100%' }), b = el('input', { placeholder: 'Kullanıcı adı', autocomplete: 'username', style: 'width:100%' }), c = el('input', { type: 'password', placeholder: 'Parola', autocomplete: 'current-password', style: 'width:100%' }), d = el('p', { class: 'muted' }, 'Parola saklanmaz ve yalnız senin sunucuna gider.'); if (jf()) { a.value = jf().url; b.value = jf().ad; } w.body.replaceChildren(el('div', { style: 'padding:18px;display:grid;gap:12px;max-width:420px' }, a, b, c, el('button', { type: 'button', class: 'btn', onclick: async () => { d.textContent = 'Bağlanıyor…'; try { d.textContent = '✓ Bağlandı: ' + await jfGiris(a.value, b.value, c.value); c.value = ''; } catch (e) { d.textContent = '⚠ ' + neden(e.message).metin; } } }, 'Bağlan'), d)); return '🎞 Jellyfin bağlantı ekranı açıldı; bilgileri oraya yaz.'; }

  /* ---- bilgisayardaki arşiv (yardımcı üzerinden) ---- */
  async function pcFilm(q) { if (!await pc()) throw Error('Bilgisayar yardımcısı bağlı değil'); const r = await pcCall('dosya_ara', [q], false), L = String(r?.text || '').split('\n').map(x => x.trim()).filter(x => /\.(mkv|mp4|avi|m4v|mov|webm|wmv)\b/i.test(x)).map(x => (x.match(/[A-Za-z]:\\.*?\.(?:mkv|mp4|avi|m4v|mov|webm|wmv)/i) || [x])[0]); return L; }
  async function pcFilmAc(yol) { await pcCall('ac', [yol], false); try { await pcCall('pencere', ['büyüt', yol.split('\\').pop().replace(/\.\w+$/, '')], false); } catch {} return { ok: false, yari: true, dur: true, hata: 'oynatma bilgisayarın kendi oynatıcısında', metin: `💻 Bilgisayarındaki film açıldı: ${kisa(yol.split('\\').pop(), 60)}. Başladığını buradan doğrulayamam.` }; }

  /* ================= ANA İŞ: BUL VE OYNAT ================= */
  async function bul(q, { dizi = false, dub = false, altIste = false, haric = [], kimlik = null, yalnizUcretsiz = false, yalnizOyna = false } = {}) {
    const n = ++nesil, liste = listeNo; calisan = q; const son = () => { if (n === nesil) calisan = null; };
    const k = kimlik || await tani(q, dizi); if (n !== nesil) return null;
    if (!kimlik && !dizi && !k.commons.length && !k.arsiv.length && /\s/.test(q)) { const L = await kisiFilmleri(q).catch(() => []); if (n !== nesil) return null; if (L.length) { if (liste !== listeNo) { son(); return null; } return turAc([k.ad, null, '', ''], L); } }
    const ad = `${k.ad}${k.yil ? ' (' + k.yil + ')' : ''}`, Y = [], ek = (kaynak, sira, adi, kos, ms) => { if (!haric.includes(kaynak)) Y.push({ kaynak, sira, ad: adi, kos, ms }); };
    const enAz = k.sure ? Math.max(1200, k.sure * 0.6) : 1200;
    const [yt, ars, ner, jl, pf] = await Promise.all([ytBul(k, dub).catch(() => []), k.tur === 'dizi' ? [] : M().arsivAra(`${k.orj || k.ad} ${k.yil || ''}`.trim()).then(async L => L.length || F(k.orj) === F(k.ad) ? L : await M().arsivAra(k.ad)).catch(() => []), neredeIzlenir(k).catch(() => { k.kor = true; return []; }).then(async L => { if (L.length) return L; try { const F2 = await M().filmFind(k.ad); return F2.where.map(p => { const [ad, u] = M().PLAT[p]; return { ad: ad.replace(/\s*\(.*/, ''), url: u + encodeURIComponent(k.ad), fiyat: 0, tur: p === 'tabii' ? 'uye' : p === 'puhutv' ? 'ucretsiz' : 'abone' }; }); } catch { return []; } }), jf() ? jfAra(k.ad).catch(() => []) : [], pc().then(v => v ? pcFilm(k.ad) : []).catch(() => [])]);
    if (n !== nesil) return null;
    for (const c of k.commons.slice(0, 2)) ek('commons', 1, 'Wikimedia Commons', async durdu => { const b = await commonsBilgi(c); if (b.sure && b.sure < enAz) return { ok: false, hata: `tam film değil, ${saat(b.sure)} süreli kısa parça` }; return oynat({ url: b.url, ad, kaynakUrl: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c), alt: b.alt, anahtar: 'commons:' + c, enAz, durdu }); });
    const AR = [...new Set([...ars.map(x => x.identifier), ...k.arsiv])].slice(0, 4); for (const id of AR) ek('arsiv', 1, 'Internet Archive', async durdu => { const b = await arsivBilgi(id); if (!yetkili(k, id, b)) return { ok: false, hata: 'telif durumu açık değil; kullanmadım' }; return oynat({ url: b.url, ad, kaynakUrl: 'https://archive.org/details/' + id, alt: b.alt, anahtar: 'arsiv:' + id, enAz, durdu }); });
    const res = yt.filter(v => v.resmi); for (const v of res.slice(0, 2)) ek('youtube', filmPuani(v) >= 5 ? 0 : 1, `${v.ch} (resmî YouTube)`, () => ytOynat(v, k, `${v.title} — ${v.ch}`), 30000);
    const uc = ner.filter(o => o.tur === 'ucretsiz' && !/justwatch/i.test(o.ad)), uy = ner.filter(o => o.tur === 'uye'), ab = ner.filter(o => o.tur === 'abone' && aboneMi(o.ad));
    for (const o of uc) ek(o.ad, 2, o.ad, async () => sayfa(o, k, false)); for (const o of uy) ek(o.ad, 3, o.ad, async () => sayfa(o, k, true)); if (!yalnizUcretsiz) for (const o of ab) ek(o.ad, 1, o.ad, async () => sayfa(o, k, true));
    const ji = jl.find(x => kapsar(x.Name, k.adlar) >= 0.99); if (ji) ek('jellyfin', 0, 'Jellyfin arşivin', d => jfOynat(ji, d)); if (pf[0]) ek('pc', 5, 'Bilgisayarındaki arşiv', () => pcFilmAc(pf[0]));
    const r = await dongu(q, Y, n); if (r.iptal) return null; son();
    S.set('son', { q, dizi, dub, altIste, yalnizUcretsiz, kaynak: r.ok ? [...haric, r.y.kaynak] : r.yari ? [...haric, r.yari.y.kaynak] : haric, at: Date.now() });
    if (r.ok) { const w = r.r.w; if (w.sinema) Object.assign(w.sinema, { ad, q }); const {tr, bilgi} = oynaticiBilgi(w, altIste);
      const alt = tr && !altIste ? '' : await altyazi('tr', w, true).catch(() => '');
      if (w.closed || n !== nesil) return null;
      const dil = !tr && !alt ? 'Türkçe ses veya altyazı doğrulanamadı.' : altIste && !alt ? 'Türkçe altyazı doğrulanamadı.' : alt; return { text: `🎬 ${ad} — ${r.y.ad}${r.r.sure ? ' · ' + saat(r.r.sure) : ''}\n✓ Oynuyor (sürenin ilerlediğini ölçtüm).${r.r.bas ? ` Kaldığın yerden: ${saat(r.r.bas)}.` : ''}${' '+bilgi+'.'}${dil ? ' ' + dil : ''}`, links: [] }; }
    if (yalnizOyna) return null;
    if (r.yari) {
      const links=[...(r.yari.r.links||[])];
      for (const o of [...uc,...uy,...(yalnizUcretsiz?[]:ab)]) if(!haric.includes(o.ad)&&!links.some(l=>l.url===o.url)) links.push({url:o.url,title:o.ad+' · içerik sayfası'});
      return {text:r.yari.r.metin,links:links.slice(0,7)};
    }
    /* hiçbiri olmadı: kısa ve dürüst */
    const oku = r.D.length ? '\nDenediklerim: ' + r.D.slice(0, 4).map(d => `${d.ad} → ${neden(d.h).ad.toLocaleLowerCase('tr-TR')}`).join('; ') + '.' : '', diger = ner.filter(o => o.tur === 'abone' && !aboneMi(o.ad)), al = ner.filter(o => /satin|kira/.test(o.tur)), oner = await benzer(k).catch(() => []); if (n !== nesil || liste !== listeNo) return null;
    S.set('oneri', { L: oner, at: Date.now() });
    return { text: `🎬 ${ad}: ücretsiz ve yetkili tam bir kaynak bulamadım.${oku}${diger.length ? `\nAbonelikle: ${diger.map(o => o.ad).join(', ')}.` : ''}${al.length ? `\nKiralık/satılık (yalnız bilgi): ${al.slice(0, 3).map(o => `${o.ad} ${o.fiyat.toLocaleString('tr-TR')} TL`).join(', ')}.` : ''}${oner.length ? `\nÜcretsiz izleyebileceğin benzerleri:\n${oner.map((x, i) => `${i + 1}. ${x.ad}${x.yil ? ' (' + x.yil + ')' : ''}`).join('\n')}\n“Birincisini aç” de.` : ''}${k.kor && !ner.length ? '\nAbonelik platformlarının listesine şu an ulaşamadım; bağlantıdan bakabilirsin.' : ''}`, links: k.kor && !ner.length ? [jwLink(k)] : diger.slice(0, 3).map(o => ({ url: o.url, title: '🎬 ' + o.ad })) };
  }

  /* ================= TÜRE GÖRE ÜCRETSİZ FİLM ================= */
  const TUR = [['bilim kurgu', /bilim ?kurgu|sci ?fi|uzay film/, 'Q471839', 'science fiction'], ['korku', /korku|korkunc/, 'Q200092', 'horror'], ['komedi', /komedi|komik|guldur(u|en)|eglenceli/, 'Q157443', 'comedy'], ['aksiyon', /aksiyon/, 'Q188473', 'action'], ['romantik', /romantik|ask film|\bask\b/, 'Q1054574', 'romance'], ['savaş', /savas/, 'Q369747', 'war'], ['kovboy', /kovboy|western/, 'Q172980', 'western'], ['polisiye', /polisiye|dedektif|\bsuc\b/, 'Q959790', 'crime'], ['gerilim', /gerilim/, 'Q2484376', 'thriller'], ['macera', /macera/, 'Q319221', 'adventure'], ['animasyon', /animasyon|cizgi film/, 'Q202866', 'animation'], ['belgesel', /belgesel/, 'Q93204', 'documentary'], ['fantastik', /fantastik/, 'Q157394', 'fantasy'], ['gizem', /gizem/, 'Q1200678', 'mystery'], ['müzikal', /muzikal/, 'Q842256', 'musical'], ['dram', /\bdram\b|duygusal|drama/, 'Q130232', 'drama'], ['Yeşilçam', /yesilcam/, '', '']];
  const turAl = f => TUR.find(t => t[1].test(f));
  async function turListe(t) {
    const O = S.get('turler', {}); if (O[t[0]] && Date.now() - O[t[0]].at < 3 * 864e5) return O[t[0]].L; const L = [];
    const [y, w] = await Promise.allSettled([
      t[2] && !/komedi|dram|romantik|bilim kurgu/.test(t[0]) ? [] : M().ytSearch(`yeşilçam ${t[2] ? t[0] + ' ' : ''}filmi full`).then(V => V.filter(v => resmi(v) && v.sec > 3000 && !PARCA.test(F(v.title))).map(v => ({ ad: kisa(v.title.split(/[|(\-–]/)[0].replace(/\b(t[üu]rk filmi|full|hd|4k|restorasyonlu)\b/gi, '').trim(), 50), yt: v }))),
      !t[2] ? [] : J('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(`SELECT ?f ?ad ?en (MIN(?d) AS ?dd) (MIN(YEAR(?t)) AS ?yy) (MAX(?n) AS ?nn) WHERE { ?f wdt:P31 wd:Q11424; wdt:P136 wd:${t[2]}; wdt:P577 ?t; wikibase:sitelinks ?n. MINUS { ?f wdt:P136 wd:Q1935609 } FILTER(YEAR(?t)<1931 || EXISTS{?f wdt:P6216 wd:Q19652}) { ?f wdt:P724 ?a } UNION { ?f wdt:P10 ?c. FILTER(YEAR(?t)<1931) } OPTIONAL{?f wdt:P2047 ?d} OPTIONAL{?f rdfs:label ?ad. FILTER(lang(?ad)="tr")} ?f rdfs:label ?en. FILTER(lang(?en)="en") } GROUP BY ?f ?ad ?en ORDER BY DESC(?nn) LIMIT 25`), 15000)]);
    for (const x of y.value || []) if (!L.some(z => F(z.ad) === F(x.ad))) L.push(x);
    const g = new Set(); for (const b of w.value?.results?.bindings || []) { const id = b.f.value.split('/').pop(); if (g.has(id) || (b.dd && +b.dd.value < 40)) continue; g.add(id); L.push({ ad: b.ad?.value || b.en.value, id, yil: +b.yy?.value || null }); }
    if (L.length < 3 && t[3]) { try { const d = await J('https://archive.org/advancedsearch.php?q=' + encodeURIComponent(`collection:feature_films AND subject:"${t[3]}" AND licenseurl:*publicdomain*`) + '&fl[]=identifier&fl[]=title&fl[]=year&sort[]=downloads+desc&rows=10&output=json'); for (const x of d.response?.docs || []) L.push({ ad: String(x.title).replace(/_/g, ' '), yil: +x.year || null, ars: x.identifier }); } catch {} }
    if (L.length) { O[t[0]] = { at: Date.now(), L: L.slice(0, 24) }; S.set('turler', O); } return L.slice(0, 24);
  }
  /* “Charlie Chaplin filmi aç”: ad bir filme değil oyuncuya/yönetmene aitse onun serbest tam filmleri */
  async function kisiFilmleri(q) {
    const A = ((await J(WD + 'action=wbsearchentities&language=tr&uselang=tr&limit=5&search=' + encodeURIComponent(q))).search || []).filter(x => F(x.label) === F(q) || F(x.match?.text) === F(q)).map(x => x.id); if (!A.length) return [];
    const d = await J('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(`SELECT ?f ?ad ?en (MAX(?s) AS ?dd) (MIN(YEAR(?t)) AS ?yy) (MAX(?n) AS ?nn) WHERE { VALUES ?k { ${A.map(x => 'wd:' + x).join(' ')} } ?k wdt:P31 wd:Q5. ?f wdt:P31 wd:Q11424. { ?f wdt:P57 ?k } UNION { ?f wdt:P161 ?k } ?f wdt:P577 ?t; wikibase:sitelinks ?n. MINUS { VALUES ?p { wd:Q1935609 wd:Q93204 } ?f wdt:P136 ?p } FILTER(YEAR(?t)<1931 || EXISTS{?f wdt:P6216 wd:Q19652}) { ?f wdt:P724 ?a } UNION { ?f wdt:P10 ?c. FILTER(YEAR(?t)<1931) } OPTIONAL{?f wdt:P2047 ?s} OPTIONAL{?f rdfs:label ?ad. FILTER(lang(?ad)="tr")} ?f rdfs:label ?en. FILTER(lang(?en)="en") } GROUP BY ?f ?ad ?en ORDER BY DESC(?nn) LIMIT 20`), 15000), g = new Set();
    return (d.results?.bindings || []).filter(b => { const id = b.f.value; if (g.has(id) || b.dd && +b.dd.value < 40) return false; g.add(id); return true; }).map(b => ({ ad: b.ad?.value || b.en.value, yil: +b.yy?.value || null }));
  }
  /* 27 Aralık 2026'da gerçek ağda tek tek oynadığı ölçülen kamu malı filmler: liste sunucusu yavaş ya da kapalıyken de anında cevap */
  const SABIT = { 'bilim kurgu': [['Metropolis', 1927], ['The Last Man on Earth', 1964], ['Plan 9 from Outer Space', 1957]], korku: [['Yaşayan Ölülerin Gecesi', 1968], ['Nosferatu', 1922], ['Carnival of Souls', 1962], ['The Phantom of the Opera', 1925]], komedi: [['The Kid', 1921], ['The General', 1926], ['Safety Last', 1923], ['His Girl Friday', 1940]], gerilim: [['Charade', 1963], ['The Stranger', 1946], ['Dr. Jekyll and Mr. Hyde', 1920]], polisiye: [['The Stranger', 1946], ['Charade', 1963]], macera: [['The Thief of Bagdad', 1924], ['Robin Hood', 1922], ['The Mark of Zorro', 1920]], aksiyon: [['The Mark of Zorro', 1920], ['Robin Hood', 1922], ['The Thief of Bagdad', 1924]], kovboy: [['McLintock!', 1963], ['Angel and the Badman', 1947]], animasyon: [['Gulliver’s Travels', 1939]], dram: [['The Kid', 1921], ['Potemkin Zırhlısı', 1925], ['Of Human Bondage', 1934]], fantastik: [['The Thief of Bagdad', 1924]], romantik: [['Charade', 1963], ['His Girl Friday', 1940]] };
  const sabit = t => (SABIT[t[0]] || []).map(([ad, yil]) => ({ ad, yil }));
  function oneriListesi(t) { /* taze liste varsa o; yoksa hemen sabit liste, taze liste arkadan hazırlanır */
    const liste = ++listeNo;
    const o = S.get('turler', {})[t[0]], L = izlenmemis(o && Date.now() - o.at < 3 * 864e5 ? o.L : sabit(t)); if (L.length) { if (!o) turListe(t).catch(() => {}); return onerMetin(t, L); }
    return later(async () => { const L = izlenmemis(await turListe(t)); if (liste !== listeNo) return null; return L.length ? onerMetin(t, L) : '🎬 Liste şu an alınamadı.'; }, `🎬 Ücretsiz ${t[0]} filmleri aranıyor…`);
  }
  const izlenmemis = L => { const G = S.get('gecmis', []).map(x => F(x.ad).replace(/ \d{4}$/, '')); return L.filter(x => !G.includes(F(x.ad))); };
  async function benzer(k) { const t = TUR.find(x => k.turler?.includes(x[2])) || TUR[2]; return izlenmemis(await turListe(t)).filter(x => F(x.ad) !== F(k.ad)).slice(0, 3); }
  async function oneriAc(x, yalnizUcretsiz = false) { /* listedeki film: kimliği bilinen kaynağı doğrudan */
    if (x.yt) { const n = ++nesil; calisan = x.ad; const k = { ad: x.ad, adlar: [x.ad], tur: 'film', sure: 0 }, r = await dongu(x.ad, [{ kaynak: 'youtube', sira: 1, ad: x.yt.ch, kos: () => ytOynat(x.yt, k, `${x.ad} — ${x.yt.ch}`), ms: 30000 }], n); if (r.iptal) return null; calisan = null; S.set('son', { q: x.ad, kaynak: ['youtube'], at: Date.now() }); return r.ok ? { text: `🎬 ${x.ad} — ${x.yt.ch} (resmî YouTube)\n✓ Oynuyor (sürenin ilerlediğini ölçtüm).` } : r.yari ? { text: r.yari.r.metin, links: r.yari.r.links } : { text: `⚠ ${x.ad}: ${neden(r.D[0]?.h).metin}` }; }
    return bul(x.yil ? `${x.ad} ${x.yil}` : x.ad, {yalnizUcretsiz});
  }
  const gosterilen = []; /* bu oturumda açılanlar: “başka korku filmi aç” aynısını açmasın */
  async function turAc(t, hazir, baska = false) { const liste = ++listeNo; const ele = L => baska ? L.filter(x => !gosterilen.includes(F(x.ad))) : L; let L = hazir || ele(izlenmemis(await turListe(t).catch(() => []))); if (liste !== listeNo) return null; if (!L.length) L = ele(izlenmemis(sabit(t))); if (!L.length) return `🎬 Şu an ücretsiz ${t[0]} filmi listesi alamadım. ${neden('kaynak zaman aşımı').ad}.`; S.set('oneri', { L: L.slice(0, 5), at: Date.now() }); let yari = null; const sira = [L.find(x => x.yt), ...L.filter(x => !x.yt), ...L.filter(x => x.yt).slice(1)].filter(Boolean).slice(0, 4); for (const x of [...sira, null]) { let r; if (x) { r = await oneriAc(x); if (liste !== listeNo || r === null) return null; if (!/✓ Oynuyor|bir kez dokun/.test(r.text)) { if (/Bağlantıya dokun/.test(r.text)) yari ||= r; continue; } } else r = yari; if (r && x) gosterilen.push(F(x.ad)); if (r) return { ...r, text: r.text + (L.length > 1 ? `\nBeğenmezsen: ${L.filter(y => y !== x && !r.text.includes(y.ad)).slice(0, 2).map(y => y.ad).join(', ')} ${hazir ? '(“ikincisini aç”)' : `(“başka ${t[0]} filmi aç”)`}.` : '') }; } return onerMetin(t, L); }
  const onerMetin = (t, L) => { S.set('oneri', { L: L.slice(0, 5), at: Date.now() }); return `🎬 ÜCRETSİZ ${t[0].toLocaleUpperCase('tr-TR')} FİLMLERİ\n${L.slice(0, 5).map((x, i) => `${i + 1}. ${x.ad}${x.yil ? ' (' + x.yil + ')' : ''}${x.yt ? ' — ' + x.yt.ch : ' — kamu malı'}`).join('\n')}\n“Birincisini aç” de.`; };
  async function nerede(q) { const k = await tani(q); let kor = false; const L = await neredeIzlenir(k).catch(() => { kor = true; return []; }), y = (await ytBul(k).catch(() => [])).filter(v => v.resmi), a = await M().arsivAra(`${k.orj || k.ad} ${k.yil || ''}`).catch(() => []), g = t => L.filter(o => o.tur === t).map(o => o.ad).join(', '); const U = [y[0] && `${y[0].ch} (resmî YouTube)`, a.concat(k.arsiv.map(identifier => ({ identifier }))).some(x => yetkili(k, x.identifier)) && 'Internet Archive', k.commons.length && 'Wikimedia Commons', g('ucretsiz')].filter(Boolean).join(', '); return `🎬 ${k.ad}${k.yil ? ' (' + k.yil + ')' : ''}${k.orj && F(k.orj) !== F(k.ad) ? ' · ' + k.orj : ''}\n• Ücretsiz: ${U || 'bulamadım'}${g('uye') ? `\n• Ücretsiz üyelik: ${g('uye')}` : ''}\n• Abonelik: ${g('abone') || (kor ? 'platform listesine şu an ulaşamadım' : '—')}${g('kira') || g('satin') ? `\n• Kiralık/satılık: ${[...new Set([...L.filter(o => /kira|satin/.test(o.tur)).map(o => o.ad)])].join(', ')}` : ''}${U || g('uye') ? `\n“${k.ad} filmini aç” dersen ücretsiz olandan başlarım.` : ''}`; }

  /* ================= ALTYAZI VE DUBLAJ ================= */
  async function altyazi(is, w = acik(), sessiz = false) {
    if (!w) return sessiz ? '' : '💬 Ön ekranda açık video yok.';
    if (w.video) { const L = [...w.video.textTracks].filter(t => /subtitles|captions/.test(t.kind)); if (!L.length) return sessiz ? '' : '💬 Bu filmde altyazı dosyası yok.'; const i = L.findIndex(t => t.mode === 'showing'); L.forEach(t => { t.mode = 'disabled'; }); if (is === 'kapat') return '💬 Altyazı kapatıldı.'; const h = is === 'degistir' ? L[(i + 1) % L.length] : L.find(t => turkce(t.language)) || (sessiz ? null : L[0]); if (!h) return ''; h.mode = 'showing'; if(h.mode!=='showing')return sessiz?'':'💬 Oynatıcı altyazıyı etkinleştirmedi.'; return `💬 Altyazı: ${String(h.label || h.language).replace(/[\u200e-\u202e]/g, '')}${is === 'tr' && !turkce(h.language) ? ' (Türkçesi yok)' : ''}.`; }
    const y = w.yt; if (!y?.setOption) return sessiz ? '' : '💬 Bu oynatıcı altyazı denetimine izin vermiyor.';
    try {
      if (is === 'kapat') { y.unloadModule('captions'); return '💬 Altyazı kapatıldı.'; }
      y.loadModule('captions'); let L = []; for (let i = 0; i < 8 && !L.length; i++) { await new Promise(r => setTimeout(r, 400)); L = y.getOption('captions', 'tracklist') || []; }
      if (!L.length) return sessiz ? '' : '💬 Bu videoda altyazı yok.'; const cur = y.getOption('captions', 'track')?.languageCode, tr = L.find(x => /^tr/.test(x.languageCode)), h = is === 'degistir' ? L[(L.findIndex(x => x.languageCode === cur) + 1) % L.length] : tr || L[0];
      y.setOption('captions', 'track', tr || is === 'degistir' ? { languageCode: h.languageCode } : { languageCode: h.languageCode, translationLanguage: { languageCode: 'tr', languageName: 'Türkçe' } }); await new Promise(r => setTimeout(r, 500)); const s = y.getOption('captions', 'track'); if (!s?.languageCode || s.languageCode!==h.languageCode || (is==='tr' && !turkce(s.languageCode) && !turkce(s.translationLanguage?.languageCode))) return sessiz ? '' : '💬 Altyazıyı değiştiremedim; oynatıcı kabul etmedi.'; return `💬 Altyazı: ${h.displayName || h.languageName || h.languageCode}${tr || is === 'degistir' ? '' : ' (Türkçeye otomatik çeviri istendi)'}.`;
    } catch (e) { return sessiz ? '' : '💬 ' + neden(e.message).metin; }
  }
  async function dublaj(dil = 'tr') {
    const w=acik();if(!w)return '🔊 Ön ekranda açık film yok.';
    const ses=oynaticiBilgi(w,false);
    if(ses.tr)return '🔊 Türkçe ses açık.';
    try{
      const y=w.yt, t=y?.getAvailableAudioTracks?.()?.find(a=>turkce(a.languageCode||a.language));
      if(t&&y?.setAudioTrack){
        y.setAudioTrack(t);await new Promise(r=>setTimeout(r,450));
        if(w.closed||w!==acik())return null;
        if(turkce(y.getAudioTrack?.()?.languageCode))return '🔊 Türkçe ses açık.';
      }
    }catch{}
    const alt=await altyazi('tr',w,true).catch(()=>'');
    if(w.closed||w!==acik())return null;
    if(alt)return 'Türkçe ses doğrulanamadı. '+alt;
     const q = w.sinema?.q || S.get('son', {})?.q; if (!q) return '🔊 Bu videoda Türkçe ses seçeneği yok.'; const r = await bul(q, { dub: true }); return r && /✓ Oynuyor/.test(r.text) ? r : { text: '🔊 Bu filmin yetkili ve ücretsiz Türkçe dublajını bulamadım. ' + await altyazi('tr'), links: [] }; }

  /* ================= TELEVİZYON VE İKİNCİ EKRAN ================= */
  function tv() {
    const w = acik(), v = w?.video; if (!w) return '📺 Önce bir film ya da video aç; sonra “televizyona yansıt” de.';
    const dugme = (yazi, fn) => { w.el.querySelector('.mw-tv')?.remove(); const b = el('button', { type: 'button', class: 'mw-snd mw-tv', onclick: ev => { ev.stopPropagation(); fn(); b.remove(); } }, yazi); w.body.append(b); };
    if (v) {
      const air = typeof v.webkitShowPlaybackTargetPicker === 'function', cast = !!v.remote?.prompt; if (!air && !cast) return pcTv();
      const ac = () => { if (air) { v.webkitShowPlaybackTargetPicker(); return; } v.remote.prompt().then(() => bubble('ai', v.remote.state==='connected'?'📺 Televizyona bağlandı.':'📺 Aktarım istendi, bağlantı doğrulanmadı.'), e => bubble('ai', '📺 ' + (e.name === 'NotFoundError' ? 'Aynı ağda uyumlu televizyon bulunamadı.' : e.name === 'NotSupportedError' ? 'Bu tarayıcı bu videoyu yansıtamıyor.' : 'Cihaz seçilmedi.'))); };
      if (navigator.userActivation?.isActive) { ac(); return `📺 ${air ? 'AirPlay' : 'Chromecast'} cihaz listesi açılıyor; televizyonunu seç.`; } dugme('📺 Televizyonu seç', ac); return `📺 Tarayıcı cihaz listesini yalnız dokunuşla açıyor: videodaki “📺 Televizyonu seç” düğmesine dokun (${air ? 'AirPlay' : 'Chromecast'}).`;
    }
    pendingLinks.push({ url: 'https://www.youtube.com/watch?v=' + w.vid, title: '📺 YouTube’da aç (Yayınla düğmesi orada)' }); return pcTv('📺 YouTube videosunu televizyona YouTube uygulamasındaki “Yayınla” düğmesi gönderir; bağlantı hazır.');
  }
  function pcTv(m = '📺 Bu tarayıcı televizyona aktarmayı desteklemiyor.') { return typeof pcLocal !== 'undefined' && pcLocal ? later(async () => { await pcCall('kisayol', ['win+k'], false); return '📺 Windows’a Miracast kısayolu gönderildi. Listeden televizyonu seç.'; }, m) : m; }
  async function ekran(is) { const w = acik() || M().cur(); if (!w) return '🖥 Taşınacak açık pencere yok.'; if (!window.getScreenDetails) return '🖥 Bu tarayıcı ikinci ekrana taşımayı desteklemiyor; bilgisayarda Chrome ya da Edge gerekir.'; let d; try { d = await window.getScreenDetails(); } catch (e) { return '🖥 ' + neden('izin verilmedi: ekran yerleşimi izni').metin; } if (d.screens.length < 2) return '🖥 Tek ekran bağlı görünüyor.'; const i = is === 'ana' ? d.screens.findIndex(s => s.isPrimary) : d.screens.findIndex(s => s !== d.currentScreen);
    if(i<0) return '🖥 İstenen ekran bulunamadı.';
    try { M().focus(w); M().maximize(w,true); await w.el.requestFullscreen({ screen: d.screens[i] });
      if(document.fullscreenElement!==w.el) return '🖥 Ekran değişikliği doğrulanamadı.';
      S.set('ekran',d.screens[i].label||String(i)); return `🖥 “${d.screens[i].label || 'diğer ekran'}” ekranında tam ekran. Bu tercihi hatırlayacağım.`; } catch { return '🖥 Tarayıcı bunun için bir dokunuş istiyor: penceredeki ⛶ düğmesine dokun.'; } }
  async function oneGetir() { const w = acik() || M().cur(); if (!w) return '🪟 Ön ekranda açık pencere yok.'; w.el.classList.remove('min'); M().focus(w); M().maximize(w, true); if (await pc()) try { await pcCall('pencere', ['odakla', document.title || 'SATÜRN'], false); } catch {} return `🪟 “${kisa(w.title, 50)}” önde.`; }

  /* ================= KALDIĞIN YER ================= */
  async function devam(x) { if (!x) return '⏯ Yarım kalan film yok.'; if (x.vid) { const r = await M().playYT({ id: x.vid, title: x.ad }, { kind: 'film', start: x.t }); if (r.w) { r.w.sinema = { anahtar: x.anahtar, ad: x.ad, q: x.q, vid: x.vid }; izle(r.w); } return r.ok ? `▶ ${x.ad}, ${saat(x.t)}’den devam ediyor (doğrulandı).` : r.blocked ? `▶ ${x.ad} ekranda; bir kez dokun, ${saat(x.t)}’den başlar.` : `⚠ ${neden('YouTube oynatması doğrulanamadı').metin}`; } return bul(x.q || x.ad); }
  const gecmisMetin = () => { const L = S.get('gecmis', []); return L.length ? '🎞 SON İZLEDİKLERİN\n' + L.slice(0, 8).map((x, i) => `${i + 1}. ${x.ad} — ${x.bitti ? 'bitti' : saat(x.t) + (x.sure ? ' / ' + saat(x.sure) : '')} · ${new Date(x.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}`).join('\n') + '\n“Kaldığım yerden devam et” de.' : '🎞 Henüz izleme geçmişi yok.'; };

  /* ================= SÖZLÜ KOMUTLAR ================= */
  const FILM = '(?:film|filmi|filmini|filmimi|filme|filmin|dizi|diziyi|dizisini|dizisi|diziye|video|videoyu|videoya|belgeseli|belgeselini|bolumu|bolum|izledigimi|oynatmayi|yayini)';
  function sureOku(f) { let s = 0, var1 = 0; for (const m of f.matchAll(/(\d+|bir|yarim|bucuk)\s*(saat|dakika|dk|saniye|sn)/g)) { const n = m[1] === 'bir' ? 1 : /yarim|bucuk/.test(m[1]) ? 0.5 : +m[1]; s += n * (m[2] === 'saat' ? 3600 : /^d/.test(m[2]) ? 60 : 1); var1 = 1; } return var1 ? s : /biraz|az/.test(f) ? 30 : 0; }
  /* bilgisayardaki oynatıcı (Netflix/YouTube/VLC sekmesi…): Windows medya oturumu üzerinden; sonucu yardımcı ölçüp söyler */
  function pcOynatici(f) {
    const nes = '(?:(?:calan |acik |bu |su )?(?:filmi?|videoyu?|diziyi?|muzigi?|sarkiyi?|oynatmayi|filme|videoya|diziye|muzige)\\s+)?', is = (...a) => later(async () => { try { return '💻 ' + (await pcCall('oynatici', a, false)).text; } catch (e) { return '💻 ' + (/bağlı değil|ulaşıl|yanıt vermedi|köprü/i.test(e.message) ? neden('bilgisayar yardımcısı bağlı değil').metin : e.message); } }, '💻 Bilgisayardaki oynatıcıya iletiliyor…'); let m;
    if (/\b(ileri|geri)\b/.test(f) && /\b(al|sar|git|atla|gec|ileri|geri)$/.test(f)) { const s = sureOku(f); if (s) return is(/geri/.test(f) ? 'geri' : 'ileri', String(s)); }
    if (new RegExp(`^${nes}(?:durdur|duraklat|beklet)$`).test(f)) return is('durdur');
    if (new RegExp(`^${nes}(?:kaldigi\\w* yerden )?(?:devam(?: et| ettir)?|oynat|surdur)$`).test(f)) return is('oynat');
    if (new RegExp(`^(?:sonraki|bir sonraki)(?: (?:bolum\\w*|sarki\\w*|video\\w*))?(?: (?:ac|gec|cal))?$`).test(f)) return is('sonraki');
    if (/^onceki(?: (?:bolum\w*|sarki\w*|video\w*))?(?: (?:ac|gec|cal))?$/.test(f)) return is('onceki');
    if (new RegExp(`^${nes}tam ekran(?: yap| ac)?$`).test(f)) return is('tamekran');
    if (/^(?:ne|hangi film|hangi sarki|su an ne) (?:caliyor|oynuyor)$/.test(f)) return is('durum');
    if ((m = f.match(/^(?:acik |bu )?(.{0,40}?)\s*(?:pencere\w*)?\s*(?:ikinci|diger|obur|oteki) (?:ekran|monitor)\w* (?:tasi|gonder|al|aktar)$/))) return later(async () => { try { return '💻 ' + (await pcCall('pencere', ['monitor', m[1].replace(/\s+(film|sayfa|pencere)\w*$/, '') || 'Edge'], false)).text; } catch (e) { return '💻 ' + e.message; } }, '💻 Pencere taşınıyor…');
    return null;
  }
  const yalinSoz = f => /^(?:hemen |bir |simdi )*(?:durdur|duraklat|beklet|devam|devam et|devam ettir|oynat|surdur|play|pause)$/.test(f);
  function kontrol(f) { /* yalnız ön ekranda oynatıcı varken */
    if (/^bilgisayar(?:da|daki|imda|imdaki)\b/.test(f)) { const r = pcOynatici(f.replace(/^bilgisayar\w*\s*[:,]?\s*/, '')); if (r) return r; }
    if (!acik() && !M()?.cur?.() && typeof pcLocal !== 'undefined' && pcLocal && /\b(film\w*|video\w*|dizi\w*|dakika|dk|saniye|sn)\b|^tam ekran/.test(f)) { const r = pcOynatici(f); if (r) return r; }
    const w = acik(); if (!w || !w.sinema && yalinSoz(f)) return null; /* bu motorun açmadığı video: yalın “devam et” işi başlatan çekirdeğin */ const v = w.video, y = w.yt; let m; const film = new RegExp(`\\b${FILM}\\b`).test(f), konum = () => v ? v.currentTime : y.getCurrentTime?.() || 0, git = t => { t = Math.max(0, t); if (v) v.currentTime = t; else y.seekTo(t, true); return t; };
    if (/\b(ileri|geri)\b/.test(f) && /\b(al|sar|git|atla|gec|ileri|geri|don)\b/.test(f) && !/geri al$/.test(f.replace(/\d.*(dakika|dk|saniye|sn|saat).*/, '')) && f.length < 60) { const s = sureOku(f); if (s) { const on = konum(), t = git(on + (/geri/.test(f) ? -s : s)); return `${/geri/.test(f) ? '⏪' : '⏩'} ${saat(t)}`; } }
    if ((m = f.match(/\b(\d{1,3})\s*(?:inci|nci|uncu|ncu|\.)?\s*(dakika|saat)\w*\s*(?:git|gec|atla|sar|ac|basla)/)) && !/ileri|geri/.test(f)) return '⏱ ' + saat(git(+m[1] * (m[2] === 'saat' ? 3600 : 60)));
    if (/^(?:bu |su |su anki )?(?:filmi?|film|videoyu|diziyi|bolumu|oynatmayi|yayini|bunu|sunu)?\s*(?:hemen |bir |simdi )*(durdur|duraklat|beklet|durdurur musun|duraklatir misin|dursun|pause|stop et)$/.test(f)) { w.manuelDur=true;
      if (v) v.pause(); else y.pauseVideo(); kaydet(w);
      return (v?v.paused:y.getPlayerState?.()===2) ? '⏸ Durduruldu.' : '⏸ Duraklatma istendi.'; }
    if (/^(?:(?:filme|filmi|film|videoya|videoyu|diziye|diziyi|izlemeye|oynatmaya)\s+)?(?:kaldigi(?:m|miz)? yerden\s+)?(?:devam(?: et| ettir| etsin| edelim)?|surdur|oynat|baslat|tekrar baslat|devam ettirir misin|play)$/.test(f)) { w.manuelDur=false;
      const ticket=w.oynatma=(w.oynatma||0)+1, ilk=konum();
      // Kullanıcı etkileşimini kaybetmeden oynatmayı hemen iste, sonucu daha sonra ölç.
      let baslat;
      try {baslat=Promise.resolve(v?v.play():y.playVideo()).then(()=>null,e=>e||Error('Oynatılamadı'));}
      catch(e){return neden(e.name+' '+e.message).metin;}
      return later(async()=>{
        try {
          if(w.closed || w.manuelDur || w.oynatma!==ticket) return null;
          const hata=await sure(baslat,4000,'oynatma');if(hata)throw hata;
          for(let i=0;i<8;i++) {
            await new Promise(r=>setTimeout(r,250));
            if(w.closed || w.manuelDur || w.oynatma!==ticket) return null;
            if(konum()>ilk && (v?!v.paused:y.getPlayerState?.()===1)) return '▶ Oynatma devam ediyor.';
          }
          return 'Oynatma doğrulanamadı. Oynatıcıdaki başlat düğmesine dokun.';
        }catch(e){return neden(e.name+' '+e.message).metin;}
      },'▶ Oynatma isteniyor…'); }
    if ((m = f.match(/\bses\w*\b.*?\b(\d{1,3})\b/)) || /\bses\w*\b.*\b(yariya|yarisina)\b/.test(f)) { const s = Math.min(100, m ? +m[1] : 50); if (/\b(artir|yukselt|kis|azalt|dusur)\b/.test(f) && m) return null; if (ios()) return '🔈 iPhone’da Apple ses düzeyini web uygulamasına açmıyor; yan tuşları kullan.'; if (v) { v.muted = false; v.volume = s / 100; } else { y.unMute(); y.setVolume(s); } return Math.abs((v?v.volume*100:y.getVolume?.())-s)<1 ? `🔊 Ses %${s}.` : 'Ses ayarı gönderildi, değişiklik doğrulanamadı.'; }
    if (/^(?:bu |su |acik |ekrandaki )?(?:filmi|videoyu|diziyi|bolumu|belgeseli|oynaticiyi|yayini|film|video)\s*(?:hemen |artik |simdi )*(?:kapat|bitir|kapatir misin|kapatabilir misin|cikar|sonlandir)$/.test(f) || /^(?:filmden|videodan) cik$/.test(f)) { iptal(); kaydet(w); const ad = w.title; M().closeWin(w); return `✕ “${kisa(ad, 50)}” kapatıldı. Kaldığın yer kayıtlı.`; }
    if (/\b(tam ekran|ekrani kapla|butun ekran|ekrani doldur)\b/.test(f) && !/cik|kapat|kucult/.test(f) || /^(filmi|videoyu|goruntuyu) (buyut|genislet)$/.test(f)) return later(() => M().fullscreen(w, true), '⛶ Tam ekran…');
    if (/\btam ekran(dan)?\b.*\b(cik|kapat)|^(filmi|videoyu) kucult$/.test(f)) return later(() => M().fullscreen(w, false), '🗗');
    if (/\bson(raki|raki bolum\w*)\b|\bbir sonraki\b|\bonceki bolum/.test(f) && /bolum/.test(f)) return later(() => bolumGec(w, /onceki/.test(f) ? -1 : 1), '⏭ Bölüm aranıyor…');
    return null;
  }
  async function bolumGec(w, y) { const ad = w.title || '', m = ad.match(/(\d{1,4})\s*\.?\s*b[oö]l[uü]m/i); if (!m) return '⏭ Açık olan şeyin bölüm numarasını bulamadım. “X dizisinin 5. bölümünü aç” de.'; const n = +m[1] + y; if (n < 1) return '⏮ Bu zaten ilk bölüm.'; const dz = ad.slice(0, m.index).replace(/[|\-–:]+\s*$/, '').trim(), L = await M().ytSearch(`${dz} ${n}. bölüm`), v = L.find(x => new RegExp(`(^|\\D)${n}\\s*\\.?\\s*b[oö]l[uü]m`, 'i').test(x.title) && kapsar(x.title, [dz]) >= 0.7 && x.sec > 900 && !PARCA.test(F(x.title)) && x.ch === (w.kanal || x.ch) && (resmi(x) || x.dog)); if (!v) return `⏭ ${dz} ${n}. bölümün resmî yayınını bulamadım.`; const r = await M().playYT(v, { kind: 'film' }); return r.ok ? `⏭ ${v.title} oynuyor (doğrulandı).` : `⏭ ${v.title} açıldı${r.blocked ? '; bir kez dokun.' : ' ama oynadığını doğrulayamadım.'}`; }
  const temizAd = q => q.replace(/^(?:bana|bize|benim için|şu|şimdi|hemen|hadi|internetten|ücretsiz|bedava|beleş|üyeliksiz|aboneliksiz)\s+/gi, '').replace(/\s+(?:ücretsiz|bedava|üyeliksiz|internetten|türkçe dublajlı|türkçe dublaj|türkçe altyazılı|full|tam|tek parça|hd|bul(?:up)?|ve)(?=\s|$)/gi, ' ').trim().replace(/^(?:ücretsiz|bedava)\s+/i, '').replace(/['’](?:[ıiuü]|y[ıiuü]|n[ıiuü]n)$/i, '').replace(/\s+/g, ' ').trim();
  const FIIL = '(?:aç|açar mısın|açsana|açıver|izlet|izletir misin|oynat|oynatır mısın|göster|başlat|bul|bulur musun|bul ve aç|bul aç|bulup aç|bul oynat|bul ve oynat|izle|izleyelim|izleyeyim|izlemek istiyorum|izlemek isterim|koy|getir|seyredelim|seyretmek istiyorum)';
  // Konu aramasını belirli bir filmin adından ayır. Seçim yalnız öndeki sonuçlar içindir.
  function belgeselIstek(t0) {
    if (window.jarvisUltra?.guest?.() || !M()) return null;
    const raw = String(window.jarvisAd?.(t0) ?? t0).trim().replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,!.:\s]+/iu, '').replace(/[.!?]+$/, '').trim();
    const f = F(raw);
    const w = M().cur?.();
    if (w && !w.closed && w.belgesel) {
      if (/^(?:nerede (?:ekran|pencere)(?: (?:ya|acaba|oglum))? )?(?:(?:bunu |videoyu |onu )?(?:on ekrana (?:yansit|getir|al)|yansit on ekrana|one getir|on plana getir))$/.test(f)) return {w, on:true};
      const n = /^(ilkini|birincisini|birinci|ikincisini|ikinci|ucuncusunu|ucuncu|dorduncusunu|dorduncu|besincisini|besinci|[1-9](?:yi|yu|i|u)?)(?: sonucu| videoyu| belgeseli)? (?:ac|oynat|izlet|goster)$/.exec(f);
      if (n && w.type === 'yth') return {w, sira:parseInt(n[1],10) || (/^(ilk|bir)/.test(n[1]) ? 1 : /^iki/.test(n[1]) ? 2 : /^uc/.test(n[1]) ? 3 : /^dor/.test(n[1]) ? 4 : 5)};
    }
    if (raw.length>100 || /\b(?:hasta\w*|telefon\w*|sifre\w*|adres\w*|kimlik\w*|sonra|whatsapp|gonder|yaz|kaydet|mesaj\w*|iptal|arama|istemiyorum|acma|yapma|bulma|sakin|netflix|jellyfin)\b/.test(f)) return null;
    const a = raw.toLocaleLowerCase('tr-TR').replace(/\s+/g,' ').replace(/^(?:lütfen |lutfen |hadi )?(?:bana |bize )?(?:youtube['’]?d[ae] )?(?:şöyle )?(?:güzel |iyi )?(?:bir tane |bir )?/, '')
      .match(/^([\p{L}][\p{L} -]{1,43}?) (?:hakkında |ile ilgili |konulu )?(?:(?:güzel )?bir )?belgesel(?:i|ini)? (?:bul|ara|bulur musun|arar mısın)(?: lütfen)?$/u);
    if (!a || a[1].trim().split(' ').length>5 || /^(?:bir|tane|bu|şu|bana|bize|güzel|başka|yeni|benim|özel|trt)$/u.test(a[1])) return null;
    return {q:a[1].trim()+' belgeseli'};
  }
  function belgeselIsle(x) {
    if (x.q) {
      const w = M().ytHome(x.q);
      if (!w || w.closed) return 'YouTube arama penceresi açılamadı.';
      listeNo++; w.belgesel = true; M().focus(w); M().maximize(w,true);
      return '🔎 YouTube’da “'+x.q+'” aranıyor. Sonuçlar gelince bir sıra seçebilirsin.';
    }
    const w = x.w;
    if (x.on) { M().focus(w); M().maximize(w,true); return '🪟 Belgesel penceresi önde.'; }
    if (w.searchError) return 'Arama tamamlanamadı. Tekrar arayabilirsin.';
    if (!w.verified) return 'Arama sürüyor. Sonuçlar gelene kadar bekle.';
    const list = w.res || [], v = list[x.sira-1];
    if (!v) return 'Bu sırada sonuç yok. Listede '+list.length+' video var.';
    if (w.seciliyor) return 'Video hazırlanıyor.';
    w.seciliyor=true;
    return later(async () => {
      try {
        if (w.closed || w.res!==list || w.type!=='yth') return 'Sonuç listesi değişti. Yeniden seç.';
        const r = await M().playYT(v,{list,q:w.lastQ,w});
        return r?.ok ? '▶ '+v.title+' oynatılıyor.' : 'Oynatma doğrulanamadı. Oynatıcıdaki başlat düğmesini kontrol et.';
      } finally { w.seciliyor=false; }
    }, '▶ '+kisa(v.title)+' hazırlanıyor…');
  }
  function serbestFilm(g) {
    const t = turAl(F(g || 'bilim kurgu')) || TUR[0];
    const kalan = izlenmemis(sabit(t));
    const adaylar = kalan.length ? kalan : sabit(t);
    const secim = adaylar.find(x=>!gosterilen.includes(F(x.ad))) || adaylar[0];
    if (!secim) return later(()=>turAc(t), '🎬 Ücretsiz film aranıyor…');
    return later(async()=>{
      const r=await oneriAc(secim, true);
      if (r?.text?.includes('✓ Oynuyor')) gosterilen.push(F(secim.ad));
      return r;
    }, '🎬 Ücretsiz film aranıyor. Seçimim '+secim.ad+' ('+secim.yil+').');
  }
  function komut(t0) {
    const istek = belgeselIstek(t0); if (istek) return belgeselIsle(istek);
    const t = R(window.jarvisAd?.(t0) ?? t0).trim().replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,!.:\s]+/i, '').replace(/[.!?]+$/, '').replace(/^(?:lütfen|hadi|bana bir iyilik yap)\s+/i, '').replace(/[,\s]+(?:lütfen|satürn|saturn|jarvis|tamam mı|hadi)$/i, '').trim(), f = F(t); let m; if (!f || f.length > 140) return null;
    if (/^(dur|iptal|iptal et|vazgec|vazgectim|bosver|birak|sus|aramayi durdur|film aramayi birak)$/.test(f) && calisan) { const q = iptal(); return `⏹ Durdurdum: “${kisa(q, 40)}” araması bırakıldı.`; }
    const k = kontrol(f); if (k) return k;
    if (/\b(televizyon\w*|tv ?ye|chromecast\w*|airplay\w*|miracast\w*|smart tv\w*)\b/.test(f) && /\b(yansit\w*|aktar\w*|gonder\w*|ac|bagla\w*|ver|izlet|goster|oynat|yayinla)\b|^(chromecast|airplay|miracast)$/.test(f) && !/kumanda|kapat|ayar|kanal/.test(f) && (acik() || /yansit|aktar|chromecast|airplay|miracast/.test(f))) return tv();
    if (/\b(ikinci|diger|obur|ana|buyuk) (ekran|monitor)\w*\b/.test(f) && /\b(ac|tasi|goster|gonder|aktar|al)\b/.test(f)) return acik() || M()?.cur?.() ? later(() => ekran(/\bana\b/.test(f) ? 'ana' : 'diger'), '🖥 Ekranlara bakılıyor…') : '🖥 Taşınacak açık film ya da pencere yok.';
    if (/^(?:filmi|videoyu|goruntuyu|pencereyi|onu|bunu) (?:one|on plana|on ekrana) (?:getir|al|cikar)$/.test(f)) return later(oneGetir, '🪟 Öne getiriliyor…');
    if (/\baltyazi\w*\b/.test(f) && !/konusma|kelime/.test(f) && /\b(ac|kapat|degistir|goster|kaldir|turkce|gec|sec|olsun|baska|istiyorum|istemiyorum)\b/.test(f) && !/film\w* .*(ac|izlet)$/.test(f)) return acik() ? later(() => altyazi(/kapat|kaldir|istemiyorum/.test(f) ? 'kapat' : /degistir|baska/.test(f) ? 'degistir' : 'tr'), '💬 Altyazı ayarlanıyor…') : '💬 Ön ekranda açık video yok; önce bir film aç.';
    if (/^(?:filmi |bunu |sesi |dili )?(?:turkce (?:dublaj|ses|seslendirme)\w*|dublaj\w*)(?: (?:olarak|ile))?(?: (?:ac|yap|izlet|gec|sec|istiyorum|olsun|cevir|degistir))?$/.test(f)) return acik() ? later(() => dublaj('tr'), '🔊 Türkçe ses aranıyor…') : '🔊 Ön ekranda açık film yok. “X filmini Türkçe dublaj aç” diyebilirsin.';
    if (/^(?:bunu |filmi |bu filmi )?(?:baska|farkli|diger) (?:bir )?(?:platform|kaynak|site|yer)\w* (?:bul|dene|ac|ara|izlet|bak)\w*$/.test(f) || /^(?:baska kaynak|baska yer dene|diger kaynagi dene)$/.test(f)) { const s = S.get('son', null); return s?.q ? later(() => bul(s.q, { dizi: s.dizi, haric: s.kaynak || [], dub:s.dub, altIste:s.altIste, yalnizUcretsiz:s.yalnizUcretsiz }), `🎬 “${kisa(s.q, 40)}” başka kaynaklarda aranıyor…`) : '🎬 Önce bir film iste; sonra başka kaynak denerim.'; }
    if (/^(?:son izledikler\w*|izleme gecmisi\w*|en son ne izle\w*|ne izlemistim|izledigim filmler)(?: goster| neler| listele)?$/.test(f)) return gecmisMetin();
    if (/\b(dun|gecen\w*|en son|son|yarim kalan|yarim biraktigim|onceki|kaldigim yerden|izledigim)\b/.test(f) && /\b(devam|ac|sur\w*|donelim|don|izleyelim)\b/.test(f) && /\b(film\w*|dizi\w*|video\w*|izledig\w*|kaldigim yerden devam|yarim kalan\w*)\b/.test(f) && !/muzik|sarki|bolum/.test(f)) { const L = S.get('gecmis', []).filter(x => !x.bitti), g = new Date(); g.setDate(g.getDate() - 1); const x = /\bdun\b/.test(f) ? L.find(x => new Date(x.at).toDateString() === g.toDateString()) : L[0]; if (x) return later(() => devam(x), `⏯ ${kisa(x.ad, 50)}, ${saat(x.t)}’den açılıyor…`); if (/\bdun\b/.test(f)) return `⏯ Dün yarım kalan film kaydı yok.${L[0] ? ` En son yarım kalan: ${L[0].ad}. “Kaldığım yerden devam et” de.` : ''}`; if (/film|dizi/.test(f)) return '⏯ Yarım kalan film kaydı yok.'; }
    { const o = S.get('oneri', null); if (o?.L?.length && Date.now() - o.at < 15 * 6e4 && (m = f.match(/^(?:(\d)\s*(?:inci\w*|nci\w*|uncu\w*|ncu\w*|i|yi|u|yu)?|(birinci|ikinci|ucuncu|dorduncu|besinci|ilk)\w*)(?: (?:film\w*|olan\w*))?(?: (?:ac|izlet|oynat|olsun|baslat))?$/))) { const i = m[1] ? +m[1] : { birinci: 1, ilk: 1, ikinci: 2, ucuncu: 3, dorduncu: 4, besinci: 5 }[m[2]], x = o.L[i - 1]; if (x && /\b(ac|izlet|oynat|olsun|baslat)\b|inci|uncu/.test(f)) return later(() => oneriAc(x), `🎬 ${x.ad} açılıyor…`); } }
    if (/^jellyfin\w*(?: sunucu\w*)?(?: (?:bagla|kur|ayarla|baglan|ayarlari|ac))?$/.test(f)) return jfPanel();
    if ((m = t.match(/^jellyfin['’]?(?:den|dan|de|da)\s+(.{2,60}?)\s+(?:aç|oynat|izlet|bul)$/i))) { const q = temizAd(m[1].replace(/\s+(?:film|dizi)\S*$/i, '')); return later(async () => { const L = await jfAra(q); if (!L.length) return `🎞 Jellyfin arşivinde “${q}” yok.`; const r = await jfOynat(L[0]); return r.ok ? `🎞 ${L[0].Name} — Jellyfin arşivin\n✓ Oynuyor (sürenin ilerlediğini ölçtüm).` : `⚠ ${neden(r.hata).metin}`; }, '🎞 Jellyfin arşivinde aranıyor…'); }
    if (/^(?:kendi |kisisel |bilgisayarimdaki |bilgisayardaki )+(?:film|medya|video)?\s*(?:arsiv\w*|filmler\w*|videolar\w*)(?:deki film\w*)?(?: (?:goster|ac|listele|neler))?$/.test(f) || /^(?:film )?arsivim\w*(?:deki filmler\w*)?(?: (?:goster|ac|listele))?$/.test(f)) return later(async () => { if (jf()) { const a = jf(), r = await (await fetch(`${a.url}/Users/${a.uid}/Items?Recursive=true&IncludeItemTypes=Movie&SortBy=DateCreated&SortOrder=Descending&Limit=12`, { headers: { Authorization: jfBas(a) } })).json(); return `🎞 JELLYFIN ARŞİVİN\n${(r.Items || []).map(x => '• ' + x.Name).join('\n') || 'boş'}\n“Jellyfin’den X aç” de.`; } if (!await pc()) return '🎞 Arşivine ulaşmam için bilgisayar yardımcısı ya da Jellyfin bağlı olmalı; ikisi de şu an bağlı değil. “Jellyfin bağla” diyebilirsin.'; const L = []; for (const u of ['.mkv', '.mp4', '.avi']) L.push(...await pcFilm(u).catch(() => [])); return L.length ? `🎞 BİLGİSAYARINDAKİ FİLMLER\n${L.slice(0, 15).map(x => '• ' + x.split('\\').pop()).join('\n')}\n“Arşivimden X aç” de.` : '🎞 Bilgisayarındaki Video ve İndirilenler klasörlerinde film dosyası bulamadım.'; }, '🎞 Arşivine bakılıyor…');
    if ((m = t.match(/^(?:kendi\s+)?(?:arşivimden|bilgisayarımdan|bilgisayardan)\s+(.{2,60}?)\s+(?:aç|oynat|izlet)$/i)) && /film|dizi|arşiv/i.test(t)) { const q = temizAd(m[1].replace(/\s+(?:film|dizi)\S*$/i, '')); return later(async () => { const L = await pcFilm(q); if (!L.length) return `💻 Bilgisayarında “${q}” adlı film dosyası bulamadım.`; return (await pcFilmAc(L[0])).metin; }, '💻 Bilgisayarındaki arşivde aranıyor…'); }
    if ((m = f.match(/^(tv plus|tv ?\+|turkcell tv|plex)(?:i|yi|u)? (?:ac|goster)$/))) { const [ad, u] = /plex/.test(m[1]) ? ['Plex', 'https://watch.plex.tv/tr'] : ['TV+', 'https://tvplus.com.tr/']; let ok = false; try { ok = !!window.open(u, '_blank'); } catch {} pendingLinks.push({ url: u, title: '↗ ' + ad }); return `📺 ${ad} ${ok ? 'yeni sekmede açıldı' : 'hazır, bağlantıya dokun'}.`; }
    if (/^(?:hatalarini|basarisiz (?:komut\w*|islem\w*|deneme\w*)|neden olmadi|film hatalari|neden acilmadi|neden acamadin|neyi yapamadin)(?: goster| listele| neler)?$/.test(f)) { const L = S.get('gunluk', []).filter(x => !x.ok).slice(-8).reverse(); return L.length ? `🧾 SON BAŞARISIZ DENEMELER\n${L.map(x => `• ${x.is} → ${x.ad}: ${(SINIF.find(s => s[0] === x.n) || [, 'Teknik hata'])[1]}${x.h ? ' (' + x.h + ')' : ''}`).join('\n')}` : f === 'neden olmadi' ? null : '🧾 Kayıtlı başarısız deneme yok.'; }
    if (/^arastirmaya (?:kaldig\w+ yerden )?(?:devam\w*(?: et)?|don)$|^kaldig\w+ yerden arastir\w*$|^arastirmay\w* surdur$/.test(f)) { const a = S.get('arastirma', null); if (!a) return '🔎 Yarım kalan bir araştırma kaydı yok. “X konusunu araştır” diyerek başlatabilirsin.'; setTimeout(() => typedTurn(`${a.q} konusundaki araştırmaya kaldığın yerden devam et: önceki cevapta olmayan yeni ve bağımsız kaynaklara bak, yalnız yeni bulguları kaynaklarıyla söyle.`, !!window.__turSes), 60); return `🔎 Devam ediyorum: ${kisa(a.q, 60)}`; }
    if ((m = t.match(/^(.{2,70}?)\s+(?:(?:filmi|dizisi|filmini|dizisini)\s+)?(?:hangi\s+(?:platformda|sitede|kanalda|yerde)|nerede(?:n)?\s+(?:izlen\S*|izleyebilirim|izlerim|izleyebiliriz|var|yayınlanıyor)|nereden\s+izle\S*)(?:\s+var|\s+izlen\S*|\s+yayınlanıyor|\s+bulunuyor)?$/i)) && !/maç|haber/i.test(m[1])) { const q = temizAd(m[1]); return later(() => nerede(q), `🎬 “${kisa(q, 40)}” nerede izleniyor, bakılıyor…`); }
    /* türe göre: “bana ücretsiz bir bilim kurgu filmi bul ve aç” */
    if (/\bfilm\w*\b|\bbelgesel\w*\b|\banimasyon\b/.test(f) && !/youtube|spotify|fragman|muzik|sarki/.test(f)) {
      const kalan = f.replace(/cizgi film\w*/g, 'animasyon').replace(/\b(bana|bize|bir|bu|istiyor|istiyoruz|tane|guzel|iyi|baska|farkli|yeni|ucretsiz|bedava|beles|internetten|uyeliksiz|abonelik\w*|turk|yerli|yabanci|eski|turkce|dublaj\w*|izleyebilecegim|film\w*|ac\w*|bul\w*|izle\w*|oynat|oner\w*|goster|getir|koy|ve|misin|musun|istiyorum|isterim|canim|cekiyor|seyred\w*|seyret\w*|bugun|aksam\w*|gece|simdi|icin|ne|sec|secip|rastgele|herhangi|tavsiye|et|eder|ederim|soyle|var|mi|bi|sen|ben|benim|kendin)\b/g, ' ').replace(/\s+/g, ' ').trim(), g = turAl(kalan) || (kalan ? null : turAl(f)), oner = /\boner|\btavsiye|\blistele|\bneler\b/.test(f);
      if (g && !kalan.replace(g[1], '').trim()) return oner ? oneriListesi(g) : later(() => turAc(g, null, /\bbaska\b|\bfarkli\b/.test(f)), `🎬 Ücretsiz ${g[0]} filmi aranıyor…`);
      if (!kalan && /\b(bul|oner|izle|izlemek|tavsiye|sec)/.test(f) && !/\b(ac|oynat|izlet)\b/.test(f) && !/^(filmi|filmini|film) /.test(f)) { const r = oneriListesi(TUR[2]); return typeof r === 'string' && /Birincisini/.test(r) ? r + '\nBaşka tür için: “ücretsiz korku filmi aç”.' : r; }
    }
    /* adıyla: “Interstellar filmini aç”, “X'i ücretsiz izlemek istiyorum”, “film aç: X” */
    if (/youtube|spotify|fragman|trailer|müzik|şarkı|sitesin|\.com|\.net|\.org|harici site/i.test(t)) return null;
    m = t.match(new RegExp(`^(.{2,70}?)\\s+(?:adlı\\s+|isimli\\s+)?(film|dizi|belgesel|animasyon)(?:i|in|ini|yi|sini|nin|sinin|inin|ı)?(?:\\s+(?:ücretsiz|bedava|full|tam|tek parça|türkçe dublaj(?:lı)?|türkçe altyazı(?:lı)?|internetten|ön ekranda|ekranda|benim için|bana|hemen))*\\s+${FIIL}$`, 'i')) || (/ücretsiz|bedava|üyeliksiz/i.test(t) && t.match(new RegExp(`^(.{2,70}?)()\\s+${FIIL}$`, 'i'))) || t.match(/^(film|dizi)\s+(?:aç|izlet|oynat|bul)\s*[:,]\s*(.{2,70})$/i);
    if (m) {
      const bas = /^(film|dizi)$/i.test(m[1]) && m[2] && !/^(film|dizi|belgesel|animasyon)$/i.test(m[2]), q = temizAd(bas ? m[2] : m[1]), dizi = /dizi/i.test(bas ? m[1] : m[2] || ''); if (q.length < 2 || M()?.filmLoose?.(t)?.site || /^(bu|şu|o|son|dün\S*|sonraki|önceki|kaldığım\S*|yarım\S*|kendi|arşiv\S*|bilgisayar\S*|bir|başka\S*)( |$)/i.test(q) || /['’](?:den|dan|ten|tan)\s/i.test(q)) return null;
      return later(() => bul(q, { dizi, yalnizUcretsiz: /ucretsiz|bedava|uyeliksiz|aboneliksiz/.test(f), dub: /dublaj/i.test(t), altIste:/altyaz/i.test(t) && !/dublaj/i.test(t) }), `🎬 “${kisa(q, 50)}” için ücretsiz ve yetkili kaynaklar aranıyor…`);
    }
    return null;
  }

  /* yapay zekâ da aynı motoru kullansın: kalıba uymayan cümleler buradan geçer */
  try {
    const duz = async r => { r = await r; return !r ? 'Durduruldu.' : typeof r === 'string' ? r : r.text; };
    Object.assign(TOOLS, {
      film_bul: { d: 'film_bul|film/dizi adı|dublaj (isteğe bağlı) — ücretsiz ve yetkili kaynakları sırayla dener, ön ekranda oynatır, oynadığını ölçer', run: a => duz(bul(String(a?.[0] || ''), { dub: /dublaj/i.test(a?.[1] || '') })) },
      film_nerede: { d: 'film_nerede|film adı — Türkiye’de nerede ücretsiz/abonelikle izlenir', run: a => duz(nerede(String(a?.[0] || ''))) },
      film_oner: { d: 'film_oner|tür (komedi, korku, bilim kurgu…)|aç — ücretsiz film önerir; “aç” denirse oynatır', run: a => { const t = turAl(F(a?.[0] || '')) || TUR[2]; return duz(/ac/.test(F(a?.[1] || '')) ? turAc(t) : turListe(t).then(L => onerMetin(t, izlenmemis(L)))); } },
      film_kontrol: { d: 'film_kontrol|söz — açık filmi denetler: durdur, devam et, 10 dakika ileri al, sesi 50 yap, türkçe altyazı aç, türkçe dublaj, televizyona yansıt, tam ekran, kapat', run: a => komut(String(a?.[0] || '')) || 'Bu denetimi anlayamadım.' }
    });
    TOOL_GROUPS.push([/film|dizi|izle|seyret|sinema|belgesel|altyaz|dublaj|televizyon|bölüm/i, /^film_(bul|nerede|oner|kontrol)$/]);
    const _tp = toolsPrompt; toolsPrompt = () => _tp() + '\nSİNEMA: Film/dizi açma isteğinde film_bul; “nerede izlenir” için film_nerede; tür ya da öneri isteğinde film_oner; açık filmi yönetmede film_kontrol aracını çağır. Araç “✓ Oynuyor” demeden filmin başladığını söyleme. Korsan site önerme.';
  } catch {}

  const _lc = localCommand;
  localCommand = t => { if (window.jarvisUltra?.guest?.()) return _lc(t); let r = null; try { r = komut(t); } catch (e) { console.warn('[sinema]', e); } if (r != null) return r; const s = String(t || ''); if (/araştır/i.test(s) && s.length < 200 && !/devam/i.test(s)) S.set('arastirma', { q: s.replace(/^(?:satürn|saturn|jarvis)[,\s]+/i, '').replace(/\b(hakkında|konusunu|konusunda|lütfen|bana|internette|araştır\S*)(?=\s|$)/gi, ' ').replace(/\s+/g, ' ').trim(), at: Date.now() }); return _lc(t); };
  window.jarvisSinema = { serbestFilm, belgeselMi: t => !!belgeselIstek(t), kisiFilmleri, neredeIzlenir, tani, tani, bul, nerede, neden, dongu, iptal, komut, teklifOku, turListe, altyazi, oynat, jfGiris, jfAra, jfOynat, neredeIzlenir, commonsBilgi, arsivBilgi, resmi, gecmis: () => S.get('gecmis', []), calisan: () => calisan, _S: S };
})();
