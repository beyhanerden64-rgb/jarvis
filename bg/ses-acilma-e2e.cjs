// CI (55.3.0): “bir cevap veriyor, bir vermiyor” — 24.12'de Beyhan'ın Windows Chrome'unda ölçüldü: ses tanıma HİÇ BAŞLAMADAN kapanıyor (onstart yok, hata yok, ~1 sn sonra end),
// getUserMedia izin olduğu hâlde hiç yanıt vermiyor, iki SATÜRN sekmesi aynı mikrofon için yarışıyor. SAHTE tanıma/mikrofon.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' · ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300))); };
const hazirla = (p, { olu, gum }) => p.evaluate(({ olu, gum }) => {
  const P = window.SpeechRecognition.prototype, s0 = P.start; window.__kalan = olu; window.__dene = 0;
  P.start = function () { window.__dene++; if (window.__kalan > 0) { window.__kalan--; setTimeout(() => this.onend?.({}), 60); return; } return s0.apply(this, arguments); }; /* başlamadan ölen tanıma */
  const iz = navigator.permissions.query.bind(navigator.permissions); navigator.permissions.query = q => q?.name === 'microphone' ? Promise.resolve({ state: 'granted' }) : iz(q);
  window.__gum = 0; window.__durdu = 0;
  navigator.mediaDevices.getUserMedia = () => { window.__gum++; if (gum === 'asili') return new Promise(z => { window.__gec = () => { const c = new AudioContext(), d = c.createMediaStreamDestination().stream; d.getTracks().forEach(t => { const st = t.stop.bind(t); t.stop = () => { window.__durdu++; st(); }; }); z(d); }; }); const c = new AudioContext(); return Promise.resolve(c.createMediaStreamDestination().stream); };
}, { olu, gum });
const durum = p => p.evaluate(() => ({ faz: phase, yazi: document.body.innerText.match(/Seni dinliyorum|Dinliyorum\. “Satürn”|Mikrofon açılıyor…/)?.[0] || '', ses: voiceSession.active, sfaz: voiceSession.phase, kayit: recorder.active, dene: window.__dene, gum: window.__gum, feed: document.getElementById('feed').textContent.slice(-500), wake: !!wake.rec }));
(async () => {
  { const { b, p } = await open({ extra: { 'set.autoListen': '0', 'set.micMode': 'auto' } }); await p.waitForTimeout(4500); await hazirla(p, { olu: 2, gum: 'iyi' });
    await p.evaluate(() => voiceSession.start()); await p.waitForTimeout(5000); const d = await durum(p); ok('tanıma 2 kez başlamadan ölünce kendiliğinden yeniden dener ve dinler', d.ses && d.sfaz === 'listening' && d.dene === 3, d); await b.close(); }
  { const { b, p } = await open({ extra: { 'set.autoListen': '0', 'set.micMode': 'auto' } }); await p.waitForTimeout(4500); await hazirla(p, { olu: 999, gum: 'iyi' });
    await p.evaluate(() => voiceSession.start()); await p.waitForTimeout(9000); const d = await durum(p); ok('tanıma hiç açılmazsa ses kaydı yoluna geçip dinler', !d.ses && d.kayit && d.dene <= 5, d); await b.close(); }
  { const { b, p } = await open({ extra: { 'set.autoListen': '0', 'set.micMode': 'auto' } }); await p.waitForTimeout(4500); await hazirla(p, { olu: 999, gum: 'asili' });
    await p.evaluate(() => recorder.start()); await p.waitForTimeout(10500); let d = await durum(p); ok('mikrofon asılı kalınca kilitlenmez', !d.kayit && d.faz !== 'starting', d); ok('mikrofon asılı kalınca nedeni yazılır', /cevap vermedi/.test(d.feed), d.feed);
    const t = await p.evaluate(async () => { window.__gec(); await new Promise(z => setTimeout(z, 300)); return window.__durdu; }); ok('geç gelen mikrofon akışı kapatılır', t >= 1, t); await b.close(); }
  { const { b, p } = await open({ extra: { 'set.autoListen': '1', 'set.micMode': 'auto' } }); await p.waitForTimeout(3000); await hazirla(p, { olu: 999, gum: 'iyi' }); await p.evaluate(() => { wake.stop(); wake.nextAt = 0; });
    await p.waitForTimeout(12000); let d = await durum(p); ok('duymuyorken “Dinliyorum” yazmaz', d.dene >= 2 && !/Dinliyorum/.test(d.yazi), d);
    await p.evaluate(() => { window.__kalan = 0; wake.nextAt = 0; }); await p.waitForTimeout(3500); d = await durum(p); ok('tanıma düzelince yeniden “Dinliyorum” yazar', /Dinliyorum\. “Satürn”/.test(d.yazi) && d.wake, d); await b.close(); }
  { const { b, p } = await open({ extra: { 'set.autoListen': '0', 'set.micMode': 'auto' } }); await p.waitForTimeout(4500); await hazirla(p, { olu: 0, gum: 'iyi' }); await p.evaluate(() => voiceSession.start()); await p.waitForTimeout(800);
    const once = await durum(p), ileti = t => p.evaluate(t => { const c = new BroadcastChannel('saturn-dinleme'); c.postMessage({ t, id: 'baska' }); setTimeout(() => c.close(), 200); }, t);
    await ileti('claim'); await p.waitForTimeout(600); const d = await durum(p); ok('başka sekme dinlemeyi alınca bu sekme mikrofonu tamamen bırakır', once.ses && !d.ses && !d.kayit, { once, d });
    await ileti('birak'); await p.waitForTimeout(300); ok('dinleyen sekme kapanınca görünen sekme dinlemeyi geri alır', await p.evaluate(async () => (await jarvisKurtarma.facts()).dinleyen === true)); await b.close(); }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
