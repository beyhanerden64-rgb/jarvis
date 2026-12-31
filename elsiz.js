'use strict';
/* SATÜRN 48.1 — ELLER SERBEST / HER ZAMAN AÇIK MOD
 * 24 maddenin çoğu zaten vardı (uyandırma kelimesi, söz kesme, YouTube, e-posta okuma, eşitleme, paralel görev motoru, onarım…) — yeniden yazılmadı.
 * Burada yalnız eksikler, tamamı CİHAZ ÜZERİNDE çalışır (ses/görüntü hiçbir yere gönderilmez, kaydedilmez):
 *  2 ALKIŞ İLE AKTİVASYON — öğrenilebilir ritim; ani + kısa + geniş bantlı ses = alkış; konuşma, kapı, müzik, TV, alkış tufanı elenir
 *  3 EL HAREKETİ         — açık avuç = dinle · yumruk = dur · zafer işareti = son cevabı oku · yukarı parmak = duraklat · başparmak = devam
 *  5/6 KONUŞMACI KİLİDİ  — ses imzası (MFCC); sesli komut senin sesinle eşleşmezse uygulanmaz (kalabalıkta hedef konuşmacıya odak = süzme)
 *  7 GÜRÜLTÜ ÖLÇÜMÜ      — uyarlanır gürültü tabanı; eşikler ortama göre kendini ayarlar
 * 10/20 SÜREKLİ OTURUM   — mikrofon kesilirse/izin düşerse/uygulama dönüşünde kendiliğinden yeniden bağlanır
 * 16/17 DOĞAL ÇOKLU İŞ   — “piyasaları araştır, e-postalarımı kontrol et ve YouTube'da video aç” → işler aynı anda başlar
 * 22 GİZLİLİK KALKANI    — mikrofon/kamera açıkken ekranda görünür rozet (dokun → hepsi kapanır)
 * Her özellik “bu cihazda doğrulandı” sayılmadan önce GERÇEK kullanımla kanıtlanır (ör. alkıştan sonra gerçekten konuştun). */
