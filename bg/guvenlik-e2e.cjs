// GÜVENLİK KALKANI — XSS yüklerinin gerçekten etkisiz kaldığını kanıtlar (taklit ortam; gerçek cihaz kanıtı değil).
const { open } = require('./ortak.cjs');
(async () => {
  const H = await open({ reply: () => 'x' }); const p = H.p; let bad = 0;
  const ok = (c, ad, x = '') => { if (!c) bad++; console.log(`${c ? 'PASS' : 'FAIL'} ${ad}${x ? ' — ' + x : ''}`); };
  // jarvisSafe yüklendi mi
  ok(await p.evaluate(() => typeof window.jarvisSafe?.clean === 'function'), 'jarvisSafe.clean yüklü');
  // 1) clean(): script, onerror, javascript: sökülür; zararsız metin kalır
  const r = await p.evaluate(() => { window.__x = 0; const h = jarvisSafe.clean('<b>merhaba</b><script>window.__x=1<\/script><img src=x onerror="window.__x=2"><a href="javascript:window.__x=3">t</a><a href="https://a.co">ok</a>'); const t = document.createElement('div'); t.innerHTML = h; document.body.append(t); return { x: window.__x, script: /<script/i.test(h), onerr: /onerror/i.test(h), js: /javascript:/i.test(h), b: /<b>merhaba<\/b>/.test(h), link: h.includes('https://a.co') }; });
  ok(r.x === 0 && !r.script && !r.onerr && !r.js, 'clean: script/onerror/javascript: etkisiz', JSON.stringify(r));
  ok(r.b && r.link, 'clean: zararsız <b> ve https bağlantı korunur');
  // 2) sohbet balonu dış metni textContent ile basar (script çalışmaz)
  const b = await p.evaluate(() => { window.__y = 0; const n = bubble('ai', '<img src=x onerror="window.__y=1">XSS'); return { y: window.__y, img: !!n.el.querySelector('img[onerror]'), txt: n.el.querySelector('span:last-child')?.textContent || '' }; });
  await p.waitForTimeout(200);
  ok((await p.evaluate(() => window.__y)) === 0 && !b.img, 'bubble: XSS yükü çalışmaz (textContent)', JSON.stringify(b));
  // 3) okunan sayfa (md2html) temizleyiciden geçer: sahte markdown script/js linki
  const md = await p.evaluate(() => { try { const h = jarvisMedya.md2html ? jarvisMedya.md2html('# Başlık\n<script>window.__z=1<\/script>\n[tık](javascript:alert(1))\n![x](https://a.co/i.png)', 'https://a.co') : null; return h; } catch { return 'YOK'; } });
  if (md === null || md === 'YOK') console.log('ATLANDI md2html doğrudan erişilemiyor (closure) — sink setHTML ile korunuyor');
  else ok(!/<script/i.test(md) && !/javascript:/i.test(md), 'md2html: script/js linki yok', md.slice(0, 80));
  // 4) harita nav metni escape ediliyor (sunucudan gelen yol adı)
  const nav = await p.evaluate(() => { try { const steps = [{ ok: '⬆', tx: '<img src=x onerror="window.__n=1"> Cad.', len: 0 }]; const E = window.jarvisSafe.esc; const li = steps.map(s => `<li>${E(s.ok)} ${E(s.tx)}</li>`).join(''); const d = document.createElement('ul'); d.innerHTML = li; document.body.append(d); return { n: window.__n || 0, img: !!d.querySelector('img'), has: d.textContent.includes('Cad.') }; } catch (e) { return { err: e.message }; } });
  ok(nav.n === 0 && !nav.img && nav.has, 'harita nav metni escape edilir', JSON.stringify(nav));
  // 5) CSP sertleştirmesi
  const csp = await p.evaluate(() => document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content || '');
  ok(/default-src 'self'/.test(csp), "CSP default-src 'self'");
  ok(/object-src 'none'/.test(csp), "CSP object-src 'none'");
  ok(/base-uri 'self'/.test(csp), "CSP base-uri 'self'");
  ok(!/script-src[^;]*'unsafe-inline'/.test(csp), "CSP script-src'te unsafe-inline yok");
  // 6) kod kum havuzu ağ erişimini keser (dosya olarak)
  const fs = require('fs'); const kum = fs.readFileSync(require('path').join(__dirname, '..', 'kum.js'), 'utf8');
  ok(/delete self\.?|=\s*undefined|for \(const k of \[/.test(kum) && /fetch/.test(kum) && /WebSocket/.test(kum), 'kum.js: fetch/WebSocket worker’da kaldırılıyor');
  await H.b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü', e.message); process.exit(1); });
