// GERÇEK FOTOĞRAF + GERÇEK MODEL SINAMASI (GitHub Actions): yayındaki SATÜRN’ü gerçek tarayıcıda açar, MediaPipe Pose’u (gerçek model, jsdelivr +
// storage.googleapis) yükler ve Wikimedia Commons’tan özgür lisanslı GERÇEK ayakta insan fotoğraflarıyla ölçer.
// REFERANS ÖLÇÜM: fotoğraf bilinen açıyla (±6°) döndürülür → omuz/pelvis eğimi tam o açı kadar değişmeli (geometrik gerçek);
// %50 küçültme → açı değişmemeli; aynı görüntü 3 kez → aynı sonuç. Ayrıca canlı sitede kurtarma ağı (yazılı komut yanıtı) sınanır.
const { chromium } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
const UA = 'SaturnE2E/1.0 (https://github.com/beyhanerden64-rgb/jarvis; test)';
async function candidates() {
  const out = [];
  for (const q of ['standing man full body front view', 'standing woman full body front', 'person standing full length portrait', 'anatomical position standing']) {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=25&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=900&gsrsearch=' + encodeURIComponent(q);
    try {
      const j = await (await fetch(u, { headers: { 'User-Agent': UA } })).json();
      for (const pg of Object.values(j.query?.pages || {})) {
        const ii = pg.imageinfo?.[0]; if (!ii || ii.mime !== 'image/jpeg' || !(ii.height > ii.width * 1.25)) continue;
        const lic = ii.extmetadata?.LicenseShortName?.value || '';
        if (!/^(CC0|Public domain|CC BY(-SA)? [0-9.]+)/i.test(lic)) continue;
        out.push({ title: pg.title, url: ii.thumburl || ii.url, lic, src: ii.descriptionurl });
      }
    } catch (e) { console.log('Commons arama hatası:', e.message); }
  }
  return [...new Map(out.map(o => [o.url, o])).values()];
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} localStorage.setItem('jarvisapp.sade.on', 'false'); localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); for (const [k, v] of Object.entries({ 'set.openGreet': '0', 'set.omegaAuto': '0', 'set.proLevel': 'kapali', 'set.ultronProactive': '0', 'set.picksAuto': '0', 'set.merakOn': '0', 'set.autoCore': '0' })) localStorage.setItem('jarvisapp.' + k, JSON.stringify(v)); });
  await p.goto(URL0 + '?e2e=' + Date.now()); await p.waitForTimeout(6000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js?v="]')?.src.match(/v=([\d.]+)/)?.[1]));
  const R = []; const ok = (ad, c, x = '') => { R.push([ad, !!c]); console.log((c ? 'PASS ' : 'FAIL ') + ad + (x ? ' · ' + x : '')); };

  /* ---- 1) kurtarma ağı canlı sitede ---- */
  const type = async q => { await p.click('#prompt'); await p.fill('#prompt', q); await p.keyboard.press('Enter'); await p.waitForTimeout(2500); return p.evaluate(() => [...document.querySelectorAll('#feed .msg.ai')].at(-1)?.innerText || ''); };
  let a = await type('daha yavaş konuş'); ok('canlı site: yazı kutusu + Enter → yanıt', /yavaş konuşacağım/i.test(a), a.slice(0, 80));
  await p.evaluate(() => { window.jarvisKurtarma.inner.lc = () => { throw Error('modül arızası (sınama)'); }; });
  a = await type('normal hızda konuş'); ok('canlı site: modül zinciri çökükken bile yanıt (kurtarma ağı)', /normal hızıma/i.test(a), a.slice(0, 80));
  a = await type('neden cevap vermiyorsun'); await p.waitForTimeout(2000); a = await p.evaluate(() => { const L = [...document.querySelectorAll('#feed .msg.ai')].map(d => d.innerText); return L.filter(t => /SİSTEM TANISI/.test(t)).pop() || L.at(-1) || ''; });
  ok('canlı site: tanı ekranda ve arızayı gösteriyor', /SİSTEM TANISI/.test(a) && /modül arızası/.test(a), a.split('\n').slice(0, 4).join(' | '));

  /* ---- 2) gerçek model + gerçek fotoğraflar ---- */
  const t0 = Date.now(); const eng = await p.evaluate(async () => { try { const e = await window.jarvisBeden.engine('full'); return e.info; } catch (e) { return 'HATA ' + e.message; } });
  ok('MediaPipe Pose gerçek modeli yüklendi', !/^HATA/.test(eng), `${eng} · ${((Date.now() - t0) / 1000).toFixed(1)} sn`);
  const C = await candidates(); console.log('Commons aday fotoğraf:', C.length);
  let used = 0; const ERR = [], FLAGGED = [], SC = [], REP = []; let YOK = 0;
  for (const c of C) {
    if (used >= 5) break;
    let buf; try { const r = await fetch(c.url, { headers: { 'User-Agent': UA } }); if (!r.ok) continue; buf = Buffer.from(await r.arrayBuffer()); } catch { continue; }
    const dataUrl = 'data:image/jpeg;base64,' + buf.toString('base64');
    const res = await p.evaluate(async src => {
      const B = window.jarvisBeden, im = new Image(); im.src = src; await im.decode();
      const W0 = im.naturalWidth, H0 = im.naturalHeight, eng = await B.engine('full');
      const variant = (deg, scale = 1) => { const a = deg * Math.PI / 180, w = W0 * scale, h = H0 * scale, cw = Math.ceil(Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))), ch = Math.ceil(Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a))); const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cw, ch); x.translate(cw / 2, ch / 2); x.rotate(a); x.drawImage(im, -w / 2, -h / 2, w, h); return { cv, a, w, h, cw, ch }; };
      const meas = async v => { const r = await eng.detect(v.cv); if (!r) return null; const m = B.metrics(r.lm, v.cw, v.ch, 'ön'); const g = k => m.find(x => x.k === k); return { lm: r.lm, omuz: g('omuz').deger, pelvis: g('pelvis').deger, vis: Math.min(...[11, 12, 23, 24, 25, 26, 27, 28].map(i => r.lm[i].v)), pmO: B.sensitivity(r.lm, v.cw, v.ch, 'ön', 'omuz'), pmP: B.sensitivity(r.lm, v.cw, v.ch, 'ön', 'pelvis') }; };
      const v0 = variant(0); const m0 = await meas(v0); if (!m0) return { yok: true, W0, H0 };
      /* referans: orijinal noktaların aynı dönüşümle geometrik olarak döndürülmesi */
      const refRot = (deg) => { const v = variant(deg), ca = Math.cos(v.a), sa = Math.sin(v.a); const L = m0.lm.map(p => { const x = p.x * W0 - W0 / 2, y = p.y * H0 - H0 / 2; return { ...p, x: (x * ca - y * sa + v.cw / 2) / v.cw, y: (x * sa + y * ca + v.ch / 2) / v.ch }; }); const m = B.metrics(L, v.cw, v.ch, 'ön'); return { v, omuz: m.find(x => x.k === 'omuz').deger, pelvis: m.find(x => x.k === 'pelvis').deger }; };
      const st = await B.stability(eng, v0.cv, v0.cw, v0.ch, 'ön', m0.lm.map(p => ({ ...p })));
      const out = { W0, H0, m0: { omuz: m0.omuz, pelvis: m0.pelvis, vis: m0.vis, pmO: m0.pmO, pmP: m0.pmP }, stab: { omuz: st.omuz, pelvis: st.pelvis, n: st._n }, rot: [] };
      for (const d of [6, -6]) { const ref = refRot(d), m = await meas(ref.v); out.rot.push({ d, refO: ref.omuz, refP: ref.pelvis, olcO: m?.omuz, olcP: m?.pelvis }); }
      const s = await meas(variant(0, 0.5)); out.scale = { omuz: s?.omuz, pelvis: s?.pelvis };
      const rep = []; for (let i = 0; i < 3; i++) rep.push((await meas(v0))?.omuz); out.rep = rep;
      return out;
    }, dataUrl).catch(e => ({ hata: e.message }));
    if (res.hata || res.yok || res.m0.vis < 0.7) { console.log('atlandı:', c.title, res.hata || (res.yok ? 'kişi bulunamadı' : 'görünürlük düşük ' + res.m0?.vis?.toFixed(2))); continue; }
    used++;
    console.log(`\nFOTOĞRAF ${used}: ${c.title} (${c.lic}) ${c.src} · ${res.W0}×${res.H0}`);
    console.log(`  orijinal: omuz ${res.m0.omuz.toFixed(2)}° ±${res.m0.pmO.toFixed(2)} · pelvis ${res.m0.pelvis.toFixed(2)}° ±${res.m0.pmP.toFixed(2)} · en düşük görünürlük ${res.m0.vis.toFixed(2)}`);
    console.log(`  model kararlılığı (uygulamanın kendi ± değeri): omuz ±${res.stab.omuz?.toFixed(2)} · pelvis ±${res.stab.pelvis?.toFixed(2)} (${res.stab.n} algılama)`);
    const flag = { omuz: res.stab.omuz > 3, pelvis: res.stab.pelvis > 3 };
    for (const r of res.rot) {
      if (r.olcO == null) { console.log(`  döndürme ${r.d > 0 ? '+' : ''}${r.d}°: model kişiyi BULAMADI (uygulama “kişi bulunamadı” der — uydurmaz)`); YOK++; continue; }
      for (const [k, ref, olc] of [['omuz', r.refO, r.olcO], ['pelvis', r.refP, r.olcP]]) {
        const e = Math.abs(olc - ref);
        console.log(`  döndürme ${r.d > 0 ? '+' : ''}${r.d}° ${k}: referans ${ref.toFixed(2)} ölçülen ${olc.toFixed(2)} → hata ${e.toFixed(2)}°${flag[k] ? ' [uygulama GÜVENİLMEZ işaretli]' : ''}`);
        if (flag[k]) FLAGGED.push(e); else ERR.push(e);
      }
    }
    for (const k of ['omuz', 'pelvis']) { const dS = Math.abs(res.scale[k] - res.m0[k]); if (!flag[k] && isFinite(dS)) SC.push(dS); }
    const dR = Math.max(...res.rep) - Math.min(...res.rep); REP.push(dR);
  }
  const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  console.log(`\nGERÇEK FOTOĞRAF DOĞRULAMASI (${used} fotoğraf): işaretsiz ölçümlerde döndürme referansına göre ortalama mutlak hata ${mean(ERR).toFixed(2)}° · en büyük ${Math.max(...ERR).toFixed(2)}° (n=${ERR.length}) · GÜVENİLMEZ işaretlilerde ortalama ${FLAGGED.length ? mean(FLAGGED).toFixed(2) + '°' : '—'} (n=${FLAGGED.length}) · kişi bulunamayan çeşitleme ${YOK}`);
  ok('işaretsiz (güvenilir sayılan) ölçümlerde hata ≤2,5°', ERR.length >= 6 && Math.max(...ERR) <= 2.5, `en büyük ${Math.max(...ERR).toFixed(2)}° · n=${ERR.length}`);
  ok('büyük hatalı ölçümler (>2,5°) uygulamada GÜVENİLMEZ işaretliydi', FLAGGED.filter(e => e > 2.5).length === [...FLAGGED, ...ERR].filter(e => e > 2.5).length, `işaretli büyük hata ${FLAGGED.filter(e => e > 2.5).length}`);
  ok('%50 küçültme: işaretsiz ölçümler ≤2,5° aynı', SC.length && Math.max(...SC) <= 2.5, `en büyük ${Math.max(...SC).toFixed(2)}° · n=${SC.length}`);
  ok('aynı görüntü tekrar → aynı sonuç (≤0,1°)', Math.max(...REP) <= 0.1, `en büyük ${Math.max(...REP).toFixed(3)}°`);
  ok('en az 2 gerçek fotoğrafla sınandı', used >= 2, `${used} fotoğraf`);
  await p.evaluate(() => { location.reload(); }); await p.waitForTimeout(6000); /* kurtarma sınamasındaki bozuk zinciri temizle */

  /* ---- 2b) 3B açılar gerçek fotoğrafta + gerçek yürüyüş videosu ---- */
  const C2 = C.slice(0, 6);
  for (const c of C2) {
    let buf; try { const r = await fetch(c.url, { headers: { 'User-Agent': UA } }); if (!r.ok) continue; buf = Buffer.from(await r.arrayBuffer()); } catch { continue; }
    const j = await p.evaluate(async src => { const im = new Image(); im.src = src; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.getContext('2d').drawImage(im, 0, 0); const r = await (await window.jarvisBeden.engine('full')).detect(cv); if (!r?.world) return null; return window.jarvisBeden2.joints3D(r.world).map(x => [x.ad, x.deger]); }, 'data:image/jpeg;base64,' + buf.toString('base64')).catch(() => null);
    if (!j) continue;
    const dz = j.filter(x => /Diz fleksiyonu/.test(x[0])).map(x => x[1]);
    console.log('3B açılar (ayakta duran kişi):', j.map(x => `${x[0]} ${x[1].toFixed(0)}°`).join(' · '));
    ok('gerçek fotoğrafta 3B diz fleksiyonu ayakta duruşla uyumlu (<25°)', dz.length === 2 && dz.every(d => d >= 0 && d < 25), dz.map(d => d.toFixed(1)).join(' / '));
    break;
  }
  let vids = [];
  for (const q of ['walking gait side view', 'person walking treadmill', 'human gait walking']) {
    try { const j = await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url|size|mime|extmetadata&gsrsearch=' + encodeURIComponent(q + ' filetype:video'), { headers: { 'User-Agent': UA } })).json();
      for (const pg of Object.values(j.query?.pages || {})) { const ii = pg.imageinfo?.[0]; if (!ii || !/webm/.test(ii.mime) || ii.size > 25e6 || !(ii.duration > 4)) continue; const lic = ii.extmetadata?.LicenseShortName?.value || ''; if (!/^(CC0|Public domain|CC BY)/i.test(lic)) continue; vids.push({ title: pg.title, url: ii.url, lic, src: ii.descriptionurl }); } } catch {}
  }
  vids = [...new Map(vids.map(v => [v.url, v])).values()]; console.log('Commons yürüyüş videosu adayı:', vids.length);
  let gdone = 0;
  for (const v of vids.slice(0, 6)) {
    let buf; try { const r = await fetch(v.url, { headers: { 'User-Agent': UA } }); if (!r.ok) continue; buf = Buffer.from(await r.arrayBuffer()); } catch { continue; }
    const g = await p.evaluate(async b64 => { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); try { const g = await window.jarvisBeden2.gaitVideo(new File([bin], 'v.webm', { type: 'video/webm' })); return { adim: g.adim, kadans: g.kadans, simetri: g.simetri, yan: g.yan, kareler: g.kareler, dizSol: g.dizSol, dizSag: g.dizSag }; } catch (e) { return { hata: e.message }; } }, buf.toString('base64'));
    console.log(`VİDEO: ${v.title} (${v.lic}) ${v.src} →`, JSON.stringify(g));
    if (g.hata) continue;
    gdone++; ok(`gerçek video ${gdone}: kadans fizyolojik aralıkta (60–150 adım/dk), en az 4 adım`, g.adim >= 4 && g.kadans >= 60 && g.kadans <= 150, `kadans ${g.kadans?.toFixed(0)} · ${g.adim} adım · simetri %${g.simetri?.toFixed(1)} · diz ${g.dizSol?.toFixed(0)}/${g.dizSag?.toFixed(0)}`);
    if (gdone >= 2) break;
  }
  if (!gdone) console.log('UYARI: uygun özgür lisanslı yürüyüş videosu işlenemedi — video sınaması yapılamadı (başarılı sayılmadı).');

  /* ---- 3) öz-test ve tarama canlı sitede ---- */
  await p.evaluate(() => typedTurn('beden zekası testi')); await p.evaluate(() => typedTurn('beden zekası 2 testi')); await p.waitForTimeout(3500);
  a = await p.evaluate(() => [...document.querySelectorAll('#feed .msg.ai')].map(m => m.innerText).filter(t => /BEDEN ZEKÂSI TESTİ/.test(t)).at(-1) || '');
  ok('canlı site: beden zekâsı öz-testi 8/8', /8\/8/.test(a), a.split('\n')[0]);
  const a2 = await p.evaluate(() => [...document.querySelectorAll('#feed .msg.ai')].map(m => m.innerText).filter(t => /BEDEN ZEKÂSI 2 TESTİ/.test(t)).at(-1) || '');
  ok('canlı site: beden zekâsı 2 öz-testi 8/8', /8\/8/.test(a2), a2.split('\n')[0]);
  console.log('\nSAYFA HATALARI:', errs.filter(e => !/modül arızası/.test(e)).slice(0, 5).join(' | ') || 'yok');
  console.log(`\nSONUÇ: ${R.filter(r => r[1]).length}/${R.length} geçti`);
  await b.close(); process.exit(R.every(r => r[1]) ? 0 : 1); /* bakım: başarısız test CI'ı yeşil geçirmez */
})();
