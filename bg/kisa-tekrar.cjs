// CI (55.4.0): “cevap geç geliyor ya da hiç konuşmuyor” (Beyhan 25.12) — doğal ses KOTASI doluyken yazı → ilk ses süresi ÖLÇÜLÜR.
// Telefon varsayılanı: cihaz sesi “yalnız kotada”. Yedek CANLI ses hattı üç biçimde bozuk: hiç yanıt vermiyor / kota deyip kapanıyor / kurulup ses göndermiyor. SAHTE Gemini + hoparlör.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' · ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 260)); };
const CORS = { 'access-control-allow-origin': '*' };
const kur = async (ws, { tts = 429, yedek = 'yelda', extra = {} } = {}) => {
  const H = await open({ extra: { 'set.voice': 'natural', 'set.deviceFallback': 'kota', 'yeldaKapali.v1': true, 'yeldaKota.v1': true, voice2Migrated: true, voice3Migrated: true, 'yerelses.yedek': yedek, __yeldaKapali: true, 'set.speakOn': '1', 'set.autoListen': '0', ...extra }, setup: async (c, p) => {
    p.on('crash',()=>console.log('EVENT crash',ws,tts));
    p.on('close',()=>console.log('EVENT page-close',ws,tts));
    p.on('pageerror',e=>console.log('EVENT pageerror',e.name));
    await c.route('**/*',r=>['http://localhost:8000','https://generativelanguage.googleapis.com'].includes(new URL(r.request().url()).origin)?r.fallback():r.abort());
    await c.routeWebSocket(/.*/,()=>{});
    await c.addInitScript(ws => { const W = window.WebSocket; window.__ws = 0;
      window.WebSocket = function (u, x) { if (!/generativelanguage/.test(u)) return new W(u, x); window.__ws++; const o = { readyState: 0, close() { setTimeout(() => o.onclose?.({ code: 1000, reason: '' }), 5); }, send(m) { if (/"setup"/.test(m) && ws === 'sessiz') setTimeout(() => o.onmessage?.({ data: '{"setupComplete":{}}' }), 60); } };
        if (ws === 'kota') setTimeout(() => { o.onopen?.(); setTimeout(() => o.onclose?.({ code: 1011, reason: 'You exceeded your current quota' }), 80); }, 40); else if (ws === 'sessiz') setTimeout(() => o.onopen?.(), 40); return o; };
      window.WebSocket.OPEN = 1;
      const G = window.Worker; window.Worker = function (u, o) { if (!/zerre/.test(String(u))) return new G(u, o); return { postMessage() {}, terminate() {}, addEventListener() {} }; }; /* yerel ses modeli hiç inmiyor */
    }, ws);
    await p.route('https://generativelanguage.googleapis.com/**', async r => { if (!/tts/i.test(r.request().url())) return r.fallback(); global.__tts = (global.__tts || 0) + 1; if (tts === 'asili') return; await r.fulfill({ status: tts, headers: CORS, contentType: 'application/json', body: '{"error":{"message":"RESOURCE_EXHAUSTED"}}' }); });
  }, reply: t => /anlat bakalım ikinci konuyu/.test(t) ? 'Bu da ikinci cevabım, Beyhan.' : /anlat bakalım uzun konuyu/.test(t) ? 'Birinci cümle burada bitiyor. İkinci cümle de okunmalı. Üçüncü cümle son sözüm.' : 'Bu birinci cevabım, Beyhan.' });
  await H.p.waitForTimeout(3000); return H; };
const sor = (p, q, bekle = 26000) => p.evaluate(async ([q, bekle]) => { const n0 = window.__spoken.length, f0 = document.querySelectorAll('#feed .msg.ai').length, t0 = performance.now(); let yazi = 0, ses = 0; window.__lastUserMsg = Date.now(); typedTurn(q, true).catch(() => {});
  while (performance.now() - t0 < bekle) { await new Promise(z => setTimeout(z, 40)); if (!yazi && [...document.querySelectorAll('#feed .msg.ai')].slice(f0).some(x => /cevabım|cümle/.test(x.textContent))) yazi = performance.now(); if (window.__spoken.slice(n0).some(x => /cevabım|cümle/.test(x))) { ses = performance.now(); break; } }
  await new Promise(z => setTimeout(z, 2500)); return { yaziMs: Math.round(yazi - t0), sesMs: ses ? Math.round(ses - (yazi || t0)) : null, okunan: window.__spoken.slice(n0).filter(x => x.trim()) }; }, [q, bekle]);
(async () => {
  for(const [ws,tts] of [['asili','asili'],['kota',503],['asili','asili'],['kota',503]]){
    console.log('BEGIN',ws,tts);
    const h=await kur(ws,{tts});
    try {
     const r=await sor(h.p,'anlat bakalım birinci konuyu');
     ok('tek kısa yanıt '+ws+' '+tts, r.sesMs!==null && r.sesMs<4000 && r.okunan.length===1 && r.okunan[0]==='Bu birinci cevabım, Beyhan.',r);
    } finally {await h.b.close()}
  }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
