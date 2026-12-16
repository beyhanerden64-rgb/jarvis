// BAKIM 2026-12-17 — ses zinciri regresyonları (ÖNCE yeniden üretim, sonra düzeltme doğrulaması). SAHTE tanıma/sağlayıcı/mikrofon: gerçek cihaz testi DEĞİLDİR.
const { open, BR } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 500))); };
const UZUN = 'Birinci cümle girişi anlatır ve uzundur. İkinci cümle ortayı anlatır ve o da uzundur. Üçüncü cümle ayrıntıdır. Dördüncü cümle sonuçtur.';
(async () => {
  let gecikme = {}; const yanit = q => /yavaş soru/.test(q) ? 'ESKİ CEVAP: yavaş sorunun cevabı.' : /hızlı soru/.test(q) ? 'YENİ CEVAP: hızlı sorunun cevabı.' : /anlat/.test(q) ? UZUN : 'Tamam.';
  const H = await open({ reply: q => yanit(q), perms: ['microphone'], args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'], extra: { 'set.karsilamaAcilis': '"0"', 'teklif.acik': 'false', 'set.speakOn': '"1"', 'set.talkMode': '"klasik"' },
    setup: async (ctx) => { await ctx.route('https://generativelanguage.googleapis.com/**', async (r, req) => { const b = r.request().postData() || ''; if (/yavaş soru/.test(b) && !/hızlı soru/.test(b.slice(-400))) await new Promise(x => setTimeout(x, 3500)); return r.fallback(); }); } });
  const p = H.p; await p.evaluate(() => { localStorage.setItem('jarvisapp.set.speakOn', JSON.stringify('1')); document.getElementById('speakOn').value = '1'; });
  const meSay = () => p.evaluate(() => document.querySelectorAll('#feed .msg.me').length);

  // 1) ÇİFT GÖNDERİM: Android aynı kesin sonucu iki kez yollar
  await p.evaluate(() => { voiceSession.start(); }); await p.waitForTimeout(400);
  const m0 = await meSay(), a0 = H.asked.length;
  await p.evaluate(() => { const r = [...window.__recs].reverse().find(x => x.on); if (!r) return; r.continuous = true; const ev = t => ({ resultIndex: 0, results: [Object.assign([{ transcript: t, confidence: 0.9 }], { isFinal: true })] }); r.onresult?.(ev('saat kaç')); setTimeout(() => r.onresult?.(ev('saat kaç')), 250); });
  await p.waitForTimeout(3500);
  const m1 = await meSay();
  ok('aynı söz iki kez gelirse komut BİR kez işlenir', m1 - m0 === 1, `me balonu +${m1 - m0}, yz isteği +${H.asked.length - a0}`);
  await p.evaluate(() => { try { voiceSession.stop(''); } catch {} }); await p.waitForTimeout(500);

  // 2) ESKİ YANIT SONRADAN GELMEZ: yavaş soru sürerken yeni soru
  const s0 = await p.evaluate(() => (window.__spoken || []).length);
  p.evaluate(() => typedTurn('yavaş soru nedir', true).catch(() => {})); await p.waitForTimeout(600);
  await p.evaluate(() => typedTurn('hızlı soru nedir', true).catch(() => {})); await p.waitForTimeout(5500);
  const st = await p.evaluate(n => ({ ai: [...document.querySelectorAll('#feed .msg.ai')].slice(-4).map(x => x.textContent), sp: (window.__spoken || []).slice(n) }), s0);
  ok('yeni soru gelince eski yanıt sonradan EKRANA ve SESE gelmez', !st.sp.some(t => /ESKİ CEVAP/.test(t)) && !st.ai.some(t => /ESKİ CEVAP/.test(t) && !/durduruldu|tamamlanmadı/.test(t)) && st.ai.some(t => /YENİ CEVAP/.test(t)), JSON.stringify(st).slice(0, 500));

  // 3) “dur” = beklet (sesi kes, yeri sakla) — “sus” = iptal
  p.evaluate(() => typedTurn('kahveyi anlat', true)); await p.waitForFunction(() => (window.__spoken || []).some(t => /İkinci cümle/.test(t)), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const d1 = await p.evaluate(() => localCommand('dur')); const n1 = await p.evaluate(() => window.__spoken.length); await p.waitForTimeout(2500);
  const b1 = await p.evaluate(() => ({ n: window.__spoken.length, sp: window.speechSynthesis.speaking, dd: store.get('oc.duraklat', null) }));
  ok('“dur” → ses hemen kesildi, BEKLEMEDE (yer saklandı)', b1.n === n1 && !b1.sp && b1.dd?.tur === 'konusma' && /Bekliyorum|Durdum/.test(String(d1)), JSON.stringify({ d1, n1, b1 }));
  // beklerken kendiliğinden konuşmaz (öneri motoru / proaktif)
  const ks = await p.evaluate(async () => { localStorage.setItem('jarvisapp.teklif.acik', 'true'); const n = window.__spoken.length; const r = window.jarvisTeklif?.sor?.({ id: 'bakim_deneme', soru: 'Deneme önerisi, uygun mu?', cmd: 'saat kaç', zorla: true }); await new Promise(x => setTimeout(x, 1500)); localStorage.setItem('jarvisapp.teklif.acik', 'false'); const k = document.getElementById('teklif'); const t = !!k; k?.remove(); return { r, kart: t, yeni: window.__spoken.slice(n) }; });
  ok('beklemedeyken SATÜRN kendiliğinden konuşmuyor/soru sormuyor', !ks.yeni.length && !ks.kart, JSON.stringify(ks));
  const d2 = await p.evaluate(() => typedTurn('devam et', false)); await p.waitForTimeout(2500);
  const yeni = await p.evaluate(n => window.__spoken.slice(n), n1);
  ok('“devam et” → baştan değil, kesilen cümleden', yeni.length && /İkinci cümle/.test(yeni[0]) && !yeni.some(t => /Birinci cümle/.test(t)), JSON.stringify(yeni));
  await p.waitForTimeout(8000);
  // 4) beklemedeyken YENİ SORU → eski yanıt iptal, yeni soruya cevap; sonra “devam et” eskiyi getirmez
  p.evaluate(() => typedTurn('kahveyi anlat', true)); await p.waitForFunction(n => window.__spoken.length > n + 1, await p.evaluate(() => window.__spoken.length), { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  await p.evaluate(() => localCommand('bi dakika')); await p.waitForTimeout(500);
  const n3 = await p.evaluate(() => window.__spoken.length);
  await p.evaluate(() => typedTurn('hızlı soru nedir', true)); await p.waitForTimeout(3000);
  const s3 = await p.evaluate(n => ({ sp: window.__spoken.slice(n), dd: store.get('oc.duraklat', null) }), n3);
  ok('beklemedeyken yeni soru → eski yanıt iptal, yeni cevap okundu', s3.sp.some(t => /YENİ CEVAP/.test(t)) && !s3.sp.some(t => /Birinci|İkinci|Üçüncü cümle/.test(t)) && !s3.dd, JSON.stringify(s3));
  const n4 = await p.evaluate(() => window.__spoken.length); await p.evaluate(() => typedTurn('devam et', false)); await p.waitForTimeout(2500);
  const s4 = await p.evaluate(n => window.__spoken.slice(n), n4);
  ok('iptal edilen eski yanıt “devam et” ile geri gelmez', !s4.some(t => /cümle/.test(t)), JSON.stringify(s4));

  // 5) mikrofonu gerçekten bırakma
  const mb = await p.evaluate(async () => { const streams = []; const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async c => { const s = await g(c); streams.push(s); return s; }; window.__streams = streams;
    try { AudioHub.releaseMic(); } catch {} window.__micKapali = false; localStorage.setItem('jarvisapp.set.micMode', JSON.stringify('record')); recorder.start(); await new Promise(r => setTimeout(r, 1200)); const acikken = streams.flatMap(s => s.getAudioTracks()).map(t => t.readyState); recorder.stop(); try { AudioHub.releaseMic?.(); } catch {} await new Promise(r => setTimeout(r, 600));
    return { acikken, sonra: streams.flatMap(s => s.getAudioTracks()).map(t => t.readyState), durum: window.jarvisSohbet?.durum?.()?.[0] || null }; });
  ok('kayıt bitince mikrofon izi gerçekten kapandı (readyState ended), gösterge “dinliyor” değil', mb.acikken.includes('live') && mb.sonra.every(s => s === 'ended') && mb.durum !== 'dinliyor', JSON.stringify(mb));
  // 6) cihaz çıkarıldı (iz bitti) → dinliyormuş gibi görünmez, döngüye girmez
  const cd = await p.evaluate(async () => { const streams = window.__streams; const n0 = streams.length; recorder.start(); await new Promise(r => setTimeout(r, 1200)); streams.at(-1)?.getAudioTracks().forEach(t => { t.stop(); t.dispatchEvent(new Event('ended')); }); await new Promise(r => setTimeout(r, 2500)); return { aktif: recorder.active, durum: window.jarvisSohbet?.durum?.()?.[0] || null, yeniAcma: streams.length - n0, notlar: [...document.querySelectorAll('.msg.note')].slice(-2).map(n => n.textContent.slice(0, 120)) }; });
  ok('mikrofon cihazı giderse “dinliyor” görünmez, sonsuz yeniden açma yok', !(cd.aktif && cd.durum === 'dinliyor') && cd.yeniAcma <= 2, JSON.stringify(cd));
  try { await p.evaluate(() => recorder.active && recorder.stop()); } catch {}
  // 7) mikrofon izni REDDEDİLDİ → dinliyormuş gibi görünmez, deneme döngüsüne girmez
  const red = await p.evaluate(async () => { try { AudioHub.releaseMic(); } catch {} let n = 0; navigator.mediaDevices.getUserMedia = async () => { n++; throw Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' }); }; if (window.jarvisSohbet) window.jarvisSohbet.izin.mikrofon = 'denied';
    localStorage.setItem('jarvisapp.set.continuous', 'true'); recorder.start(); await new Promise(r => setTimeout(r, 6000)); return { n, aktif: recorder.active, durum: window.jarvisSohbet?.durum?.()?.[0], not: [...document.querySelectorAll('.msg.note')].slice(-2).map(x => x.textContent.slice(0, 100)) }; });
  ok('mikrofon izni reddinde: “izin yok” görünür, kayıt aktif değil, en çok 2 deneme', red.durum === 'izinyok' && !red.aktif && red.n <= 2, JSON.stringify(red));
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  console.log(F ? `${F} HATA` : ' HEPSİ GEÇTİ'); await H.b.close(); process.exit(F ? 1 : 0);
})();
