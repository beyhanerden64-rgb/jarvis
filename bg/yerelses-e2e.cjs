// SATÜRN — YEREL TÜRKÇE SES gerçek testi (yayındaki site; model + onnxruntime-web gerçekten iner ve konuşur)
const { chromium, webkit } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
let F = 0, N = 0; const ok = (n, c, x = '') => { N++; if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).slice(0, 300) : '')); };
(async () => {
  const B = (process.env.BR || 'chromium') === 'webkit' ? webkit : chromium;
  const b = await B.launch(B === chromium ? { args: ['--autoplay-policy=no-user-gesture-required'] } : {}), cx = await b.newContext(), p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  let ext = 0; await cx.route(/cdn\.jsdelivr\.net\/npm\/onnxruntime|unpkg\.com/, r => { ext++; r.abort(); }); /* dış CDN kapalı: SATÜRN kendi dosyalarıyla çalışmalı */
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { localStorage.setItem('jarvisapp.sade.on', 'false'); localStorage.setItem('jarvisapp.set.omegaAuto', JSON.stringify('0')); } catch {}
    window.__dur = 0; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer) window.__dur += this.buffer.duration; return st.apply(this, a); }; });
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(5000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1]));
  await p.mouse.click(5, 5);
  const r = await p.evaluate(async () => { const t0 = performance.now(); try { await window.jarvisYerelSes.load(); const t1 = performance.now(); window.__dur = 0; await window.jarvisYerelSes.speak('Merhaba Beyhan. Saat 11:30, bugün hava yirmi üç derece.'); return { ok: true, load: Math.round(t1 - t0), speak: Math.round(performance.now() - t1), dur: window.__dur }; } catch (e) { return { ok: false, e: e.message }; } });
  ok('yerel Türkçe ses: model indi ve yüklendi', r.ok, JSON.stringify(r));
  ok(`yerel Türkçe ses gerçekten ses üretti (${(r.dur || 0).toFixed(1)} sn ses, yükleme ${r.load} ms, sentez+çalma ${r.speak} ms)`, r.ok && r.dur > 2, JSON.stringify(r));
  const r2 = await p.evaluate(async () => { window.__dur = 0; const t = performance.now(); await window.jarvisYerelSes.speak('İkinci cümle, bu sefer önbellekten.'); return { ms: Math.round(performance.now() - t), dur: window.__dur }; });
  ok('ikinci kez (önbellekten) hızlı konuştu', r2.dur > 1, JSON.stringify(r2));
  ok(`dış CDN'e hiç gidilmedi (${ext})`, ext === 0);
  ok('sayfa hatası yok', !errs.length, errs.slice(0, 2).join(' | '));
  console.log('SONUÇ', `${N - F}/${N}`); await b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
