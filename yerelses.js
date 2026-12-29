'use strict';
/* SATÜRN 52.26 — YEREL TÜRKÇE SES (zerre-tts, Apache-2.0 — © erkinemreta1; mimari tiny-voca © Muhammed Nazeem; ayrıntı: zerre/NOTICE, zerre/LICENSE).
 * Gemini'nin doğal ses KOTASI dolunca Yelda yerine bu ses konuşur: model telefonda/bilgisayarda çalışır (8,5 MB, bir kez indirilir, sonra
 * internetsiz ve kotasız). Ses hiçbir sunucuya gitmez. Kural sestrafik.js'de: kota yokken HİÇBİR yedek ses konuşmaz (doğal Gemini sesi konuşur).
 * Komutlar: “yerel sesi dene”, “yedek ses yerel / yedek ses yelda”, “yerel ses 1 / yerel ses 2”, “yerel ses hızı 1.1”. */
(() => {
  const S = { get: (k, d) => store.get('yerelses.' + k, d ?? null), set: (k, v) => store.set('yerelses.' + k, v) };
  let W = null, ready = false, loading = null, voices = [], seq = 0, cur = null, lastErr = '', progress = 0;
  const actx = () => { try { if (window.AudioHub) { if (!AudioHub.ctx || AudioHub.ctx.state === 'closed') AudioHub.prime?.(); if (AudioHub.ctx) return AudioHub.ctx; } } catch {} return (actx.c ||= new (window.AudioContext || window.webkitAudioContext)()); };

  /* ---------- Türkçe sayı okuma (model rakamları okumaz) ---------- */
  const B = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], O = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  function uc(n) { const y = Math.floor(n / 100), o = Math.floor(n % 100 / 10), b = n % 10; return [y ? (y > 1 ? B[y] + ' ' : '') + 'yüz' : '', O[o], B[b]].filter(Boolean).join(' '); }
  function sayi(n) { n = Math.floor(Math.abs(n)); if (n === 0) return 'sıfır'; const K = [[1e12, 'trilyon'], [1e9, 'milyar'], [1e6, 'milyon'], [1e3, 'bin']]; const out = []; for (const [v, ad] of K) { const q = Math.floor(n / v); if (q) { out.push(v === 1e3 && q === 1 ? 'bin' : uc(q) + ' ' + ad); n %= v; } } if (n) out.push(uc(n)); return out.join(' ').replace(/\s+/g, ' ').trim(); }
  function normalize(t) {
    return String(t || '')
      .replace(/[*_#`>|~]+/g, ' ').replace(/https?:\/\/\S+/g, ' bağlantı ')
      // Noktalı sayıları yalnız açık saat bağlamında saat olarak oku.
      .replace(/(\bsaat\s+)([01]?\d|2[0-3])\.([0-5]\d)(?!\d)/gi, '$1$2:$3')
      .replace(/(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/g, (m, h, d) =>
        sayi(+h) + (+d ? ' ' + (+d < 10 ? 'sıfır ' : '') + sayi(+d) : ''))
      .replace(/%\s?(\d+(?:[.,]\d+)?)/g, (m, x) => 'yüzde ' + x).replace(/(\d+(?:[.,]\d+)?)\s?%/g, (m, x) => 'yüzde ' + x).replace(/(^|[\s(])[-−](\d)/g, '$1eksi $2').replace(/(?<![\d.,])0(\d{3,})/g, (m, r) => 'sıfır ' + r) /* 55.1: “50%”, “-5”, “0530” */
      .replace(/(\d+)[.,](\d+)/g, (m, a, b) => /^\d{3}$/.test(b) && m.includes('.') ? sayi(+(a + b)) : sayi(+a) + ' virgül ' + (/^0/.test(b) ? b.split('').map(c => sayi(+c)).join(' ') : sayi(+b))) /* 55.1: “0,05” sıfır virgül beş okunuyordu */
      .replace(/\d+/g, m => sayi(+m))
      .replace(/₺|\bTL\b/g, ' lira').replace(/\$/g, ' dolar').replace(/€/g, ' avro').replace(/°C?/g, ' derece')
      .replace(/[^\p{L}\s.,!?;:—…'"()-]/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  /* ---------- model ---------- */
  function load() {
    if (ready) return Promise.resolve(true); if (loading) return loading;
    let worker;
    try { worker = new Worker('zerre/worker.js?v=1'); }
    catch (e) { lastErr = 'Ses motoru açılamadı: '+e.message; return Promise.reject(Error(lastErr)); }
    W=worker; progress=0;
    let resolve,reject;
    const start=loading=new Promise((res,rej)=>{resolve=res;reject=rej});
    const fail=message=>{
      if(W!==worker)return;
      clearTimeout(to); lastErr=message||'Ses motoru yanıt vermedi.';
      loading=null; W=null; ready=false;
      try{worker.terminate()}catch{}
      if(cur)cur.fail(lastErr);
      reject(Error(lastErr));
    };
    const to=setTimeout(()=>fail('Model 120 sn içinde yüklenemedi'),120000);
    worker.onmessage=({data})=>{
      if(W!==worker)return;
      if(data.type==='status'){progress=data.progress||progress;return}
      if(data.type==='ready'){clearTimeout(to);ready=true;lastErr='';voices=data.voices||[];resolve(true);return}
      if(data.type==='error'&&!ready)return fail(data.message);
      try{cur?.onMsg?.(data)}catch(e){fail(e.message)}
    };
    worker.onerror=e=>fail(e.message);
    try{worker.postMessage({type:'load'})}catch(e){fail(e.message)}
    return start;
  }
  /* 52.65.2: model inerken bekleyen cümle; bu arada “sus” dendiyse, yeni cümle geldiyse, CANLI açıldıysa ya da 12 sn geçtiyse SONRADAN okunmaz (iki ses üst üste biniyordu) */
  let istek = 0; const canli = () => { try { return !!window.jarvisLive?.active?.(); } catch { return false; } };
  function cancel() { istek++; if (!cur) return; const c = cur; cur = null; c.cancelled = true; clearTimeout(c.timer); c.resolve(false); for (const s of c.srcs) { try { s.stop(); } catch {} } try { c.u?.onend?.({}); } catch {} }
  /* bakım 2026-12-21: CI'da yakalandı (WebKit) — “bi dakika dur” beklemesindeyken bu motorun sıradaki cümleleri çalmaya devam ediyordu. Bekleme varken yeni konuşma başlamaz, sıradaki cümle çalınmaz. */
  const bekliyor = () => { try { const d = store.get('oc.duraklat', null); return !!d && Date.now() - (d.at || 0) < 6 * 3600e3; } catch { return false; } };
  async function speak(text, u = {}) {
    cancel(); if (bekliyor()) { try { u.onend?.({}); } catch {} return false; } const clean = normalize(text); if (!/\p{L}/u.test(clean)) { u.onend?.({}); return true; }
    const no = istek, ti = Date.now(); try{await load()}catch(e){if(no===istek&&!canli()&&!bekliyor())throw e; try{u.onend?.({})}catch{} return false;} if (no !== istek || canli() || bekliyor() || Date.now() - ti > 12000) { try { u.onend?.({}); } catch {} return false; } try { const as = navigator.audioSession; if (as && /^(auto|ambient|transient)/.test(as.type || 'auto')) as.type = 'playback'; /* iPhone sessiz anahtarında Web Audio susmasın */ } catch {} const ctx = actx(); try { if (ctx.state !== 'running') await ctx.resume(); } catch {} if (no !== istek || canli() || bekliyor()) { try { u.onend?.({}); } catch {} return false; } /* 55.5: ses açılırken “dur” dendiyse konuşma */
    const id = ++seq, c = { id, u, srcs: [], t: 0, started: false, cancelled: false };
    cur = c;
    return new Promise((res, rej) => {
      c.resolve=res;
      c.fail=msg=>{
        if(cur!==c)return;
        clearTimeout(c.timer);cur=null;lastErr=msg;
        for(const src of c.srcs){try{src.stop()}catch{}}
        try{u.onerror?.({error:msg})}catch{}
        rej(Error(msg));
      };
      const arm=()=>{clearTimeout(c.timer); c.timer=setTimeout(()=>c.fail('Yerel ses zaman aşımı'),Math.max(45000,45000+1000*(c.t-ctx.currentTime)||0))};
      arm();
      let pending = 0, done = false;
      const finish = () => { if (c.cancelled || cur !== c) return; clearTimeout(c.timer); cur = null; try { u.onend?.({}); } catch {} res(true); };
      c.onMsg = data => {
        if (data.id !== id || c.cancelled) return;
        if (data.type === 'sentence') {
          if (bekliyor() || canli()) { cancel(); return; }
          const buf = ctx.createBuffer(1, data.audio.length, data.sampleRate); buf.getChannelData(0).set(data.audio);
          const s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination);
          const at = Math.max(ctx.currentTime + 0.03, c.t); s.start(at); c.t = at + buf.duration; c.srcs.push(s); pending++; arm();
          if (!c.started) { c.started = true; try { u.onstart?.({}); } catch {} }
          s.onended = () => { pending--; if (done && pending <= 0) finish(); };
        } else if (data.type === 'done') { done = true; if (pending <= 0) finish(); }
        else if (data.type === 'error') c.fail(data.message);
      };
      try{W.postMessage({ type: 'speak', id, text: clean, voice: +S.get('ses', 0) || 0, speed: +S.get('hiz', 1) || 1 });}catch(e){c.fail(e.message)}
    });
  }
  /* sestrafik.js kapısı bunu çağırır: Yelda'nın yerine konuş. Başarısız olursa fallback (Yelda) çağrılır. */
  function speakUtter(u, fallback) { speak(u?.text || '', u).catch(e => { lastErr = e.message; try { note('🔈 Yerel ses çalışmadı (' + e.message + ') — bu cevap telefon sesiyle okunuyor.'); } catch {} fallback?.(); }); }
  const mode = () => S.get('yedek', 'yerel');
  const info = () => `🔈 YEREL TÜRKÇE SES (zerre-tts, Apache-2.0)\n• Durum: ${ready ? 'HAZIR (bu oturumda yüklendi)' : loading ? `indiriliyor %${Math.round(progress * 100)}` : 'henüz indirilmedi (ilk kullanımda ~10 MB iner)'}${lastErr ? ' · son hata: ' + lastErr : ''}\n• Ne zaman konuşur: Gemini'nin doğal sesi herhangi bir nedenle (kota, sunucu, ağ) çalışmadığında\n• Yedek ses: ${mode() === 'yerel' ? 'YEREL (bu ses)' : 'Yelda (telefon sesi)'} · ses ${+S.get('ses', 0) + 1}/${voices.length || 2} · hız ${S.get('hiz', 1)}\nKomutlar: “yerel sesi dene”, “yerel ses 1/2”, “yerel ses hızı 1.1”, “yedek ses yelda / yedek ses yerel”.`;

  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').trim(); let m;
    if (/^(yerel sesi dene|yerel ses dene|yeni sesi dene|yedek sesi dene)$/.test(f)) { setTimeout(async () => { try { const t1 = Date.now(); const spoken=await speak('Merhaba Beyhan. Ben Satürn. Gemini kotası dolduğunda seninle bu sesle konuşacağım. Saat ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) + '.'); if(!spoken)return; bubble('ai', `🔈 Yerel ses çalıştı (${((Date.now() - t1) / 1000).toFixed(1)} sn, ilk seferde indirme dahil). Beğendin mi? Diğer ses için “yerel ses 2”.`); } catch (e) { bubble('ai', '⚠ Yerel ses çalışmadı: ' + e.message); } }, 10); return '🔈 Yerel ses hazırlanıyor (ilk seferde ~10 MB indirilir)…'; }
    if ((m = f.match(/^yerel ses (1|2|bir|iki)$/))) { const v = /1|bir/.test(m[1]) ? 0 : 1; S.set('ses', v); setTimeout(() => speak('Bu benim ' + (v ? 'ikinci' : 'birinci') + ' sesim.').catch(e => bubble('ai', '⚠ ' + e.message)), 10); return `🔈 Yerel ses ${v + 1} seçildi.`; }
    if ((m = f.match(/^yerel ses hizi (\d(?:[.,]\d+)?)$/))) { const h = Math.max(0.6, Math.min(1.6, +m[1].replace(',', '.'))); S.set('hiz', h); return `🔈 Yerel ses hızı ${h}.`; }
    if (/^(yedek ses yelda|yedek sesi yelda yap)$/.test(f)) { S.set('yedek', 'yelda'); return 'Kota dolunca Yelda (telefon sesi) okuyacak.'; }
    if (/^(yedek ses yerel|yedek sesi yerel yap)$/.test(f)) { S.set('yedek', 'yerel'); return 'Kota dolunca yerel Türkçe ses okuyacak.'; }
    if (/^yerel ses onceden hazirlama (kapat|ac)$/.test(f)) { S.set('onceden', /ac$/.test(f)); return 'Yerel sesin önceden hazırlanması ' + (/ac$/.test(f) ? 'AÇIK.' : 'KAPALI (ilk kota anında indirilir).'); }
    if (/^(yerel ses|yerel ses durumu|yedek ses)$/.test(f)) return info();
    return _lc(t0);
  };
  /* ÖNCEDEN HAZIRLIK: kota dolduğu an beklemeden konuşabilsin diye model, uygulama açıldıktan ~25 sn sonra sessizce bir kez indirilir/ısıtılır
     (sonraki açılışlarda önbellekten gelir). Mobil veri / veri tasarrufu açıksa İNDİRMEZ; “yerel ses önceden hazırlama kapat” ile kapatılır. */
  const autoOk = () => { const c = navigator.connection; return S.get('onceden', true) && mode() === 'yerel' && !(c && (c.saveData || /2g/.test(c.effectiveType || ''))); };
  setTimeout(() => { if (autoOk() && document.visibilityState === 'visible') load().then(() => { try { window.jarvisSesTrafik?.LOG?.push({ t: Date.now(), k: 'yerel ses önceden hazırlandı', why: 'kota dolarsa beklemeden konuşur' }); } catch {} }).catch(() => {}); }, 8000);
  window.jarvisYerelSes = { load, speak, speakUtter, cancel, normalize, sayi, mode, info, get ready() { return ready; }, get lastErr() { return lastErr; } };
})();
