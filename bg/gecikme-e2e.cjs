// GECİKME: (ilk) ilk model takılır, ikincisi cevap verir · (hep) bütün modeller cevapsız · (akis) akış ortada takılır. Taklit ağ (sayfa içi); gerçek sağlayıcı ölçümü değildir.
const { open } = require('./ortak.cjs');
(async () => {
  const H = await open({ reply: () => 'Tamam.' }), p = H.p; let bad = 0;
  await p.evaluate(() => {
    const f = window.fetch, enc = new TextEncoder(), sse = t => enc.encode('data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] }) + '\n\n'); window.__kip = ''; window.__n = 0;
    window.fetch = (u, o = {}) => { const s = String(u?.url || u); if (/pollinations/.test(s)) return Promise.reject(new TypeError('kapalı')); if (!/:streamGenerateContent/.test(s) || !window.__kip) return f(u, o);
      const n = ++window.__n; if (window.__kip === 'hep' || (window.__kip === 'ilk' && n === 1)) return new Promise((_, no) => { const k = () => no(new DOMException('Aborted', 'AbortError')); if (o.signal?.aborted) k(); o.signal?.addEventListener('abort', k); });
      return Promise.resolve(new Response(new ReadableStream({ start(c) { c.enqueue(sse('Merhaba, cevap burada.')); if (window.__kip !== 'akis') c.close(); } }), { status: 200, headers: { 'Content-Type': 'text/event-stream' } })); };
  });
  const olc = async (k, soru, sinir, beklenen) => { const t0 = Date.now(); await p.evaluate(([k, s]) => { window.__kip = k; window.__n = 0; window.__bitti = null; typedTurn(s, false).finally(() => { window.__bitti = [...document.querySelectorAll('#feed .msg.ai')].at(-1)?.textContent.includes('cevap burada') ? 'cevap' : 'hata mesajı'; window.__bn = window.__n; }); }, [k, soru]);
    await p.waitForFunction(() => window.__bitti !== null, null, { timeout: Number(process.env.EN_FAZLA || 90000) }).catch(() => {}); const sn = (Date.now() - t0) / 1000, r = await p.evaluate(() => [window.__bitti, window.__n]), ok = r[0] !== null && r[1] > 0 && sn <= sinir; if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${k}: ${r[0] === null ? 'HÂLÂ BEKLİYOR, ' : ''}${sn.toFixed(1)} sn (sınır ${sinir}) · ${r[1]} model isteği · ${r[0]}`); await p.evaluate(() => { try { controller?.abort(); } catch {} }); await p.waitForTimeout(500); };
  await olc('ilk', 'bana kısaca kendinden bahset', 14); await olc('hep', 'bana kısaca denizden bahset', 34); await olc('akis', 'bana kısaca dağdan bahset', 38);
  await H.b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü', e.message); process.exit(1); });
