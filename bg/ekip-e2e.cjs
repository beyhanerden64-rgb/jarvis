// GERÇEK ORTAM SINAMASI (GitHub Actions, yayındaki SATÜRN): Pyodide ile GERÇEK Python (numpy/pandas/matplotlib), ağ kilidi, süre sınırı;
// Dünya Bankası / NOAA / DSÖ canlı verileri; koşucuya kurulan GERÇEK Ollama yerel modeli (qwen2.5:0.5b) ile “yerel modele sor”.
const { chromium } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  try { await ctx.grantPermissions(['local-network-access'], { origin: new URL(URL0).origin }); } catch {}
  await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { void window.localStorage; } catch { return; } localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); for (const [k, v] of Object.entries({ 'set.openGreet': '0', 'set.omegaAuto': '0', 'set.proLevel': 'kapali', 'set.ultronProactive': '0', 'set.picksAuto': '0', 'set.merakOn': '0', 'set.autoCore': '0', 'set.eodOn': '0' })) localStorage.setItem('jarvisapp.' + k, JSON.stringify(v)); sessionStorage.setItem('jarvis.booted', '1'); });
  await p.goto(URL0 + '?e2e=' + Date.now()); await p.waitForTimeout(6000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js?v="]')?.src.match(/v=([\d.]+)/)?.[1]));
  const R = []; const ok = (ad, c, x = '') => { R.push([ad, !!c]); console.log((c ? 'PASS ' : 'FAIL ') + ad + (x ? ' · ' + String(x).replace(/\s+/g, ' ').slice(0, 300) : '')); };
  const waitAI = async (re, ms = 120000) => { await p.waitForFunction(r => [...document.querySelectorAll('#feed .msg.ai')].some(b => new RegExp(r).test(b.textContent)), re, { timeout: ms }).catch(() => {}); return p.evaluate(r => [...document.querySelectorAll('#feed .msg.ai')].filter(b => new RegExp(r).test(b.textContent)).at(-1)?.textContent || '', re); };
  const say = q => p.evaluate(q => typedTurn(q), q);

  /* Python */
  await say('python: import numpy as np\nprint("ORT", np.mean([1,2,3,4]))'); let a = await waitAI('PYTHON ✓|PYTHON ✗');
  ok('gerçek Python + numpy', /ORT 2\.5/.test(a), a.slice(0, 220));
  let r = await p.evaluate(() => window.jarvisPiton.run('import pandas as pd\ndf=pd.DataFrame({"vas":[7,5,3]})\nprint("PD", df.vas.mean())'));
  ok('pandas', r.ok && /PD 5\.0/.test(r.out), JSON.stringify(r).slice(0, 200));
  r = await p.evaluate(() => window.jarvisPiton.run('import matplotlib.pyplot as plt\nplt.plot([1,2,3],[3,1,2])\nprint("grafik")'));
  ok('matplotlib grafiği PNG olarak döndü', r.ok && r.img && r.img.length > 2000, (r.err || '') + ' img ' + (r.img || '').length);
  r = await p.evaluate(() => window.jarvisPiton.run('import urllib.request\ntry:\n  urllib.request.urlopen("https://example.com", timeout=5)\n  print("AĞ AÇIK")\nexcept Exception as e:\n  print("AĞ KAPALI", type(e).__name__)\ntry:\n  import js\n  print("FETCH", js.fetch)\nexcept Exception as e:\n  print("FETCH YOK")'));
  ok('ağ kilidi: Python internete çıkamadı', r.ok && /AĞ KAPALI/.test(r.out) && !/AĞ AÇIK/.test(r.out), r.out);
  r = await p.evaluate(() => window.jarvisPiton.run('from js import localStorage\nprint(localStorage)').catch(e => ({ ok: false, err: e.message })));
  ok('ana sayfa verisine (localStorage) erişim yok', !r.ok || !/Storage/.test(r.out), (r.err || r.out || '').slice(0, 150));
  const t0 = Date.now(); r = await p.evaluate(() => window.jarvisPiton.run('while True:\n  pass', 45000).then(x => 'bitti', e => e.message));
  ok('sonsuz döngü süre sınırında durduruldu', /bitmedi — durduruldu/.test(r) && Date.now() - t0 < 60000, r);


  /* PDF.js 6.5.438 (güvenlik yükseltmesi) — gerçek PDF çizimi */
  const PDF = await p.evaluate(async () => {
    const pdf = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 44>>stream\nBT /F1 24 Tf 40 100 Td (SATURN PDF) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
    try { const w = await window.jarvisMedya.viewFile({ ad: 'test.pdf' }, new Blob([pdf], { type: 'application/pdf' })); const c = w.body.querySelector('canvas'); return { ok: !!w.verified, canvas: !!c, w: c?.width, text: (w.text || '').slice(0, 40), lib: window.pdfjsLib?.version }; } catch (e) { return { err: e.message }; }
  });
  ok('PDF.js 6.5 gerçek PDF’i çizdi (güvenlik yükseltmesi)', PDF.canvas && /6\.5/.test(PDF.lib || '') && /SATURN PDF/.test(PDF.text || ''), JSON.stringify(PDF));

  /* Dünya verisi (canlı) */
  await say('ülke göstergeleri: Türkiye'); a = await waitAI('ÜLKE GÖSTERGELERİ', 90000); ok('Dünya Bankası canlı (Türkiye)', /Enflasyon \(TÜFE\): [\d.]+% \(20\d\d\)/.test(a) && /Nüfus: [\d.]+ \(20\d\d\)/.test(a), a);
  await say('uzay havası'); a = await waitAI('UZAY HAVASI —|⚠', 60000); ok('NOAA Kp canlı', /Kp [\d.]+ →/.test(a), a);
  await say('salgın haberleri'); a = await waitAI('SALGIN HABERLERİ \\(|⚠', 60000); ok('DSÖ salgın haberleri canlı', /SALGIN HABERLERİ/.test(a), a);

  /* Ollama (koşucuya kuruldu) */
  await say('yerel model durumu'); a = await waitAI('YEREL MODEL', 30000); const has = /bağlı — /.test(a); ok('Ollama bağlantısı', has, a);
  if (has) { await say('yerel modele sor: 2 artı 2 kaç eder? Sadece sayıyı yaz.'); a = await waitAI('internetsiz', 180000); ok('gerçek yerel model yanıtı (4)', /\b4\b|dört/i.test(a), a); }
  ok('sayfa hatası yok', !errs.length, errs.join(' | '));
  const n = R.filter(x => x[1]).length; console.log(`SONUÇ ${n}/${R.length}`); await b.close(); process.exit(n === R.length ? 0 : 1);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
