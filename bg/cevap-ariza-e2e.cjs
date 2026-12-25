// CI (55.5.0): CEVAP YOLU ARIZA TESTİ — yapay zekâ bilerek bozulur; Satürn her durumda (1) süresinde görünür bir sonuç verir, (2) sesli soruda susmaz, (3) SONRAKİ soruyu sorunsuz cevaplar. SAHTE Gemini.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' · ' + JSON.stringify(x).slice(0, 330)); };
const CORS = { 'access-control-allow-origin': '*' }, sse = t => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] }) + '\n\n';
const HATA = { // istek → bozuk davranış
  'hiç yanıt gelmiyor (asılı)': () => {},
  'kota doldu (429)': r => r.fulfill({ status: 429, headers: CORS, contentType: 'application/json', body: '{"error":{"code":429,"message":"RESOURCE_EXHAUSTED"}}' }),
  'sunucu arızası (503)': r => r.fulfill({ status: 503, headers: CORS, contentType: 'application/json', body: '{"error":{"code":503,"message":"overloaded"}}' }),
  'internet yok': r => r.abort('internetdisconnected'),
  'boş cevap': r => r.fulfill({ status: 200, headers: CORS, contentType: 'text/event-stream', body: 'data: {"candidates":[{"content":{"parts":[]},"finishReason":"STOP"}]}\n\n' }),
  'bozuk veri': r => r.fulfill({ status: 200, headers: CORS, contentType: 'text/event-stream', body: 'data: {bozuk\n\n' }),
  'güvenlik süzgeci (SAFETY)': r => r.fulfill({ status: 200, headers: CORS, contentType: 'text/event-stream', body: 'data: {"candidates":[{"finishReason":"SAFETY"}]}\n\n' }),
};
const sor = (p, q, max) => p.evaluate(async ([q, max]) => { const n0 = document.querySelectorAll('#feed .msg').length, s0 = window.__spoken.length, t0 = performance.now(); let bitti = 0; typedTurn(q, true).catch(() => {}).finally(() => bitti = performance.now() - t0); const son = () => [...document.querySelectorAll('#feed .msg')].slice(n0).filter(x => !x.classList.contains('me')).map(x => x.textContent.replace(/Kopyala.*$/s, '').trim()).filter(x => x.replace(/^SATÜRN/, '').length > 2 && !/^(SATÜRN)?(…|🌐 Yapay zekâ şu an yanıt)/.test(x)); let ilk = 0;
  while (performance.now() - t0 < max) { await new Promise(z => setTimeout(z, 100)); if (!ilk && son().length) ilk = performance.now() - t0; if (bitti && ilk) break; } await new Promise(z => setTimeout(z, 1800));
  return { ilkMs: Math.round(ilk), bittiMs: Math.round(bitti), yazi: son().join(' | ').slice(0, 170), ses: window.__spoken.slice(s0).join(' ').slice(0, 90), faz: phase, durum: document.getElementById('status')?.textContent }; }, [q, max]);
