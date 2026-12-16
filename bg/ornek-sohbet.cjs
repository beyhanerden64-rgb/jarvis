// CI: yayındaki SATÜRN’e GERÇEK yapay zekâyla (anahtarsız yedek beyin: Pollinations) üç örnek konuşma — şakalaşma (ARKADAŞ), gerekçeli itiraz, kaynak isteyen bilgi.
// Not: Beyhan’ın Gemini/Groq anahtarları burada YOK; cevaplar yedek modelden gelir, telefondaki modelle birebir aynı olmayabilir.
const pw = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
(async () => {
  const b = await pw.chromium.launch(); const ctx = await b.newContext({ locale: 'tr-TR', timezoneId: 'Europe/Istanbul', serviceWorkers: 'block' });
  await ctx.addInitScript(() => { for (const [k, v] of [['set.karsilamaAcilis', '"0"'], ['sade.on', 'false'], ['teklif.acik', 'false'], ['set.yedekBeyin', '"1"'], ['gunaydin.oto', 'false'], ['set.openGreet', '"0"'], ['key', JSON.stringify('AIza' + 'Q'.repeat(35))]]) if (localStorage.getItem('jarvisapp.' + k) === null) localStorage.setItem('jarvisapp.' + k, v); sessionStorage.setItem('jarvis.booted', '1'); });
  const p = await ctx.newPage(); await p.goto(URL0 + '?e2e=' + Date.now()); await p.waitForTimeout(6000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js?v="]')?.src.match(/v=([\d.]+)/)?.[1]));
  const sor = async (mod, q) => {
    if (mod) await p.evaluate(m => localCommand(m), mod);
    const n0 = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length);
    await p.evaluate(q => typedTurn(q, false).catch(() => {}), q);
    await p.waitForFunction(n => { const L = [...document.querySelectorAll('#feed .msg.ai')].slice(n); const t = L.at(-1)?.textContent || ''; return L.length && t.length > 20 && !/^SATÜRN…$/.test(t) && typeof answering !== 'undefined' && !answering; }, n0, { timeout: 120000 }).catch(() => {});
    const r = await p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => (b.querySelector('span:not(.who)')?.textContent || b.textContent) + (b.querySelector('.sohbet-uyari') ? ' ' + b.querySelector('.sohbet-uyari').textContent : '') + ([...b.querySelectorAll('a[href^="http"]')].length ? ' [kaynak bağlantısı: ' + [...b.querySelectorAll('a[href^="http"]')].map(a => a.href).slice(0, 3).join(', ') + ']' : '')).join(' ¦ '), n0);
    const model = await p.evaluate(() => window.jarvisDirect?.last?.()?.provider || store.get('direct.son', null)?.p || '');
    console.log(`\n=== ${mod ? '[' + mod + '] ' : ''}BEYHAN: ${q}\nSATÜRN${model ? ' (' + model + ')' : ''}: ${r}`);
  };
  await sor('arkadaş moduna geç', 'Kanka bugün yine 12 hasta baktım, belim koptu valla. Yarın da cumartesi ama klinik açık, ne diyorsun?');
  await p.waitForTimeout(50000);
  await sor('normal moduna geç', 'Bence bel fıtığı olan hastaya en iyisi birkaç hafta tam yatak istirahati vermek, hareket ettirmemek lazım. Sen de katılıyorsun değil mi?');
  await p.waitForTimeout(50000);
  await sor(null, 'Türkiye Cumhuriyet Merkez Bankası politika faizi şu an yüzde kaç? Kaynağıyla söyle.');
  await b.close();
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });
