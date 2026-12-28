// CI: yayındaki (ya da SATURN_URL) SATÜRN — CANLI dur/bi dakika dur → devam, beklerken yeni soru, söz kesme, bağlantı kesintisi, mikrofonu bırakma. GERÇEK CİHAZ TESTİ DEĞİLDİR (yapay mikrofon + sahte Gemini Live).
// SATÜRN 52.55 — CANLI: “bi dakika dur” (model sözü kesme sayıp durdursa bile) → çalınmamış ses saklanır, modelin “tamam” cevabı çalınmaz;
// “devam et” → AYNI saniyeden çalar (girişten değil), cevap yarım kaldıysa modele “baştan başlamadan devam et” gider. Bağlantı kesintisi göstergesi.
// KLASİK söz kesme: SATÜRN konuşurken insan sesi → ses kesilir, dinleme başlar; algılayıcı “insan değil” derse (hoparlör yankısı) kesmez.
const pw = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
const BR = process.env.BR || 'chromium', DEV = process.env.DEV || '';
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 500))); };
(async () => {
  const b = await pw[BR].launch(BR === 'chromium' ? { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] } : {});
  const ctx = await b.newContext({ ...(DEV ? pw.devices[DEV] : { viewport: { width: 1280, height: 860 } }), ...(BR === 'chromium' ? { permissions: ['microphone'] } : {}), locale: 'tr-TR', timezoneId: 'Europe/Istanbul', serviceWorkers: 'block' });
  await ctx.addInitScript(() => { try { for (const [k, v] of [['set.karsilamaAcilis', '"0"'], ['sade.on', 'false'], ['isimSarti.v1', 'true'], ['gelisim.v1', 'true'], ['gunaydin.oto', 'false'], ['canli.v1', 'true'], ['pilot.max.v1', 'true'], ['oto.v1', 'true'], ['teklif.acik', 'false'], ['odak.isim', 'false']]) localStorage.setItem('jarvisapp.' + k, v); localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); sessionStorage.setItem('jarvis.booted', '1'); } catch {}
    try { const md = navigator.mediaDevices; if (md) { const sahte = async c => { const ac = new (window.AudioContext || window.webkitAudioContext)(); try { await ac.resume(); } catch {} const o = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0.02; const d = ac.createMediaStreamDestination(); o.connect(g).connect(d); o.start(); return d.stream; }; try { Object.defineProperty(MediaDevices.prototype, 'getUserMedia', { configurable: true, writable: true, value: sahte }); } catch {} try { md.getUserMedia = sahte; } catch {} } const pq = navigator.permissions?.query?.bind(navigator.permissions); if (pq) navigator.permissions.query = async q => q?.name === 'microphone' ? { state: 'granted', onchange: null } : pq(q); } catch {} /* CI: gerçek mikrofon yok → yapay akış */
    window.__starts = []; window.__stops = []; window.__ends = [];
    const st = AudioBufferSourceNode.prototype.start, sp = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (when, off) {
      if (this.buffer && this.buffer.sampleRate === 24000) {
        const entry = { m: Math.round(this.buffer.getChannelData(0)[0] * 32768 / 100), off: off || 0, when, duration: this.buffer.duration, clock: this.context.currentTime, t: performance.now(), y: (new Error().stack || '').split('\n').slice(1, 5).map(x => x.trim().replace(/https?:\/\/[^/]+\//, '').slice(0, 70)).join(' < '), pz: !!window.jarvisLive?.duraklatildi?.() };
        window.__starts.push(entry); this.__testStart = entry; window.__audioCtx = this.context;
        this.addEventListener('ended', () => window.__ends.push({ ...entry, endClock: this.context.currentTime }));
      }
      return st.apply(this, arguments);
    };
    AudioBufferSourceNode.prototype.stop = function (when) {
      if (this.__testStart) window.__stops.push({ ...this.__testStart, stopClock: this.context.currentTime, requestedStop: when ?? null });
      return sp.apply(this, arguments);
    };
  });
  await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' }));
  await ctx.route(/open-meteo|binance|frankfurter|usgs|gdelt|coingecko|fonts\.g|huggingface|yahoo|jina|ntfy|er-api|truncgil/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const chunk = m => { const n = 12000, buf = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) buf.writeInt16LE(i === 0 ? m * 100 : Math.round(Math.sin(i / 6) * 6000), i * 2); return JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: buf.toString('base64') } }] } } }); };
  const L = { socks: [], ctxMsgs: [] };
  await ctx.routeWebSocket(/BidiGenerateContent/, ws => { L.socks.push(ws); ws.onMessage(raw => { const m = JSON.parse(raw); if (m.setup) ws.send(JSON.stringify({ setupComplete: {} })); if (m.clientContent) L.ctxMsgs.push(JSON.stringify(m.clientContent)); }); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/Service worker is disabled|sandboxed|Failed to fetch|Load failed|NetworkError|access control/.test(e.message)) errs.push(e.message); });
  await p.goto(URL0 + '?e2e=' + Date.now()); await p.waitForTimeout(5000);
  console.log('PLATFORM', BR, DEV || 'masaüstü', process.platform, '· SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js?v="]')?.src.match(/v=([\d.]+)/)?.[1]));
  await p.evaluate(() => window.jarvisLive.start()); await p.waitForFunction(() => window.jarvisLive.state()?.ready, null, { timeout: 8000 }).catch(() => {});
  console.log('CANLI-DURUM', JSON.stringify(await p.evaluate(() => ({ st: window.jarvisLive.state?.(), act: window.jarvisLive.active?.(), notes: [...document.querySelectorAll('.msg.note')].slice(-3).map(n => n.textContent.slice(0, 120)), socks: 0 }))), 'soket', L.socks.length);
  const ws = () => L.socks.at(-1), S = o => ws().send(JSON.stringify({ serverContent: o }));
  // uzun cevap: 8 parça × 0,5 sn (işaret 1..8), henüz bitmedi (turnComplete yok)
  S({ inputTranscription: { text: 'Satürn kahvenin tarihini anlat' } }); await p.waitForTimeout(150);
  for (let i = 1; i <= 8; i++) ws().send(chunk(i)); S({ outputTranscription: { text: 'Kahve Etiyopya’da keşfedildi, sonra Yemen’e geçti ve' } });
  // Duvar saati değil gerçek Web Audio saati: iPhone emülasyonunda oynatma geç başlayabilir.
  await p.waitForFunction(() => { const x = window.__starts.find(x => x.m === 3); return x && window.__audioCtx?.currentTime >= x.when + 0.12; }, null, { timeout: 15000 });
  // kullanıcı söze girer: sunucu “interrupted” + sözü yazıya döker, model “Tamam” diye cevap başlatır
  S({ interrupted: true }); S({ inputTranscription: { text: 'bi dakika dur' } }); await p.waitForTimeout(100);
  ws().send(chunk(99)); S({ outputTranscription: { text: 'Tamam, bekliyorum.' } }); await p.waitForTimeout(200); S({ turnComplete: true });
  await p.waitForTimeout(800);
  const a = await p.evaluate(() => ({ dd: store.get('oc.duraklat', null), d: window.jarvisSohbet.durum(), p: window.jarvisLive.duraklatildi(), st: window.__starts.slice(), stops: window.__stops.slice() }));
  ok('CANLI “bi dakika dur” → durakladı (kalan ses saklandı), göstergede “Durakladı”', a.p && a.dd?.tur === 'canli' && a.dd.saniye > 0 && a.d?.[0] === 'durakladi', JSON.stringify({ dd: a.dd, d: a.d, p: a.p }));
  ok('modelin “Tamam bekliyorum” sesi çalınmadı', !a.st.some(x => x.m === 99), JSON.stringify(a.st.map(x => x.m)));
  const n0 = a.st.length; await p.waitForTimeout(1500); const n1 = await p.evaluate(() => window.__starts.length);
  ok('duraklarken ses çalınmıyor', n1 === n0, n0 + ' → ' + n1 + ' · yeni: ' + JSON.stringify(await p.evaluate(n => window.__starts.slice(n), n0)));
  // devam et
  S({ inputTranscription: { text: 'devam et' } }); await p.waitForTimeout(100); ws().send(chunk(98)); S({ outputTranscription: { text: 'Peki.' } }); await p.waitForTimeout(150); S({ turnComplete: true });
  await p.waitForFunction(n => { const last = window.__starts.slice(n).find(x => x.m === 8); return last && window.__ends.some(x => x.when === last.when && x.m === last.m); }, n1, {timeout: 20000}).catch(() => {});
  const c = await p.evaluate(() => window.__starts.slice()); const yeni = c.slice(n1);
  const ilk = yeni[0];
  const kesilen = a.stops.filter(x => x.m >= 1 && x.m <= 8 && a.st.some(y => y.m === x.m && y.when === x.when));
  const ilkDur = kesilen.find(x => x.off + Math.max(0, (x.requestedStop ?? x.stopClock) - x.when) < x.duration);
  const beklenenOff = ilkDur ? ilkDur.off + Math.max(0, (ilkDur.requestedStop ?? ilkDur.stopClock) - ilkDur.when) : null;
  console.log('KESME_KANITI', JSON.stringify({ marker: ilkDur?.m, scheduled: ilkDur?.when, stop: ilkDur?.requestedStop ?? ilkDur?.stopClock, expectedOffset: beklenenOff, resumedMarker: ilk?.m, resumedOffset: ilk?.off }));
  ok('“devam et” → kesildiği parça ve gerçek ses saatindeki konum korundu (±50 ms)', ilk && ilkDur && ilk.m === ilkDur.m && ilk.m >= 3 && beklenenOff > 0.01 && Math.abs(ilk.off - beklenenOff) <= 0.05 && Math.abs(a.dd.saniye - (0.5 * (9 - ilk.m) - beklenenOff)) <= 0.05 && yeni.slice(1).every(x => x.off === 0), JSON.stringify({ ilk, ilkDur, beklenenOff }));
  ok('kalan parçalar sırayla sona kadar çalındı; modelin “peki” sesi çalınmadı', yeni.map(x => x.m).join() === Array.from({ length: 9 - ilk?.m }, (_, i) => ilk.m + i).join() && !yeni.some(x => x.m === 98), JSON.stringify(yeni.map(x => x.m)) + ' ' + JSON.stringify(yeni.filter(x => x.m === 0).map(x => x.y)));
  const playback = await p.evaluate(n => {const resumed=window.__starts.slice(n).filter(x=>x.m>=1&&x.m<=8);return resumed.map(x=>({m:x.m,off:x.off,when:x.when,duration:x.duration,ended:window.__ends.find(y=>y.m===x.m&&y.when===x.when)?.endClock,stopped:window.__stops.some(y=>y.m===x.m&&y.when===x.when)}));}, n1);
  console.log('OYNUYOR_KANITI', JSON.stringify(playback));
  ok('devam eden parçaların gerçek ses saati bitişi görüldü, erken durdurulmadı', playback.length > 0 && playback.every(x=>!x.stopped && x.ended >= x.when + x.duration - x.off - 0.05), JSON.stringify(playback));
  await p.waitForTimeout(800);
  ok('cevap yarım kalmıştı → modele “baştan başlamadan devam et” gönderildi', L.ctxMsgs.some(x => /BAŞTAN BAŞLAMA/.test(x) && /Yemen/.test(x)), L.ctxMsgs.slice(-2).join(' | ').slice(0, 300));
  // “dur” = bekletme (iptal değil); beklerken model sesi çalınmaz; beklerken YENİ SORU → eski iptal, yeni cevap çalınır
  for (let i = 30; i <= 37; i++) ws().send(chunk(i)); await p.waitForTimeout(900);
  S({ interrupted: true }); S({ inputTranscription: { text: 'dur' } }); await p.waitForTimeout(100); ws().send(chunk(97)); S({ outputTranscription: { text: 'Tamam.' } }); await p.waitForTimeout(150); S({ turnComplete: true }); await p.waitForTimeout(700);
  const dz = await p.evaluate(() => ({ p: window.jarvisLive.duraklatildi(), dd: store.get('oc.duraklat', null) }));
  ok('CANLI “dur” → bekletme (iptal değil), kalan ses saklandı', dz.p && dz.dd?.tur === 'canli', JSON.stringify(dz));
  const nz = await p.evaluate(() => window.__starts.length); ws().send(chunk(77)); await p.waitForTimeout(1200);
  ok('beklerken modelden kendiliğinden gelen ses çalınmadı', await p.evaluate(n => !window.__starts.slice(n).some(x => x.m === 77), nz));
  /* 57.0: hava sorusu artık gerçek veriyle yerelden cevaplanır (canli-komut-e2e); burada modele kalan bir soru gerekir */
  S({ inputTranscription: { text: 'Satürn yelkenli tekne rüzgâra karşı nasıl gider anlat' } }); await p.waitForTimeout(100); ws().send(chunk(66)); S({ outputTranscription: { text: 'Zikzak çizerek ilerler.' } }); await p.waitForTimeout(1500); S({ turnComplete: true }); await p.waitForTimeout(500);
  const yz = await p.evaluate(n => ({ m: window.__starts.slice(n).map(x => x.m), p: window.jarvisLive.duraklatildi(), dd: store.get('oc.duraklat', null) }), nz);
  ok('beklerken yeni soru → eski yanıt iptal, yeni cevap çalındı', yz.m.includes(66) && !yz.m.some(m => m >= 30 && m <= 37) && !yz.p && !yz.dd, JSON.stringify(yz));
  // bağlantı kesintisi göstergesi
  await p.evaluate(() => { window.__dlog = []; window.__dT = setInterval(() => window.__dlog.push(window.jarvisSohbet.durum()?.[0]), 40); });
  ws().close({ code: 1006, reason: 'ağ' }); await p.waitForTimeout(1500);
  const bk = await p.evaluate(() => { clearInterval(window.__dT); const L = window.__dlog; return L.includes('baglanti') ? ['baglanti', L.join(',')] : [L.join(',')]; });
  ok('bağlantı koptuğunda gösterge “Bağlantı kesildi · yeniden bağlanıyor”', bk?.[0] === 'baglanti', JSON.stringify(bk));
  await p.waitForFunction(() => window.jarvisLive.state()?.ready, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(3200);
  ok('kesintiden sonra yeniden bağlandı, gösterge “Dinliyor · CANLI”', await p.evaluate(() => window.jarvisLive.state()?.ready && window.jarvisSohbet.durum()?.[0] === 'dinliyor'), JSON.stringify(await p.evaluate(() => window.jarvisSohbet.durum())));
  const ses0 = await p.evaluate(() => { window.__liveStreams = []; return (AudioHub.stream?.getAudioTracks?.() || []).map(t => t.readyState); });
  await p.evaluate(() => window.jarvisLive.stop()); await p.waitForTimeout(800);
  const kap = await p.evaluate(() => ({ iz: (AudioHub.stream?.getAudioTracks?.() || []).map(t => t.readyState), stream: !!AudioHub.stream, aktif: window.jarvisLive.active(), durum: window.jarvisSohbet.durum()?.[0] || null }));
  ok('CANLI kapatılınca mikrofon gerçekten bırakıldı, gösterge “dinliyor” değil', !kap.aktif && (!kap.stream || kap.iz.every(x => x === 'ended')) && kap.durum !== 'dinliyor', JSON.stringify({ ses0, kap }));
  // KLASİK söz kesme
  const kl = async insanMi => p.evaluate(async insanMi => {
    window.jarvisVAD = { ready: true, state: { frames: 10, lastSpeechAt: 0, speechMs: 0 }, push() { if (insanMi) this.state.lastSpeechAt = Date.now(); }, reset() {} };
    store.set('sohbet.sozKesme', '1'); window.__micKapali = false;
    if (!window.__tonMic) { window.__tonMic = true; AudioHub.mic = async () => { const ac = new AudioContext(); await ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0.4; const d = ac.createMediaStreamDestination(); o.connect(g).connect(d); o.start(); return d.stream; }; } /* sürekli konuşma benzeri yüksek sinyal */
    const u = new SpeechSynthesisUtterance('Uzun bir cevap okuyorum. '.repeat(30)); u.lang = 'tr-TR'; let bitti = false; u.onend = () => { bitti = true; };
    const ss = window.speechSynthesis; let fakeSpeak = false; if (true) { /* konuşma durumu taklit edilir (gerçek ses motoru CI’da güvenilir başlamıyor) */ fakeSpeak = true; Object.defineProperty(ss, 'speaking', { configurable: true, get: () => !window.__kes }); window.__kes = false; const oc = ss.cancel.bind(ss); ss.cancel = () => { window.__kes = true; oc(); }; } else ss.speak(u);
    const iz = window.__basIz = []; for (const [n, o] of [['kayıt', recorder], ['oturum', voiceSession]]) { if (o.__iz) continue; o.__iz = true; const f0 = o.start; o.start = function () { window.__basIz.push(n + ': ' + (new Error().stack || '').split('\n').slice(0, 6).map(x => x.trim().replace(/https?:\/\/[^/]+\//, '').slice(0, 60)).join(' < ')); return f0.apply(this, arguments); }; } const once = [recorder.active, voiceSession.active, voiceSession.phase];
    const t0 = Date.now(); const dinliyor = () => recorder.active || (voiceSession.active && !voiceSession.oneShot); /* oneShot = sesli okuma, dinleme değil */ while (Date.now() - t0 < 4000 && !dinliyor()) await new Promise(r => setTimeout(r, 100));
    const r = { kesti: dinliyor(), ses: ss.speaking, say: store.get('sohbet.sozKesme.say', 0), once, iz };
    window.__kes = true; try { recorder.stop(); voiceSession.stop(''); } catch {} if (fakeSpeak) delete ss.speaking; return r; }, insanMi);
  const k1 = await kl(false); await p.waitForTimeout(600);
  ok('klasik: SATÜRN konuşurken yankı/insan olmayan ses → söz KESİLMEDİ', !k1.kesti, JSON.stringify(k1));
  const k2 = await kl(true);
  ok('klasik: SATÜRN konuşurken insan sesi → sesini kesti ve dinlemeye geçti', k2.kesti && !k2.ses, JSON.stringify(k2));
  ok('sayfa hatası yok', !errs.length, errs.join(' | '));
  console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await b.close(); process.exit(F ? 1 : 0);
})();
