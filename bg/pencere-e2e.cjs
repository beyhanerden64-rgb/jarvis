// CI (bakım 2026-12-20): PANEL YÖNETİCİSİ — “kapat” panelleri kapatır, yeni modül eskisini kapatır (üst üste binmez), Esc kapatır,
// taşan panel kaydırılabilir olur ve üstten kesilmez, sayfanın kendi öğesi silinmez. Yatay telefon boyutu (844×390). Taklit ortam.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
(async () => {
  const H = await open({ reply: () => 'Sohbet cevabı.', viewport: { width: 844, height: 390 }, setup: async ctx => { await ctx.route('**/*', r => /localhost|127\.0\.0\.1|generativelanguage/.test(r.request().url()) ? r.fallback() : r.fulfill({ status: 503, body: 'x' })); await ctx.addInitScript(() => { window.open = () => null; window.confirm = () => false; }); } });
  const p = H.p, say = async (t, ms = 2500) => { await p.evaluate(t => typedTurn(t, false).catch(() => {}), t); await p.waitForTimeout(ms); };
  const acik = () => p.evaluate(() => window.jarvisPencere.acik().map(e => e.id || String(e.className)));
  const olc = () => p.evaluate(() => { const e = window.jarvisPencere.acik().at(-1); if (!e) return null; const vh = innerHeight; let ust = 0, dis = 0; for (const c of e.querySelectorAll('*')) { const s = getComputedStyle(c); if (/fixed|absolute/.test(s.position)) continue; let k = false; for (let a = c.parentElement; a && a !== e; a = a.parentElement) if (/hidden|auto|scroll|clip/.test(getComputedStyle(a).overflow)) { k = true; break; } if (k) continue; const r = c.getBoundingClientRect(); if (!r.width || !r.height) continue; if (r.top < -2) ust++; if (r.bottom > vh + 2) dis++; } const sc = /auto|scroll/.test(getComputedStyle(e).overflowY); return { ust, dis, sc }; });
  await say('gökyüzü haritası aç'); let m = await olc();
  ok('gökyüzü paneli (yatay telefon): üstten kesik yok; ekrandan taşan içerik varsa panel kaydırılabilir', m && m.ust === 0 && (m.dis === 0 || m.sc), JSON.stringify(m));
  await say('kapat', 1200); ok('“kapat” → panel kapandı', !(await acik()).length, JSON.stringify(await acik()));
  for (const t of ['gökyüzü haritası aç', 'dünya haritasını aç', 'anatomiyi aç']) await say(t);
  let a = await acik(); ok('3 modül arka arkaya → yalnız sonuncusu (anatomi) açık', a.length === 1 && /anatov/.test(a[0]), JSON.stringify(a));
  await p.keyboard.press('Escape'); await p.waitForTimeout(800); ok('Esc → en üstteki panel kapandı', !(await acik()).length, JSON.stringify(await acik()));
  await say('klinik testler'); await say('hepsini kapat', 1200); ok('“hepsini kapat” → panel kalmadı', !(await acik()).length, JSON.stringify(await acik()));
  await say('komut paleti', 1500); await say('kapat', 1000);
  ok('komut paleti/sahne kartı “kapat” ile gizlendi, sayfadan SİLİNMEDİ', await p.evaluate(() => { const s = document.getElementById('stage'); return !!s && (s.hidden || getComputedStyle(s).display === 'none'); }), 'stage');
  const n0 = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await say('kapat', 1200);
  ok('panel yokken “kapat” eski davranışına geçti (yanlış kapatma yanıtı yok)', !(await p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).some(b => /✕ Kapatıldı/.test(b.textContent)), n0)), '');
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });
