'use strict';
/* SATÜRN 52.24 — SES TRAFİĞİ (tek konuşan, tek dinleyen).
 * Telefondaki belirtiler: “iki kişi aynı anda konuşuyor”, “mikrofon açılıp kapanıyor”, “bana cevap vermiyor”.
 * Neden: CANLI (Gemini sesi) ile klasik dinleme/seslendirme (iPhone'da Gemini yazıya çevirme + doğal ses ya da cihaz sesi Yelda) aynı anda
 * çalışabiliyordu — CANLI yeniden bağlanırken klasik dinleme devreye girip sürekli kipte kendini yeniden başlatıyordu; aynı cevap iki motordan okunuyordu.
 * Kurallar (var olan motorlar yeniden yazılmadı, yalnız kapılar eklendi):
 *  1 CANLI açıkken klasik dinleme (recorder / voiceSession / eller serbest) BAŞLAMAZ; CANLI başlarken açık olan klasik dinleme kapatılır.
 *  2 CANLI açıkken klasik seslendirme (doğal ses + cihaz sesi) SUSAR — CANLI'nın kendi sesi tek konuşan olur.
 *  “ses trafiği” komutu son olayları gösterir (kim başlatıldı, kim engellendi). */
(() => {
  const liveOn = () => { try { return !!window.jarvisLive?.active?.(); } catch { return false; } };
  const LOG = []; const log = (k, why) => { LOG.push({ t: Date.now(), k, why }); if (LOG.length > 30) LOG.shift(); };
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  let lastText = '', lastT = 0;
  const dup = t => { const n = norm(t); if (!n) return false; const d = n === lastText && Date.now() - lastT < 2500; /* yalnız iki modül AYNI ANDA okursa; aynı soruyu tekrar sorana cevap verilir */ if (!d) { lastText = n; lastT = Date.now(); } return d; };

  /* 1 dinleme kapısı */
  const gateStart = (obj, name) => { if (!obj || typeof obj.start !== 'function' || obj.__sg) return; obj.__sg = true; const s0 = obj.start;
    obj.start = function (...a) { if (liveOn()) { log(name + ' başlatılmadı', 'CANLI açık'); return Promise.resolve(); } return s0.apply(this, a); }; };
  try { gateStart(recorder, 'klasik kayıt (iPhone)'); } catch {}
  try { gateStart(voiceSession, 'klasik dinleme'); } catch {}
  for (const K of [typeof JarvisHandsFree !== 'undefined' ? JarvisHandsFree : null, typeof JarvisLiveDictation !== 'undefined' ? JarvisLiveDictation : null]) { const C = K?.name || 'eller serbest'; try { if (K?.prototype?.start && !K.prototype.__sg) { K.prototype.__sg = true; const s0 = K.prototype.start; K.prototype.start = function (...a) { if (liveOn()) { log(C + ' başlatılmadı', 'CANLI açık'); return Promise.resolve(); } return s0.apply(this, a); }; } } catch {} }
  const stopClassic = () => { try { if (recorder?.active) { recorder.stop(); log('klasik kayıt durduruldu', 'CANLI başladı'); } } catch {} try { if (voiceSession?.active) { voiceSession.stop?.('CANLI moda geçildi.'); log('klasik dinleme durduruldu', 'CANLI başladı'); } } catch {} try { speechSynthesis.cancel(); } catch {} };
  const L = window.jarvisLive; if (L?.start && !L.__sg) { L.__sg = true; const s0 = L.start; L.start = function (...a) { stopClassic(); return s0.apply(this, a); }; }

  /* 2 + 3 seslendirme kapısı */
  try { const K = typeof JarvisSpeechPlayer !== 'undefined' ? JarvisSpeechPlayer : null; if (K?.prototype?.speak && !K.prototype.__sg) { K.prototype.__sg = true; const sp = K.prototype.speak;
    K.prototype.speak = function (u) { const t = u?.text || ''; if (liveOn()) { log('klasik seslendirme susturuldu', 'CANLI kendi sesiyle konuşuyor'); try { u?.onend?.(); } catch {} return; } return sp.call(this, u); }; } } catch {}
  /* 52.24.2: YELDA (telefonun robot sesi) VARSAYILAN OLARAK TAMAMEN KAPALI — Beyhan istedi. Doğal Gemini sesi hazırlanamazsa cevap yalnız ekranda yazılır.
     Yalnız “cihaz sesini aç” denirse (set.deviceFallback = '1') telefon sesi kullanılır. Bir kez uygulanır; sonra Beyhan'ın seçimi geçerli. */
  try { if (!store.get('yeldaKapali.v1', false)) { store.set('yeldaKapali.v1', true); if (store.get('set.deviceFallback', 'auto') !== '1' || true) { store.set('set.deviceFallback', '0'); const e = document.getElementById('deviceFallback'); if (e) e.value = '0'; } } } catch {}
  /* 52.25: “YALNIZ KOTADA” (varsayılan, Beyhan istedi): Gemini'nin doğal ses kotası doluyken Yelda okur; kota yenilenip doğal ses
     çalıştığı an Yelda KESİNLİKLE susar. Kota durumu, seslendiricinin kota hatası (429/kota) + bekleme süresinden ölçülür; tahmin yok.
     '1' = her zaman Yelda yedeği · '0' = asla · 'kota' = yalnız kota doluyken. */
  try { if (!store.get('yeldaKota.v1', false)) { store.set('yeldaKota.v1', true); if (store.get('set.deviceFallback', '0') !== '1') store.set('set.deviceFallback', 'kota'); } } catch {}
  let quotaUntil = 0, seenCool = 0;
  const QRE = /429|kota|quota|RESOURCE_EXHAUSTED/i;
  function quotaNow() { try { const c = player.coolUntil || 0; if (c !== seenCool) { seenCool = c; if (c > Date.now() && QRE.test(player.lastError || '')) quotaUntil = c + 60e3; } } catch {} return Date.now() < quotaUntil; }
  const fbMode = () => { const m = store.get('set.deviceFallback', 'kota') || 'kota'; return m === 'auto' ? '1' : m; };
  const yeldaOn = () => { const m = fbMode(); return m === '1' || (m === 'kota' && (quotaNow() || Date.now() < (window.jarvisTtsKota?.() || 0) || (player.coolUntil || 0) > Date.now())); }; /* 55.4: doğal ses şu an çalışmıyorsa (kota ya da arıza) telefon sesi okur; doğal ses dönünce susar */
  try { const sel = document.getElementById('deviceFallback'); if (sel && ![...sel.options].some(o => o.value === 'kota')) { sel.prepend(new Option('Yalnız kota doluyken telefon sesi (Yelda) — kota gelince susar', 'kota')); } if (sel) { sel.value = fbMode(); sel.addEventListener('change', () => store.set('set.deviceFallback', sel.value)); } } catch {}
  /* seslendiricinin “cihaz sesine düş” kararı da aynı kurala bağlanır (kota yoksa düşmez → Yelda konuşmaz) */
  try { if (typeof player !== 'undefined' && typeof player.deviceFallback === 'function' && !Object.prototype.hasOwnProperty.call(player, '__sgFb')) { player.__sgFb = true; player.deviceFallback = () => { const m = fbMode(); if (m === '1') return true; if (m === '0') return false; return true; /* 55.4: zaman aşımında “429” yazmadığı için cevap sessiz geçiyordu */ }; } } catch {}
  try { if (window.speechSynthesis && !speechSynthesis.__sg) { speechSynthesis.__sg = true; const ss = speechSynthesis.speak.bind(speechSynthesis);
    /* 52.24.5: SESSİZ (boş metin ya da ses düzeyi 0) konuşmalar iPhone'da ses kilidini açma / canlı tutma hileleridir — ASLA engellenmez
       (52.24.2'de bunlar da engellenince doğal Gemini sesi de çalamaz oldu). Yalnız gerçekten METİN OKUYAN Yelda konuşması engellenir. */
    speechSynthesis.speak = u => { const t = u?.text || ''; if (!/[\p{L}\p{N}]/u.test(t) || (u && u.volume === 0) || u?.__izin) return ss(u);
      const sus = why => { log('cihaz sesi konuşmadı', why); setTimeout(() => { try { u?.onend?.({}); } catch {} }, 0); };
      if (liveOn()) return sus('CANLI açık');
      /* 52.27.2: Yelda kapalı diye ASLA sessiz kalınmaz — önce yerel Türkçe ses okur; o da olmazsa (Yelda açıksa) Yelda, değilse ekranda kalır */
      const Y = window.jarvisYerelSes;
      const trYok = () => { try { const v = speechSynthesis.getVoices(); return v.length > 0 && !v.some(x => /^tr/i.test(x.lang)); } catch { return false; } };
      if (Y && Y.mode() === 'yerel' && !Y.ready && !trYok() && yeldaOn()) { log('telefon sesi okudu', 'yerel ses modeli hâlâ iniyor'); Y.load().catch(() => {}); return ss(u); } /* 55.4: model inene kadar bekletme */
      if (Y && (Y.mode() === 'yerel' || trYok())) { log('yerel Türkçe ses okudu', yeldaOn() ? 'Yelda yerine' : 'doğal ses yok'); Y.speak(t, { onstart: e => { try { u.onstart?.(e); } catch {} }, onend: e => { try { u.onend?.(e); } catch {} }, onerror: () => {} }).catch(e => { log('yerel ses çalışmadı', e.message); if (yeldaOn()) ss(u); else sus('yerel ses hatası, Yelda kapalı'); }); return; }
      if (!yeldaOn()) return sus('Yelda kapalı');
      return ss(u); };
    const sc = speechSynthesis.cancel.bind(speechSynthesis); speechSynthesis.cancel = () => { try { window.jarvisYerelSes?.cancel(); } catch {} return sc(); }; } } catch {}

  /* 52.24.3: doğal ses hazırlanamayıp cevap SESSİZ geçerse Beyhan bunu bilsin (nedeniyle) — sessiz kalış gizli kalmasın */
  let lastSilentNote = 0;
  const why = () => { quotaNow(); try { const e = player.lastError || ''; const cool = player.coolUntil > Date.now() ? ` · ${Math.ceil((player.coolUntil - Date.now()) / 60000)} dk sonra yeniden denenecek` : ''; return (e || (player.mode?.() ? 'doğal ses şu an hazırlanamadı' : 'ayarlarda doğal ses seçili değil')) + cool; } catch { return 'doğal ses hazırlanamadı'; } };
  try { if (typeof player !== 'undefined' && player?.silent && !Object.prototype.hasOwnProperty.call(player, "__sgSilent")) { player.__sgSilent = true; const s0 = player.silent.bind(player);
    player.silent = function (u, live) {
      /* 52.27.1: doğal Gemini sesi HANGİ nedenle düşerse düşsün (kota, 503, ağ, anahtar, bekleme süresi) cevap sessiz geçmez — önce YEREL Türkçe ses okur (robot Yelda değil). Yerel ses de olmazsa ekranda kalır. */
      const Y = window.jarvisYerelSes, txt = u?.text || '';
      if (Y && Y.mode() === 'yerel' && !liveOn() && /[\p{L}\p{N}]/u.test(txt) && !u?.__yerelDenendi) { u.__yerelDenendi = true; log('yerel Türkçe ses okudu', 'doğal ses yok: ' + why());
        Y.speak(txt, { onstart: e => { try { u.onstart?.(e); } catch {} }, onend: e => { try { if (!live || live()) u.onend?.(e); } catch {} }, onerror: () => {} })
          .catch(e => { log('yerel ses de çalışmadı', e.message); player.silent(u, live); }); return; }
      log('cevap sessiz geçti', why()); window.jarvisSorun?.yaz('cevap sessiz geçti', why()); if (Date.now() - lastSilentNote > 120000) { lastSilentNote = Date.now(); setTimeout(() => { try { note('🔇 Güzel (doğal) ses şu an çalışmıyor: ' + why() + '. Cevaplar ekranda yazılıyor. Güzel sesle konuşmak için mikrofonun yanındaki CANLI düğmesini kullan; telefonun kendi sesiyle okusun dersen “cihaz sesini aç”.'); } catch {} }, 50); } return s0(u, live); }; } } catch {}
  /* 52.24.8: SES HATTI TESTİ — cevabın seslendirilme yolu telefonda adım adım ölçülür; ilk kopan adım ve nedeni yazılır (tahmin yok). */
  async function hatTest() {
    const R = [], t0 = Date.now(), add = (ok, ad, k) => R.push(`${ok === true ? '✓' : ok === false ? '✗' : '•'} ${ad}${k ? ' — ' + k : ''}`);
    const ua = navigator.userAgent, ios = /iPhone|iPad/.test(ua);
    try { add(null, 'Cihaz', `${ios ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : 'bilgisayar'} · ses oturumu ${navigator.audioSession?.type || '—'} · sesli yanıt ${setting('speakOn') === '1' ? 'AÇIK' : 'KAPALI'} · ses türü ${setting('voice')} · Yelda ${yeldaOn() ? 'açık' : 'kapalı'} · CANLI ${liveOn() ? 'açık' : 'kapalı'}`); } catch {}
    if (setting('speakOn') !== '1') add(false, 'Sesli yanıt ayarı KAPALI', 'Ayarlar → Sesli yanıt → Açık');
    let blob = null;
    try { const s0 = Date.now(), r = await authFetch('/api/speech', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Merhaba Beyhan, sesim geliyor mu?' }) });
      const ct = r.headers.get('content-type') || '';
      if (r.ok && /audio/.test(ct)) { blob = await r.blob(); add(true, '1 Ses isteği (Gemini)', `${r.headers.get('X-Jarvis-Speech') || 'Gemini'} · ${Math.round(blob.size / 1024)} KB · ${Date.now() - s0} ms`); }
      else { let d = {}; try { d = await r.json(); } catch {} add(false, '1 Ses isteği (Gemini)', `${r.status} ${d.error || ''}${r.status === 429 ? ' → ücretsiz ses kotası DOLDU' : ''}`); } }
    catch (e) { add(false, '1 Ses isteği', e.message); }
    if (blob) { const a = (typeof player !== 'undefined' && player.sharedAudio) || new Audio(), url = URL.createObjectURL(blob);
      try { a.src = url; a.volume = 1; const pr = a.play(); await Promise.race([pr, new Promise((_, j) => setTimeout(() => j(Error('play() 6 sn içinde başlamadı')), 6000))]);
        await new Promise(r => setTimeout(r, 700)); add(!a.paused && a.currentTime > 0 ? true : false, '2 Ses dosyası çalma', !a.paused && a.currentTime > 0 ? `çalıyor (${a.currentTime.toFixed(1)} sn) — duyuyor musun?` : 'play() kabul edildi ama ses ilerlemiyor (sessiz/ahize?)'); }
      catch (e) { add(false, '2 Ses dosyası çalma', `${e.name || ''} ${e.message}${/NotAllowed/i.test(e.name + e.message) ? ' → iPhone otomatik çalmayı ENGELLEDİ (dokunuş sonrası çalma izni yok)' : ''}`); } }
    if (typeof player !== 'undefined' && player.speak) { const before = player.lastError, sil0 = LOG.filter(x => /sessiz geçti/.test(x.k)).length; const res = await new Promise(res => { const u = { text: 'Ses hattı testi.', lang: 'tr-TR', onstart() { res.started = true; }, onend() { res({ ok: true, st: !!res.started }); }, onerror(e) { res({ ok: false, e: e?.message || String(e) }); } }; try { player.speak(u); } catch (e) { res({ ok: false, e: e.message }); } setTimeout(() => res({ ok: false, e: '15 sn içinde bitmedi' }), 15000); });
      const silent = LOG.filter(x => /sessiz geçti/.test(x.k)).length > sil0;
      add(res.ok && !silent ? true : false, '3 SATÜRN seslendiricisi', silent ? 'cevap SESSİZ geçti (doğal ses yok, Yelda kapalı): ' + why() : res.ok ? 'seslendirdi' : res.e); }
    const bad = R.find(x => x.startsWith('✗'));
    return `🔬 SES HATTI TESTİ (${Math.round((Date.now() - t0) / 1000)} sn)\n${R.join('\n')}\n${bad ? 'İLK KOPAN ADIM: ' + bad.slice(2) : 'Bütün adımlar çalıştı. Ses gelmiyorsa telefonun sessiz anahtarı / ses düzeyi / Bluetooth çıkışını kontrol et.'}\nBu metni kopyalayıp Claude'a gönder.`;
  }
  const _lc = localCommand;
  localCommand = t => { const f = fold(String(t || '')).replace(/[?!.]+$/, '').trim();
    if (/^(ses hattini test et|ses hatti testi|ses tam test|sesi test et|neden konusmuyorsun)$/.test(f)) { setTimeout(async () => { try { bubble('ai', await hatTest()); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 10); return '🔬 Ses hattı adım adım sınanıyor (10-20 sn)…'; }
    if (/^(cihaz sesini kapat|yelda sesini kapat|yeldayi kapat|robot sesini kapat|telefon sesini kapat)$/.test(f)) { store.set('set.deviceFallback', '0'); try { const e = document.getElementById('deviceFallback'); if (e) e.value = '0'; } catch {} return '🔇 Cihaz sesi (Yelda) kapalı: doğal Gemini sesi hazırlanamazsa cevap yalnız ekranda yazılır, telefonun robot sesiyle okunmaz. Geri açmak için “cihaz sesini aç”.'; }
    if (/^(cihaz sesi yalniz kotada|yelda yalniz kotada|kotada yelda)$/.test(f)) { store.set('set.deviceFallback', 'kota'); try { const e = document.getElementById('deviceFallback'); if (e) e.value = 'kota'; } catch {} return '🔈 Yelda yalnız Gemini ses kotası doluyken konuşacak; kota gelince susar.'; }
    if (/^(cihaz sesini ac|yelda sesini ac|yeldayi ac)$/.test(f)) { store.set('set.deviceFallback', '1'); try { const e = document.getElementById('deviceFallback'); if (e) e.value = '1'; } catch {} return '🔊 Cihaz sesi açık: doğal ses hazırlanamazsa telefonun Türkçe sesiyle okunur.'; }
    if (/^(ses trafigi|ses trafiği|kim konusuyor|neden iki ses|neden konusmuyorsun|neden sesin yok)$/.test(f)) return `🚦 SES TRAFİĞİ — şu an: ${liveOn() ? 'CANLI açık (tek ses: Gemini canlı)' : 'klasik mod'} · doğal ses: ${why()} · cihaz sesi (Yelda): ${fbMode() === '1' ? 'her zaman açık' : fbMode() === 'kota' ? 'yalnız kotada' + (quotaNow() ? ' (ŞU AN kota dolu → Yelda okuyor)' : ' (kota yok → susuyor)') : 'kapalı'} · klasik kayıt ${(() => { try { return recorder.active ? 'açık' : 'kapalı'; } catch { return '—'; } })()}\n` + (LOG.length ? LOG.slice(-10).reverse().map(x => `• ${new Date(x.t).toLocaleTimeString('tr-TR')} ${x.k} — ${x.why}`).join('\n') : '• Henüz çakışma olmadı.');
    return _lc(t); };
  window.jarvisSesTrafik = { quotaNow, _setQuota: ms => { quotaUntil = Date.now() + ms; }, hatTest, LOG, liveOn, stopClassic, dup };
})();