(async () => {
  for (const [ad, boz] of Object.entries(HATA)) {
    let bozuk = true; const H = await open({ extra: { 'set.speakOn': '1', 'set.autoListen': '0' }, setup: async (c, p) => {
      await p.route(/generativelanguage|pollinations|groq|openrouter/, r => { const u = r.request().url(); if (/models\?/.test(u)) return r.fallback(); if (!bozuk && /generativelanguage/.test(u)) return r.fulfill({ status: 200, headers: CORS, contentType: 'text/event-stream', body: sse('İyileştim, buradayım Beyhan.') }); return /generativelanguage/.test(u) ? boz(r) : r.abort(); }); } });
    await H.p.waitForTimeout(3500); const a = await sor(H.p, 'bana denizlerin neden tuzlu olduğunu anlat', 45000);
    ok(ad + ': 20 sn içinde görünür sonuç', a.ilkMs && a.ilkMs < 20000, a); ok(ad + ': sesli soruda susmuyor', !!a.ses.trim(), a.ses || a.durum); ok(ad + ': “düşünüyor”da takılı kalmıyor', a.bittiMs && !/thinking/.test(a.faz), [a.bittiMs, a.faz]);
    ok(ad + ': “Tamam.” diye geçiştirmiyor', !/^(SATÜRN)?Tamam\.?$/.test(a.yazi) && !/^Tamam\.?$/.test(a.ses.trim()), [a.yazi.slice(0, 80), a.ses]);
    ok(ad + ': sorun günlüğüne yazıldı', await H.p.evaluate(() => (jarvisSorun?.oku() || []).some(x => /cevap/.test(x.tur))));
    bozuk = false; await H.p.waitForTimeout(500); const b = await sor(H.p, 'peki rüzgâr nasıl oluşur anlat', 20000); ok(ad + ': arıza geçince sonraki soru cevaplanıyor', /İyileştim/.test(b.yazi) && b.ilkMs < 8000, b); await H.b.close(); }
  { let n = 0; const H = await open({ extra: { 'set.speakOn': '1', 'set.autoListen': '0' }, setup: async (c, p) => { await p.route(/generativelanguage/, r => /models\?/.test(r.request().url()) ? r.fallback() : r.fulfill({ status: 200, headers: CORS, contentType: 'text/event-stream', body: n++ ? sse('İkinci denemede geldi.') : 'data: {"candidates":[{"content":{"parts":[]}}]}\n\n' })); } });
    await H.p.waitForTimeout(3500); n = 0; const a = await sor(H.p, 'bana denizlerin neden tuzlu olduğunu anlat', 20000); ok('bir kez boş gelirse kendisi yeniden sorar', /İkinci denemede/.test(a.yazi) && /İkinci denemede/.test(a.ses), a);
    /* telefon sesi tamamen çökerse yerel ses okur */
    const y = await H.p.evaluate(async () => { speechSynthesis.speak = u => setTimeout(() => u.onerror?.({ error: 'synthesis-failed' }), 20); const L = []; jarvisYerelSes.speak = async (t, u) => { L.push(t); u.onstart?.({}); setTimeout(() => u.onend?.({}), 50); return true; }; typedTurn('peki rüzgâr nasıl oluşur anlat', true).catch(() => {}); await new Promise(z => setTimeout(z, 5000)); return { L, faz: phase, gunluk: jarvisSorun.oku().map(x => x.tur) }; });
    ok('telefon sesi çökerse son çare yerel ses okur', y.L.some(t => /İkinci denemede/.test(t)) && y.faz !== 'speaking' && y.gunluk.includes('telefon sesi çalmadı'), y); await H.b.close(); }
  /* 55.5 denetçi bulguları: (a) araç çalıştıktan sonra boş cevap, (b) yeniden denemede aramanın kaybolması, (c) kapanmamış etiket */
  { let sira = [], govde = []; const H = await open({ extra: { 'set.speakOn': '1', 'set.autoListen': '0' }, setup: async (c, p) => { await p.route(/generativelanguage/, r => { if (/models\?/.test(r.request().url())) return r.fallback(); if (!/streamGenerate/.test(r.request().url())) return r.fulfill({ status: 429, headers: CORS, body: '{}' }); govde.push(r.request().postData() || ''); const t = sira.length > 1 ? sira.shift() : sira[0]; return r.fulfill({ status: 200, headers: CORS, contentType: 'text/event-stream', body: t ? sse(t) : HBOS }); }); } });
    const HBOS = 'data: {"candidates":[{"content":{"parts":[]},"finishReason":"STOP"}]}\n\n', ARAC = '⟦ARAC|hava_durumu|Cizre⟧';
    await H.p.waitForTimeout(3500); await H.p.evaluate(() => { window.jarvisRunTools = async () => ({ text: 'hava_durumu|Cizre: BAŞARILI — Cizre 21 derece, açık' }); });
    sira = [ARAC, '', 'Cizre bugün açık.']; const a = await sor(H.p, 'bana denizlerin neden tuzlu olduğunu anlat', 20000); ok('araçtan sonra bir kez boş gelirse yeniden sorar', /bugün açık/.test(a.yazi) && /bugün açık/.test(a.ses), a);
    sira = [ARAC, '']; const b = await sor(H.p, 'peki rüzgâr nasıl oluşur anlat', 20000); ok('araçtan sonra hep boş gelirse araç sonucu okunur, “Tamam.” denmez', /21 derece/.test(b.yazi) && /21 derece|yirmi bir/.test(b.ses), b);
    sira = ['⟦ARAC|hava', 'Yarım etiketten sonra geldi.']; const c = await sor(H.p, 'bana gökkuşağının nasıl oluştuğunu anlat', 20000); ok('kapanmamış etiket boş cevap sayılır', /Yarım etiketten sonra/.test(c.yazi), c);
    await H.p.evaluate(() => { webSearch.wanted = () => true; }); govde = []; sira = ['', 'Aramalı cevap.']; const d = await sor(H.p, 'bana yıldızların neden parladığını anlat', 20000), G = govde.map(g => /google_search/.test(g)); ok('yeniden denemede internet araması korunur', /Aramalı cevap/.test(d.yazi) && G.length >= 2 && G.every(Boolean), [G, d.yazi]); await H.b.close(); }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
