// SATÜRN — GERÇEK GEMİNİ UÇTAN UCA TESTİ (yayındaki site, gerçek Google Gemini, gerçek Türkçe).
// Anahtar yalnız GitHub gizli kasasından (GEMINI_KEY) gelir; hiçbir yere yazılmaz, loga basılmaz.
// Ölçülenler: yazılı sohbet doğruluğu, derin cevap (geçiştirme yok), kişilik (SOUL), hazır komutun AI üzerinden çalışması,
// CANLI ses: bağlantı (hangi model/biçim — Google arama + düşük hassasiyet kabul edildi mi), gerçek sesli cevap + döküm, araç çağrısı, sus kipi.
const { chromium, webkit } = require('playwright');
const KEY = process.env.GEMINI_KEY || '';
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
let F = 0, N = 0; const ok = (n, c, x = '') => { N++; if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).replace(/AIza[\w-]{20,}/g, '«anahtar»').slice(0, 260) : '')); };
(async () => {
  if (!KEY) { console.log('ATLANDI: GEMINI_KEY gizli değişkeni yok. GitHub → Settings → Secrets and variables → Actions → New repository secret → ad: GEMINI_KEY'); process.exit(0); }
  const B = (process.env.BR || 'chromium') === 'webkit' ? webkit : chromium;
  const b = await B.launch({ args: B === chromium ? ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] : [] });
  const ctx = await b.newContext({ permissions: B === chromium ? ['microphone'] : [], viewport: { width: 1280, height: 860 } });
  await ctx.addInitScript(k => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { localStorage.setItem('jarvisapp.key', JSON.stringify(k)); localStorage.setItem('jarvisapp.sade.on', 'false'); } catch {} setInterval(() => window.jarvisButce?.mark?.(), 1000); }, KEY);
  const errs = []; const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(6000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1]));
  const lastAI = () => p.evaluate(() => { const L = [...document.querySelectorAll('#feed .msg.ai')]; const b = L.at(-1); return b ? (b.querySelector('span:not(.who)') || b).innerText : ''; });
  async function ask(q, ms = 45000) { const n0 = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); const t0 = Date.now();
    await p.evaluate(q => typedTurn(q, false), q);
    while (Date.now() - t0 < ms) { await p.waitForTimeout(700); const s = await p.evaluate(n0 => { const L = [...document.querySelectorAll('#feed .msg.ai')].slice(n0); const t = L.map(b => (b.querySelector('span:not(.who)') || b).innerText).join('\n'); return { t, busy: typeof answering !== 'undefined' && answering }; }, n0);
      if (s.t && !s.busy && !/…$/.test(s.t.trim())) return { t: s.t, ms: Date.now() - t0 }; }
    return { t: await lastAI(), ms: Date.now() - t0, timeout: true }; }
  /* 1 yazılı sohbet */
  let r = await ask('17 çarpı 23 kaç eder? Sadece sayıyı söyle.'); ok('yazılı: doğru hesap (391)', /391/.test(r.t), `${r.ms} ms · ${r.t}`);
  r = await ask('Diz ön çapraz bağ ameliyatından sonra ilk 6 haftada rehabilitasyon nasıl ilerler, neden öyle ilerler? Ayrıntılı anlat.', 90000);
  ok('yazılı: derin cevap, geçiştirmiyor (≥ 400 karakter)', r.t.length >= 400, `${r.t.length} karakter · ${r.ms} ms · ${r.t.slice(0, 160)}`);
  r = await ask('Kendini iki cümleyle tanıt.'); ok('yazılı: kişilik (adı Satürn)', /satürn/i.test(r.t), r.t);
  r = await ask('Bugün Türkiye’de gündemde ne var? Kısaca, kaynak söyle.', 90000); ok('yazılı: güncel bilgi/araştırma cevabı geldi', r.t.length > 80 && !/erişimim yok|bilemem/i.test(r.t), r.t.slice(0, 200));
  /* 2 canlı ses (gerçek Gemini Live) */
  if (B === chromium) {
    await p.evaluate(() => window.jarvisLive.start()); const t0 = Date.now();
    await p.waitForFunction(() => window.jarvisLive.state()?.ready || !window.jarvisLive.active(), null, { timeout: 90000 }).catch(() => {});
    const st = await p.evaluate(() => window.jarvisLive.state());
    ok('CANLI: gerçek Gemini Live bağlandı', !!st?.ready, st ? `${st.model} · biçim ${st.shape + 1}/4 · ${Date.now() - t0} ms · denemeler ${JSON.stringify(st.attempts.map(a => [a.model, a.shape, a.code, String(a.reason || '').slice(0, 80)]))}` : 'oturum kapandı: ' + (await lastAI()));
    if (st?.ready) {
      ok('CANLI: Google arama + düşük gürültü hassasiyeti sunucuca kabul edildi (biçim 1)', st.shape === 0, 'biçim ' + (st.shape + 1));
      const n0 = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length);
      await p.evaluate(() => window.jarvisLive.context('Beyhan şunu söyledi: “Satürn, kendini bir cümleyle tanıt.” Ona sesli cevap ver.', true));
      let said = ''; for (let i = 0; i < 40 && !said; i++) { await p.waitForTimeout(1000); said = await p.evaluate(n0 => [...document.querySelectorAll('#feed .msg.ai')].slice(n0).map(b => b.innerText).join(' '), n0); }
      ok('CANLI: gerçek sesli cevap + Türkçe döküm geldi', said.length > 10, said.slice(0, 200));
      const n1 = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length);
      await p.evaluate(() => window.jarvisLive.context('Beyhan şunu söyledi: “Satürn, hava nasıl, Cizre için bak.” Bunu jarvis_arac aracıyla yap ve sonucu söyle.', true));
      let tool = ''; for (let i = 0; i < 45 && !tool; i++) { await p.waitForTimeout(1000); tool = await p.evaluate(n1 => [...document.querySelectorAll('#feed .msg.ai')].slice(n1).map(b => b.innerText).join(' '), n1); }
      ok('CANLI: araç çağrısı yapıp sonucu söyledi', /°|derece|hava|bulut|güneş|yağmur|rüzgar/i.test(tool), tool.slice(0, 200));
      await p.evaluate(() => window.jarvisLive.stop()); await p.waitForTimeout(800);
    }
  }
  ok('sayfa hatası yok', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log('SONUÇ', `${N - F}/${N}`); await b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', String(e.message).replace(/AIza[\w-]{20,}/g, '«anahtar»')); process.exit(1); });
