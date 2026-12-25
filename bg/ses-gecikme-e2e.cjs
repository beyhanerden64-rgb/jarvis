// CI (55.4.0): “cevap geç geliyor ya da hiç konuşmuyor” (Beyhan 25.12) — doğal ses KOTASI doluyken yazı → ilk ses süresi ÖLÇÜLÜR.
// Telefon varsayılanı: cihaz sesi “yalnız kotada”. Yedek CANLI ses hattı üç biçimde bozuk: hiç yanıt vermiyor / kota deyip kapanıyor / kurulup ses göndermiyor. SAHTE Gemini + hoparlör.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' · ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 260)); };
const CORS = { 'access-control-allow-origin': '*' };
const kur = async (ws, { tts = 429, yedek = 'yelda', extra = {} } = {}) => {
  const H = await open({ extra: { 'set.voice': 'natural', 'set.deviceFallback': 'kota', 'yeldaKapali.v1': true, 'yeldaKota.v1': true, voice2Migrated: true, voice3Migrated: true, 'yerelses.yedek': yedek, __yeldaKapali: true, 'set.speakOn': '1', 'set.autoListen': '0', ...extra }, setup: async (c, p) => {
    await c.addInitScript(ws => { const W = window.WebSocket; window.__ws = 0;
      window.WebSocket = function (u, x) { if (!/generativelanguage/.test(u)) return new W(u, x); window.__ws++; const o = { readyState: 0, close() { setTimeout(() => o.onclose?.({ code: 1000, reason: '' }), 5); }, send(m) { if (/"setup"/.test(m) && ws === 'sessiz') setTimeout(() => o.onmessage?.({ data: '{"setupComplete":{}}' }), 60); } };
        if (ws === 'kota') setTimeout(() => { o.onopen?.(); setTimeout(() => o.onclose?.({ code: 1011, reason: 'You exceeded your current quota' }), 80); }, 40); else if (ws === 'sessiz') setTimeout(() => o.onopen?.(), 40); return o; };
      window.WebSocket.OPEN = 1;
      const G = window.Worker; window.Worker = function (u, o) { if (!/zerre/.test(String(u))) return new G(u, o); return { postMessage() {}, terminate() {}, addEventListener() {} }; }; /* yerel ses modeli hiç inmiyor */
    }, ws);
    await p.route('https://generativelanguage.googleapis.com/**', async r => { if (!/tts/i.test(r.request().url())) return r.fallback(); global.__tts = (global.__tts || 0) + 1; if (tts === 'asili') return; await r.fulfill({ status: tts, headers: CORS, contentType: 'application/json', body: '{"error":{"message":"RESOURCE_EXHAUSTED"}}' }); });
  }, reply: t => /ikinci/.test(t) ? 'Bu da ikinci cevabım, Beyhan.' : /uzun/.test(t) ? 'Birinci cümle burada bitiyor. İkinci cümle de okunmalı. Üçüncü cümle son sözüm.' : 'Bu birinci cevabım, Beyhan.' });
  await H.p.waitForTimeout(3000); return H; };
const sor = (p, q, bekle = 26000) => p.evaluate(async ([q, bekle]) => { const n0 = window.__spoken.length, f0 = document.querySelectorAll('#feed .msg.ai').length, t0 = performance.now(); let yazi = 0, ses = 0; window.__lastUserMsg = Date.now(); typedTurn(q, true).catch(() => {});
  while (performance.now() - t0 < bekle) { await new Promise(z => setTimeout(z, 40)); if (!yazi && [...document.querySelectorAll('#feed .msg.ai')].slice(f0).some(x => /cevabım|cümle/.test(x.textContent))) yazi = performance.now(); if (window.__spoken.slice(n0).some(x => /cevabım|cümle/.test(x))) { ses = performance.now(); break; } }
  await new Promise(z => setTimeout(z, 2500)); return { yaziMs: Math.round(yazi - t0), sesMs: ses ? Math.round(ses - (yazi || t0)) : null, okunan: window.__spoken.slice(n0).filter(x => x.trim()) }; }, [q, bekle]);
(async () => {
  for (const [ad, ws] of [['yedek hat hiç yanıt vermiyor', 'asili'], ['yedek hat “kota doldu” diyor', 'kota'], ['yedek hat kuruluyor ama ses göndermiyor', 'sessiz']]) {
    const H = await kur(ws); const a = await sor(H.p, 'anlat bakalım birinci konuyu'); ok(ad + ': ilk cevap 4 sn içinde sesli', a.sesMs !== null && a.sesMs < 4000, a);
    const b = await sor(H.p, 'anlat bakalım ikinci konuyu'); ok(ad + ': sonraki cevap 1 sn içinde sesli', b.sesMs !== null && b.sesMs < 1000, b); await H.b.close(); }
  { const H = await kur('kota'); const a = await sor(H.p, 'anlat bakalım uzun konuyu'); await H.p.waitForTimeout(4000); const t = await H.p.evaluate(() => window.__spoken.join(' ')); ok('çok cümleli cevabın tamamı okunuyor', /Birinci cümle/.test(t) && /İkinci cümle/.test(t) && /Üçüncü cümle/.test(t), t); await H.b.close(); }
  { const H = await kur('asili', { tts: 'asili' }); const a = await sor(H.p, 'anlat bakalım birinci konuyu'); ok('doğal ses isteği asılı kalırsa cevap yine sesli (en geç 7 sn)', a.sesMs !== null && a.sesMs < 7000, a); await H.b.close(); }
  { const H = await kur('kota', { tts: 503 }); const a = await sor(H.p, 'anlat bakalım birinci konuyu'); ok('doğal ses arızalanırsa (503) cevap sessiz geçmez', a.sesMs !== null && a.sesMs < 5000, a); await H.b.close(); }
  { const H = await kur('kota', { yedek: 'yerel' }); const a = await sor(H.p, 'anlat bakalım birinci konuyu'); ok('yerel ses modeli henüz inmediyse beklemeden telefon sesi okur', a.sesMs !== null && a.sesMs < 4000, a); await H.b.close(); }
  { const H = await kur('kota'); await H.p.evaluate(() => { const s = speechSynthesis, S0 = s.speak; let yut = 1; s.speak = function (u) { if (yut && /cevabım|cümle/.test(u.text)) { yut = 0; return; } return S0.apply(this, arguments); }; });
    const a = await sor(H.p, 'anlat bakalım birinci konuyu'); ok('telefonun ses kuyruğu takılırsa aynı cümle yeniden okunur', a.sesMs !== null && a.sesMs < 5000, a); await H.b.close(); }
  { const H = await kur('kota'); const v = await H.p.evaluate(() => store.get('set.deviceFallback', null)); ok('“yalnız kotada” ayarı açılışta silinmiyor', v === 'kota', v); await H.b.close(); }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