(() => {
  const S = { get: (k, d) => store.get('elsiz.' + k, d ?? null), set: (k, v) => store.set('elsiz.' + k, v) };
  const NOW = () => Date.now(), W = n => window['jarvis' + n];
  const guest = () => !!window.jarvisUltra?.guest?.();
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const M = () => { const m = S.get('olcum', {}) || {}; return m; }, inc = (k, n = 1) => { const m = M(); m[k] = (m[k] || 0) + n; S.set('olcum', m); };
  const verified = () => S.get('dogrulandi', {}) || {}, verify = k => { const v = verified(); if (!v[k]) { v[k] = NOW(); S.set('dogrulandi', v); } };

  /* ================= DSP: FFT + MEL + MFCC ================= */
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
  function spectrum(x, off, N) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (x[off + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1))); fft(re, im); const p = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) p[i] = re[i] * re[i] + im[i] * im[i]; return p; }
  const melBanks = new Map();
  function mel(rate, N, nb = 26, lo = 80, hi = 4000) { const key = rate + ':' + N; if (melBanks.has(key)) return melBanks.get(key); const m = f => 2595 * Math.log10(1 + f / 700), im = v => 700 * (10 ** (v / 2595) - 1); const pts = Array.from({ length: nb + 2 }, (_, i) => im(m(lo) + (m(hi) - m(lo)) * i / (nb + 1))).map(f => Math.floor(f / rate * N)); const B = []; for (let b = 1; b <= nb; b++) { const w = new Float64Array(N / 2); for (let k = pts[b - 1]; k < pts[b]; k++) w[k] = (k - pts[b - 1]) / Math.max(1, pts[b] - pts[b - 1]); for (let k = pts[b]; k < pts[b + 1]; k++) w[k] = (pts[b + 1] - k) / Math.max(1, pts[b + 1] - pts[b]); B.push(w); } melBanks.set(key, B); return B; }
  /* ses imzası: konuşmalı çerçevelerin MFCC ortalaması + yayılımı (cihaz içinde; ham ses saklanmaz, yalnız 24 sayı) */
  function voiceprint(x, rate) {
    const N = rate > 24000 ? 2048 : 1024, H = N / 2, B = mel(rate, N), F = [], E = [];
    for (let o = 0; o + N <= x.length; o += H) { let e = 0; for (let i = 0; i < N; i++) e += x[o + i] * x[o + i]; E.push(e / N); }
    if (E.length < 6) return null;
    const srt = [...E].sort((a, b) => a - b), thr = Math.max(1e-6, srt[Math.floor(srt.length * 0.5)]);
    for (let fi = 0, o = 0; o + N <= x.length; o += H, fi++) {
      if (E[fi] < thr) continue; const p = spectrum(x, o, N), lm = B.map(w => { let s = 0; for (let k = 0; k < w.length; k++) if (w[k]) s += w[k] * p[k]; return Math.log(s + 1e-10); });
      const c = []; for (let q = 1; q <= 12; q++) { let s = 0; for (let b = 0; b < lm.length; b++) s += lm[b] * Math.cos(Math.PI * q * (b + 0.5) / lm.length); c.push(s); } F.push(c);
    }
    if (F.length < 4) return null;
    const mean = F[0].map((_, q) => F.reduce((a, f) => a + f[q], 0) / F.length), sd = mean.map((m, q) => Math.sqrt(F.reduce((a, f) => a + (f[q] - m) ** 2, 0) / F.length));
    return { m: mean, s: sd, n: F.length };
  }
  function vpSim(a, b) { if (!a || !b) return 0; const v1 = [...a.m, ...a.s.map(x => x * 0.5)], v2 = [...b.m, ...b.s.map(x => x * 0.5)]; let d = 0, n1 = 0, n2 = 0; for (let i = 0; i < v1.length; i++) { d += v1[i] * v2[i]; n1 += v1[i] ** 2; n2 += v2[i] ** 2; } const cos = Math.max(0, d / Math.sqrt(n1 * n2 + 1e-12)); /* 48.2: özellik testi negatif benzerlik buldu → [0,1] */ let e = 0; for (let i = 0; i < a.m.length; i++) e += (a.m[i] - b.m[i]) ** 2; return 0.5 * (cos + 1 / (1 + Math.sqrt(e) / 8)); }

  /* ================= 2 ALKIŞ DEDEKTÖRÜ (saf; test edilebilir) ================= */
  class ClapDetector {
    constructor({ rate = 48000, pattern = null } = {}) { this.rate = rate; this.hop = Math.round(rate * 0.005); this.buf = new Float32Array(0); this.t = 0; this.floor = 0; this.prev = 0; this.cand = null; this.claps = []; this.quietUntil = 0; this.pattern = pattern || { iv: [0.35], tol: 0.5, min: 0.12, max: 0.8 }; this.stats = { aday: 0, alkis: 0, red: {} }; }
    reject(k) { this.stats.red[k] = (this.stats.red[k] || 0) + 1; }
    push(x) {
      const out = []; const all = new Float32Array(this.buf.length + x.length); all.set(this.buf); all.set(x, this.buf.length);
      let o = 0;
      for (; o + this.hop <= all.length; o += this.hop) {
        let e = 0, z = 0; for (let i = o; i < o + this.hop; i++) { e += all[i] * all[i]; if (i > o && (all[i] >= 0) !== (all[i - 1] >= 0)) z++; } e = Math.sqrt(e / this.hop); const zcr = z / this.hop, t = this.t; this.t += this.hop / this.rate;
        if (!this.floor) this.floor = e || 1e-4;
        if (this.cand) { const c = this.cand; c.n++; c.e.push(e); c.z.push(zcr); if (c.n >= 24) { this.cand = null; this.judge(c, out); } }
        else if (t >= this.quietUntil && e > Math.max(0.015, this.floor * 7) && e > this.prev * 2.5) { this.stats.aday++; this.cand = { t, peak: e, e: [e], z: [zcr], n: 0, floor: this.floor }; }
        if (!this.cand) this.floor = e < this.floor ? this.floor * 0.9 + e * 0.1 : this.floor * 0.995 + e * 0.005;
        this.prev = e;
      }
      this.buf = all.slice(o);
      const last = this.claps.at(-1); if (last != null && this.t - last > this.pattern.max + 0.15) { this.match(out); this.claps = []; }
      return out;
    }
    judge(c, out) {
      const peak = Math.max(...c.e.slice(0, 4)), tail = c.e.slice(-6).reduce((a, b) => a + b, 0) / 6, early = c.e.slice(0, 6), zc = c.z.slice(0, 6).reduce((a, b) => a + b, 0) / 6;
      const decay = tail / peak, sustain = early.filter(v => v > peak * 0.5).length;
      if (decay > 0.22) return this.reject('uzun ses (konuşma/müzik)');
      if (zc < 0.18) return this.reject('boğuk ses (kapı/vuruş)');
      if (sustain > 4) return this.reject('yavaş sönüm');
      this.stats.alkis++; this.claps.push(c.t); out.push({ tip: 'alkis', t: c.t });
      if (this.claps.length > this.pattern.iv.length + 2) { this.reject('alkış tufanı'); this.claps = []; this.quietUntil = c.t + 2; }
    }
    match(out) {
      const C = this.claps, P = this.pattern.iv; if (C.length !== P.length + 1) { if (C.length) this.reject(C.length === 1 ? 'tek alkış' : 'ritim tutmadı'); return; }
      const iv = C.slice(1).map((t, i) => t - C[i]); const ok = iv.every((d, i) => d >= this.pattern.min && d <= this.pattern.max && Math.abs(d - P[i]) <= Math.max(0.12, P[i] * this.pattern.tol));
      if (ok) out.push({ tip: 'ritim', iv }); else this.reject('ritim tutmadı');
    }
  }

  /* ================= 3 EL HAREKETİ KAPISI (saf) ================= */
  const GEST = { Open_Palm: ['dinle', '✋ açık avuç'], Closed_Fist: ['dur', '✊ yumruk'], Victory: ['oku', '✌ zafer'], Pointing_Up: ['duraklat', '☝ yukarı parmak'], Thumb_Up: ['devam', '👍 başparmak'], Thumb_Down: ['hayir', '👎 başparmak aşağı'], ILoveYou: ['ozel', '🤟 seni seviyorum işareti'] };
  /* 49.9: onay sorusu açıkken 👍 = evet, 👎 = hayır; kişisel eşleme (“el hareketi: zafer = kasa raporu”); havada kaydırma (sola = kapat/geri, sağa = en yeniye in) */
  const JNAME = { avuc: 'Open_Palm', 'acik avuc': 'Open_Palm', yumruk: 'Closed_Fist', zafer: 'Victory', 'v isareti': 'Victory', parmak: 'Pointing_Up', 'yukari parmak': 'Pointing_Up', basparmak: 'Thumb_Up', 'basparmak yukari': 'Thumb_Up', 'basparmak asagi': 'Thumb_Down', 'seni seviyorum': 'ILoveYou', rock: 'ILoveYou' };
  const JMAP = () => S.get('jestHarita', {}) || {};
  const confirmOpen = () => { try { return typeof confirmResolver !== 'undefined' && !!confirmResolver; } catch { return false; } };
  function swipeCheck(lm, t) { if (!lm) { gs.sw = []; return null; } const x = lm[0].x; (gs.sw ||= []).push({ x, t }); gs.sw = gs.sw.filter(p => t - p.t < 500); if (gs.sw.length < 3 || t - (gs.swLast || 0) < 1200) return null; const dx = gs.sw.at(-1).x - gs.sw[0].x; if (Math.abs(dx) < 0.28) return null; gs.swLast = t; gs.sw = []; return dx < 0 ? 'kaydir_sag' : 'kaydir_sol'; /* ön kamera ayna: görüntüde sola = kullanıcının sağına */ }
  class GestureGate { constructor({ hold = 600, cool = 1800, min = 0.6 } = {}) { Object.assign(this, { hold, cool, min, cur: null, since: 0, last: -1e12 }); }
    push(label, score, t) { if (!GEST[label] || score < this.min) { this.cur = null; return null; } if (label !== this.cur) { this.cur = label; this.since = t; return null; } if (t - this.since >= this.hold && t - this.last >= this.cool) { this.last = t; this.since = t + 1e9; return GEST[label][0]; } return null; } }

  /* ================= MİKROFON MOTORU: alkış + konuşmacı halkası + gürültü ================= */
  const st = { mic: false, cap: null, det: null, ring: [], ringN: 0, rate: 48000, noise: 0, lastAct: 0, recov: 0, err: '' };
  const voiceBusy = () => { try { return !!(voiceSession?.active || window.jarvisLive?.active?.() || window.speechSynthesis?.speaking); } catch { return false; } };
  async function micOn() {
    const H = window.AudioHub; if (!H) throw Error('Ses motoru yok');
    H.prime(); const s = await H.mic(); st.cap?.stop?.(); st.rate = H.ctx.sampleRate;
    st.det = new ClapDetector({ rate: st.rate, pattern: S.get('ritim', null) });
    st.cap = H.capture(s, (f, rate) => onFrame(f, rate)); st.mic = true; st.err = ''; badge(); return s;
  }
  function micOff() { st.cap?.stop?.(); st.cap = null; st.mic = false; st.ring = []; st.ringN = 0; badge(); }
  function onFrame(f, rate) {
    st.ring.push(f); st.ringN += f.length; while (st.ringN > rate * 4 && st.ring.length) st.ringN -= st.ring.shift().length; /* yalnız son 4 sn bellekte; diske yazılmaz */
    let e = 0; for (let i = 0; i < f.length; i++) e += f[i] * f[i]; e = Math.sqrt(e / f.length); st.noise = st.noise ? (e < st.noise ? st.noise * 0.9 + e * 0.1 : st.noise * 0.998 + e * 0.002) : e;
    if (!S.get('alkis', false) || !st.det) return;
    if (voiceBusy() || st.learning) { st.det.claps = []; return; } /* SATÜRN konuşurken/dinlerken alkış aranmaz (kendi sesiyle tetiklenmesin) */
    for (const ev of st.det.push(f)) { if (ev.tip === 'alkis') inc('alkis'); if (ev.tip === 'ritim') activate('alkış ritmi'); }
  }
  const ringAudio = (sec = 3) => { const n = Math.min(st.ringN, Math.round(st.rate * sec)), out = new Float32Array(n); let o = n; for (let i = st.ring.length - 1; i >= 0 && o > 0; i--) { const c = st.ring[i], k = Math.min(c.length, o); out.set(c.subarray(c.length - k), o - k); o -= k; } return out; };
  function activate(src) {
    if (NOW() - st.lastAct < 2500) return; st.lastAct = NOW(); inc('aktivasyon'); const L = S.get('aktLog', []); L.push({ t: NOW(), src, gizli: document.hidden }); S.set('aktLog', L.slice(-40));
    st.pending = { t: NOW(), src, gizli: document.hidden };
    try { beepSoft(); } catch {}
    try { if (!voiceSession.active) { window.jarvisUnlock?.(); voiceSession.start(); } } catch (e) { st.err = e.message; }
    setTimeout(() => { if (st.pending && st.pending.t && NOW() - st.pending.t >= 10000) { inc('yanlisAktivasyon'); st.pending = null; } }, 10500);
  }
  function beepSoft() { const c = window.AudioHub?.ctx; if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.15, c.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.18); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.2); }

  /* ================= 5/6 KONUŞMACI KİLİDİ ================= */
  const profile = () => S.get('sesImza', null);
  async function enrollStep() {
    if (!st.mic) await micOn(); for (let i = 0; i < 50 && st.ringN < st.rate * 3.8; i++) await new Promise(r => setTimeout(r, 100)); const a = ringAudio(4); const vp = voiceprint(a, st.rate); if (!vp) throw Error('Yeterince konuşma duyamadım — 4 saniye boyunca normal sesle konuş, sonra tekrar “sesimi öğren” de.');
    const E = S.get('kayitlar', []); E.push(vp); S.set('kayitlar', E.slice(-3));
    if (E.length < 3) return `🎙 Ses örneği ${E.length}/3 alındı. Birkaç cümle daha konuş ve yine “sesimi öğren” de.`;
    const m = E[0].m.map((_, q) => E.reduce((s, e) => s + e.m[q], 0) / E.length), s = E[0].s.map((_, q) => E.reduce((x, e) => x + e.s[q], 0) / E.length), P = { m, s, t: NOW() };
    const sims = E.map(e => vpSim(e, P)), thr = Math.max(0.55, Math.min(...sims) - 0.08); S.set('sesImza', { ...P, thr }); S.set('kayitlar', []); verify('sesImza');
    return `🔐 Ses imzan hazır (3 örnek, kendi içinde benzerlik %${Math.round(Math.min(...sims) * 100)}; eşik %${Math.round(thr * 100)}). Yalnız 24 sayı saklandı, ses kaydı yok.\n“konuşmacı kilidini aç” dersen sesli komutlar yalnız senin sesinle uygulanır.`;
  }
  function speakerCheck() { const P = profile(); if (!P || !st.mic) return null; const vp = voiceprint(ringAudio(3), st.rate); if (!vp) return null; const sim = vpSim(vp, P); return { sim, ok: sim >= P.thr }; }

  /* ================= 3 EL HAREKETİ MOTORU (MediaPipe, cihaz içi) ================= */
  const gs = { on: false, rec: null, video: null, stream: null, gate: new GestureGate(), last: '', timer: 0, idleT: 0 };
  async function gestureOn() {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Bu cihazda kamera erişimi yok.');
    const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
    const m = await Promise.race([import(CDN + '/vision_bundle.mjs'), new Promise((_, j) => setTimeout(() => j(Error('zaman aşımı')), 40000))]).catch(e => { throw Error('El hareketi motoru indirilemedi (' + e.message + '). İnternet gerekli; ilk kullanımda ~8 MB.'); });
    const fs = await m.FilesetResolver.forVisionTasks(CDN + '/wasm');
    const mk = d => m.GestureRecognizer.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task', delegate: d }, runningMode: 'VIDEO', numHands: 1 });
    gs.rec = await mk('GPU').catch(() => mk('CPU'));
    gs.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 320, height: 240 } }).catch(e => { throw Error(e.name === 'NotAllowedError' ? 'Kamera izni verilmedi.' : 'Kamera bulunamadı.'); });
    const v = gs.video = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = gs.stream; await v.play(); gs.on = true; gs.idleT = NOW(); badge();
    const loop = () => { if (!gs.on) return; try { if (v.readyState >= 2 && !document.hidden) { const r = gs.rec.recognizeForVideo(v, performance.now()), g = r?.gestures?.[0]?.[0]; const a = g ? gs.gate.push(g.categoryName, g.score, NOW()) : gs.gate.push('None', 0, NOW()); if (g) gs.idleT = NOW(); if (a) doGesture(a, g.categoryName); else { const sw = swipeCheck(r?.landmarks?.[0], NOW()); if (sw) doGesture(sw, sw); } } } catch {} if (NOW() - gs.idleT > 10 * 60e3) { gestureOff(); try { note('📷 10 dakikadır el görmedim — kamera kapatıldı (gizlilik). Yeniden: “el hareketiyle kontrolü aç”.'); } catch {} return; } gs.timer = setTimeout(loop, 140); };
    loop();
  }
  function gestureOff() { gs.on = false; clearTimeout(gs.timer); try { gs.stream?.getTracks().forEach(t => t.stop()); } catch {} gs.stream = null; badge(); }
  function doGesture(a, label) {
    inc('hareket'); verify('hareket'); gs.last = a; const L = S.get('hareketLog', []); L.push({ t: NOW(), a }); S.set('hareketLog', L.slice(-30));
    try {
      if (confirmOpen() && (a === 'devam' || a === 'hayir')) { window.jarvisConfirmAnswer?.(a === 'devam' ? 'evet' : 'hayır'); inc('jestOnay'); return; }
      if (a === 'kaydir_sol') { const top = [...document.querySelectorAll('.camera,.satov,.bdnov,.bd2ov,.bd2obj,.mw-win')].filter(x => !x.hidden && x.offsetParent !== null).at(-1); if (top) top.remove(); else document.getElementById('feed')?.scrollBy({ top: -400, behavior: 'smooth' }); inc('kaydirma'); return; }
      if (a === 'kaydir_sag') { const f = document.getElementById('feed'); f?.scrollTo({ top: f.scrollHeight, behavior: 'smooth' }); inc('kaydirma'); return; }
      const cmd = label && JMAP()[label]; if (cmd) { inc('jestKomut'); typedTurn(cmd); return; }
      if (a === 'hayir') { stopAll(); return; }
      if (a === 'ozel') { activate('el hareketi'); return; }
      if (a === 'dinle') activate('el hareketi');
      else if (a === 'dur') stopAll();
      else if (a === 'oku') { const t = lastAnswer(); if (t) { stopAll(); voiceSession.read(t); } }
      else if (a === 'duraklat') window.speechSynthesis?.pause?.();
      else if (a === 'devam') window.speechSynthesis?.resume?.();
    } catch {}
  }
  const lastAnswer = () => { const B = [...document.querySelectorAll('#feed .msg.ai')].map(b => { const c = b.cloneNode(true); c.querySelectorAll('.who,.tool,button,.src').forEach(x => x.remove()); return c.textContent.trim(); }).filter(t => t.length > 3); return B.at(-1) || ''; };

  /* ================= 22 GİZLİLİK ROZETİ ================= */
  function badge() {
    let b = document.getElementById('sensorBadge'); const parts = []; if (st.mic) parts.push(S.get('alkis', false) ? '🎙 alkış' : '🎙'); if (S.get('kilit', false) && st.mic) parts.push('🔐'); if (gs.on) parts.push('📷 el');
    if (!parts.length) { b?.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'sensorBadge'; b.type = 'button'; b.title = 'Algılayıcılar açık — dokun: hepsini kapat'; b.style.cssText = 'position:fixed;z-index:41;top:calc(44px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);border:1px solid #ffb547;background:rgb(255 181 71 / .14);color:#ffb547;border-radius:999px;padding:2px 10px;font:600 11px var(--f-mono,monospace);letter-spacing:.04em'; b.onclick = () => { allOff(); try { note('🛡 Mikrofon dinleme ve kamera kapatıldı.'); } catch {} }; document.body.append(b); }
    b.textContent = '● ' + parts.join(' · ') + ' (cihaz içi)';
  }
  function allOff() { S.set('alkis', false); S.set('kilit', false); micOff(); gestureOff(); }

  /* ================= 10/20 SÜREKLİ OTURUM: kesilen mikrofonu geri getir ================= */
  setInterval(async () => {
    if (guest() || !(S.get('alkis', false) || S.get('kilit', false))) return;
    if (document.hidden && (isIOS || !S.get('arkaPlan', true))) return;
    const live = window.AudioHub?.stream?.getAudioTracks?.().some(t => t.readyState === 'live');
    if (st.mic && live && st.cap && st.cap.frames > 0 && window.AudioHub.ctx?.state === 'running') { st.lastFrames = st.cap.frames; return; }
    try { await micOn(); inc('kurtarma'); st.recov++; } catch (e) { st.err = e.message; }
  }, 4000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (S.get('alkis', false) || S.get('kilit', false))) { try { window.AudioHub?.ctx?.resume?.(); } catch {} } });

  /* gerçek kullanım kanıtı + konuşmacı kilidi: sesli komut buradan geçer */
  let lastChk = { q: '', t: 0, ok: true };
  function gate(text, voiceTurn) { /* true → devam, false → reddedildi */
    if (lastChk.q === text && NOW() - lastChk.t < 4000) return lastChk.ok;
    let res = true;
    try {
      if (voiceTurn && st.pending && NOW() - st.pending.t < 10000) { verify(st.pending.src === 'el hareketi' ? 'hareketAktivasyon' : 'alkis'); if (st.pending.gizli) verify('arkaPlanAlkis'); inc('dogruAktivasyon'); st.pending = null; }
      if (voiceTurn && S.get('kilit', false) && profile()) { const c = speakerCheck(); if (c && !c.ok) { inc('kilitRed'); bubble('ai', `🔐 Konuşmacı kilidi: bu ses imzana uymadı (benzerlik %${Math.round(c.sim * 100)} < eşik %${Math.round(profile().thr * 100)}) — “${short(text, 50)}” uygulanmadı. Sensen tekrar söyle ya da yaz.`); res = false; } else if (c?.ok) { inc('kilitKabul'); verify('kilit'); } }
    } catch {}
    lastChk = { q: text, t: NOW(), ok: res }; return res;
  }
  const _tt = typedTurn;
  typedTurn = async (text, voiceTurn) => { if (!gate(text, voiceTurn)) return; return _tt(text, voiceTurn); };
  const _th = think; /* klasik sesli sohbet doğrudan düşünmeye gider */
  think = async (text, o = {}) => { if (!gate(text, !!o?.voiceTurn)) return null; return _th(text, o); };

  /* ================= 16/17 DOĞAL ÇOKLU İŞ + belirsiz video netleştirme ================= */
  const VERB = /(arastir|kontrol et|ac|oynat|goster|oku|ozetle|hazirla|bak|incele|bul|cal|soyle|yaz|kaydet|ekle|planla|gonder|hesapla|cevir|tara|listele|baslat)$/;
  const SYN = [[/^(piyasalari|piyasayi|borsayi|kriptoyu) (arastir|kontrol et|incele|tara)$|^piyasalara bak$/, 'piyasalar nasıl'], [/^(e-?postalarimi|e-?postalari|maillerimi|mailleri|postalarimi|gelen kutumu) (kontrol et|oku|incele|goster|ozetle)$|^(e-?postalarima|maillerime) bak$|^gelen kutum$/, 'e-postalarımı oku']];
  const vagueVideo = f => /\b(istedigim|bir|o|su|sevdigim)\s+(videoyu|videoyu bul ve|sarkiyi|klibi)\s*(ac|oynat|cal)?$/.test(f) || /^youtube(da|dan)?\s+(istedigim|bir)\s+(video(yu)?|sarki(yi)?)\s*(ac|oynat|cal)?$/.test(f);
  const fz = s => fold(String(s)).replace(/['’]/g, '').replace(/[?!.]+$/, '').trim();
  function segs(raw) { return raw.replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, '').split(/\s*[,;]\s*(?:ve\s+|sonra\s+)?|\s+ve\s+(?=\S+\s*\S*\s*\S*)|\s+sonra\s+|\s+ardından\s+/i).map(s => s.trim()).filter(Boolean); }
  async function runJobs(J, _lc) {
    const state = value => typeof window.jarvisYasam?.multiDurum === 'function'
      ? window.jarvisYasam.multiDurum(value)
      : (typeof value !== 'string' || !value.trim() ? 'yanit_yok' : /^(?:⚠|❌|✗)/.test(value) ? 'engel' : 'yanit');
    const result = (x, value, forced) => {
      x.durum = forced || state(value);
      x.txt = typeof value === 'string' && value.trim() ? value : 'Yanıt alınamadı.';
      x.ok = false; x.teslim = false; return x;
    };
    const one = async (j, i) => {
      const f = fz(j); let q = j; for (const [re, to] of SYN) if (re.test(f)) q = to;
      const x = { i: i + 1, j, ai: false };
      if (vagueVideo(f)) { S.set('bekleyenVideo', NOW()); return result(x, '🎬 Hangi videoyu açayım? Adını söyle.', 'girdi'); }
      let r = null; try { r = _lc(q); if (r && typeof r.then === 'function') r = await r; } catch (e) { r = '⚠ ' + e.message; }
      if (r == null) { x.ai = true; return x; } return result(x, r);
    };
    /* yerel işler AYNI ANDA başlar; eski yerel zincirde bulunamayanlar güncel düşünme zincirine sırayla yönlendirilir. */
    const R = await Promise.all(J.map((j, i) => one(j, i)));
    for (const x of R.filter(x => x.ai)) { let r; try { r = await think(x.j); } catch (e) { r = '⚠ ' + e.message; } result(x, r); }
    const count=d=>R.filter(x=>x.durum===d).length;
    const counts={yanit:count('yanit'),bekliyor:count('bekliyor'),onay:count('onay'),girdi:count('girdi'),engel:count('engel'),yanit_yok:count('yanit_yok')};
    const L = S.get('isler', []); L.push({ t: NOW(), n: R.length, ok: 0, teslim: 0, ...counts }); S.set('isler', L.slice(-30)); inc('cokluIs'); inc('altGorev', R.length);
    const labels={yanit:'YANIT',bekliyor:'BEKLİYOR',onay:'ONAY GEREKİYOR',girdi:'AÇIKLAMA GEREKİYOR',engel:'ENGEL/HATA',yanit_yok:'YANIT YOK'};
    return `🧵 ${R.length} İŞ YANIT RAPORU — ${counts.yanit} yanıt · ${counts.bekliyor} bekliyor · ${counts.onay} onay · ${counts.girdi} açıklama · ${counts.engel} engel · ${counts.yanit_yok} yanıtsız\n${R.map(x => `[${labels[x.durum]}] ${x.i}. ${short(x.j, 50)}${x.ai ? ' [yeniden yönlendirildi]' : ''}\n   → ${short(x.txt.replace(/\s+/g, ' '), 170)}`).join('\n')}\nBu özet dış işlemin tamamlandığını kanıtlamaz. Uzun süren işlerin sonucu geldiğinde ayrıca gösterilir.`;
  }

  /* ================= 24 maddelik durum + ölçüm ================= */
  function status() {
    const V=verified(),m=M(),P=profile(),sync=!!window.jarvisSync?.enabled?.(),pc=typeof pcLocal!=='undefined'&&!!pcLocal;
    // Stored event flags (including historic/synced data) do not identify physical hardware
    // or prove that this version delivered an action, that an endpoint is alive, or 72h uptime.
    const event=k=>{
      const t=V?.[k];return Number.isSafeInteger(t)&&t>0&&t<=NOW()?' · yerel geçmiş olay kaydı: '+new Date(t).toLocaleDateString('tr-TR'):' · geçmiş olay kaydı yok';
    };
    const counter=k=>Number.isSafeInteger(m?.[k])&&m[k]>=0?m[k]:0;
    const pcFlag=pc?'yardımcı bağlantı bayrağı açık; güncel okuma için “cihaz testi”':'yardımcı bağlantı bayrağı kapalı';
    const L=[
      ['Her zaman açık çekirdek','◐ çevrimdışı çekirdek ve bulut bekçisi kodu var; '+pcFlag+' · 24/72 saatlik gerçek kesintisiz çalışma bu raporda doğrulanmadı'],
      ['Alkışla aktivasyon',S.get('alkis',false)?'◐ ayar açık; mikrofon '+(st.mic?'etkin görünüyor':'etkin değil')+event('alkis')+' · ritim '+(S.get('ritim',null)?'öğrenilmiş':'çift alkış'):'✗ ayar kapalı'+event('alkis')],
      ['El hareketi',gs.on?'◐ algılama etkin görünüyor'+event('hareket')+' · fiziksel hareket sonucu ayrıca gözlenmeli':'✗ algılama kapalı'+event('hareket')],
      ['Sesle uyandırma','◐ “Hey Satürn” komut yolu tanımlı; gerçek uyandırma denenmedi. iPhone kilitliyken Siri kestirmesi gerekir; kestirme teslimi doğrulanmadı'],
      ['Konuşmacı tanıma',P?'◐ ses imzası kaydı mevcut · kilit ayarı '+(S.get('kilit',false)?'açık':'kapalı')+event('kilit')+' · gerçek kimlik tanıma kanıtı değildir':'✗ ses imzası kaydı yok'],
      ['Hedef konuşmacıya odak',P&&S.get('kilit',false)?'◐ ses imzasına dayalı süzme ayarı açık; gerçek kimlik doğrulanmadı; sesleri birbirinden ayırmaz':'◐ imzaya dayalı süzme ayarı etkin değil; gerçek ses ayrıştırma yok'],
      ['Gürültü bastırma','◐ tarayıcı ayarı ve uyarlanır eşik kodu; ortam: '+noiseText()+' · bastırmanın gerçek başarısı ayrıca ölçülmeli'],
      ['Çift yönlü konuşma','◐ araya girme ve canlı konuşma kodu var; gerçek cihazda çift yönlü ses ve süreklilik doğrulanmadı'],
      ['Arka planda ses',isIOS?'⛔ iPhone web uygulaması arka plana geçtiğinde mikrofon sürekliliği garanti değil; Siri kestirmesi ayrı yol':'◐ bilgisayarda pencere açıkken algılama kodu var'+event('arkaPlanAlkis')+' · arka plan sürekliliği doğrulanmadı'],
      ['Kalıcı oturum','◐ yerel geçmiş ve kurtarma kodu; kurtarma sayacı '+counter('kurtarma')+' · kesintisiz oturum veya kayıt bütünlüğü kanıtı değildir'],
      ['Tarayıcı ajanı','◐ web araştırma/karşılaştırma ve yardımcı komutları tanımlı; '+pcFlag+' · gerçek ekranda teslim ayrı'],
      ['YouTube','◐ arama, açma, oynatıcı ve özet komut yolları tanımlı; açılma, oynatma ve içerik yanıtı bu raporda denenmedi'],
      ['Instagram','◐ içerik araştırma ve paylaşım taslağı; otomatik yayın kapalı; teslim denenmedi'],
      ['WhatsApp','◐ mesaj taslağı/bağlantı hazırlar; gerçek gönderim, teslim ve gelen mesaj okuma bu raporda doğrulanmadı'],
      ['E-posta','◐ Outlook okuma yolu ve taslak kodu; '+pcFlag+' · gönderim onayı ve teslim ayrı'],
      ['Doğal dil ile yürütme','◐ çoklu komut raporu sayacı '+counter('cokluIs')+'; yanıt veya başlatma teslim kanıtı değildir'],
      ['Paralel görev','◐ çoklu iş ve uzun görev motoru kodu var; yürütme/sonuç/teslim her görev için ayrıca doğrulanmalı'],
      ['Cihazlar arası eşitleme',sync?'◐ şifreli eşitleme ayarı açık; aktarım ve diğer cihazda teslim doğrulanmadı':'✗ eşitleme ayarı kapalı'],
      ['Düşük gecikme','◐ ayrı gecikme ölçümü komutu var (“ses gecikmesi”); burada hız başarısı ölçülmedi'],
      ['Otomatik kurtarma','◐ hata izleme ve yeniden deneme kodu var; her hatanın onarıldığı veya dış işlemin tamamlandığı doğrulanmadı'],
      ['Cihaz içi uyandırma','◐ alkış/el hareketi algılama kodu; tarayıcı konuşma tanıması ağ hizmeti kullanabilir. Gerçek algılama ve ağ davranışı ayrı denetlenmeli'],
      ['Gizlilik kalkanı','◐ algılayıcı rozeti ve onay mekanizmaları tanımlı; bu rapor gerçek izin, kayıt veya mahremiyet denetimi değildir'],
      ['Evrensel eylem motoru','◐ çoklu araç çağrı yolu var; her işlem kendi izin ve onay sınırına tabidir; teslim ayrı kanıtlanır'],
      ['Doğrulanmış yürütme','◐ işlem defteri ve durum kayıtları var; başlatıldı, yanıt, onay, hata ve gerçek teslim birbirinden ayrılmalıdır']
    ];
    return `🖐 ELLER SERBEST MOD — 24 sistem · hazırlık ve geçmiş olay özeti\n${L.map(([a,b],i)=>`${i+1}. ${a}: ${b}`).join('\n')}\n◐ kod/ayar/olay kaydı, ✗ kapalı/eksik, ⛔ sınır. Bu özet fiziksel cihaz, 24/72 saat veya dış işlem teslim kanıtı değildir. Ölçüm: “eller serbest ölçümü”.`;
  }

  const noiseText = () => { if (!st.mic) return 'ölçülmüyor (mikrofon kapalı)'; const db = 20 * Math.log10(st.noise + 1e-9); return `${Math.round(db)} dBFS — ${db < -55 ? 'sessiz' : db < -40 ? 'normal' : db < -28 ? 'gürültülü (eşikler yükseltildi)' : 'çok gürültülü — kulaklık öner'}`; };
  function metrics() {
    const m=M(),d=st.det?.stats,number=k=>Number.isSafeInteger(m?.[k])&&m[k]>=0?m[k]:0,akt=number('aktivasyon'),dog=number('dogruAktivasyon');
    const ratio=akt&&dog<=akt?' (kayıt oranı %'+Math.round(dog/akt*100)+')':dog>akt?' (sayaçlar tutarsız; oran yok)':'';
    return `📈 ELLER SERBEST ÖLÇÜMÜ · yerel sayaçlar\n• Aktivasyon: ${akt} · sesli turla eşleşen: ${dog}${ratio} · eşleşme beklerken süre dolan: ${number('yanlisAktivasyon')}\n• Duyulan alkış: ${number('alkis')}${d?` · bu oturumda aday ${d.aday}, alkış ${d.alkis}, elenen: ${Object.entries(d.red).map(([k,v])=>`${k} ${v}`).join(', ')||'—'}`:''}\n• El hareketi: ${number('hareket')}\n• Konuşmacı süzgeci: kabul ${number('kilitKabul')} · ret ${number('kilitRed')}\n• Mikrofon kurtarma sayacı: ${number('kurtarma')}\n• Çoklu iş: ${number('cokluIs')} kez, ${number('altGorev')} alt iş\n• Ortam: ${noiseText()}\nSayaç veya kayıt oranı; fiziksel kimlik, doğruluk oranı, gerçek teslim ya da kesintisiz süre kanıtı değildir.`;
  }

  /* ================= ÖZ-TEST: yapay ses sinyalleriyle ================= */
  function synth(rate, parts) { const n = Math.round(parts.reduce((a, p) => Math.max(a, p.at + p.dur), 0) * rate) + rate, x = new Float32Array(n); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1; for (let i = 0; i < n; i++) x[i] = rnd() * 0.002; for (const p of parts) { const a = Math.round(p.at * rate), L = Math.round(p.dur * rate); for (let i = 0; i < L && a + i < n; i++) { const t = i / rate; let v = 0; if (p.k === 'alkis') v = rnd() * Math.exp(-t / 0.012) * (1 - Math.exp(-t / 0.0006)); else if (p.k === 'kapi') v = Math.sin(2 * Math.PI * 90 * t) * Math.exp(-t / 0.03); else if (p.k === 'ses') { for (let h = 1; h < 14; h++) { const fr = p.f0 * h, g = Math.exp(-((fr - p.F1) ** 2) / 2e5) + 0.7 * Math.exp(-((fr - p.F2) ** 2) / 4e5) + 0.4 * Math.exp(-((fr - (p.F3 || 2600)) ** 2) / 6e5); v += g * Math.sin(2 * Math.PI * fr * t * (1 + 0.01 * Math.sin(2 * Math.PI * 5 * t))) / h ** 0.3; } v *= 0.12 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 3 * t) ** 2); } else if (p.k === 'tv') v = rnd() * 0.05 + 0.05 * Math.sin(2 * Math.PI * 220 * t); x[a + i] += v * (p.amp || 0.6); } } return x; }
  function runDet(x, rate, pattern) { const d = new ClapDetector({ rate, pattern }), ev = []; for (let o = 0; o < x.length; o += 4096) ev.push(...d.push(x.subarray(o, o + 4096))); ev.push(...d.push(new Float32Array(rate))); return { ritim: ev.filter(e => e.tip === 'ritim').length, alkis: ev.filter(e => e.tip === 'alkis').length, red: d.stats.red }; }
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } }, r8 = 48000;
    await T('çift alkış → aktivasyon', () => { const r = runDet(synth(r8, [{ k: 'alkis', at: 0.5, dur: 0.12 }, { k: 'alkis', at: 0.85, dur: 0.12 }]), r8); return { ok: r.ritim === 1, k: `ritim ${r.ritim}, alkış ${r.alkis}` }; });
    await T('tek alkış → aktivasyon YOK', () => { const r = runDet(synth(r8, [{ k: 'alkis', at: 0.5, dur: 0.12 }]), r8); return { ok: r.ritim === 0, k: `ritim ${r.ritim}` }; });
    await T('konuşma → alkış sayılmaz', () => { const r = runDet(synth(r8, [{ k: 'ses', at: 0.3, dur: 1.5, f0: 130, F1: 600, F2: 1400 }]), r8); return { ok: r.alkis === 0 && r.ritim === 0, k: `alkış ${r.alkis}` }; });
    await T('kapı vuruşu (2 kez) → elenir', () => { const r = runDet(synth(r8, [{ k: 'kapi', at: 0.5, dur: 0.2, amp: 1 }, { k: 'kapi', at: 0.85, dur: 0.2, amp: 1 }]), r8); return { ok: r.ritim === 0, k: `ritim ${r.ritim} · elenen ${JSON.stringify(r.red)}` }; });
    await T('alkış tufanı (8 alkış) → elenir', () => { const r = runDet(synth(r8, Array.from({ length: 8 }, (_, i) => ({ k: 'alkis', at: 0.5 + i * 0.25, dur: 0.12 }))), r8); return { ok: r.ritim === 0, k: `ritim ${r.ritim}` }; });
    await T('TV gürültüsü üstünde çift alkış → aktivasyon', () => { const r = runDet(synth(r8, [{ k: 'tv', at: 0, dur: 3, amp: 1 }, { k: 'alkis', at: 1.2, dur: 0.12, amp: 1 }, { k: 'alkis', at: 1.55, dur: 0.12, amp: 1 }]), r8); return { ok: r.ritim === 1, k: `ritim ${r.ritim}` }; });
    await T('öğrenilmiş ritim (3 alkış: kısa-uzun) ayırt edilir', () => { const P = { iv: [0.25, 0.6], tol: 0.3, min: 0.12, max: 0.9 }, a = runDet(synth(r8, [0.5, 0.75, 1.35].map(at => ({ k: 'alkis', at, dur: 0.12 }))), r8, P), b = runDet(synth(r8, [0.5, 1.1, 1.35].map(at => ({ k: 'alkis', at, dur: 0.12 }))), r8, P); return { ok: a.ritim === 1 && b.ritim === 0, k: `doğru ritim ${a.ritim} · ters ritim ${b.ritim}` }; });
    await T('ses imzası: aynı kişi > başka kişi', () => { const A1 = voiceprint(synth(16000, [{ k: 'ses', at: 0.1, dur: 2, f0: 120, F1: 550, F2: 1300 }]), 16000), A2 = voiceprint(synth(16000, [{ k: 'ses', at: 0.2, dur: 2.5, f0: 126, F1: 580, F2: 1250 }, { k: 'tv', at: 0, dur: 3, amp: 0.05 }]), 16000), B = voiceprint(synth(16000, [{ k: 'ses', at: 0.1, dur: 2, f0: 220, F1: 850, F2: 2100, F3: 3100 }]), 16000); const s1 = vpSim(A1, A2), s2 = vpSim(A1, B); return { ok: s1 > s2 + 0.05, k: `aynı %${Math.round(s1 * 100)} · farklı %${Math.round(s2 * 100)}` }; });
    await T('el hareketi kapısı: tutma + bekleme süresi', () => { const g = new GestureGate(); const out = []; for (let t = 0; t <= 1000; t += 100) out.push(g.push('Open_Palm', 0.9, t)); const once = out.filter(Boolean); const g2 = new GestureGate(); const flick = [g2.push('Closed_Fist', 0.9, 0), g2.push('None', 0, 100), g2.push('Closed_Fist', 0.9, 200)].filter(Boolean); const low = new GestureGate(); const lo = [0, 300, 700].map(t => low.push('Victory', 0.4, t)).filter(Boolean); return { ok: once.length === 1 && once[0] === 'dinle' && !flick.length && !lo.length, k: '0,6 sn tutulan avuç = 1 kez “dinle” · anlık/zayıf hareket yok sayılır' }; });
    await T('doğal çoklu iş: cümle işlere bölünür', () => { const s = segs("Jarvis, piyasaları araştır, e-postalarımı kontrol et ve YouTube'da istediğim videoyu aç"); return { ok: s.length === 3 && s.every(x => VERB.test(fz(x))) && vagueVideo(fz(s[2])), k: s.join(' | ') }; });
    const ok = R.filter(r => r.ok).length; S.set('sonTest', { t: NOW(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🖐 ELLER SERBEST TESTİ (SENTETİK): ${ok}/${R.length}\n${R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n')}\n(Yapay ses ve hareket girdileriyle algoritma sınanır. Fiziksel mikrofon, kamera, konuşmacı kimliği, gerçek teslim ve kesintisiz süre doğrulanmadı.)` };
  }

  /* ================= komutlar ================= */
  TOOLS.eller_serbest = { d: 'eller_serbest|durum/ölçüm — alkış/el hareketi/konuşmacı kilidi durumu ve ölçümleri', run: ([a]) => /ölç|olc/i.test(a || '') ? metrics() : status() };
  TOOL_GROUPS.push([/alkış|alkis|el hareket|eller serbest|konuşmacı|konusmaci|ses imza/i, /^eller_serbest$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim(), f = fz(raw.replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''));
    try {
      if (/^(alkisla uyan|alkisla (aktif ol|ac|dinle)|alkis algilamayi ac|alkis modunu ac|alkisla aktivasyonu ac)$/.test(f)) { S.set('alkis', true); return later(async () => { await micOn(); return `👏 Alkışla uyanma AÇIK — ${S.get('ritim', null) ? 'öğrendiğin ritim' : 'iki kez alkışla (yaklaşık yarım saniye arayla)'}; bip sesinden sonra konuş.\n• Ses cihazda işlenir, kaydedilmez; açıkken üstte rozet görünür.\n• Konuşma, kapı, müzik, TV ve alkış tufanı elenir.\n${isIOS ? '• iPhone: yalnız uygulama ekrandayken (iOS arka planda mikrofonu kapatır).' : '• Bilgisayar: uygulama penceresi açık kaldıkça başka programdayken de dinler.'}`; }, '👏 Mikrofon hazırlanıyor…'); }
      if (/^(alkisla uyanmayi kapat|alkis algilamayi kapat|alkis modunu kapat)$/.test(f)) { S.set('alkis', false); if (!S.get('kilit', false)) micOff(); badge(); return '👏 Alkışla uyanma kapalı.'; }
      if (/^(alkis ritmini ogret|alkis ritmini ogren|ritmimi ogren)$/.test(f)) { S.set('ritimOgren', { t: NOW(), ornek: [] }); return later(async () => { await micOn(); const D = new ClapDetector({ rate: st.rate, pattern: { iv: [9, 9, 9, 9], tol: 9, min: 0.05, max: 1.2 } }), C = []; const t0 = NOW(); st.learning = true; await new Promise(res => { const cap = window.AudioHub.capture(window.AudioHub.stream, f2 => { for (const e of D.push(f2)) if (e.tip === 'alkis') C.push(e.t); if (NOW() - t0 > 6000) { cap.stop(); st.learning = false; res(); } }); }); if (C.length < 2 || C.length > 5) throw Error(`${C.length} alkış duydum — 2 ile 5 arası alkışlık bir ritim çal ve tekrar dene.`); const iv = C.slice(1).map((t, i) => +(t - C[i]).toFixed(2)); S.set('ritim', { iv, tol: 0.35, min: 0.1, max: Math.min(1.5, Math.max(...iv) * 1.5) }); if (st.det) st.det.pattern = S.get('ritim', null); return `👏 Ritim öğrenildi: ${C.length} alkış, aralıklar ${iv.map(x => x + ' sn').join(' · ')}. Artık yalnız bu ritimle uyanırım.`; }, '👏 6 saniye içinde ritmini alkışla…'); }
      if (/^(ritmi sifirla|cift alkisa don)$/.test(f)) { S.set('ritim', null); if (st.det) st.det.pattern = { iv: [0.35], tol: 0.5, min: 0.12, max: 0.8 }; return '👏 Varsayılan ritim: çift alkış.'; }
      if (/^(el hareketiyle kontrolu ac|el hareketini ac|el hareketleri(ni)? ac|hareketle kontrol)$/.test(f)) return later(async () => { await gestureOn(); return '✋ El hareketi kontrolü AÇIK (kamera cihazda işler, görüntü kaydedilmez):\n• ✋ açık avuç (yarım sn tut) → dinlerim\n• ✊ yumruk → dururum\n• ✌ zafer → son cevabı okurum\n• ☝ yukarı parmak → duraklatırım · 👍 → devam\n10 dk el görmezsem kamera kendiliğinden kapanır.'; }, '✋ El hareketi motoru yükleniyor (ilk seferde ~8 MB)…');
      { const mm = f.match(/^el hareketi\s*:?\s*(.+?)\s*=\s*(.+)$/); if (mm) { const k = JNAME[mm[1].trim()]; if (!k) return `✋ Bilinen hareketler: ${Object.keys(JNAME).join(', ')}. Örnek: “el hareketi: zafer = kasa raporu”.`; const raw = String(t0).split('=').slice(1).join('=').trim(); const H = JMAP(); H[k] = raw; S.set('jestHarita', H); return `✋ ${GEST[k][1]} artık → “${raw}”. (Onay sorusu açıkken 👍 evet, 👎 hayır olarak kalır.) Liste: “el hareketlerim”.`; } }
      if (/^(el hareketlerim|el hareketi listesi)$/.test(f)) { const H = JMAP(); return `✋ EL HAREKETLERİ (kamera cihazda işler)\n${Object.entries(GEST).map(([k, [a, ad]]) => `• ${ad} → ${H[k] ? '“' + H[k] + '”' : { dinle: 'dinlemeye başla', dur: 'her şeyi durdur', oku: 'son cevabı oku', duraklat: 'okumayı duraklat', devam: 'devam et (onayda: EVET)', hayir: 'durdur (onayda: HAYIR)', ozel: 'dinlemeye başla' }[a]}`).join('\n')}\n• 👋 elini hızla sola kaydır → üstteki paneli kapat / yukarı\n• 👋 sağa kaydır → en yeni mesaja in\nDeğiştir: “el hareketi: zafer = kasa raporu” · aç: “el hareketiyle kontrolü aç”`; }
      if (/^(el hareketini kapat|el hareketiyle kontrolu kapat|kamerayi kapat)$/.test(f) && gs.on) { gestureOff(); return '✋ El hareketi kontrolü kapalı, kamera kapandı.'; }
      if (/^(sesimi ogren|ses imzami olustur|sesimi tani)$/.test(f)) return later(enrollStep, '🎙 Sesini dinliyorum — 4 saniye normal konuş…');
      if (/^(konusmaci kilidini ac|sadece benim sesimi dinle|yalniz beni dinle)$/.test(f)) { if (!profile()) return '🔐 Önce ses imzan gerekli: “sesimi öğren” (3 kez, her seferinde birkaç cümle konuş).'; S.set('kilit', true); return later(async () => { await micOn(); return '🔐 Konuşmacı kilidi AÇIK — sesli komutlar yalnız senin sesinle eşleşirse uygulanır. Yazılı komutlar etkilenmez. Kapatmak: “konuşmacı kilidini kapat”.'; }, '🔐 Açılıyor…'); }
      if (/^(konusmaci kilidini kapat|herkesi dinle)$/.test(f)) { S.set('kilit', false); if (!S.get('alkis', false)) micOff(); badge(); return '🔐 Konuşmacı kilidi kapalı.'; }
      if (/^(ses imzami sil|sesimi unut)$/.test(f)) { S.set('sesImza', null); S.set('kilit', false); S.set('kayitlar', []); return '🗑 Ses imzan silindi.'; }
      if (/^(gurultu durumu|ortam gurultusu|gurultu olc)$/.test(f)) return '🔊 Ortam: ' + noiseText();
      if (/^(eller serbest durumu|eller serbest mod|always on durumu|hands free durumu|eller serbest)$/.test(f)) return status();
      if (/^(eller serbest olcumu|eller serbest istatistik)$/.test(f)) return metrics();
      if (/^(eller serbest testi|alkis testi)$/.test(f)) return later(async () => (await selfTest()).text, '🖐 Sınanıyor…');
      if (/^(algilayicilari kapat|mikrofonu ve kamerayi kapat|gizlilik kalkani)$/.test(f)) { allOff(); return '🛡 Alkış dinleme, konuşmacı kilidi ve kamera kapatıldı.'; }
      /* belirsiz video isteği → sor; sıradaki cevap video adı sayılır */
      const bv = S.get('bekleyenVideo', 0);
      if (bv && NOW() - bv < 3 * 60e3 && !vagueVideo(f)) { S.set('bekleyenVideo', 0); const r1 = _lc(t0); if (r1 != null) return r1; if (f.split(/\s+/).length <= 8 && !VERB.test(f) && !/\?$/.test(raw)) return _lc(`YouTube'da ${raw.replace(/[.!]+$/, '')} aç`); return null; }
      const J = /^[^,]{0,30}:/.test(raw) ? [] : segs(raw);
      if (J.length >= 2 && J.length <= 5 && raw.length < 240 && J.every(j => VERB.test(fz(j)))) return later(() => runJobs(J, _lc), `🧵 ${J.length} işi aynı anda başlatıyorum: ${J.map((j, i) => `${i + 1}) ${short(j, 40)}`).join(' · ')}`);
      if (vagueVideo(f)) { S.set('bekleyenVideo', NOW()); return '🎬 Hangi videoyu açayım? Adını söyle (ör. “Tarkan Kuzu Kuzu”).'; }
      const r0 = _lc(t0); if (r0 != null) return r0;
      for (const [re, to] of SYN) if (re.test(f)) return _lc(to);
      return null;
    } catch (e) { return '⚠ ' + e.message; }
  };
  /* açılışta: daha önce açılmış alkış/kilit modu kendiliğinden geri gelir (iPhone: ilk dokunuşta) */
  const resume = () => { if ((S.get('alkis', false) || S.get('kilit', false)) && !st.mic) micOn().catch(e => { st.err = e.message; }); };
  addEventListener('pointerdown', resume, { once: true, capture: true });
  setTimeout(() => { if (!isIOS) resume(); }, 3000);
  window.jarvisElsiz = { ClapDetector, GestureGate, voiceprint, vpSim, synth, runDet, segs, vagueVideo, status, metrics, selfTest, micOn, micOff, activate, doGesture, speakerCheck, enrollStep, ringAudio, st, gs, allOff };
})();
