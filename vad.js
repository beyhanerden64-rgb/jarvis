'use strict';
/* SATÜRN 52.41 — SİNİRSEL KONUŞMA ALGILAYICI (Silero VAD v5, MIT, açık kaynak, cihazda çalışır, ~1,2 MB)
 * Eski yöntem ses yüksekliğine bakıyordu: vantilatör/klima/müzik “konuşma” sanılıyor, sözün bitişi geç anlaşılıyordu.
 * Silero her 32 ms'de “bu insan konuşması mı?” olasılığı verir → gürültü konuşma sayılmaz, söz biter bitmez (≈0,6 sn) gönderilir.
 * Kayıt (bas-konuş / sürekli sohbet ses kaydı) bunu kullanır; yüklenemezse eski yöntem aynen çalışır.
 * Komutlar: “konuşma algılayıcı durum”, “konuşma algılayıcı kapat / aç”. */
(() => {
  const V = (document.querySelector('script[src*="vad.js"]')?.getAttribute('src') || '').match(/v=([\d.]+)/)?.[1] || '1';
  const S = { get: (k, d) => store.get('vad.' + k, null) ?? d, set: (k, v) => store.set('vad.' + k, v) };
  let w = null, ready = false, err = '', seq = 0;
  const st = { speechMs: 0, lastSpeechAt: 0, prob: 0, frames: 0 };
  function load() {
    if (w || !S.get('acik', true) || typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') return;
    try {
      w = new Worker('vad/worker.js?v=' + V);
      w.onmessage = ({ data }) => {
        if (data.type === 'ready') { ready = true; err = ''; }
        else if (data.type === 'error') { err = data.message; if (!ready) { try { w.terminate(); } catch {} w = null; } }
        else if (data.type === 'p' && data.id === seq) for (const p of data.probs) { st.frames++; st.prob = p; if (p > 0.5) { st.speechMs += 32; st.lastSpeechAt = Date.now(); } else if (p < 0.35 && st.speechMs < 150) st.speechMs = Math.max(0, st.speechMs - 16); }
        else if (data.type === 'test') api._test?.(data);
      };
      w.onerror = e => { err = e.message || 'işçi hatası'; ready = false; w = null; };
      w.postMessage({ type: 'load', v: V });
    } catch (e) { err = e.message; w = null; }
  }
  const api = {
    get ready() { return ready && S.get('acik', true); },
    get err() { return err; },
    reset() { seq++; Object.assign(st, { speechMs: 0, lastSpeechAt: 0, prob: 0, frames: 0 }); w?.postMessage({ type: 'reset' }); },
    push(f, rate) { if (ready) w.postMessage({ type: 'audio', f, rate, id: seq }); },
    state: st,
    test: () => new Promise(res => { if (!ready) return res(null); api._test = d => res(d); w.postMessage({ type: 'test' }); setTimeout(() => res(null), 5000); }),
    load
  };
  window.jarvisVAD = api;
  setTimeout(load, 2500);

  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
    if (/^(konusma algilayici|vad) (durum|durumu)$/.test(f)) return `🎙 Sinirsel konuşma algılayıcı (Silero VAD v5, açık kaynak): ${!S.get('acik', true) ? 'KAPALI' : ready ? 'HAZIR — gürültüyü konuşma saymaz, söz bitince ≈0,6 sn’de gönderir' : err ? 'yüklenemedi (' + err + ') — eski yöntem çalışıyor' : 'yükleniyor'}.`;
    if (/^(konusma algilayici|vad) (kapat|kapali)$/.test(f)) { S.set('acik', false); return 'Konuşma algılayıcı kapalı; ses düzeyine bakan eski yöntem kullanılacak.'; }
    if (/^(konusma algilayici|vad) (ac|acik)$/.test(f)) { S.set('acik', true); load(); return 'Konuşma algılayıcı açılıyor.'; }
    return _lc(t0);
  };
})();
