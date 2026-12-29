'use strict';
/* SATÜRN 52.41 — SİNİRSEL KONUŞMA ALGILAYICI (Silero VAD v5, MIT, açık kaynak, cihazda çalışır, ~1,2 MB)
 * Eski yöntem ses yüksekliğine bakıyordu: vantilatör/klima/müzik “konuşma” sanılıyor, sözün bitişi geç anlaşılıyordu.
 * Silero her 32 ms'de “bu insan konuşması mı?” olasılığı verir → gürültü konuşma sayılmaz, söz biter bitmez (≈0,6 sn) gönderilir.
 * Kayıt (bas-konuş / sürekli sohbet ses kaydı) bunu kullanır; yüklenemezse eski yöntem aynen çalışır.
 * Komutlar: “konuşma algılayıcı durum”, “konuşma algılayıcı kapat / aç”. */
(() => {
  const V = (document.querySelector('script[src*="vad.js"]')?.getAttribute('src') || '').match(/v=([\d.]+)/)?.[1] || '1';
  const S = { get: (k, d) => store.get('vad.' + k, d ?? null), set: (k, v) => store.set('vad.' + k, v) };
  let w = null, ready = false, err = '', seq = 0, turnReady = false, turnErr = '', tid = 0; const turnCbs = new Map();
  const st = { speechMs: 0, lastSpeechAt: 0, prob: 0, frames: 0 };
  let guard=null;
  function disarm(){ if(guard!==null)clearTimeout(guard);guard=null; }
  function load() {
    if (w || !S.get('acik', true) || typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') return;
    try {
      err='';
      const worker = w = new Worker('vad/worker.js?v=' + V);
      guard=setTimeout(()=>{
        if(w!==worker||ready)return;
        err='Konuşma modeli zaman aşımına uğradı';resetWorker();
      },20000);
      w.onmessage = ({ data }) => {
        if (w !== worker) return;
        if (data.type === 'ready') { disarm(); ready = true; err = ''; if (S.get('tur', false)) w.postMessage({ type: 'turnLoad' }); }
        else if (data.type === 'error' && !ready) { err = data.message || 'Konuşma modeli yüklenemedi';resetWorker(); }
        else if (data.type === 'p' && data.id === seq) for (const p of data.probs) { st.frames++; st.prob = p; if (p > 0.5) { st.speechMs += 32; st.lastSpeechAt = Date.now(); } else if (p < 0.35 && st.speechMs < 150) st.speechMs = Math.max(0, st.speechMs - 16); }
        else if (data.type === 'test') api._test?.(data);
        else if (data.type === 'turnReady') turnReady = true;
        else if (data.type === 'turnP') { const cb = turnCbs.get(data.id); turnCbs.delete(data.id); cb?.(data.p); }
        else if (data.type === 'error' && ready) turnErr = data.message;
      };
      w.onerror = e => { if (w !== worker) return; err = e.message || 'işçi hatası'; resetWorker(); };
      w.postMessage({ type: 'load', v: V });
    } catch (e) { err = e.message; resetWorker(); }
  }
  function resetWorker() {
    disarm();
    try { w?.terminate(); } catch {}
    w=null; ready=false; turnReady=false; turnErr=''; seq++;
    Object.assign(st,{speechMs:0,lastSpeechAt:0,prob:0,frames:0});
    for(const cb of turnCbs.values()) cb(null);
    turnCbs.clear();
  }
  const api = {
    get ready() { return ready && S.get('acik', true); },
    get err() { return err; },
    reset() { seq++; Object.assign(st, { speechMs: 0, lastSpeechAt: 0, prob: 0, frames: 0 }); w?.postMessage({ type: 'reset' }); },
    push(f, rate) { if (api.ready && w) w.postMessage({ type: 'audio', f, rate, id: seq }); },
    state: st,
    test: () => new Promise(res => { if (!ready) return res(null); api._test = d => res(d); w.postMessage({ type: 'test' }); setTimeout(() => res(null), 5000); }),
    load,
    get turnReady() { return api.ready && turnReady && S.get('tur', false); },
    /* 16 kHz ses (son ≤8 sn) → söz bitti olasılığı (0–1); hazır değilse null */
    turn: a16 => new Promise(res => { if (!api.turnReady || !w) return res(null); const id = ++tid; turnCbs.set(id, res); w.postMessage({ type: 'turn', a: a16, id }); setTimeout(() => { if (turnCbs.delete(id)) res(null); }, 1500); })
  };
  window.jarvisVAD = api;
  window.addEventListener?.('pagehide',event=>{if(!event.persisted)resetWorker()});

  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
    if (/^(konusma algilayici|vad) (durum|durumu)$/.test(f)) return `🎙 Sinirsel konuşma algılayıcı (Silero VAD v5, açık kaynak): ${!S.get('acik', true) ? 'KAPALI' : ready ? 'HAZIR' + (!S.get('tur',false) ? '; akıllı söz sonu kapalı' : turnReady ? '; akıllı söz sonu (Smart Turn, Türkçe) AÇIK: cümle bitince hemen, yarım kalınca bekler' : turnErr ? '; akıllı söz sonu yüklenemedi' : '; akıllı söz sonu yükleniyor') : err ? 'yüklenemedi (' + err + ') — eski yöntem çalışıyor' : w ? 'yükleniyor' : 'açık, mikrofon kullanıldığında hazırlanacak'}.`;
    if (/^(konusma algilayici|vad) (kapat|kapali)$/.test(f)) { S.set('acik', false); resetWorker(); return 'Konuşma algılayıcı kapalı; ses düzeyine bakan eski yöntem kullanılacak.'; }
    if (/^(konusma algilayici|vad) (ac|acik)$/.test(f)) { S.set('acik', true); load(); return 'Konuşma algılayıcı açılıyor.'; }
    if (/^akilli soz sonu (ac|kapat)$/.test(f)) {
      const on=f.endsWith(' ac'); S.set('tur',on);
      resetWorker(); load();
      return on ? (S.get('acik',true) ? 'Akıllı söz sonu modeli için indirme istendi. Durumu konuşma algılayıcı durum komutuyla izle.' : 'Önce konuşma algılayıcıyı aç.') : 'Akıllı söz sonu kapalı.';
    }
    return _lc(t0);
  };
})();
