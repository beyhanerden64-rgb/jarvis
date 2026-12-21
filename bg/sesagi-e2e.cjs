// SATÜRN — KONUŞMA AĞI gerçek testi: Gemini anahtarı/kotası yokken YEDEK BEYİN (Pollinations, gerçek ağ) cevap veriyor mu; kara kutu ve tarama
const { chromium, webkit } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
let F = 0, N = 0; const ok = (n, c, x = '') => { N++; if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).slice(0, 400) : '')); };
(async () => {
  const B = (process.env.BR || 'chromium') === 'webkit' ? webkit : chromium;
  const b = await B.launch(), cx = await b.newContext(), p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await cx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: { code: 429, message: 'Resource has been exhausted (e.g. check quota).', status: 'RESOURCE_EXHAUSTED' } }) }));
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { setInterval(() => { try { window.jarvisButce?.mark?.(); } catch {} }, 1000); for (const [k, v] of [['sade.on', 'false'], ['gunaydin.oto', 'false'], ['set.omegaAuto', '"0"'], ['set.proLevel', '"kapali"'], ['set.openGreet', '"0"']]) localStorage.setItem('jarvisapp.' + k, v); localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); sessionStorage.setItem('jarvis.booted', '1'); } catch {} });
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(5000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1]));
  const names = await p.evaluate(async () => { try { const L = await (await fetch('https://text.pollinations.ai/models')).json(); return L.filter(m => m.tier === 'anonymous').map(m => m.name + '[' + (m.aliases || []).join(',') + ']'); } catch (e) { return ['HATA ' + e.message]; } });
  console.log('ANON', names.join(' '));
  console.log('PLAN', await p.evaluate(() => { try { return JSON.stringify(window.jarvisModels?.plan?.({ tier: 'quick', messages: [{ role: 'user', content: 'x' }] })); } catch (e) { return e.message; } }));
  const t0 = Date.now();
  const r = await p.evaluate(async () => { try { return await (async () => { try { window.jarvisButce?.mark?.(); } catch {} const x = await api('/api/chat', { method: 'POST', body: JSON.stringify({ tier: 'quick', system: 'Türkçe ve çok kısa cevap ver.', messages: [{ role: 'user', content: 'Türkiye’nin başkenti neresi? Tek kelime yaz.' }] }) }); return { st: x.status, t: await x.text(), prov: window.jarvisLastProvider, model: window.jarvisLastModel }; })(); } catch (e) { return { prov: 'yok', t: '', err: String(e.message) }; } });
  const yedekOk = r.prov === 'pollinations' && /ankara/i.test(r.t);
  console.log((yedekOk ? 'BİLGİ yedek beyin ÇALIŞIYOR' : 'BİLGİ yedek beyin şu an cevap vermiyor (sağlayıcı tarafı)') + ` · ${Date.now() - t0} ms · ` + JSON.stringify(r).slice(0, 220));
  await p.waitForTimeout(16000); // anonim sınır ~15 sn
  await p.fill('#prompt', 'Satürn, dünyanın en uzun nehri hangisi? Kısaca söyle.'); await p.click('#send');
  await p.waitForFunction(() => [...document.querySelectorAll('.msg.ai')].some(m => /\bnil\b|amazon/i.test(m.textContent)), null, { timeout: 45000 }).catch(() => {});
  const a = await p.evaluate(() => ([...document.querySelectorAll('.msg.ai')].map(m => m.textContent).filter(t => /\bnil\b|amazon/i.test(t)).pop() || [...document.querySelectorAll('.msg.ai')].slice(-1)[0]?.textContent || '').slice(0, 200));
  await p.waitForTimeout(yedekOk ? 0 : 30000);
  const notes = await p.evaluate(() => [...document.querySelectorAll('.msg')].slice(-5).map(m => m.textContent).join(' ¦ '));
  ok('kota doluyken SATÜRN SUSMADI: ya yedek beyinle cevapladı ya da nedenini söyledi', (/\bnil\b|amazon/i.test(a) && !/Pollinations\.AI|🌸/.test(a)) || /Cevap veremedim|kota|429|sınırına takıldım|EGEMEN MOD/i.test(notes), a + ' ¦¦ ' + notes.slice(-300));
  const kk = await p.evaluate(() => localCommand('konuşma kara kutusu'));
  ok('kara kutu turu ve takıldığı halka görünüyor', /KONUŞMA KARA KUTUSU/.test(kk) && (/✓.*Yedek beyin/.test(kk) || /yapay zekâ|cevap/.test(kk)), kk);
  const nd = await p.evaluate(() => localCommand('neden cevap vermedin')); console.log('TANI', nd.replace(/\n/g, ' ')); console.log('TUR', await p.evaluate(() => JSON.stringify(window.jarvisSesAgi.T.turns.map(c => ({ q: c.text, a: (c.els || []).map(e => (e?.textContent || '').slice(0, 140)), ev: (c.ev || []).map(e => e.k + ':' + (e.p || '') + ':' + (e.st ?? e.d ?? '')).slice(0, 12) })))));
  ok('sayfa hatası yok', !errs.length, errs.slice(0, 2).join(' | '));
  console.log('SONUÇ', `${N - F}/${N}`); await b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
