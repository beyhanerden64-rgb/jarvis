// “Satürn soruyor” kartı yazı kutusunu ÖRTMEMELİ: kart açıkken kutuya tıklanıp yazılabilmeli (kök neden: kart sabit 86px alttaydı, yazı çubuğunun yeri/boyu hesaba katılmıyordu).
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || !x ? '' : ' · ' + JSON.stringify(x).slice(0, 300))); };
(async () => {
  for (const [ad, viewport, sade] of [['bilgisayar', { width: 1280, height: 860 }, false], ['telefon', { width: 390, height: 844 }, false], ['küçük telefon', { width: 320, height: 568 }, false], ['bilgisayar sade', { width: 1280, height: 860 }, true], ['telefon sade', { width: 390, height: 844 }, true]]) {
    const { b, p } = await open({ viewport, extra: { 'sade.on': sade } }); await p.waitForTimeout(5000);
    const acildi = await p.evaluate(() => window.jarvisTeklif.sor({ id: 'yer_sinama', zorla: true, soru: 'İstersen 3B anatomiyi açıp ilgili bölgeyi göstereyim, uygun mu?', run: () => {} }));
    ok(ad + ': kart açıldı', acildi); await p.waitForTimeout(700);
    const olc = () => p.evaluate(() => {
      const r = e => { const x = e.getBoundingClientRect(); return { l: x.left, t: x.top, r: x.right, b: x.bottom }; }, k = r(document.getElementById('teklif')), c = document.querySelector('.composer'), cr = r(c), gor = cr.r - cr.l > 0 && cr.b > cr.t && getComputedStyle(c).visibility !== 'hidden' && +getComputedStyle(c).opacity > 0;
      const pr = r(document.getElementById('prompt')), h = document.elementFromPoint((pr.l + pr.r) / 2, (pr.t + pr.b) / 2);
      return { k, cr, gor, W: innerWidth, H: innerHeight, ustte: h && h.closest('#teklif') ? 'KART' : h?.id || h?.className };
    });
    const bin = m => m.gor && m.k.l < m.cr.r && m.k.r > m.cr.l && m.k.t < m.cr.b && m.k.b > m.cr.t;
    const ekranda = m => m.k.t >= 0 && m.k.b <= m.H && m.k.l >= 0 && m.k.r <= m.W;
    let m = await olc(); console.log('BİLGİ', ad, JSON.stringify(m)); ok(ad + ': kart yazı çubuğunun üstüne binmiyor', !bin(m) && m.ustte !== 'KART', m); ok(ad + ': kart tamamen ekranda', ekranda(m), m);
    if (m.gor) {
      const tik = await p.click('#prompt', { timeout: 3000 }).then(() => true, () => false); ok(ad + ': kart açıkken yazı kutusuna tıklanıyor', tik);
      if (tik) { await p.keyboard.type('bir'); for (let i = 0; i < 4; i++) { await p.keyboard.press('Shift+Enter'); await p.keyboard.type('satır'); } await p.waitForTimeout(300); m = await olc(); const sigmaz = m.cr.t < m.k.b - m.k.t + 18; /* çok küçük ekran + 5 satır: üstte yer yok → en azından ekrandan taşmasın ve yazı görünür kalsın */ ok(ad + ': kutu büyüyünce de binmiyor', ekranda(m) && (sigmaz ? m.ustte === 'prompt' : !bin(m)), m); }
    }
    await b.close();
  }
  console.log(F ? `SONUÇ ${F} HATA` : 'SONUÇ TAMAM'); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
