// CI (54.3.0): sohbet cevabı hızı — Gemini 3 ailesi “thinking_level” verilmezse HIGH (derin düşünme) kullanır, ilk kelime saniyelerce gecikir.
// Olağan sohbette (lite dışı modeller) Satürn düşük düşünme (low) istemeli; lite modeller zaten varsayılan “minimal”.
// Derin düşünme yalnız karmaşık/“derin düşün” isteklerinde kalmalı. SAHTE Gemini.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
(async () => {
  const H = await open({ reply: () => 'Tamam Beyhan.' }); const p = H.p, istek = [];
  p.on('request', r => { if (/generatecontent/i.test(r.url())) { let tc = null; try { tc = JSON.parse(r.postData() || '{}').generationConfig?.thinkingConfig || null; } catch {} istek.push({ model: r.url().replace(/.*models\//, '').replace(/:.*/, ''), tc }); } });
  await p.waitForTimeout(2000);
  const type = async q => { const n = istek.length; await p.click('#prompt'); await p.fill('#prompt', q); await p.keyboard.press('Enter'); for (let i = 0; i < 40 && istek.length === n; i++) await p.waitForTimeout(250); await p.waitForTimeout(500); return istek.slice(n); };
  const hizli = x => /lite/.test(x.model) ? (!x.tc || /minimal|low/.test(x.tc.thinkingLevel || '')) : !!x.tc && (/low|minimal/.test(x.tc.thinkingLevel || '') || x.tc.thinkingBudget === 0);
  for (const q of ['bugün hava güzel, moralim yerinde; sen nasılsın?', 'Roma İmparatorluğu neden çöktü, bana birkaç paragrafla anlatır mısın? Ekonomik ve askerî nedenleri de söyle.']) {
    const g = await type(q); ok(`“${q.slice(0, 40)}…” → hızlı düşünme (${g.map(x => x.model).join(', ')})`, g.length && g.every(hizli), JSON.stringify(g)); }
  { const t = 'derin düşün: kliniğim için 5 yıllık büyüme stratejisini adım adım analiz et, riskleri ve alternatifleri karşılaştır';
    const g = await type(t); ok('karmaşık istekte derin düşünme korunuyor (low’a düşürülmedi)', g.length && g.some(x => !/lite/.test(x.model) && (!x.tc || /high|medium/.test(x.tc.thinkingLevel || '') || (x.tc.thinkingBudget || 0) > 0)), JSON.stringify(g)); }
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  await H.b?.close?.(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
