// CI (54.2.0): yıldız haritası tuvali henüz boyutsuzken (gizli/yerleşmemiş pencere) çizilirse yarıçap eksiye düşüp
// “arc: radius is negative” sayfa hatası atıyordu. Boyutsuz tuvalde çizim atlanmalı, görünür olunca normal çizilmeli. SAHTE Gemini.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 300))); };
(async () => {
  const H = await open({ reply: () => 'Tamam.' }); const p = H.p; await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '.gokov canvas{width:0!important;height:0!important}' });
  await p.evaluate(() => window.jarvisGok.skyPanel()); await p.waitForTimeout(800);
  ok('boyutsuz tuvalde çizim sayfa hatası atmıyor', !H.errs.length, H.errs.join(' | '));
  await p.evaluate(() => document.querySelectorAll('style').forEach(s => /gokov canvas/.test(s.textContent) && s.remove()));
  await p.evaluate(() => window.jarvisGok.skyPanel()); await p.waitForTimeout(800);
  const px = await p.evaluate(() => { const c = document.querySelector('.gokov canvas'); return c ? c.width : -1; });
  ok('görünür olunca harita çiziliyor', px > 16, 'tuval genişliği ' + px);
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  await H.b?.close?.(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
