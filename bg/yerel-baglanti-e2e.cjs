// CI (54.4.0): bilgisayardaki ücretsiz yerel servisler — FreeLLMAPI (yedek beyin, localhost:31415/v1) ve VoiceStudio (doğal ses, localhost:3900/v1).
//  1) Gemini kota/hata verdiğinde, FreeLLMAPI anahtarı girilmişse cevap FreeLLMAPI'den gelir (Authorization: Bearer <anahtar>, model auto…).
//  2) Ses motoru “voicestudio” seçiliyse /api/speech → localhost:3900/v1/audio/speech (OpenAI biçimi) ve ses döner.
//  3) Anahtar girilmemiş cihazda (ör. telefon) FreeLLMAPI'ye hiç istek gitmez. SAHTE servisler (route).
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 300))); };
const sse = t => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\ndata: [DONE]\n\n`;
(async () => {
  for (const anahtarli of [true, false]) {
    const fl = [], vs = [];
    const H = await open({ reply: () => 'GEMINI', extra: anahtarli ? { 'set.freellmKey': 'fla-test-123', 'set.ttsEngine': 'voicestudio', 'set.vsKey': 'vs-test-456' } : {},
      setup: async ctx => {
        await ctx.route('https://generativelanguage.googleapis.com/**', r => r.request().url().includes('models?') ? r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' }) : r.fulfill({ status: 429, contentType: 'application/json', body: '{"error":{"code":429,"message":"quota"}}' }));
        await ctx.route('http://localhost:31415/**', r => { fl.push({ url: r.request().url(), auth: r.request().headers().authorization, body: r.request().postDataJSON?.() }); return r.fulfill({ status: 200, contentType: 'text/event-stream', headers: { 'access-control-allow-origin': '*' }, body: sse('YEREL-CEVAP') }); });
        await ctx.route('http://localhost:3900/**', r => { vs.push({ url: r.request().url(), auth: r.request().headers().authorization, body: r.request().postDataJSON?.() }); return r.fulfill({ status: 200, contentType: 'audio/mpeg', headers: { 'access-control-allow-origin': '*' }, body: Buffer.from([0xff, 0xf3, 0x44, 0xc4, 0, 0, 0, 0]) }); });
      } });
    const p = H.p; await p.waitForTimeout(1500);
    await p.click('#prompt'); await p.fill('#prompt', 'bana kısa ve komik bir fıkra anlatır mısın, kendin uydur'); await p.keyboard.press('Enter');
    let son = ''; for (let i = 0; i < 60; i++) { son = await p.evaluate(() => [...document.querySelectorAll('#feed .msg.ai')].at(-1)?.innerText || ''); if (/YEREL-CEVAP|anahtar|kota|yanıt vermedi/i.test(son)) break; await p.waitForTimeout(250); }
    if (anahtarli) {
      ok('Gemini kota verince cevap FreeLLMAPI’den geldi', /YEREL-CEVAP/.test(son), son.slice(0, 200));
      ok('FreeLLMAPI isteği ortak anahtarla (Bearer) ve “auto” modeliyle', fl.some(x => x.auth === 'Bearer fla-test-123' && /^auto/.test(x.body?.model || '') && /\/v1\/chat\/completions$/.test(x.url)), JSON.stringify(fl.map(x => [x.url, x.auth, x.body?.model])));
      const s = await p.evaluate(async () => { const r = await window.jarvisDirect.fetch('/api/speech', { method: 'POST', body: JSON.stringify({ text: 'Merhaba Beyhan' }) }); return { ok: r.ok, ct: r.headers.get('content-type'), n: (await r.blob()).size }; });
      ok('VoiceStudio sesi: /api/speech → localhost:3900/v1/audio/speech', s.ok && /audio/.test(s.ct || '') && vs.some(x => /\/v1\/audio\/speech$/.test(x.url) && x.body?.input === 'Merhaba Beyhan' && x.auth === 'Bearer vs-test-456'), JSON.stringify({ s, vs }));
    } else ok('anahtar yokken FreeLLMAPI’ye istek gitmiyor', fl.length === 0, JSON.stringify(fl.map(x => x.url)));
    ok(`sayfa hatası yok (${anahtarli ? 'anahtarlı' : 'anahtarsız'})`, !H.errs.length, H.errs.join(' | '));
    await H.b?.close?.();
  }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
