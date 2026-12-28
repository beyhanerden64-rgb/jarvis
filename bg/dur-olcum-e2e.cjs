// CI (57.0): “DUR” → ses kesilme süresi + durdurduktan sonra yeni soruya hazır olma. Sahte ses; hoparlör gecikmesi ölçülmez.
const { open } = require('./ortak.cjs'); let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(x ?? null).slice(0, 500))); };
(async () => {
  const H = await open({ reply: () => 'Bu uzun bir yanıttır. '.repeat(30), extra: { 'set.autoListen': '0', 'set.speakOn': '1', 'set.voiceMode': 'device', 'teklif.kapali': true } });
  const p = H.p; await p.waitForTimeout(1500); await p.evaluate(() => { const s = window.speechSynthesis, sp = s.speak.bind(s), ca = s.cancel.bind(s); s.speak = u => { if (u?.text) window.__basladi = performance.now(); return sp(u); }; s.cancel = () => { window.__sustu = performance.now(); return ca(); }; }); const sure = [];
  for (let i = 0; i < 10; i++) {
    /* gerçek yol: sesli soru sorulur, uygulama konuşur, sonra “dur” denir; her turda bir önceki “dur”un beklemesi yeni soruyla kalkmalı */
    const r = await p.evaluate(async i => { window.__sustu = 0; window.__basladi = 0; typedTurn(['saat kaç', 'bugün ayın kaçı', '12 kere 7 kaç'][i % 3], true); for (let k = 0; k < 600 && !window.__basladi; k++) await new Promise(r => setTimeout(r, 5)); if (!window.__basladi) return -1; await new Promise(r => setTimeout(r, 120)); window.__sustu = 0; const t0 = performance.now(); typedTurn('dur', true); for (let k = 0; k < 200 && !window.__sustu; k++) await new Promise(r => setTimeout(r, 5)); return window.__sustu ? window.__sustu - t0 : 9999; }, i); sure.push(Math.round(r)); await p.waitForTimeout(250);
  }
  ok('“dur”dan sonraki her sesli soru yine seslendirilir (10/10)', !sure.includes(-1), sure); sure.sort((a, b) => a - b); console.log(`ÖLÇÜM “dur” → ses kesildi: ortanca ${sure[5]} ms · en uzun ${sure[9]} ms`); ok('“dur” komutu sesi 300 ms içinde keser (10 tekrar)', sure[9] < 300, sure);
  const once = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await p.evaluate(() => typedTurn('saat kaç', false)); await p.waitForTimeout(1200);
  ok('durdurduktan hemen sonra yeni komut cevaplanır (kilit kalmaz)', await p.evaluate(n => /Saat \d\d:\d\d/.test([...document.querySelectorAll('#feed .msg.ai')].slice(n).map(x => x.innerText).join(' ')), once), await p.evaluate(() => [phase, [...document.querySelectorAll('#feed .msg.ai')].slice(-2).map(x => x.innerText)]));
  console.log(F ? F + ' HATA' : 'TÜMÜ GEÇTİ'); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
