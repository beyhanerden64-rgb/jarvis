// PRISM ANATOMİ — GERÇEK TARAYICI + GERÇEK MODEL SINAMASI (GitHub Actions; Linux Chromium, Linux WebKit=iPhone 13 öykünmesi, Windows Chromium).
// Yayındaki SATÜRN açılır; 297 yapılı BodyParts3D modeli WebGL’de çizilir; MediaPipe Hand Landmarker (gerçek model) MediaPipe’ın KENDİ test
// fotoğraflarında (Apache-2.0, storage.googleapis.com/mediapipe-assets: yumruk, işaret, döndürülmüş işaret, zafer, başparmak) çalıştırılır ve
// SATÜRN’ün jest sınıflandırıcısı bilinen pozla karşılaştırılır. PubChem’den GERÇEK kafein 3B yapısı alınır (24 atom). FPS/çizim ms ölçülür
// (CI sanal makinesinde GPU yok → yazılımsal WebGL; gerçek cihaz FPS’i DEĞİLDİR, öyle raporlanır).
const pw = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
const BR = process.env.BR || 'chromium', DEV = process.env.DEV || '';
const IMGS = [['fist', 'fist', g => g === 'fist'], ['pointing_up', 'point', g => g === 'point'], ['pointing_up_rotated', 'point', g => g === 'point'], ['victory', 'zafer (tanımsız → eylem yok)', g => g !== 'pinch' && g !== 'point'], ['thumb_up', 'başparmak (kıstırma/işaret değil)', g => g !== 'pinch' && g !== 'point']];
(async () => {
  const b = await pw[BR].launch(BR === 'chromium' ? { args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] } : {});
  const ctx = await b.newContext({ ...(DEV ? pw.devices[DEV] : { viewport: { width: 1280, height: 860 } }), locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/due to access control checks|Failed to fetch|Load failed|NetworkError/.test(e.message)) errs.push(e.message); }); // ağ/CORS reddi (Safari ifadesi dahil) kod hatası değil: haber vb. yedek geçide geçer
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { void window.localStorage; } catch { return; } /* korumalı iframe (uygulama önizlemesi): test betiği oraya yazamaz */ localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); for (const [k, v] of Object.entries({ 'set.openGreet': '0', 'set.omegaAuto': '0', 'set.proLevel': 'kapali', 'set.ultronProactive': '0', 'set.picksAuto': '0', 'set.merakOn': '0', 'set.autoCore': '0', 'set.eodOn': '0' })) localStorage.setItem('jarvisapp.' + k, JSON.stringify(v)); sessionStorage.setItem('jarvis.booted', '1'); });
  await p.goto(URL0 + '?e2e=' + Date.now()); await p.waitForTimeout(6000);
  console.log('PLATFORM', BR, DEV || 'masaüstü', process.platform, '· SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js?v="]')?.src.match(/v=([\d.]+)/)?.[1]));
  const R = []; const ok = (ad, c, x = '') => { R.push([ad, !!c]); console.log((c ? 'PASS ' : 'FAIL ') + ad + (x ? ' · ' + x : '')); };
  const waitAI = async (re, ms = 60000) => { await p.waitForFunction(r => [...document.querySelectorAll('#feed .msg.ai')].some(b => new RegExp(r).test(b.textContent)), re, { timeout: ms }).catch(() => {}); return p.evaluate(r => [...document.querySelectorAll('#feed .msg.ai')].filter(b => new RegExp(r).test(b.textContent)).at(-1)?.textContent || '', re); };

  await p.evaluate(() => typedTurn('anatomi testi')); const ST = await waitAI('PRISM ANATOMİ TESTİ'); ok('öz-test', /TESTİ 10\/10/.test(ST), ST.split('\n')[0]);
  const t0 = Date.now(); await p.evaluate(() => typedTurn('anatomiyi aç')); const O = await waitAI('PRISM anatomi açık', 90000);
  ok('canlı sitede model indi ve sahne kuruldu', /297 gerçek yapı/.test(O), `${((Date.now() - t0) / 1000).toFixed(1)} sn`);
  await p.waitForTimeout(4000);
  const perf = await p.evaluate(() => ({ fps: jarvisAnatomi.M.fps, r: [...jarvisAnatomi.M.rMs].sort((a, b) => a - b)[jarvisAnatomi.M.rMs.length >> 1], pr: jarvisAnatomi.A.r.getPixelRatio(), gl: (() => { const g = jarvisAnatomi.A.r.getContext(), d = g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); })() }));
  ok('çizim ölçüldü (CI: GPU yok, yazılımsal)', perf.fps > 0, `FPS ${perf.fps.toFixed(1)} · çizim ortanca ${perf.r?.toFixed(1)} ms · piksel×${perf.pr} · ${perf.gl}`);
  const px = await p.evaluate(() => { const A = jarvisAnatomi.A; A.r.render(A.scene, A.cam); const g = A.r.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, a = new Uint8Array(4 * 30 * 30); g.readPixels((w >> 1) - 15, (h >> 1) - 15, 30, 30, g.RGBA, g.UNSIGNED_BYTE, a); let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 0) n++; return n; });
  ok('WebGL ekranın ortasına anatomi çizdi', px > 400, px + ' piksel');
  await p.screenshot({ path: `anatomi-${BR}${DEV ? '-iphone' : ''}-${process.platform}.png` });

  /* gerçek el modeli + MediaPipe’ın kendi test fotoğrafları */
  const H = await p.evaluate(async (IM) => {
    const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35', m = await import(CDN + '/vision_bundle.mjs'), fs = await m.FilesetResolver.forVisionTasks(CDN + '/wasm');
    const mk = d => m.HandLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: d }, runningMode: 'IMAGE', numHands: 2 });
    const lm = await mk('GPU').catch(() => mk('CPU')); const out = [];
    for (const [n] of IM) { const img = new Image(); img.crossOrigin = 'anonymous'; img.src = 'https://storage.googleapis.com/mediapipe-assets/tasks/testdata/vision/' + n + '.jpg'; try { await img.decode(); } catch (e) { out.push({ n, err: 'indirilemedi' }); continue; }
      const t = performance.now(), r = lm.detect(img), ms = performance.now() - t; const L = r.landmarks?.[0]; if (!L) { out.push({ n, ms, hands: 0 }); continue; }
      const f = jarvisAnatomi.features(L, img.naturalWidth / img.naturalHeight); const g = jarvisAnatomi.classify(f, 'none').g; out.push({ n, ms, hands: r.landmarks.length, g, ext: f.ext.map(x => +x.toFixed(2)), pinch: +f.pinch.toFixed(2) }); }
    return out;
  }, IMGS.map(x => [x[0]]));
  for (const [n, beklenen, test] of IMGS) { const h = H.find(x => x.n === n) || {}; ok(`gerçek foto “${n}” → ${beklenen}`, h.hands > 0 && test(h.g), JSON.stringify(h)); }
  const ims = H.filter(h => h.ms).map(h => h.ms).sort((a, b) => a - b); console.log('El çıkarımı (IMAGE kipi, CI CPU) ortanca', ims[ims.length >> 1]?.toFixed(0), 'ms');

  /* gerçek el karelerinden sentetik dizi: kıstır → döndür, kayıp → sabit */
  const q0 = await p.evaluate(() => jarvisAnatomi.A.root.quaternion.y);
  for (let i = 0; i < 14; i++) { await p.evaluate(i => jarvisAnatomi.feed([{ lm: jarvisAnatomi.synthHand(0.4 + i * 0.012, 0.6, 'pinch'), side: 'Right' }]), i); await p.waitForTimeout(33); } // gerçek kamera hızı (30 fps): yavaş makinede zamanlama farkı sonucu bozmasın
  for (let i = 0; i < 12; i++) { await p.evaluate(() => jarvisAnatomi.feed([])); await p.waitForTimeout(20); }
  const q1 = await p.evaluate(() => [jarvisAnatomi.A.root.quaternion.y, jarvisAnatomi.A.ctl.mode]);
  ok('el durum makinesi: kıstır-sürükle döndürür, kayıpta sabit', Math.abs(q1[0] - q0) > 0.05 && q1[1] === 'bos', JSON.stringify(q1));
  await p.evaluate(() => jarvisAnatomi.stopFeed());

  /* ses komutu + gerçek PubChem */
  await p.evaluate(() => typedTurn('patella göster')); await p.waitForTimeout(1500); ok('“patella göster”', /patella/i.test(await p.evaluate(() => [...document.querySelectorAll('#feed .msg.ai')].at(-1)?.textContent || '')));
  await p.evaluate(() => typedTurn('molekül göster: kafein')); const MO = await waitAI('⚛ kafein:', 30000); ok('gerçek PubChem: kafein 24 atom', /24 atom/.test(MO), MO);

  /* HOLOPRISM X: öz-test + gerçek Interactive Segmenter (MediaPipe test fotoğrafı) + GPU hacim çizimi */
  await p.evaluate(() => typedTurn('holoprism testi')); const HT = await waitAI('HOLOPRISM X TESTİ'); ok('HOLOPRISM öz-test', /TESTİ 6\/6/.test(HT), HT.split('\n')[0]);
  const SG = await p.evaluate(async () => { try { const img = new Image(); img.crossOrigin = 'anonymous'; img.src = 'https://storage.googleapis.com/mediapipe-assets/tasks/testdata/vision/cats_and_dogs.jpg'; await img.decode(); const t0 = performance.now(); const r = await jarvisHolo.segmentAt(img, 0.5, 0.5); return { frac: r.frac, w: r.w, ms: Math.round(performance.now() - t0) }; } catch (e) { return { err: e.message }; } });
  ok('gerçek nesne ayırma (Interactive Segmenter)', SG.frac > 0.01 && SG.frac < 0.95, JSON.stringify(SG));
  const VOLR = await p.evaluate(async () => { await jarvisHolo.loadVolume(jarvisHolo.makeNifti(48)); await new Promise(r => setTimeout(r, 800)); const A = jarvisAnatomi.A; A.r.render(A.scene, A.cam); const g = A.r.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, px = new Uint8Array(4); g.readPixels(w >> 1, h >> 1, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return [...px]; });
  ok('MR/BT hacmi GPU ışın yürütme ile çizildi', VOLR[0] > 150, JSON.stringify(VOLR));
  await p.evaluate(() => typedTurn('anatomiye dön')); await p.waitForTimeout(800);
  await p.evaluate(() => typedTurn('anatomiyi kapat')); await p.waitForTimeout(800);
  ok('sayfa hatası yok', !errs.length, errs.join(' | ').slice(0, 300));
  { const O = await p.evaluate(async () => window.jarvisOdak ? (await window.jarvisOdak.selfTest()) : null).catch(e => ({ ok: 0, n: 1, text: e.message })); ok('ses odağı (yalnız SATÜRN’e söylenene tepki) öz-testi', O && O.ok === O.n, O ? O.text.split('\n')[0] + ' · izolasyon: ' + await p.evaluate(() => navigator.mediaDevices?.getSupportedConstraints?.().voiceIsolation ? 'destekleniyor' : 'desteklenmiyor') : 'modül yok'); }
  { const Q = await p.evaluate(async () => window.jarvisSade ? (await window.jarvisSade.selfTest()) : null).catch(e => ({ ok: 0, n: 1, text: e.message })); ok('sade görünüm (yalnız gezegen + tek komut düğmesi) öz-testi', Q && Q.ok === Q.n, Q ? Q.text.replace(/\n/g, ' · ') : 'modül yok'); }
  { const Q = await p.evaluate(async () => window.jarvisEylem ? (await window.jarvisEylem.selfTest()) : null).catch(e => ({ ok: 0, n: 1, text: e.message })); ok('eylem motoru (kamera, söyleyiş yönlendirici) öz-testi', Q && Q.ok === Q.n, Q ? Q.text.replace(/\n/g, ' · ') : 'modül yok'); }
  { const Q = await p.evaluate(async () => window.jarvisAnlam ? (await window.jarvisAnlam.selfTest()) : null).catch(e => ({ ok: 0, n: 1, text: e.message })); ok('anlam yönlendirici öz-testi', Q && Q.ok === Q.n, Q ? Q.text.replace(/\n/g, ' · ') : 'modül yok'); }
  const n = R.filter(r => r[1]).length; console.log(`SONUÇ ${n}/${R.length}`); await b.close(); process.exit(n === R.length ? 0 : 1);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
