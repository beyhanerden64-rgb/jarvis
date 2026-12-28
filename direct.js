'use strict';
/* GitHub Pages sürümü: sunucu yok. Uygulamanın /api uçları tarayıcıda taklit edilir ve Claude API'ye doğrudan bağlanılır.
 * Claude API anahtarı yalnızca bu cihazın tarayıcısında saklanır; depoda veya kodda anahtar yoktur. */
(() => {
  const getKey = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch { return ''; } };
  const MODELS = { quick: 'claude-haiku-5-5', default: 'claude-sonnet-5-5', complex: 'claude-opus-5-5' };
  const MAX_TOKENS = { quick: 1024, default: 2048, complex: 4096 };
  const json = (status, value) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
  function normalizeMessages(input, image) {
  if (!Array.isArray(input) || !input.length || input.length > 40) throw Object.assign(Error('Sohbet geçmişi geçersiz.'), { status: 400 });
  const out = [];
  let total = 0;
  for (const m of input) {
    if (!m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || !m.content.trim()) continue;
    const content = m.content.slice(0, 20000);
    total += content.length;
    const last = out.at(-1);
    if (last && last.role === m.role) last.content += '\n\n' + content;
    else out.push({ role: m.role, content });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  if (!out.length || out.at(-1).role !== 'user' || total > 150000) throw Object.assign(Error('Sohbet geçmişi geçersiz veya çok uzun.'), { status: 400 });
  if (image) {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'].includes(image.mediaType) || typeof image.data !== 'string' || image.data.length > 7_000_000 || !/^[A-Za-z0-9+/]+=*$/.test(image.data))
      throw Object.assign(Error('Görsel okunamadı.'), { status: 400 });
    const last = out.at(-1);
    last.content = [{ type: image.mediaType === 'application/pdf' ? 'document' : 'image', source: { type: 'base64', media_type: image.mediaType, data: image.data } }, { type: 'text', text: last.content }];
  }
  return out;
}
  function textStream(upstream) {
  const reader = upstream.body.getReader(), dec = new TextDecoder(), enc = new TextEncoder();
  let buffer = '';
  return new ReadableStream({
    async pull(ctrl) {
      try {
        while (true) {
          const { value, done } = await okuSinirli(reader);
          if (done) {
            ctrl.close();
            return;
          }
          buffer += dec.decode(value, { stream: true });
          let at, out = '';
          while ((at = buffer.indexOf('\n')) >= 0) {
            const line = buffer.slice(0, at).trim();
            buffer = buffer.slice(at + 1);
            if (!line.startsWith('data:')) continue;
            let ev;
            try { ev = JSON.parse(line.slice(5)); } catch { continue; }
            if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') out += ev.delta.text;
            else if (ev.type === 'error') out += '\u0000ERR:' + (ev.error?.type === 'overloaded_error' ? 'Claude şu an yoğun; tekrar dene.' : 'Yanıt yarıda kesildi.');
          }
          if (out) {
            ctrl.enqueue(enc.encode(out));
            return;
          }
        }
      } catch {
        ctrl.enqueue(enc.encode('\u0000ERR:Bağlantı kesildi.'));
        ctrl.close();
      }
    },
    cancel() { return reader.cancel().catch(() => {}); }
  });
}
  // Claude keys start with sk-ant-. Google keys come in several formats (AIza…, AQ.…), so anything else that looks like a key is Gemini.
  const provider = () => { const k = getKey(); return /^sk-ant-[\w-]{20,}$/.test(k) ? 'claude' : /^[\w.\-]{30,200}$/.test(k) ? 'gemini' : null; };
  // Gemini free tier. Model names change between releases: try in order, remember the one that answers.
  // Lite first: fastest answers for a voice assistant and the most generous free quota.
  // Model listesi (25.11.2026, Beyhan'ın anahtarıyla canlı denendi): 2.5 ailesi kapandı (404), pro modeller ücretsiz değil (429),
  // flash modelleri yoğunlukta 503 verebiliyor. Bu yüzden: çalışan modeller öne, kapananlar kalıcı olarak atlanır, yeni modeller günde bir keşfedilir.
  const GONE = () => { try { return new Set(JSON.parse(localStorage.getItem('jarvisapp.goneModels') || '[]')); } catch { return new Set(); } };
  const markGone = m => { const g = GONE(); g.add(m); localStorage.setItem('jarvisapp.goneModels', JSON.stringify([...g].slice(-60))); };
  const BASE_MODELS = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3-flash-preview', 'gemini-flash-latest', 'gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemma-4-26b-a4b-it', 'gemma-4-31b-it'];
  const discovered = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.foundModels') || '[]'); } catch { return []; } };
  async function discover() {
    try {
      if (Date.now() - Number(localStorage.getItem('jarvisapp.foundAt') || 0) < 86400000 || provider() !== 'gemini') return;
      const source=getKey();
      const res=await fetch(GEMINI.slice(0,-1)+'?pageSize=1000',{headers:{'x-goog-api-key':source}});
      if(!res.ok)return;
      const d=await res.json();
      if(!d.models?.length || source!==getKey())return;
      const names = (d.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''))
        .filter(n => /^(gemini-[\d.]+-flash(-lite)?(-preview)?|gemini-flash(-lite)?-latest|gemma-\d)/.test(n) && !/tts|image|live|audio|embed|exp|banana|omni|lyria/.test(n));
      localStorage.setItem('jarvisapp.foundModels', JSON.stringify(names)); localStorage.setItem('jarvisapp.foundAt', String(Date.now()));
      const g = GONE(); for (const m of names) g.delete(m); localStorage.setItem('jarvisapp.goneModels', JSON.stringify([...g]));
    } catch {}
  }
  setTimeout(discover, 4000);
  const alive = list => { const g = GONE(); const extra = discovered().filter(m => !list.includes(m)); return [...list, ...extra].filter(m => !g.has(m)); };
  const GEMINI_MODELS = BASE_MODELS;
  /* 52.37 daha akıllı beyin: karmaşık işler önce Gemini 4 Argon (en güçlü akıl yürütme, 1M bağlam), olağan sohbet önce 3.8 Flash (akıllı + hızlı);
     yalnız “quick” (kısa komut) en hızlı lite modelle. Argon bu anahtarda yoksa/kapalıysa 404'te kalıcı atlanır, kota/yoğunlukta sıradaki modele geçilir. */
  const SMART = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.7-flash', 'gemini-3-flash-preview'];
  window.jarvisGeminiModels = tier => alive(tier === 'complex' ? ['gemini-4-argon', ...SMART, ...BASE_MODELS] : tier === 'quick' ? BASE_MODELS : [...SMART, ...BASE_MODELS]).filter((m, i, a) => a.indexOf(m) === i);
  const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models/';
  // Automatic model choice: quick/default questions → fastest lite model; complex ones (analysis, planning, maths) → stronger flash model first.
  // Model tercihi yalnız bu oturumdaki karmaşık işler içindir. Anahtar değişince seçim geçersizdir.
  const secim = document.getElementById('akilTercih'), tara = document.getElementById('akilTara'), bilgi = document.getElementById('akilBilgi');
  let oturumAnahtar = '', secenekler = [];
  const tercih = () => provider()==='gemini' && oturumAnahtar===getKey() && secenekler.includes(secim?.value) ? secim.value : '';
  const sifirla = () => {
    oturumAnahtar=''; secenekler=[];
    if(secim){secim.replaceChildren(new Option('Otomatik · mevcut sıra',''));secim.disabled=true;}
  };
  if(tara && secim && bilgi) {
    tara.onclick=async()=>{
      sifirla();
      if(provider()!=='gemini') {bilgi.textContent='Gemini bağlantısı etkin değil. Mevcut sağlayıcı korunuyor.';return;}
      const anahtar=getKey(),ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);
      tara.disabled=true;bilgi.textContent='Model listesi alınıyor…';
      try {
        const r=await fetch(GEMINI.slice(0,-1)+'?pageSize=1000',{signal:ctl.signal,headers:{'x-goog-api-key':anahtar}});
        if(!r.ok)throw Error('liste');
        const d=await r.json();if(getKey()!==anahtar)throw Error('değişti');
        secenekler=Array.from(new Set((d.models||[])
          .filter(m=>m.supportedGenerationMethods?.includes('generateContent'))
          .map(m=>String(m.name).replace(/^models\//,''))
          .filter(n=>/^gemini-(?:[0-9]+(?:\.[0-9]+)?-)?(?:pro|flash|argon)(?:-lite)?(?:-latest|-preview(?:-[0-9-]+)?|-[0-9]+)?$/.test(n))))
          .sort((a,b)=>Number(/pro|argon/.test(b))-Number(/pro|argon/.test(a))||b.localeCompare(a,'en',{numeric:true}));
        oturumAnahtar=anahtar;
        for(const ad of secenekler)secim.add(new Option(ad,ad));
        secim.disabled=!secenekler.length;
        bilgi.textContent=secenekler.length ? 'Bu oturum için seçebilirsin. Liste, kota veya ücretsiz erişim garantisi vermez. Kullanım ücretli olabilir.' : 'Uygun metin modeli bulunamadı. Otomatik seçim korunuyor.';
      }catch{bilgi.textContent='Liste alınamadı. Otomatik seçim korunuyor.';}
      finally{clearTimeout(t);tara.disabled=false;}
    };
    secim.onchange=()=>{bilgi.textContent=tercih() ? 'Karmaşık sorularda önce '+tercih()+' denenecek. Kullanım ücretli olabilir.' : 'Otomatik sıra etkin.';};
    addEventListener('storage',e=>{if(e.key==='jarvisapp.key'||e.key===null){sifirla();bilgi.textContent='Bağlantı değişti. Listeyi yenile.';}});
  }
  const geminiOrder = tier => {
    if (tier === 'complex') {
      const L=window.jarvisGeminiModels('complex'), sec=tercih(), ok=localStorage.getItem('jarvisapp.geminiModelC');
      if(sec)return [sec,...L.filter(m=>m!==sec)];
      return ok && L.includes(ok) ? [ok,...L.filter(m=>m!==ok)] : L;
    } // son çalışan öne: boşuna yoğun modelleri beklemesin
    if (tier === 'quick') { const Lq = alive(GEMINI_MODELS); return Lq; }
    try { if (!localStorage.getItem('jarvisapp.akilli.v1')) { localStorage.setItem('jarvisapp.akilli.v1', '1'); localStorage.removeItem('jarvisapp.geminiModel'); } } catch {}
    const L = window.jarvisGeminiModels('default'), ok = localStorage.getItem('jarvisapp.geminiModel'); return ok && L.includes(ok) ? [ok, ...L.filter(m => m !== ok)] : L;
  };
  // Akıllı yönlendirici (brain.js) varsa: soğumadaki modelleri atlar, sağlıklı/hızlı olanı öne alır, sonuçları öğrenir.
  const gate = () => window.jarvisModelGate;
  const routed = (list, tier) => { try { return gate()?.order(list, tier) || list; } catch { return list; } };
  const report = (model, status, ms) => { try { gate()?.report(model, status, ms); } catch {} };
  // Optional natural voice: ElevenLabs with the user's own (free-tier) key.
  const setv = k => { try { return JSON.parse(localStorage.getItem('jarvisapp.set.' + k) || '""'); } catch { return ''; } };
  async function eleven(text, signal) {
    const voice = setv('elevenVoice') || 'pNInz6obpgDQGcFmaJgB';
    const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + voice + '?output_format=mp3_44100_64', { method: 'POST', signal, headers: { 'xi-api-key': setv('elevenKey'), 'Content-Type': 'application/json', Accept: 'audio/mpeg' }, body: JSON.stringify({ text: String(text).slice(0, 2500), model_id: 'eleven_flash_v2_5', language_code: 'tr', voice_settings: { stability: 0.45, similarity_boost: 0.8 } }) });
    if (!r.ok) { const quota = r.status === 401 || r.status === 429 || r.status === 402; return json(quota ? 429 : 503, { error: quota ? 'ElevenLabs kotası doldu veya anahtar geçersiz.' : 'Doğal ses alınamadı.', code: quota ? 'speech_quota_exceeded' : 'speech_failed', retryAfter: quota ? 3600 : 60 }); }
    return new Response(await r.blob(), { headers: { 'Content-Type': 'audio/mpeg', 'X-Jarvis-Speech': 'ElevenLabs' } });
  }
  /* 54.4.0 YEREL DOĞAL SES: bilgisayardaki VoiceStudio (OpenAI biçimi POST /v1/audio/speech). Ses: ayarlardaki profil adı/kimliği (boşsa motorun varsayılanı). */
  async function vstudio(text, signal) {
    const base = String(setv('vsUrl') || 'http://localhost:3900/v1').replace(/\/+$/, '');
    let r; try { r = await fetch(base + '/audio/speech', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg', ...(setv('vsKey') ? { Authorization: 'Bearer ' + setv('vsKey') } : {}) }, body: JSON.stringify({ model: setv('vsModel') || 'tts-1', voice: setv('vsVoice') || 'alloy', input: String(text).slice(0, 3000), response_format: 'mp3' }) }); }
    catch { return json(503, { error: 'VoiceStudio’ya ulaşılamadı (bilgisayarda açık mı?).', code: 'speech_failed' }); }
    if (!r.ok) return json(503, { error: 'VoiceStudio ses üretemedi (' + r.status + ').', code: 'speech_failed' });
    return new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('content-type') || 'audio/mpeg', 'X-Jarvis-Speech': 'VoiceStudio' } });
  }
  // Natural voice with the user's own free Gemini key (Gemini TTS). Newer models take voiceConfig.voice + speech_metadata.style;
  // older preview models take prebuiltVoiceConfig.voiceName. The model that works is remembered.
  const TTS_MODELS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts']; // 3.1/2.5 TTS 17 Kasım 2026'da kapandı
  const STYLES = { jarvis: 'lively, fluent, confident and warm male AI assistant; natural conversational Turkish with expressive intonation; brisk, engaging pace, never robotic or monotone', sakin: 'calm, soft and reassuring', enerjik: 'energetic, upbeat and friendly', resmi: 'formal, precise and professional', sicak: 'warm, gentle and caring' };
  const ttsOrder = () => { const ok0 = localStorage.getItem('jarvisapp.ttsModel'); /* kapatılan eski TTS modelini öne alma */ const ok = TTS_MODELS.slice(0, 2).includes(ok0) ? ok0 : ''; return routed(ok ? [ok, ...TTS_MODELS.filter(m => m !== ok)] : TTS_MODELS, 'tts'); };
  const b64bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  function wav(pcm, rate = 24000) { // 16-bit mono PCM → WAV
    const h = new DataView(new ArrayBuffer(44)), w = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); h.setUint32(4, 36 + pcm.length, true); w(8, 'WAVE'); w(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
    h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, pcm.length, true);
    return new Blob([h.buffer, pcm], { type: 'audio/wav' });
  }
  function sesBekle(value) {
    if (!value) return 900;
    const seconds = /^\d+$/.test(value) ? Number(value) : Math.ceil((Date.parse(value) - Date.now()) / 1000);
    return Number.isFinite(seconds) ? Math.max(1, seconds) : 900;
  }
  async function geminiTts(text, voice, signal) {
    const v = /^[A-Z][a-z]+$/.test(voice || '') ? voice : setv('ttsVoice') || 'Charon', style = STYLES[setv('ttsStyle')] || STYLES.jarvis;
    let last = null;
    for (const model of ttsOrder()) {
      const modern = /^gemini-3\.8/.test(model);
      const bodies = modern
        ? [{ contents: [{ role: 'user', parts: [{ text, speech_metadata: { style } }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { voice: v } } } },
           { contents: [{ role: 'user', parts: [{ text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: v } } } } }]
        : [{ contents: [{ role: 'user', parts: [{ text: `Şu metni ${style} bir tonla, doğal Türkçe ile seslendir: ${text}` }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: v } } } } }];
      for (const body of bodies) {
        let r;
        try { r = await fetch(GEMINI + model + ':generateContent', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getKey() }, body: JSON.stringify(body) }); }
        catch (e) { if (signal?.aborted) throw e; last = { status: 503 }; continue; }
        if (r.status === 400) { last = r; continue; }            // request shape not accepted by this model: try the other shape / model
        report(model, r.status, 0);
        if ([403, 404].includes(r.status)) { last = r; break; } // model not available for this key
        if (r.status === 429) {
          const retryAfter = sesBekle(r.headers?.get('Retry-After'));
          ttsBlockedUntil = Math.max(ttsBlockedUntil, Date.now() + retryAfter * 1000);
          return json(429, { error: 'Doğal ses sınırına ulaşıldı.', code: 'speech_quota_exceeded', retryAfter });
        }
        if (!r.ok) { last = r; break; }
        const d = await r.json();
        const part = d.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data);
        if (!part) { last = { status: 502 }; break; }
        localStorage.setItem('jarvisapp.ttsModel', model);
        const mime = part.inlineData.mimeType || '', bytes = b64bytes(part.inlineData.data);
        const blob = /wav/i.test(mime) || (bytes[0] === 0x52 && bytes[1] === 0x49) ? new Blob([bytes], { type: 'audio/wav' }) : wav(bytes, Number((mime.match(/rate=(\d+)/) || [])[1]) || 24000);
        return new Response(blob, { headers: { 'Content-Type': 'audio/wav', 'X-Jarvis-Speech': 'Gemini ' + model.replace('gemini-', ''), 'X-Jarvis-Voice': v } });
      }
    }
    return json(503, { error: 'Doğal ses şu an alınamadı (' + (last?.status || '?') + ').', code: 'speech_failed', retryAfter: 120 });
  }

  // ---- Konuşmayı yazıya çevirme (Gemini): iPhone ana ekran uygulamasında tarayıcı tanıması çalışmadığında ----
  async function toWav16k(bytes) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw Error('ses çözülemedi');
    const ctx = new AC();
    try {
      const buf = await new Promise((res, rej) => { const p = ctx.decodeAudioData(bytes.buffer.slice(0), res, rej); p?.then?.(res, rej); });
      const ch = buf.numberOfChannels, n = buf.length, src = new Float32Array(n);
      for (let c = 0; c < ch; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) src[i] += d[i] / ch; }
      const rate = 16000, ratio = buf.sampleRate / rate, out = new Int16Array(Math.floor(n / ratio));
      for (let i = 0; i < out.length; i++) { const v = Math.max(-1, Math.min(1, src[Math.floor(i * ratio)])); out[i] = v < 0 ? v * 0x8000 : v * 0x7fff; }
      return wav(new Uint8Array(out.buffer), rate);
    } finally { ctx.close?.().catch?.(() => {}); }
  }
  let sttGroqDinlen = 0; const sttModelDinlen = {}; /* model başına ayrı kota */
  /* 57.0 KİŞİSEL SÖZLÜK: sık kullanılan özel adlar (hasta adı GÖNDERİLMEZ). “sözlüğe ekle: …” ile genişler. */
  const sttAdlar = () => { let ek = []; try { ek = JSON.parse(localStorage.getItem('jarvisapp.ses.sozluk') || '[]'); } catch {} return ['Satürn', 'Ayşe', 'Jarvis', 'Beyhan', 'Fizyovita', 'Cizre', 'Şırnak', 'YouTube', 'WhatsApp', 'Instagram', 'Kripto Radar', ...ek].slice(0, 40); };
  const sttSozluk = () => `Satürn, YouTube'u aç. Cizre'de hava nasıl? ${sttAdlar().join(', ')}.`;
  const sttYanki = t => { const n = s => s.toLocaleLowerCase('tr-TR').replace(/[^\p{L} ]/gu, '').trim(); return n(t).split(' ').length > 5 && n(sttSozluk()).includes(n(t)); }; /* sessizlikte istem metninin geri okunması */
  async function geminiStt(options) {
    const body = JSON.parse(options.body || '{}'), raw = b64bytes(body.data || '');
    if (raw.length < 1500) return json(400, { error: 'Ses algılanmadı.' });
    let mime = String(body.mimeType || 'audio/webm').split(';')[0], data = body.data;
    if (!/^audio\/(?:wav|mp3|mpeg|aac|ogg|flac|aiff)$/.test(mime)) { // iPhone: audio/mp4, Chrome: audio/webm → WAV
      try { const w = await toWav16k(raw); data = await blobToB64(w); mime = 'audio/wav'; } catch {}
    }
    const lang = ({ 'ar-SA': 'Arapça', 'en-US': 'İngilizce', 'ku': 'Kürtçe' })[setv('listenLang')] || 'Türkçe';
    /* 52.53 KALICI ÇÖZÜM: yazıya çevirme artık YALNIZ Gemini'ye bağlı değil. Groq Whisper (whisper-large-v3-turbo, ayrı ve bol ücretsiz kota, ~0,3 sn) önce;
     * Gemini kotası dolunca iPhone'da “dinliyor ama anlamıyor / mikrofon gidip geliyor” döngüsü buydu. Groq yoksa ya da hata verirse Gemini aynen denenir. */
    let sttIlk = null; const gk = xKey('groqKey');
    /* 57.0: 28 Ara ölçümü (102 yeni Türkçe söz, 3 koşul): large-v3 her koşulda turbo’dan az hata yaptı → önce o; kotası dolunca turbo */
    for (const sttModel of gk && !(Date.now() < (sttGroqDinlen || 0)) ? ['whisper-large-v3', 'whisper-large-v3-turbo'].filter(m => !(Date.now() < (sttModelDinlen[m] || 0))) : []) {
      const t0 = performance.now();
      try {
        const bin = b64bytes(data), fd = new FormData();
        fd.append('file', new Blob([bin], { type: mime }), 'ses.' + (mime.split('/')[1] || 'wav').replace('mpeg', 'mp3'));
        fd.append('model', sttModel); fd.append('language', ({ 'ar-SA': 'ar', 'en-US': 'en' })[setv('listenLang')] || 'tr'); fd.append('temperature', '0'); fd.append('response_format', 'verbose_json'); if ((setv('listenLang') || 'tr').startsWith('tr')) fd.append('prompt', sttSozluk()); /* 57.0: özel adlar için bağlam */
        const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', signal: options.signal, headers: { Authorization: 'Bearer ' + gk }, body: fd });
        report('groq-whisper', r.status, performance.now() - t0);
        if (r.ok) {
          const d = await r.json(), text = String(d.text || '').trim(), G = d.segments || [], zayif = G.length && (G.reduce((a, x) => a + (x.avg_logprob ?? 0), 0) / G.length < -0.9 || G.every(x => (x.no_speech_prob ?? 0) > 0.7));
          const bos = !text || sttYanki(text) || (typeof JarvisHandsFree !== 'undefined' && JarvisHandsFree.hallucination(text));
          if (!bos && !zayif) return json(200, { text, model: 'groq-whisper' });
          sttIlk = bos ? '' : text; /* 57.0: boş ya da güvensiz sonuç → AYNI kayıt ikinci yöntemle (Gemini) bir kez daha değerlendirilir */
        }
        if (r.ok) break; if (r.status === 401 || r.status === 403) { sttGroqDinlen = Date.now() + 3600e3; break; } sttModelDinlen[sttModel] = Date.now() + 60000;
      } catch (e) { if (options.signal?.aborted) throw e; break; }
    }
    const req = { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: mime, data } }, { text: `Bu ses kaydındaki konuşmayı ${lang} olarak kelimesi kelimesine yazıya dök. Yalnızca söylenen metni yaz; yorum, açıklama, tırnak ekleme. Geçebilecek özel adlar: ${sttAdlar().join(', ')} (yalnız gerçekten söylendiyse yaz). Konuşma yoksa veya anlaşılmıyorsa tek kelime yaz: BOŞ` }] }], generationConfig: { temperature: 0, maxOutputTokens: 400 } };
    let last = null; const sttBas = performance.now();
    for (const model of routed(alive(['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3-flash-preview', 'gemini-flash-latest', 'gemini-3.8-flash', 'gemini-3.5-flash']), 'quick')) {
      const t0 = performance.now(), kalan = 28000 - (t0 - sttBas); if (kalan < 1500) break; /* 55.3.1: yazıya çevirme sonsuza dek beklemesin (model başına 12 sn, toplam 28 sn) */
      const ac = new AbortController(), kes = () => ac.abort(), zt = setTimeout(kes, Math.min(12000, kalan)); options.signal?.addEventListener('abort', kes, { once: true });
      try {
        const r = await fetch(GEMINI + model + ':generateContent', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getKey() }, body: JSON.stringify(req) });
        report(model, r.status, performance.now() - t0);
        if (!r.ok) { last = r.status; continue; }
        const d = await r.json();
        const text = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim().replace(/^["“]|["”]$/g, '');
        if (!text || /^BOŞ\.?$/i.test(text)) return json(200, sttIlk ? { text: sttIlk, model: 'groq-whisper (düşük güven)' } : { text: '', error: 'Konuşma anlaşılamadı, tekrar söyler misin?' });
        return json(200, { text, model });
      } catch (e) { if (options.signal?.aborted) throw e; last = ac.signal.aborted ? 'zaman aşımı' : e.message; } finally { clearTimeout(zt); options.signal?.removeEventListener('abort', kes); }
    }
    if (sttIlk != null) return json(200, sttIlk ? { text: sttIlk, model: 'groq-whisper (düşük güven)' } : { text: '', error: 'Konuşma anlaşılamadı, tekrar söyler misin?' });
    return json(503, { error: 'Ses yazıya çevrilemedi (' + last + ').' });
  }
  const blobToB64 = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(blob); });

  // ---- kısa ifadelerin doğal sesi önbellekte tutulur (aynı “Tamam.”, “Hazırım.” için kota harcanmaz) ----
  const TTS_CACHE = 'jarvis-tts-v1';
  let ttsBlockedUntil = 0; window.jarvisTtsKota = () => ttsBlockedUntil;
  async function cachedTts(text, voice, signal) {
    const key = new Request('https://tts.jarvis/' + encodeURIComponent([voice || setv('ttsVoice') || 'Charon', setv('ttsStyle') || 'jarvis', text.trim()].join('|')));
    const short = text.trim().length <= 160;
    if (short && window.caches) { try { const c = await caches.open(TTS_CACHE); const hit = await c.match(key); if (hit) { const h = new Headers(hit.headers); h.set('X-Jarvis-Speech', (h.get('X-Jarvis-Speech') || 'Gemini') + ' · önbellek'); return new Response(await hit.blob(), { headers: h }); } } catch {} }
    // Yeni bir istek bekleme penceresini ileri taşımaz.
    let r = Date.now() < ttsBlockedUntil
      ? json(429, { error: 'kota', code: 'speech_quota_exceeded', retryAfter: Math.ceil((ttsBlockedUntil - Date.now()) / 1000) })
      : await geminiTts(text, voice, signal);
    if (!r.ok && window.jarvisLiveTts && !signal?.aborted) { // TTS kotası doldu/çalışmadı → canlı ses hattıyla seslendir (ayrı kota)
      try { const o = await window.jarvisLiveTts(text, signal); r = new Response(wav(o.bytes, o.rate), { headers: { 'Content-Type': 'audio/wav', 'X-Jarvis-Speech': 'Gemini canli hat · ' + o.model.replace('gemini-', ''), 'X-Jarvis-Voice': setv('liveVoice') || 'Puck' } }); } catch {}
    }
    if (short && r.ok && window.caches) { try { const c = await caches.open(TTS_CACHE); await c.put(key, r.clone()); const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - 300))) await c.delete(k); } catch {} }
    return r;
  }
  const engine = () => (setv('ttsEngine') === 'voicestudio' ? 'voicestudio' : setv('ttsEngine') === 'eleven' && setv('elevenKey') ? 'eleven' : provider() === 'gemini' ? 'gemini' : setv('elevenKey') ? 'eleven' : null);
  const speechRoute = options => {
    const e = engine();
    if (options.method !== 'POST') return Promise.resolve(json(200, { configured: !!e, naturalReady: !!e, retryAfter: 0, engine: e }));
    const body = JSON.parse(options.body || '{}');
    if (e === 'gemini') return cachedTts(String(body.text || '').slice(0, 3000), body.voice, options.signal);
    if (e === 'eleven') return eleven(body.text, options.signal);
    if (e === 'voicestudio') return vstudio(body.text, options.signal).then(r => r.ok || provider() !== 'gemini' ? r : cachedTts(String(body.text || '').slice(0, 3000), body.voice, options.signal)); /* VoiceStudio kapalıysa Gemini sesine düş */
    return Promise.resolve(json(503, { error: 'Doğal ses ayarlı değil.', code: 'speech_not_configured' }));
  };
  function geminiBody(body) {
    const msgs = normalizeMessages(body.messages, body.image);
    const contents = msgs.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: typeof m.content === 'string' ? [{ text: m.content }] : m.content.map(c => (c.type === 'image' || c.type === 'document' ? { inlineData: { mimeType: c.source.media_type, data: c.source.data } } : { text: c.text }))
    }));
    const tier = ['quick', 'default', 'complex'].includes(body.tier) ? body.tier : 'default';
    const out = { systemInstruction: { parts: [{ text: String(body.system || '').slice(0, 40000) }] }, contents, generationConfig: { maxOutputTokens: Math.min(32000, Number(body.maxTokens) || MAX_TOKENS[tier] * 2) } };
    if (/^gemma/.test(body._model || '')) { // Gemma: sistem talimatı ve araç desteklemez → talimat ilk kullanıcı mesajına eklenir
      delete out.systemInstruction; const first = out.contents.find(c => c.role === 'user'); if (first && body.system) first.parts.unshift({ text: 'TALİMATLAR:\n' + String(body.system).slice(0, 24000) + '\n---\n' });
      return out;
    } // tasarım gibi uzun çıktılar daha fazla isteyebilir
    if (body.search) out.tools = [{ google_search: {} }];
    return out;
  }
  async function gemini(body, signal, pass = 0) {
    let last = null; const busy = [], T0 = body._t0 || performance.now(), agir = body.tier === 'complex' || !!body.search || !!body.think || hasMedia(body); body = { ...body, _t0: T0 };
    const BUTCE = agir ? 45000 : 16000, /* 55.5: olağan soruda 24 → 16 sn */ kalan = () => BUTCE - (performance.now() - T0); /* 52.64: süre bütçesi yeniden denemeler DAHİL tek; önceden her tur 55 sn'yi baştan alıyordu (en kötü ~3 dk) */
    const list = pass ? body._retry : routed(geminiOrder(body.tier), body.tier).filter(m => !(body.search && /^gemma/.test(m)));
    for (const model of list) {
      const t0 = performance.now();
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      // Each model gets 20 s to start answering; a busy model is skipped instead of hanging the app.
      const ac = new AbortController(), stop = () => ac.abort();
      signal?.addEventListener('abort', stop, { once: true });
      if (kalan() < 1500 && last) break; // toplam süre sınırı: kullanıcı sonsuza dek beklemesin
      const timer = setTimeout(stop, Math.max(1500, Math.min(agir ? 22000 : body.tier === 'quick' ? 7000 : 10000, kalan())));
      let r;
      try {
        // DERİN DÜŞÜNME: karmaşık sorularda model cevaptan önce düşünür (Gemini 3: thinkingLevel, 2.5: thinkingBudget); reddederse düşünmesiz tekrar
        const gb = geminiBody({ ...body, _model: model }), deep = (body.tier === 'complex' || body.think) && setv('deepThink') !== '0';
        let thinking = null;
        if (deep && /gemini-3|flash-latest|pro-latest/.test(model) && !/lite/.test(model)) thinking = { thinkingLevel: 'high' };
        else if (deep && /gemini-2\.5-(pro|flash)(?!-lite)/.test(model)) thinking = { thinkingBudget: Number(setv('thinkBudget')) || 8192 };
        /* 54.3.0 HIZ: düşünme düzeyi verilmezse Gemini 3 “high” (derin) düşünür → olağan sohbette ilk kelime saniyelerce gecikiyordu.
         * Derin istenmeyen her istekte düşük düşünme: Gemini 3 → low, 2.5 Flash → 0 bütçe. Model reddederse (400) aşağıdaki yol düşünmesiz tekrar dener. */
        else if (!deep && /gemini-3|gemini-4|flash-latest/.test(model)) thinking = { thinkingLevel: 'low' };
        else if (!deep && /gemini-2\.5-flash(?!-lite)/.test(model)) thinking = { thinkingBudget: 0 };
        if (thinking) gb.generationConfig.thinkingConfig = thinking;
        r = await fetch(GEMINI + model + ':streamGenerateContent?alt=sse', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getKey() }, body: JSON.stringify(gb) });
        if (thinking && r.status === 400) { delete gb.generationConfig.thinkingConfig; thinking = null; r = await fetch(GEMINI + model + ':streamGenerateContent?alt=sse', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getKey() }, body: JSON.stringify(gb) }); }
        window.jarvisLastThinking = !!thinking;
      } catch (e) {
        clearTimeout(timer); signal?.removeEventListener('abort', stop);
        if (signal?.aborted) throw e;
        report(model, 504, performance.now() - t0);
        last = json(503, { error: { message: 'timeout' } });
        continue;
      }
      clearTimeout(timer); signal?.removeEventListener('abort', stop);
      // Missing model, its free quota used up, or the model is overloaded: try the next one.
      if (r.status === 400 && body.search) { body = { ...body, search: false }; return gemini(body, signal); } // model without search tool support
      report(model, r.status, performance.now() - t0);
      if (r.status === 404 && /no longer available|not found/i.test(await r.clone().text())) { markGone(model); last = r; continue; }
      if ([404, 429, 500, 503].includes(r.status) || (r.status === 400 && /model/i.test(await r.clone().text()))) { last = r; if (r.status === 503) busy.push(model); continue; }
      if(body.tier==='complex' && tercih()===model) {
        if(r.ok)bilgi.textContent=model+' yanıt başlığını gönderdi.';
        else if([400,403,404,429,500,503].includes(r.status)) {
          secim.value='';bilgi.textContent=model+' kullanılamadı. Otomatik sıraya geçildi.';
          last=r;continue;
        }
      }
      if (r.ok && tercih()!==model && !/^gemma/.test(model)) localStorage.setItem(body.tier === 'complex' ? 'jarvisapp.geminiModelC' : 'jarvisapp.geminiModel', model);
      if (r.ok) window.jarvisLastModel = model;
      return r;
    }
    // hepsi başarısız: (1) yoğunluk (503) verenleri kısa bir beklemeden sonra bir kez daha dene,
    // (2) Google aramalı istekte arama kotası dolmuş olabilir → aramasız tekrar dene (Gemma dahil tüm modeller)
    if (!pass && busy.length && !signal?.aborted && kalan() > 4000) { await new Promise(r => setTimeout(r, 1500)); const r2 = await gemini({ ...body, _retry: busy }, signal, 1); if (r2?.ok) return r2; last = r2 || last; }
    if (!pass && body.search && !signal?.aborted && kalan() > 3000) { const r3 = await gemini({ ...body, search: false }, signal); if (r3?.ok) return r3; last = r3 || last; }
    return last;
  }
  /* 52.64: akış ortada takılırsa (bağlantı açık ama veri yok) sonsuza dek beklenmez */
  const okuSinirli = (reader, ms = 30000) => { let t; return Promise.race([reader.read(), new Promise((_, no) => { t = setTimeout(() => { try { reader.cancel().catch(() => {}); } catch {} no(Error('akış takıldı')); }, ms); })]).finally(() => clearTimeout(t)); };
  function geminiStream(upstream) {
    const reader = upstream.body.getReader(), dec = new TextDecoder(), enc = new TextEncoder();
    let buffer = '';
    const sources = new Map();
    return new ReadableStream({
      async pull(ctrl) {
        try {
          while (true) {
            const { value, done } = await okuSinirli(reader);
            if (done) {
              if (sources.size) ctrl.enqueue(enc.encode('\u0000SRC:' + JSON.stringify([...sources].map(([url, title]) => ({ url, title })))));
              ctrl.close(); return;
            }
            buffer += dec.decode(value, { stream: true });
            let at, out = '';
            while ((at = buffer.indexOf('\n')) >= 0) {
              const line = buffer.slice(0, at).trim(); buffer = buffer.slice(at + 1);
              if (!line.startsWith('data:')) continue;
              let ev; try { ev = JSON.parse(line.slice(5)); } catch { continue; }
              if (ev.error) out += '\u0000ERR:' + (ev.error.code === 429 ? 'Ücretsiz kota doldu; biraz sonra dene.' : 'Yanıt yarıda kesildi.');
              for (const part of ev.candidates?.[0]?.content?.parts || []) if (typeof part.text === 'string' && !part.thought) out += part.text;
              for (const ch of ev.candidates?.[0]?.groundingMetadata?.groundingChunks || []) if (ch.web?.uri) sources.set(ch.web.uri, ch.web.title || '');
            }
            if (out) { ctrl.enqueue(enc.encode(out)); return; }
          }
        } catch { ctrl.enqueue(enc.encode('\u0000ERR:Bağlantı kesildi.')); ctrl.close(); }
      },
      cancel() { return reader.cancel().catch(() => {}); }
    });
  }
  /* ======================= ÇOKLU MODEL — tek sağlayıcıya bağımlı olmayan beyin =======================
   * Ücretsiz ek sağlayıcılar (anahtarı Beyhan alır, yalnız bu cihazda saklanır, yedeğe/senkrona girmez):
   *   Groq (console.groq.com/keys) — çok hızlı açık modeller: Llama 3.3 70B, GPT-OSS 120B (muhakeme), Qwen3
   *   OpenRouter (openrouter.ai/keys) — “:free” modeller canlı listeden keşfedilir (DeepSeek, Qwen, Llama…)
   * YÖNLENDİRME: görsel/arama/belge → yalnız Gemini · kısa/sesli → en hızlı (Groq) · zor muhakeme → Gemini derin düşünme, sonra GPT-OSS/DeepSeek
   * Bir sağlayıcı kota/arıza verirse sıradakine geçilir; sağlık istatistiği tutulur, son 10 dakikada sürekli hata veren sona alınır.
   * body.alt = true → son cevabı veren sağlayıcıdan FARKLI bir model ailesi (bağımsız denetçi); body.prov → belirli sağlayıcı (ajan çeşitliliği) */
  const xKey = k => { try { return JSON.parse(localStorage.getItem('jarvisapp.set.' + k) || '""') || ''; } catch { return ''; } };
  const PROV = {
    groq: { url: 'https://api.groq.com/openai/v1', key: () => xKey('groqKey'), sysMax: 14000, ad: 'Groq',
      list: tier => tier === 'complex' ? ['openai/gpt-oss-120b', 'qwen/qwen3-32b', 'llama-3.3-70b-versatile'] : tier === 'quick' ? ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'openai/gpt-oss-20b'] : ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'qwen/qwen3-32b'] },
    openrouter: { url: 'https://openrouter.ai/api/v1', key: () => xKey('orKey'), sysMax: 30000, ad: 'OpenRouter',
      list: tier => { const F = orFree(); const pref = tier === 'complex' ? [/deepseek.*r1/, /qwen3.*(235|coder)/, /gpt-oss/, /llama-3\.3-70b/] : tier === 'quick' ? [/llama-3\.3-70b/, /mistral/, /qwen3-(8|14|30)b/, /gemma/] : [/llama-3\.3-70b/, /deepseek.*(chat|v3)/, /qwen3/, /gpt-oss/]; const out = []; pref.forEach(re => F.filter(m => re.test(m) && !out.includes(m)).slice(0, 2).forEach(m => out.push(m))); return out.length ? out.slice(0, 4) : F.slice(0, 3); } },
    /* 54.4.0 YEREL BEYİN: bilgisayardaki FreeLLMAPI (ücretsiz sağlayıcıları tek OpenAI uyumlu adreste toplar, biri dolunca diğerine geçer).
       Masaüstü uygulamasının portu 31415. Yalnız ortak anahtarı girilen cihazda (Ayarlar → Çoklu model) devreye girer; telefonda anahtar yoksa hiç denenmez. Anahtar yalnız localhost'a gider (bagisiklik.js). */
    freellm: { get url() { return String(xKey('freellmUrl') || 'http://localhost:31415/v1').replace(/\/+$/, ''); }, key: () => xKey('freellmKey'), sysMax: 30000, ad: 'FreeLLMAPI (bilgisayar)',
      list: tier => [tier === 'complex' ? 'auto:smart' : tier === 'quick' ? 'auto:fast' : 'auto'] },
    /* 52.48 YEDEK BEYİN (anahtarsız, ücretsiz): Gemini kotası dolunca SATÜRN susmasın diye EN SON denenir. Pollinations (text.pollinations.ai,
       anonim ~15 sn’de 1 istek). Giden metinde TC/IBAN/kart/şifre gizlenir; görsel/arama/belge istekleri buraya hiç gitmez. Kapatmak: “yedek beyni kapat”. */
    pollinations: { url: 'https://text.pollinations.ai', chat: 'https://text.pollinations.ai/openai', key: () => '' /* 22.12.2026: servis artık doğrulama (Turnstile) istiyor, 403 veriyor → aşılmaz, listeden çıkarıldı; her kota dolumunda boşa bekletiyordu */, noAuth: true, redact: true, sysMax: 6000, ad: 'Yedek beyin (Pollinations)',
      list: () => ['openai-fast', 'openai'] },
  };
  function orFree() { try { const c = JSON.parse(localStorage.getItem('jarvisapp.orFree') || 'null'); if (c?.t && Date.now() - c.t < 86400000) return c.ids; } catch {} return ['meta-llama/llama-3.3-70b-instruct:free', 'deepseek/deepseek-r1:free', 'qwen/qwen3-235b-a22b:free']; }
  async function orDiscover() { try { const r = await fetch('https://openrouter.ai/api/v1/models'); if (!r.ok) return; const d = await r.json(); const ids = (d.data || []).map(m => m.id).filter(id => /:free$/.test(id)); if (ids.length) localStorage.setItem('jarvisapp.orFree', JSON.stringify({ t: Date.now(), ids })); } catch {} }
  const PSTAT = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.provStats') || '{}'); } catch { return {}; } };
  function pstat(p, ok, ms, model) { const S = PSTAT(); const x = S[p] ||= { ok: 0, fail: 0, ms: 0, recent: [] }; ok ? x.ok++ : x.fail++; if (ok) x.ms = Math.round(x.ms ? x.ms * 0.8 + ms * 0.2 : ms); x.recent = [...(x.recent || []), { t: Date.now(), ok, model }].slice(-12); localStorage.setItem('jarvisapp.provStats', JSON.stringify(S)); }
  const unhealthy = p => { const r = (PSTAT()[p]?.recent || []).filter(x => Date.now() - x.t < 600000); return r.length >= 3 && r.filter(x => !x.ok).length / r.length >= 0.6; };
  const hasMedia = body => !!body.image || (body.messages || []).some(m => Array.isArray(m.content) && m.content.some(c => c && c.type && c.type !== 'text'));
  function plan(body) {
    const avail = ['gemini', ...Object.keys(PROV).filter(p => PROV[p].key())];
    if (setv('modelRouter') === 'gemini' || hasMedia(body) || body.search || avail.length === 1) return ['gemini'];
    const tier = ['quick', 'default', 'complex'].includes(body.tier) ? body.tier : 'default';
    let order = tier === 'quick' ? ['groq', 'gemini', 'freellm', 'openrouter'] : tier === 'complex' ? ['gemini', 'freellm', 'openrouter', 'groq'] : ['gemini', 'freellm', 'groq', 'openrouter']; /* 54.4.0: yerel FreeLLMAPI Gemini'nin hemen arkasında */
    order = [...order, 'pollinations'].filter(p => avail.includes(p)); /* yedek beyin hep EN SONDA */
    order = [...order.filter(p => !unhealthy(p)), ...order.filter(p => unhealthy(p))]; // son 10 dk sürekli hata verenler sona
    if (body.prov && order.includes(body.prov)) order = [body.prov, ...order.filter(p => p !== body.prov)];
    else if (body.alt && window.jarvisLastProvider) order = [...order.filter(p => p !== window.jarvisLastProvider), ...order.filter(p => p === window.jarvisLastProvider)];
    return order;
  }
  async function openai(p, body, signal) {
    const P = PROV[p], tier = ['quick', 'default', 'complex'].includes(body.tier) ? body.tier : 'default';
    const msgs = normalizeMessages(body.messages, null).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: typeof m.content === 'string' ? m.content : m.content.map(c => c.text || '').join('\n') }));
    const R = t => (P.redact && typeof window.jarvisRedact === 'function' ? window.jarvisRedact(t) : t);
    const messages = [{ role: 'system', content: R(String(body.system || '').slice(0, P.sysMax)) }, ...msgs.map(m => ({ ...m, content: R(m.content) }))];
    let last = null;
    for (const model of P.list(tier).filter(m => !GONE().has(p + ':' + m))) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      const ac = new AbortController(), stop = () => ac.abort(); signal?.addEventListener('abort', stop, { once: true });
      const timer = setTimeout(stop, tier === 'complex' ? 25000 : 8000), t0 = performance.now();
      const req = { model, messages, stream: !P.noAuth, max_tokens: Math.min(8000, Number(body.maxTokens) || MAX_TOKENS[tier] * 2), temperature: 0.6 };
      if (p === 'groq' && /gpt-oss/.test(model)) req.reasoning_effort = tier === 'complex' && setv('deepThink') !== '0' ? 'high' : 'medium';
      if (p === 'groq' && /qwen3|deepseek/.test(model)) req.reasoning_format = 'hidden';
      if (p === 'openrouter') req.reasoning = { exclude: true };
      let r;
      try { r = await fetch(P.chat || P.url + '/chat/completions', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', ...(P.noAuth ? {} : { Authorization: 'Bearer ' + P.key() }), ...(p === 'openrouter' ? { 'HTTP-Referer': location.origin, 'X-Title': 'SATURN' } : {}) }, body: JSON.stringify(req) }); }
      catch (e) { clearTimeout(timer); signal?.removeEventListener('abort', stop); if (signal?.aborted) throw e; pstat(p, false, 0, model); last = json(504, { error: { message: 'timeout' } }); continue; }
      clearTimeout(timer); signal?.removeEventListener('abort', stop);
      if (r.status === 404 || (r.status === 400 && /model/i.test(await r.clone().text()))) { if (!P.noAuth) markGone(p + ':' + model); else pstat(p, false, 0, model); last = r; continue; } /* yedek beynin geçici sunucu hatası modeli kalıcı silmez */
      if (r.status === 401 || r.status === 403) { pstat(p, false, 0, model); if (P.noAuth) { last = json(503, { error: { message: 'Yedek beyin erişimi reddetti (' + r.status + ')' } }); continue; } return r; } /* yedek beynin reddi şifre ekranı açtırmasın */ // anahtar sorunu: bu sağlayıcıyı bırak
      if (!r.ok) { pstat(p, false, 0, model); last = r; continue; } // 413 (bağlam büyük), 429 (kota), 5xx → sıradaki model
      pstat(p, true, performance.now() - t0, model); window.jarvisLastModel = p + ':' + model;
      return r;
    }
    return last;
  }
  function openaiStream(upstream) {
    const ct = upstream.headers?.get?.('content-type') || '';
    if (ct && !/event-stream/.test(ct)) { /* akış desteklemeyen sağlayıcı (yedek beyin) düz JSON/metin döndürebilir */
      const enc = new TextEncoder(); return new ReadableStream({ async start(ctrl) { try { const t = await upstream.text(); let out = t; try { const j = JSON.parse(t); out = j.choices?.[0]?.message?.content ?? j.choices?.[0]?.delta?.content ?? (typeof j === 'string' ? j : ''); } catch {} out = String(out || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/\n+\s*-{3,}\s*\n+[\s\S]*?(Pollinations|Sponsor|🌸)[\s\S]*$/i, '').replace(/\n+[^\n]*🌸[\s\S]*$/, '').trim(); ctrl.enqueue(enc.encode(out || '\u0000ERR:Yedek beyin boş cevap verdi.')); } catch { ctrl.enqueue(enc.encode('\u0000ERR:Bağlantı kesildi.')); } ctrl.close(); } });
    }
    const reader = upstream.body.getReader(), dec = new TextDecoder(), enc = new TextEncoder(); let buffer = '', think = false;
    // <think>…</think> (DeepSeek/Qwen akıl yürütmesi) kullanıcıya sızmasın — etiket parçalara bölünse bile (“<thi” + “nk>”)
    let pend = '';
    const partial = (t, tag) => { for (let k = Math.min(tag.length - 1, t.length); k > 0; k--) if (tag.startsWith(t.slice(-k))) return k; return 0; };
    const strip = c => { let t = pend + c, out = ''; pend = ''; for (;;) { if (think) { const e = t.indexOf('</think>'); if (e < 0) { const k = partial(t, '</think>'); pend = k ? t.slice(-k) : ''; return out; } t = t.slice(e + 8); think = false; } const b = t.indexOf('<think>'); if (b < 0) { const k = partial(t, '<think>'); if (k) { pend = t.slice(-k); t = t.slice(0, -k); } return out + t; } out += t.slice(0, b); t = t.slice(b + 7); think = true; } };
    return new ReadableStream({
      async pull(ctrl) {
        try {
          while (true) {
            const { value, done } = await okuSinirli(reader); if (done) { if (pend && !think) ctrl.enqueue(enc.encode(pend)); pend = ''; ctrl.close(); return; }
            buffer += dec.decode(value, { stream: true }); let at, out = '';
            while ((at = buffer.indexOf('\n')) >= 0) {
              const line = buffer.slice(0, at).trim(); buffer = buffer.slice(at + 1);
              if (!line.startsWith('data:')) continue; const d = line.slice(5).trim(); if (d === '[DONE]') continue;
              let ev; try { ev = JSON.parse(d); } catch { continue; }
              if (ev.error) out += '\u0000ERR:' + (ev.error.code === 429 ? 'Ücretsiz kota doldu; biraz sonra dene.' : 'Yanıt yarıda kesildi.');
              const c = ev.choices?.[0]?.delta?.content; if (typeof c === 'string') out += strip(c);
            }
            if (out) { ctrl.enqueue(enc.encode(out)); return; }
          }
        } catch { ctrl.enqueue(enc.encode('\u0000ERR:Bağlantı kesildi.')); ctrl.close(); }
      },
      cancel() { return reader.cancel().catch(() => {}); }
    });
  }
  async function multiChat(body, signal) {
    const order = plan(body); let last = null;
    if (order.includes('openrouter') && !localStorage.getItem('jarvisapp.orFree')) orDiscover();
    for (const p of order) {
      const t0 = performance.now();
      if (p === 'gemini') { const r = await gemini(body, signal); if (r?.ok) { pstat('gemini', true, performance.now() - t0, window.jarvisLastModel); window.jarvisLastProvider = 'gemini'; window.jarvisLastRoute = order; return { r, kind: 'gemini' }; } pstat('gemini', false, 0); last = { r, kind: 'gemini' }; continue; }
      const r = await openai(p, body, signal);
      if (r?.ok) { window.jarvisLastProvider = p; window.jarvisLastRoute = order; return { r, kind: 'openai' }; }
      last = last || { r, kind: p };
    }
    if (body.search && !body._net && !signal?.aborted && window.jarvisNet) { /* Google araması yanıt vermedi → kendi aramamızı yapıp aramasız modele kaynaklarla sor */
      let ctx = ''; try { const m = [...(body.messages || [])].reverse().find(x => x.role === 'user'), t = typeof m?.content === 'string' ? m.content : (m?.content || []).map(c => c.text || '').join(' '); ctx = await window.jarvisNet.baglam(t.slice(0, 200)); } catch {}
      if (ctx) return multiChat({ ...body, search: false, _net: 1, _t0: 0, _retry: undefined, system: String(body.system || '') + ctx }, signal);
    }
    return last || { r: json(503, { error: { message: 'hiçbir model yanıt vermedi' } }), kind: 'gemini' };
  }
  window.jarvisModels = { plan, PROV, stats: PSTAT, unhealthy, orFree, orDiscover, available: () => ['gemini', ...Object.keys(PROV).filter(p => PROV[p].key())] };
  async function explainGemini(r) {
    let d = {}; try { d = await r.json(); } catch {}
    const m = d?.error?.message || '';
    if (r.status === 400 && /api key/i.test(m) || r.status === 401 || r.status === 403) return json(401, { error: 'Gemini anahtarı geçersiz. aistudio.google.com → Get API key bölümünden kontrol et.' });
    if (r.status === 429) return json(429, { error: 'Ücretsiz Gemini kotası şu an doldu; bir dakika sonra tekrar dene.' });
    if (r.status === 404) return json(502, { error: 'Gemini modeli bulunamadı; uygulamanın güncellenmesi gerekiyor.' });
    if (r.status >= 500) return json(503, { error: 'Gemini şu an çok yoğun; birkaç saniye sonra tekrar dene.' });
    return json(502, { error: 'Gemini yanıt veremedi (' + r.status + ').' });
  }
  const anthropic = (body, signal) => fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal,
    headers: { 'content-type': 'application/json', 'x-api-key': getKey(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify(body)
  });
  async function explain(r, model) {
    let d = {};
    try { d = await r.json(); } catch {}
    const m = d?.error?.message || '';
    if (r.status === 401 || r.status === 403) return json(401, { error: 'Claude API anahtarı geçersiz. console.anthropic.com → API Keys bölümünden kontrol et.' });
    if (/credit|billing/i.test(m)) return json(402, { error: 'Claude hesabında kredi yok. console.anthropic.com → Billing bölümünden kredi yükle.' });
    if (r.status === 429) return json(429, { error: 'Claude kullanım sınırı doldu; biraz sonra dene.' });
    if (r.status === 529) return json(503, { error: 'Claude şu an yoğun; tekrar dene.' });
    if (r.status === 404) return json(502, { error: 'Model bulunamadı: ' + model });
    return json(502, { error: 'Claude yanıt veremedi (' + r.status + ').' });
  }
  window.jarvisDirect = {
    async fetch(path, options = {}) {
      const url = new URL(String(path), location.href);
      const at = url.pathname.indexOf('/api/');
      if (at < 0) return fetch(path, options);
      const route = url.pathname.slice(at);
      if (!provider()) return json(401, { error: 'Geçerli bir anahtar gir: ücretsiz Gemini anahtarı veya Claude anahtarı (sk-ant-…).' });
      if (provider() === 'gemini') {
        if (route === '/api/status') {
          const validate = new Headers(options.headers || {}).get('x-validate');
          if (validate || !sessionStorage.getItem('jarvisapp.ok')) {
            const r = await fetch(GEMINI.replace(/models\/$/, 'models?pageSize=5'), { headers: { 'x-goog-api-key': getKey() } });
            if (!r.ok) return explainGemini(r);
            sessionStorage.setItem('jarvisapp.ok', '1');
          }
          return json(200, { ok: true, brain: true, speech: true, stt: true, sync: false, direct: true, provider: 'gemini' });
        }
        if (route === '/api/speech') return speechRoute(options);
        if (route === '/api/stt') return geminiStt(options);
        if (route === '/api/chat') {
          const { r, kind } = await multiChat(JSON.parse(options.body || '{}'), options.signal);
          if (!r?.ok) return explainGemini(r || json(503, {}));
          return new Response(kind === 'openai' ? openaiStream(r) : geminiStream(r), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        }
      }
      try {
        if (route === '/api/status') {
          const validate = new Headers(options.headers || {}).get('x-validate');
          if (validate || !sessionStorage.getItem('jarvisapp.ok')) {
            const r = await anthropic({ model: MODELS.quick, max_tokens: 1, messages: [{ role: 'user', content: '.' }] });
            if (!r.ok && r.status !== 429 && r.status !== 529) return explain(r, MODELS.quick);
            sessionStorage.setItem('jarvisapp.ok', '1');
          }
          return json(200, { ok: true, brain: true, speech: !!setv('elevenKey'), stt: false, sync: false, direct: true });
        }
        if (route === '/api/chat') {
          const body = JSON.parse(options.body || '{}');
          const tier = ['quick', 'default', 'complex'].includes(body.tier) ? body.tier : 'default';
          const model = MODELS[tier];
          const r = await anthropic({ model, max_tokens: MAX_TOKENS[tier], system: String(body.system || '').slice(0, 40000), messages: normalizeMessages(body.messages, body.image), stream: true }, options.signal);
          if (!r.ok) return explain(r, model);
          return new Response(textStream(r), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        }
        if (route === '/api/speech') return speechRoute(options);
        return json(503, { error: 'Bu özellik GitHub sürümünde yok.' });
      } catch (e) {
        if (e?.name === 'AbortError') throw e;
        return json(e?.status || 502, { error: e?.status ? e.message : 'Claude’a ulaşılamadı. İnternet bağlantını kontrol et.' });
      }
    }
  };
  document.addEventListener('DOMContentLoaded', () => {
    const p = document.querySelector('#gateForm .muted');
    if (p) p.textContent = 'Ücretsiz kullanım: aistudio.google.com → “Get API key” ile aldığın Gemini anahtarını gir. Claude anahtarı (sk-ant-…) da olur ama ücretlidir. Anahtar yalnızca bu cihazda saklanır.';
    const i = document.getElementById('gateKey');
    if (i) { i.placeholder = 'Gemini API anahtarı'; i.setAttribute('aria-label', 'Yapay zekâ anahtarı'); i.autocomplete = 'off'; }
    const out = document.getElementById('logout');
    if (out) out.textContent = 'Bu cihazdan anahtarı sil';
  });
})();
