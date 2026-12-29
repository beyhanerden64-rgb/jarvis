'use strict';
/* SES MERKEZİ (AudioHub) — SATÜRN'ün tek ses motoru.
 * iPhone/Safari kuralı: ses sistemi (AudioContext) yalnız dokunuş ANINDA başlatılabilir; bir "await"ten sonra
 * oluşturulursa askıda kalır ve mikrofon açık görünse de hiç ses gelmez. Bu yüzden:
 *  - her dokunuşta (yakalama aşamasında, her şeyden önce) tek bir AudioContext oluşturulur/uyandırılır,
 *  - mikrofon akışı oturum boyunca bir kez alınır ve kayıt + CANLI mod aynı bağlamı kullanır,
 *  - ses verisi doğrudan PCM olarak toplanır (MediaRecorder/kodek belirsizliği yok) ve WAV'a çevrilir. */
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  const hub = {
    ctx: null, stream: null, lastError: '', primedAt: 0,
    get running() { return this.ctx?.state === 'running'; },
    prime() { // dokunuş içinde çağrılmalı (eşzamanlı)
      if (!AC) return;
      try {
        if (!this.ctx || this.ctx.state === 'closed') { try { this.ctx = new AC({ latencyHint: 'interactive' }); } catch { this.ctx = new AC(); } }
        if (this.ctx.state !== 'running') this.ctx.resume?.().catch(() => {});
        if (Date.now() - this.primedAt > 1000) { // iOS: 1 örneklik sessiz ses → ses yolu gerçekten açılır
          const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination); s.start(0);
          this.primedAt = Date.now();
        }
      } catch (e) { this.lastError = e.message; }
    },
    yenile() { const c = this.ctx; this.ctx = null; this.primedAt = 0; try { c?.close?.().catch(() => {}); } catch {} if (this.stream?.getAudioTracks().some(t => t.muted || t.readyState !== 'live')) { try { this.stream.getTracks().forEach(t => t.stop()); } catch {} this.stream = null; } this.prime(); },
    /* 55.3: izin verilmiş olsa da getUserMedia hiç dönmeyebiliyor (Windows Chrome'da ölçüldü) → “Mikrofon açılıyor…”da sonsuza dek kilitlenmesin.
     * İzin sorusu ekrandayken kullanıcıya 60 sn tanınır. İstek ÖNCE yapılır (iPhone dokunuş kuralı), izin durumu sonra sorulur. Geç gelen akış kapatılır. */
    iste(c) {
      return new Promise((res, rej) => {
        let bitti = false, zt, seconds = 60; const son = f => x => { if (bitti) return false; bitti = true; clearTimeout(zt); f(x); return true; };
        const birak = son(() => rej(Object.assign(Error('zaman aşımı'), { name: 'ZamanAsimi', seconds })));
        zt = setTimeout(birak, 60000);
        try { navigator.mediaDevices.getUserMedia(c).then(s => { if (!son(res)(s)) s.getTracks().forEach(t => t.stop()); }, son(rej)); } catch(e) { son(rej)(e); return; }
        Promise.resolve().then(() => navigator.permissions.query({ name: 'microphone' })).then(p => { if (!bitti && p?.state === 'granted') { clearTimeout(zt); seconds = 8; zt = setTimeout(birak, 8000); } }).catch(() => {});
      });
    },
    async mic() {
      if (this.stream?.getAudioTracks().some(t => t.readyState === 'live')) return this.stream;
      if (!navigator.mediaDevices?.getUserMedia) throw Error('Bu tarayıcı mikrofona izin vermiyor (Safari/Chrome kullan).');
      if (this.opening) return this.opening;
      const ticket = this.ticket = {};
      const operation = this.acquire(ticket);
      this.opening = operation;
      try { return await operation; } finally { if (this.ticket === ticket) this.opening = null; }
    },
    async acquire(ticket) {
      this.session('play-and-record');
      let stream;
      try { stream = await this.iste({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
      catch (e) {
        if(this.ticket !== ticket) throw new DOMException('Mikrofon isteği iptal edildi.', 'AbortError');
        this.toSpeaker();
        this.lastError = e.name; window.jarvisSorun?.yaz('mikrofon açılmadı', e.name); throw Error(e.name === 'ZamanAsimi' ? 'Mikrofon ' + e.seconds + ' saniyede cevap vermedi. Fazla SATÜRN sekmelerini ve mikrofonu kullanan programları kapat; düzelmezse Chrome’u tamamen kapatıp aç. O zamana kadar yazarak sorabilirsin.' : e.name === 'NotAllowedError' ? 'Mikrofon izni verilmedi. iPhone: Ayarlar → Safari → Mikrofon → İzin Ver (ana ekrandaki uygulamada ilk açılışta sorulur).' : e.name === 'NotFoundError' ? 'Mikrofon bulunamadı.' : 'Mikrofon açılamadı: ' + e.message); }
      if (this.ticket !== ticket) {
        stream.getTracks().forEach(t => t.stop());
        throw new DOMException('Mikrofon isteği iptal edildi.', 'AbortError');
      }
      this.stream = stream;
      stream.getAudioTracks().forEach(t => { t.onended = () => { if (this.stream === stream && !stream.getAudioTracks().some(x=>x.readyState==='live')) { this.stream = null; this.toSpeaker(); } }; });
      this.session('auto'); this.session('play-and-record'); // iPhone: mikrofon açılınca ses yolunu yeniden “dürt” (WebKit 282939)
      return this.stream;
    },
    /* iPhone ses oturumu: mikrofon açıkken iOS sesi “telefon görüşmesi” moduna alır (ahize/kulaklık hoparlörü, yarım ses).
     * Mikrofon kapanınca da bu modda KALIR → SATÜRN’ün cevabı neredeyse duyulmaz. Çözüm (WebKit 236219/282939/295889):
     * kayıttan önce 'play-and-record', kayıt bitince 'playback' → 'auto' ile ses yolunu hoparlöre geri döndür. */
    session(type) { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch {} },
    toSpeaker() { this.session('playback'); this.session('auto'); },
    releaseMic() { this.ticket = null; this.opening = null; try { this.stream?.getTracks().forEach(t => t.stop()); } catch {} this.stream = null; this.toSpeaker(); },
    // PCM yakalama: onFrame(Float32Array, sampleRate) ~85 ms'de bir
    capture(stream, onFrame) {
      this.prime();
      const ctx = this.ctx, src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain();
      mute.gain.value = 0;
      let frames = 0;
      proc.onaudioprocess = e => { frames++; const samples=new Float32Array(e.inputBuffer.getChannelData(0)); try{window.SaturnDesk?.meter(samples,ctx.sampleRate)}catch{} onFrame(samples,ctx.sampleRate); };
      src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
      // İşlemci bağlıyken hazırla. Yerel modeller ses akışının başlamasını bekletmesin.
      for (const engine of [window.jarvisVAD,window.jarvisDenoise]) {
        try { engine?.load?.()?.catch?.(()=>{}); } catch {}
      }
      return { get frames() { return frames; }, stop() { try { proc.onaudioprocess = null; src.disconnect(); proc.disconnect(); mute.disconnect(); } catch {} } };
    },
    // Float32 parçaları → 16 kHz mono 16-bit WAV (Blob)
    wav(chunks, rate, outRate = 16000) {
      const total = chunks.reduce((s, c) => s + c.length, 0), ratio = rate / outRate, n = Math.floor(total / ratio);
      const all = new Float32Array(total); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
      const pcm = new Int16Array(n);
      for (let i = 0; i < n; i++) { // basit ortalama ile örnek azaltma (kenar yumuşatma)
        const a = Math.floor(i * ratio), b = Math.min(total, Math.floor((i + 1) * ratio)); let s = 0; for (let j = a; j < b; j++) s += all[j]; const v = Math.max(-1, Math.min(1, s / Math.max(1, b - a)));
        pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
      }
      const h = new DataView(new ArrayBuffer(44)), w = (p, s) => [...s].forEach((c, i) => h.setUint8(p + i, c.charCodeAt(0)));
      w(0, 'RIFF'); h.setUint32(4, 36 + pcm.byteLength, true); w(8, 'WAVE'); w(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
      h.setUint32(24, outRate, true); h.setUint32(28, outRate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, pcm.byteLength, true);
      return new Blob([h.buffer, pcm.buffer], { type: 'audio/wav' });
    },
    // Float32 → 16 kHz Int16 (CANLI mod akışı için)
    to16k(f, rate) { const ratio = rate / 16000, n = Math.floor(f.length / ratio), out = new Int16Array(n); for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, f[Math.floor(i * ratio)])); out[i] = v < 0 ? v * 0x8000 : v * 0x7fff; } return out; }
  };
  // Her dokunuşta, uygulamanın kendi kodundan ÖNCE (yakalama aşaması) ses sistemini uyandır.
  for (const ev of ['pointerdown', 'touchend', 'keydown', 'click']) addEventListener(ev, () => hub.prime(), { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ['suspended','interrupted'].includes(hub.ctx?.state)) hub.ctx.resume?.().catch(() => {}); });
  window.AudioHub = hub;
})();
