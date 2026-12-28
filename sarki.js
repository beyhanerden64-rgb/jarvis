'use strict';
/* SATÜRN 51.5 — ŞARKI TANIMA (“bu ne şarkı”) — ücretsiz, anahtarsız parmak izi veritabanı (Shazam türü) olmadığı için 3 BAĞIMSIZ adım:
 *  1 CİHAZDA ÖLÇÜM   : kayıttan tempo (BPM, spektral akı + öz-ilinti; hata payıyla) ve ton (kroma + Krumhansl profilleri; ikinci adayla farkıyla)
 *  2 GEMİNİ SES       : duyulan sözler yazıya dökülür + şarkı tahmini (kullanıcının ücretsiz Gemini anahtarı)
 *  3 DOĞRULAMA        : tahmin edilen şarkının GERÇEK sözleri LRCLIB'den alınıp duyulan sözlerle karşılaştırılır; künye iTunes'tan.
 *  Güven yüzdesi UYDURULMAZ: yalnız ölçülen söz eşleşme oranı gösterilir. Sözsüz/az bilinen parçalarda “doğrulanamadı” denir.
 *  Ön ekranda (Satürn'ün kendi oynatıcısında) çalan varsa adı doğrudan oradan okunur. Kayıt cihazda işlenir, saklanmaz. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) { const b = bubble('ai', typeof t === 'string' ? t : t.text); if (t.play) b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', onclick: () => window.jarvisMedya?.playQuery?.(t.play, 'muzik') }, '▶ Ön ekranda çal'))); } } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const F = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const NOTES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const KMAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], KMIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

  /* ---------- 1 cihazda ölçüm ---------- */
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
  const corr = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let s = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb || 1); };
  function analyze(x, rate) {
    const dec = Math.max(1, Math.round(rate / 11025)), sr = rate / dec, n = Math.floor(x.length / dec), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < dec; j++) s += x[i * dec + j]; y[i] = s / dec; }
    let e = 0; for (let i = 0; i < n; i++) e += y[i] * y[i]; const rms = Math.sqrt(e / Math.max(1, n));
    const N = 2048, hop = 512, win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)), flux = [], chroma = new Float64Array(12); let prev = null;
    for (let o = 0; o + N <= n; o += hop) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = y[o + i] * win[i]; fft(re, im);
      const mag = new Float64Array(N / 2); for (let k = 1; k < N / 2; k++) { mag[k] = Math.log1p(100 * Math.hypot(re[k], im[k])); const f = k * sr / N; if (f >= 65 && f <= 2100) { const pc = ((Math.round(12 * Math.log2(f / 440)) + 69) % 12 + 12) % 12; chroma[pc] += Math.hypot(re[k], im[k]) ** 2; } }
      if (prev) { let s = 0; for (let k = 1; k < N / 2; k++) s += Math.max(0, mag[k] - prev[k]); flux.push(s); } prev = mag; }
    const fr = sr / hop; let tempo = null;
    if (flux.length > fr * 4) {
      const m = flux.map((v, i) => { let a = 0, c = 0; for (let j = Math.max(0, i - 8); j <= Math.min(flux.length - 1, i + 8); j++) { a += flux[j]; c++; } return Math.max(0, v - a / c); });
      const ac = L => { let s = 0; for (let i = L; i < m.length; i++) s += m[i] * m[i - L]; return s / (m.length - L); };
      const lo = Math.floor(fr * 60 / 200), hi = Math.ceil(fr * 60 / 60), A = []; for (let L = lo; L <= hi; L++) A[L] = ac(L);
      let best = -1, bL = lo, scs = []; for (let L = lo + 1; L < hi; L++) { if (!(A[L] >= A[L - 1] && A[L] >= A[L + 1])) continue; const bpm = 60 * fr / L, w = Math.exp(-0.5 * (Math.log2(bpm / 120) / 1.0) ** 2), sc = A[L] * w; scs.push(sc); if (sc > best) { best = sc; bL = L; } }
      const a = A[bL - 1] || 0, b = A[bL], c = A[bL + 1] || 0, d = (a - c) / (2 * (a - 2 * b + c) || 1), Lf = bL + Math.max(-0.5, Math.min(0.5, d)), bpm = 60 * fr / Lf, err = 60 * fr / (Lf * Lf) * 0.5;
      const mean = A.filter(v => v !== undefined).reduce((s, v) => s + v, 0) / A.filter(v => v !== undefined).length; const clear = b / (mean || 1);
      tempo = { bpm, err: Math.max(0.5, err), net: clear > 1.6 ? 'belirgin' : clear > 1.2 ? 'orta' : 'zayıf (ritim net değil)' };
    }
    const cs = [...chroma]; const ks = []; for (let r = 0; r < 12; r++) { ks.push({ k: NOTES[r] + ' majör', r: corr(cs, KMAJ.map((_, i) => KMAJ[(i - r + 12) % 12])) }); ks.push({ k: NOTES[r] + ' minör', r: corr(cs, KMIN.map((_, i) => KMIN[(i - r + 12) % 12])) }); }
    ks.sort((p, q) => q.r - p.r);
    return { rms, tempo, key: ks[0], key2: ks[1], sec: x.length / rate };
  }

  /* ---------- kayıt ---------- */
  let recording, generation = 0;
  function stop() {
    ++generation;
    if (recording) { recording.abort(); recording = null; }
  }
  async function record(sec) {
    const H = window.AudioHub; if (!H) throw Error('Ses motoru yok.');
    const ctl = recording = new AbortController();
    const chunks = []; let rate = 48000, stream, cap;
    // Tanıma kendi akışını kullanır. Ortak konuşma mikrofonunu kapatmaz.
    try {
      H.prime();
      if (!navigator.mediaDevices?.getUserMedia) throw Error('Mikrofon bu tarayıcıda kullanılamıyor.');
      stream = await H.iste({audio:{channelCount:1,noiseSuppression:false,autoGainControl:false}});
      ctl.signal.throwIfAborted();
      cap = H.capture(stream, (f,r) => { chunks.push(new Float32Array(f)); rate = r; });
      await new Promise((resolve,reject) => {
        const timer=setTimeout(resolve,sec*1000);
        ctl.signal.addEventListener('abort',()=>{clearTimeout(timer);reject(ctl.signal.reason);},{once:true});
      });
    } finally {
      try { cap?.stop(); } finally { stream?.getTracks().forEach(t=>t.stop()); }
      if (recording === ctl) recording = null;
      if (!H.stream && !H.opening) H.toSpeaker?.();
    }
    const tot = chunks.reduce((s, c) => s + c.length, 0), all = new Float32Array(tot); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
    return { all, chunks, rate };
  }

  /* ---------- 2 Gemini ---------- */
  const key = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch { return ''; } };
  async function gemini(b64) {
    const k = key(); if (!k) throw Error('Şarkı tahmini için ücretsiz Gemini anahtarı gerekli (Bağlantı sekmesi). Tempo/ton yine de ölçüldü.');
    const prompt = 'Bu, telefon mikrofonuyla ortamdan alınmış kısa bir müzik kaydı. Görevin: 1) Şarkıda DUYDUĞUN sözleri olduğu gibi yaz (duyamıyorsan boş bırak; uydurma). 2) Şarkıyı ve sanatçıyı tanıyorsan yaz; emin değilsen sarki ve sanatci alanlarını boş bırak — TAHMİN UYDURMA. 3) Türünü ve dilini yaz. YALNIZ JSON: {"sozler":"","sarki":"","sanatci":"","eminlik":"yuksek|orta|dusuk|yok","tur":"","dil":"","enstrumanlar":"","gerekce":""}';
    let last = '';
    for (const m of (window.jarvisGeminiModels?.('complex') || ['gemini-flash-latest', 'gemini-3.8-flash', 'gemini-3-flash-preview', 'gemini-flash-lite-latest']).filter(m => !/^gemma/.test(m)).slice(0, 4)) {
      try {
        const r = await withTimeout(fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: 'audio/wav', data: b64 } }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0 } }) }), 60000, 'zaman aşımı');
        if (r.status === 429) { last = 'Gemini ücretsiz kotası doldu'; continue; } if (!r.ok) { last = m + ': HTTP ' + r.status; continue; }
        const d = await r.json(), t = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join(''); const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); j.model = m; return j;
      } catch (e) { last = m + ': ' + e.message; }
    }
    throw Error('Gemini yanıt vermedi (' + last + ').');
  }

  /* ---------- 3 doğrulama ---------- */
  const words = s => F(s).split(' ').filter(w => w.length > 2);
  function lyricMatch(heard, real) { const H = words(heard), Rs = new Set(words(real)); if (H.length < 4 || !Rs.size) return null; const hit = H.filter(w => Rs.has(w)).length; return { oran: hit / H.length, n: H.length }; }
  const J = async (u, ms = 12000) => { const r = await withTimeout(fetch(u), ms, 'zaman aşımı'); if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); };
  async function lrclib(track, artist) { const L = await J(`https://lrclib.net/api/search?track_name=${encodeURIComponent(track)}&artist_name=${encodeURIComponent(artist)}`); return (Array.isArray(L) ? L : []).find(x => x.plainLyrics) || null; }
  async function itunes(track, artist) { const d = await J(`https://itunes.apple.com/search?term=${encodeURIComponent(artist + ' ' + track)}&entity=song&limit=5&country=tr`); const L = d.results || [], T = words(track); return L.find(x => T.filter(w => words(x.trackName).includes(w)).length >= Math.max(1, Math.ceil(T.length / 2))) || null; }

  function playingInSaturn() { try { const W = window.jarvisMedya?.W || []; const w = W.filter(x => !x.closed && x.yt && x.yt.getPlayerState?.() === 1).at(-1); return w ? w.title : null; } catch { return null; } }

  async function identify(sec = 12) {
    stop(); const token = generation;
    try { return await recognize(sec, token); }
    catch(e) {
      if (token !== generation) return {text:'Şarkı tanıma durduruldu.'};
      if (e.name === 'NotAllowedError') throw Error('Şarkı tanıma için mikrofon izni verilmedi.');
      throw e;
    } finally { if (token === generation) setPhase('idle','Hazırım.'); }
  }
  async function recognize(sec,token) {
    const own = playingInSaturn(); if (own) return { text: `🎵 Ön ekranda çalan: ${own}\n(Satürn’ün kendi oynatıcısından okundu — ölçüm gerekmedi.)` };
    try { if (window.jarvisLive?.active?.()) window.jarvisLive.stop(''); } catch {}
    try { window.speechSynthesis?.cancel(); } catch {}
    try { setPhase('listening', `🎵 ${sec} sn dinliyorum…`); } catch {}
    const rec = await record(sec); if(token!==generation) return {text:'Şarkı tanıma durduruldu.'}; try { setPhase('thinking', 'Tanınıyor…'); } catch {}
    const A = analyze(rec.all, rec.rate);
    if (A.rms < 0.004) { try { setPhase('idle', ''); } catch {} return { text: `🎵 Müzik duyamadım (ses düzeyi çok düşük: RMS ${A.rms.toFixed(4)}). Telefonu sese yaklaştırıp tekrar “bu ne şarkı” de.` }; }
    const meas = `• Ölçülen tempo: ${A.tempo ? `${Math.round(A.tempo.bpm)} ± ${Math.ceil(A.tempo.err)} BPM (ritim ${A.tempo.net}; yarım/iki katı da olabilir)` : 'ölçülemedi (kayıt kısa)'}\n• Ölçülen ton: ${A.key.k} (Krumhansl r=${A.key.r.toFixed(2)}; ikinci aday ${A.key2.k} r=${A.key2.r.toFixed(2)}${A.key.r - A.key2.r < 0.05 ? ' — fark küçük, ton BELİRSİZ' : ''})`;
    let G = null, gErr = '';
    try { const wav = window.AudioHub.wav(rec.chunks, rec.rate, 16000); G = await gemini(await blobToBase64(wav)); } catch (e) { gErr = e.message; }
    try { setPhase('idle', ''); } catch {}
    if(token!==generation) return {text:'Şarkı tanıma durduruldu.'};
    if (!G) return { text: `🎵 ŞARKI TANIMA (${sec} sn dinlendi)\n⚠ Şarkı adı tahmin edilemedi: ${gErr}\n${meas}` };
    const heard = String(G.sozler || '').trim(), has = G.sarki && G.sanatci;
    let ver = '', meta = '', verified = false;
    if (has) {
      const [L, I] = await Promise.allSettled([lrclib(G.sarki, G.sanatci), itunes(G.sarki, G.sanatci)]);
      const lr = L.status === 'fulfilled' ? L.value : null, it = I.status === 'fulfilled' ? I.value : null;
      if (lr && heard) { const mt = lyricMatch(heard, lr.plainLyrics); if (mt) { verified = mt.oran >= 0.5; ver = `${verified ? '✓ DOĞRULANDI' : '✗ DOĞRULANAMADI'}: duyulan sözlerin %${Math.round(mt.oran * 100)}’i (${mt.n} kelime) LRCLIB’deki “${lr.trackName} — ${lr.artistName}” sözlerinde var.`; } else ver = '◐ Duyulan söz çok az (<4 kelime) → sözle doğrulanamadı.'; }
      else if (!heard) ver = '◐ Söz duyulmadı (enstrümantal ya da gürültülü) → sözle doğrulanamadı; tahmin yalnız Gemini’ye dayanıyor.';
      else ver = `◐ LRCLIB’de “${G.sarki} — ${G.sanatci}” sözleri bulunamadı → doğrulanamadı${L.status === 'rejected' ? ' (' + L.reason.message + ')' : ''}.`;
      if (it) meta = `• Künye (iTunes): ${it.trackName} — ${it.artistName}${it.collectionName ? ' · ' + it.collectionName : ''}${it.releaseDate ? ' · ' + it.releaseDate.slice(0, 4) : ''}${it.primaryGenreName ? ' · ' + it.primaryGenreName : ''}`;
    }
    const head = has ? `• ${verified ? 'Şarkı' : 'Tahmin'}: ${G.sanatci} — ${G.sarki} (Gemini ses analizi; modelin kendi beyanı: ${G.eminlik || '?'})` : `• Şarkı tanınamadı (Gemini emin olmadığını söyledi${G.tur ? '; tür: ' + G.tur : ''}${G.dil ? ', dil: ' + G.dil : ''}).`;
    try { const L = store.get('sarki.gecmis', []); L.push({ t: Date.now(), s: G.sarki || '', a: G.sanatci || '', ok: verified }); store.set('sarki.gecmis', L.slice(-30)); } catch {}
    return { text: `🎵 ŞARKI TANIMA (${sec} sn dinlendi)\n${head}${ver ? '\n• ' + ver : ''}${meta ? '\n' + meta : ''}${heard ? `\n• Duyulan sözler: “${heard.slice(0, 220)}${heard.length > 220 ? '…' : ''}”` : ''}\n${meas}${G.enstrumanlar ? '\n• Duyulan çalgılar: ' + G.enstrumanlar : ''}\nNot: bu bir ses parmak izi veritabanı (Shazam) değil; sözsüz ya da az bilinen parçalarda yanılabilir — “doğrulandı” yalnız sözler gerçekten eşleşince yazılır.`, play: has ? `${G.sanatci} ${G.sarki}` : null };
  }

  /* ---------- öz-test (sentetik sinyal, ağ yok) ---------- */
  async function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    const sr = 44100, sec = 10, x = new Float32Array(sr * sec); let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (let i = 0; i < x.length; i++) { const t = i / sr; x[i] = 0.12 * (Math.sin(2 * Math.PI * 220 * t) + 0.8 * Math.sin(2 * Math.PI * 261.63 * t) + 0.8 * Math.sin(2 * Math.PI * 329.63 * t) + 0.3 * Math.sin(2 * Math.PI * 440 * t)); const ph = (t % 0.5); if (ph < 0.03) x[i] += 0.6 * rnd() * Math.exp(-ph * 120); }
    const A = analyze(x, sr);
    T('tempo: 120 BPM vuruş → ölçülen', A.tempo && Math.abs(A.tempo.bpm - 120) <= 3, A.tempo ? A.tempo.bpm.toFixed(1) + ' ± ' + A.tempo.err.toFixed(1) : 'yok');
    T('ton: La-Do-Mi akoru → La minör', /^La minör/.test(A.key.k), A.key.k + ' r=' + A.key.r.toFixed(2));
    const m1 = lyricMatch('yalnızlık senin neyine gel bu gece', 'gel bu gece yalnızlık senin neyine güzelim'), m2 = lyricMatch('bambaşka bir şey söylüyor burada', 'gel bu gece yalnızlık senin neyine');
    T('söz doğrulama: eşleşen ≥%50, alakasız <%50', m1?.oran >= 0.5 && m2?.oran < 0.5, `${Math.round((m1?.oran || 0) * 100)}% / ${Math.round((m2?.oran || 0) * 100)}%`);
    T('sessizlik → “müzik duyamadım” eşiği', analyze(new Float32Array(sr * 5), sr).rms < 0.004);
    const ok = R.filter(x => x.ok).length; return { R, ok, n: R.length, text: `🎵 ŞARKI TANIMA TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }

  try { Object.assign(TOOLS, { sarki_tani: { d: 'sarki_tani|saniye(varsayılan 12) — ortamda çalan şarkıyı mikrofonla dinler: tempo/ton ölçer, Gemini ile sözleri ve şarkıyı tahmin eder, LRCLIB sözleriyle doğrular. “bu ne şarkı” denince kullan.', run: async a => (await identify(Math.min(25, Math.max(6, +a?.[0] || 12)))).text } }); } catch {}
  const HELP = `🎵 ŞARKI TANIMA KOMUTLARI
“bu ne şarkı” / “çalan şarkıyı tanı” (12 sn dinler) · “şarkıyı tanı 20 saniye” · “şarkı tanıma testi” · “tanıdığım şarkılar”`;
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const f = F(t0).replace(/^(jarvis|saturn)\s+/, ''); let m;
    if (/^(sarki tanima komutlari)$/.test(f)) return HELP;
    if (/^(sarki tanima testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧪 Sınanıyor…');
    if (/^(taniddigim sarkilar|tanidigim sarkilar|tanidigin sarkilar|sarki gecmisi)$/.test(f)) { const L = store.get('sarki.gecmis', []); return L.length ? '🎵 TANINAN ŞARKILAR\n' + L.slice(-10).reverse().map(x => `${x.ok ? '✓' : '◐'} ${x.a ? x.a + ' — ' + x.s : 'tanınamadı'} · ${new Date(x.t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`).join('\n') : 'Henüz şarkı tanımadım. “bu ne şarkı” de.'; }
    if ((m = f.match(/^(?:bu (?:ne|hangi) sarki(?:si)?|bu sarki ne|bu sarkinin adi ne|hangi sarki (?:bu|caliyor)|bu hangi sarki|calan sarki ne|calan sarkiyi tani|sarkiyi tani|bu muzik ne|ne caliyor|sarki tani|muzigi tani|bu ne sarkisi|bu sarkiyi tani|sarkiyi bul)(?: (\d{1,2}) saniye)?$/))) { const sec = Math.min(25, Math.max(6, +m[1] || 12)); return later(() => identify(sec), `🎵 ${sec} saniye dinliyorum — telefonu sese yakın tut…`); }
    return _lc(t0);
  };
  window.jarvisSarki = { stop, identify, analyze, lyricMatch, lrclib, itunes, selfTest };
})();
