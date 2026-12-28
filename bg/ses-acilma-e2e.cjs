// CI (55.3.0): “bir cevap veriyor, bir vermiyor” — 24.12'de Beyhan'ın Windows Chrome'unda ölçüldü: ses tanıma HİÇ BAŞLAMADAN kapanıyor (onstart yok, hata yok, ~1 sn sonra end),
// getUserMedia izin olduğu hâlde hiç yanıt vermiyor, iki SATÜRN sekmesi aynı mikrofon için yarışıyor. SAHTE tanıma/mikrofon.
// Yeni yerel kontroller iki tarayıcı işinde de zorunlu.
for (const test of ['canli-hitap-test.cjs','ses-dogruluk.cjs','belgesel-secim.cjs','istek-test.cjs','yurut-test.cjs','geribildirim-test.cjs','ag-olcum.cjs']) {
  require('node:child_process').execFileSync(process.execPath, [require('node:path').join(__dirname,test)], {cwd: require('node:path').resolve(__dirname,'..'), stdio:'inherit'});
}
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' · ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300))); };
const hazirla = (p, { olu, gum }) => p.evaluate(({ olu, gum }) => {
  const P = window.SpeechRecognition.prototype, s0 = P.start; window.__kalan = olu; window.__dene = 0;
  P.start = function () { window.__dene++; if (window.__hata) { const h = window.__hata; setTimeout(() => { this.onerror?.({ error: h }); this.onend?.({}); }, 60); return; } if (window.__sessiz) return; if (window.__kalan > 0) { window.__kalan--; setTimeout(() => this.onend?.({}), 60); return; } return s0.apply(this, arguments); }; /* başlamadan ölen tanıma */
  const iz = navigator.permissions.query.bind(navigator.permissions); navigator.permissions.query = q => q?.name === 'microphone' ? Promise.resolve({ state: 'granted' }) : iz(q);
  window.__gum = 0; window.__durdu = 0;
  MediaDevices.prototype.getUserMedia = navigator.mediaDevices.getUserMedia = () => { window.__gum++; if (gum === 'asili') return new Promise(z => { window.__gec = () => { const c = new AudioContext(), d = c.createMediaStreamDestination().stream; d.getTracks().forEach(t => { const st = t.stop.bind(t); t.stop = () => { window.__durdu++; st(); }; }); z(d); }; }); const c = new AudioContext(); return Promise.resolve(c.createMediaStreamDestination().stream); };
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
  if (process.env.BR !== 'webkit') /* iPhone'da sürekli uyandırma dinlemesi bilerek kapalı */ { const { b, p } = await open({ extra: { 'set.autoListen': '1', 'set.micMode': 'auto' } }); await p.waitForTimeout(3000); await hazirla(p, { olu: 999, gum: 'iyi' }); await p.evaluate(() => { wake.stop(); wake.nextAt = 0; });
    await p.waitForTimeout(12000); let d = await durum(p); ok('duymuyorken “Dinliyorum” yazmaz', d.dene >= 2 && !/Dinliyorum/.test(d.yazi), d);
    await p.evaluate(() => { window.__kalan = 0; wake.nextAt = 0; }); await p.waitForTimeout(3500); d = await durum(p); ok('tanıma düzelince yeniden “Dinliyorum” yazar', /Dinliyorum\. “Satürn”/.test(d.yazi) && d.wake, d); await b.close(); }
  { const { b, p } = await open({ extra: { 'set.autoListen': '0', 'set.micMode': 'auto' } }); await p.waitForTimeout(4500); await hazirla(p, { olu: 0, gum: 'iyi' }); await p.evaluate(() => voiceSession.start()); await p.waitForTimeout(800);
    const once = await durum(p), ileti = t => p.evaluate(t => { const c = new BroadcastChannel('saturn-dinleme'); c.postMessage({ t, id: 'baska' }); setTimeout(() => c.close(), 200); }, t);
    await ileti('claim'); await p.waitForTimeout(600); const d = await durum(p); ok('başka sekme dinlemeyi alınca bu sekme mikrofonu tamamen bırakır', once.ses && !d.ses && !d.kayit, { once, d });
    await ileti('birak'); await p.waitForTimeout(300); ok('dinleyen sekme kapanınca görünen sekme dinlemeyi geri alır', await p.evaluate(async () => (await jarvisKurtarma.facts()).dinleyen === true)); await b.close(); }
  for (const [ad, h] of [['iPhone konuşma hizmetini reddedince (service-not-allowed) ses kaydına geçer', 'service-not-allowed'], ['tanıma başlamadan kesilirse (aborted) yeniden dener, olmazsa ses kaydına geçer', 'aborted'], ['izin verilmişken “not-allowed” gelirse ses kaydına geçer', 'not-allowed']]) {
    const { b, p } = await open({ extra: { 'set.autoListen': '0', 'set.micMode': 'auto', 'set.continuous': false } }); await p.waitForTimeout(4500); await hazirla(p, { olu: 0, gum: 'iyi' }); await p.evaluate(h => { window.__hata = h; voiceSession.start(); }, h);
    await p.waitForTimeout(6000); let d = await durum(p); ok(ad, d.kayit && !d.ses, d);
    if (h === 'service-not-allowed') { await p.evaluate(() => { recorder.stop(); window.__dene = 0; $('mic').onclick(); }); await p.waitForTimeout(600); d = await durum(p); ok('sonraki dokunuşta bozuk tanıma yeniden denenmez, doğrudan kayıt açılır', d.kayit && d.dene === 0, d); } await b.close(); }
  { const { b, p } = await open({ extra: { 'set.autoListen': '0', 'set.micMode': 'auto' } }); await p.waitForTimeout(4500); await hazirla(p, { olu: 0, gum: 'iyi' }); await p.evaluate(() => { window.__sessiz = true; voiceSession.start(); });
    await p.waitForTimeout(8000); const d = await durum(p); ok('tanıma hiç yanıt vermezse (start/end/hata yok) ses kaydına geçer', d.kayit && !d.ses, d); await b.close(); }
  { const { b, p } = await open({ extra: { 'set.autoListen': '0', 'set.micMode': 'record' } }); await p.waitForTimeout(4500); await hazirla(p, { olu: 0, gum: 'iyi' });
    const r = await p.evaluate(async () => { await recorder.start(); await new Promise(z => setTimeout(z, 500)); const c = AudioHub.ctx; c.resume = () => Promise.resolve(); await c.suspend(); /* iPhone “interrupted”: uyandırma işe yaramıyor */ await new Promise(z => setTimeout(z, 6500)); return { kayit: recorder.active, yeni: AudioHub.ctx !== c, durum: AudioHub.ctx?.state, faz: phase }; });
    ok('ses sistemi kesilince (iPhone interrupted) kayıt kendini onarıp dinlemeye devam eder', r.kayit && r.yeni && r.durum === 'running', r);
    const o = await p.evaluate(async () => { const A = window.AudioContext; AudioHub.capture = () => ({ frames: 0, stop() {} }); recorder.stop(); await recorder.start(); await new Promise(z => setTimeout(z, 13000)); return { kayit: recorder.active, faz: phase }; }); ok('onarım sonuç vermezse sonsuza dek “dinliyor” görünmez', !o.kayit && o.faz === 'idle', o); await b.close(); }
  { const { b, p, ctx } = await open({ extra: { 'set.autoListen': '0' } }); await p.waitForTimeout(4500);
    const r = await p.evaluate(async () => { const f0 = window.fetch; window.fetch = (u, o) => /generateContent/i.test(String(u?.url || u)) ? new Promise((_, no) => o?.signal?.addEventListener('abort', () => no(new DOMException('x', 'AbortError')))) : f0(u, o); const t = performance.now(); const s = await Promise.race([api('/api/stt', { method: 'POST', body: JSON.stringify({ mimeType: 'audio/wav', data: btoa('RIFF' + 'x'.repeat(4000)) }) }).then(r => r.status, e => 'hata ' + e.message), new Promise(z => setTimeout(() => z('TAKILDI'), 40000))]); return { s, ms: Math.round(performance.now() - t) }; });
    ok('yazıya çevirme yanıt vermezse en geç 30 sn’de bırakır', r.s !== 'TAKILDI' && r.ms < 32000, r); await b.close(); }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
