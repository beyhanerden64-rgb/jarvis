// Kullanıcının adını verdiği siteyi açma: YouTube'a düşmemeli. window.open taklit edilir (gerçek cihaz kanıtı değildir).
const { open } = require('./ortak.cjs');
(async () => {
  const H = await open({ reply: () => 'x', setup: async ctx => { await ctx.route('**/*', r => /localhost|127\.0\.0\.1|generativelanguage/.test(r.request().url()) ? r.fallback() : r.fulfill({ status: 503, body: 'x' })); await ctx.addInitScript(() => { window.__opens = []; window.open = u => { window.__opens.push(String(u)); return {}; }; }); } });
  const p = H.p; let bad = 0;
  const T = [["dizipal adresi dizipal1234.com", null], ["inception filmini dizipal'den aç", 'https://dizipal1234.com/?s=inception'], ["esaret filmini bu siteden aç", 'https://dizipal1234.com/?s=esaret'], ["esaret filmini dizibox21.com'dan aç", 'https://dizibox21.com/?s=esaret'], ["xhamster sitesini aç", 'https://xhamster.com/'], ["pornhub aç", 'https://pornhub.com/'], ["filmmodu.net aç", 'https://filmmodu.net/'], ['porno aç', 'https://www.pornhub.com/'], ['bana güzel erotik bir kadın resmi getir', 'https://www.pornhub.com/albums/female'], ['yetişkin sitem: xvideos.com', null], ['porno aç', 'https://xvideos.com/'], ['porno bağımlılığı hakkında bilgi ver', null]];
  for (const [t, bek] of T) {
    const n = await p.evaluate(() => window.__opens.length); await p.evaluate(t => typedTurn(t, false), t); await p.waitForTimeout(1500);
    const o = await p.evaluate(n => window.__opens.slice(n), n); const yt = o.some(u => /youtu/.test(u));
    const ok = !yt && (bek ? o[0] === bek : o.length === 0);
    if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${t} → ${JSON.stringify(o)}`);
  }
  const ls = await p.evaluate(() => { const n = document.querySelectorAll('#feed .msg.ai').length; typedTurn('kayıtlı siteler', false); return n; });
  await p.waitForTimeout(800); const tx = await p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => b.innerText).join(' '), ls);
  const ok = /dizipal1234\.com/.test(tx); if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} kayıtlı siteler listesi`);
  await H.b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü', e.message); process.exit(1); });
