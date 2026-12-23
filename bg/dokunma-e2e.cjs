// CI (54.1.0): telefonda kritik düğmelerin dokunma alanı en az 44×44 px (Apple HIG / ui-ux-pro-max §2). Görünüm küçük kalabilir;
// sınanan, düğmenin merkezinden ±21 px uzaktaki noktalara dokununca yine o düğmenin yakalanması. SAHTE Gemini: gerçek cihaz testi DEĞİLDİR.
process.env.DEV ||= 'iPhone 15 Pro';
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 300))); };
(async () => {
  const H = await open({ reply: () => 'Tamam.' }); await H.p.waitForTimeout(3000);
  for (const id of ['estop', 'attach', 'satBolt', 'drawerClose']) {
    if (id === 'drawerClose') { await H.p.evaluate(() => document.getElementById('drawer')?.classList.add('open')); await H.p.waitForTimeout(800); }
    const r = await H.p.evaluate(id => { const e = document.getElementById(id); if (!e) return { yok: true };
      const b = e.getBoundingClientRect(); if (!b.width) return { gizli: true }; const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const kac = [[0, -21], [0, 21], [-21, 0], [21, 0]].filter(([dx, dy]) => { const h = document.elementFromPoint(Math.min(Math.max(cx + dx, 1), innerWidth - 2), Math.min(Math.max(cy + dy, 1), innerHeight - 2)); /* ekran kenarı: parmak yine kenarda */ return !(h && (h === e || e.contains(h))); });
      return { boy: `${Math.round(b.width)}x${Math.round(b.height)}`, kac }; }, id);
    if (r.yok || r.gizli) { console.log(`BİLGİ ${id} bu görünümde yok/gizli`); continue; }
    ok(`${id} dokunma alanı ≥44 px (görünen ${r.boy})`, !r.kac.length, 'kaçan noktalar ' + JSON.stringify(r.kac));
  }
  await H.p.evaluate(() => document.getElementById('drawer')?.classList.remove('open')); await H.p.waitForTimeout(800);
  const kom = await H.p.evaluate(() => ['prompt', 'send', 'liveBtn'].map(id => { const e = document.getElementById(id); if (!e) return [id, true]; const b = e.getBoundingClientRect(); if (!b.width) return [id, true];
    const pts = [[b.left + 4, b.top + b.height / 2], [b.right - 4, b.top + b.height / 2], [b.left + b.width / 2, b.top + b.height / 2]]; return [id, pts.every(([x, y]) => { const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)); })]; }));
  for (const [id, iyi] of kom) ok(`komşu ${id} kendi alanında dokunulabiliyor (genişletici üstüne binmedi)`, iyi);
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  await H.b?.close?.(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
