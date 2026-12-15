// SATÜRN — KONUŞMA AĞI gerçek testi: Gemini anahtarı/kotası yokken YEDEK BEYİN (Pollinations, gerçek ağ) cevap veriyor mu; kara kutu ve tarama
const { chromium, webkit } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
let F = 0, N = 0; const ok = (n, c, x = '') => { N++; if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).slice(0, 400) : '')); };
(async () => {
  const B = (process.env.BR || 'chromium') === 'webkit' ? webkit : chromium;
  const b = await B.launch(), cx = await b.newContext(), p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await cx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: { code: 429, message: 'Resource has been exhausted (e.g. check quota).', status: 'RESOURCE_EXHAUSTED' } }) }));
  await p.addInitScript(() => { try { setInterval(() => { try { window.jarvisButce?.mark?.(); } catch {} }, 1000); for (const [k, v] of [['sade.on', 'false'], ['gunaydin.oto', 'false'], ['set.omegaAuto', '"0"'], ['set.proLevel', '"kapali"'], ['set.openGreet', '"0"']]) localStorage.setItem('jarvisapp.' + k, v); localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); sessionStorage.setItem('jarvis.booted', '1'); } catch {} });
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(5000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1]));
  for (const [u, o] of [['https://text.pollinations.ai/openai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: [{ role: 'user', content: 'Türkiye başkenti? tek kelime' }], stream: false }) }], ['https://text.pollinations.ai/T%C3%BCrkiye%20ba%C5%9Fkenti%3F%20tek%20kelime', {}], ['https://text.pollinations.ai/models', {}]]) {
    const d = await p.evaluate(async ([u0, o0]) => { try { const r = await fetch(u0, o0); return r.status + ' ' + (r.headers.get('content-type') || '') + ' ' + (await r.text()).slice(0, 220); } catch (e) { return 'HATA ' + e.message; } }, [u, o]); console.log('PROBE', u.slice(0, 60), '→', d.replace(/\s+/g, ' ')); }
  console.log('PLAN', await p.evaluate(() => { try { return JSON.stringify(window.jarvisModels?.plan?.({ tier: 'quick', messages: [{ role: 'user', content: 'x' }] })); } catch (e) { return e.message; } }));
  const t0 = Date.now();
  const r = await p.evaluate(async () => { try { window.jarvisButce?.mark?.(); } catch {} const x = await api('/api/chat', { method: 'POST', body: JSON.stringify({ tier: 'quick', system: 'Türkçe ve çok kısa cevap ver.', messages: [{ role: 'user', content: 'Türkiye’nin başkenti neresi? Tek kelime yaz.' }] }) }); return { st: x.status, t: await x.text(), prov: window.jarvisLastProvider, model: window.jarvisLastModel }; });
  ok(`Gemini kotası dolu → yedek beyin GERÇEKTEN cevap verdi (${Date.now() - t0} ms)`, r.prov === 'pollinations' && /ankara/i.test(r.t), JSON.stringify(r).slice(0, 300));
  await p.waitForTimeout(16000); // anonim sınır ~15 sn
  await p.fill('#prompt', 'Satürn, dünyanın en uzun nehri hangisi? Kısaca söyle.'); await p.click('#send');
  await p.waitForFunction(() => [...document.querySelectorAll('.msg.ai')].some(m => /\bnil\b|amazon/i.test(m.textContent)), null, { timeout: 45000 }).catch(() => {});
  const a = await p.evaluate(() => ([...document.querySelectorAll('.msg.ai')].map(m => m.textContent).filter(t => /\bnil\b|amazon/i.test(t)).pop() || [...document.querySelectorAll('.msg.ai')].slice(-1)[0]?.textContent || '').slice(0, 200));
  ok('sohbet kutusundan sorulan soru yedek beyinle cevaplandı', /nil|amazon/i.test(a) && !/Pollinations\.AI|🌸/.test(a), a);
  const kk = await p.evaluate(() => localCommand('konuşma kara kutusu'));
  ok('kara kutu turu ✓ ve sağlayıcıyı gösteriyor', /✓.*Yedek beyin/.test(kk), kk);
  ok('sayfa hatası yok', !errs.length, errs.slice(0, 2).join(' | '));
  console.log('SONUÇ', `${N - F}/${N}`); await b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
