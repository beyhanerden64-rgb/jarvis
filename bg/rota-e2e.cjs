// ROTA TABLOSU + ARKA PLANLAR + YAZI KUTUSU. Her örnek cümle kendi rotasına gitmeli; sonuçlar depodan/tuvalden doğrulanır. Taklit ortam; gerçek telefon kanıtı değildir.
const { open } = require('./ortak.cjs');
(async () => {
  let bad = 0, n = 0; const ok = (ad, c, x = '') => { n++; if (!c) bad++; console.log(`${c ? 'PASS' : 'FAIL'} ${ad}${c ? '' : ' → ' + String(x).slice(0, 300)}`); };
  const H = await open({ extra:{'set.bgOto':0},reply: () => 'MODELE_GITTI', setup: c => c.addInitScript(() => { window.__opens = []; window.open = u => { window.__opens.push(String(u)); return {}; }; }) }), p = H.p; await p.waitForTimeout(5000);
  const kos = async (t, w = 500) => { await p.evaluate(() => { window.__opens.length = 0; window.__a = document.querySelectorAll('#feed .msg.ai').length; }); await p.evaluate(t => { typedTurn(t, false); }, t); await p.waitForTimeout(w); return p.evaluate(() => ({ t: [...document.querySelectorAll('#feed .msg.ai')].slice(window.__a).map(x => x.innerText).join(' || '), op: window.__opens.join(' ') })); };
  let r = await p.evaluate(() => jarvisRota.denetle()); ok(`rota çakışması yok (${r.rota} rota, ${r.ornek} örnek)`, !r.hata.length && r.rota >= 40, r.hata.join(' ; '));
  /* rotalar başka modüllerin sözlerini çalmamalı */
  for (const t of ['arka plan durumu', 'arka plan bütçesi', 'google aç', 'wikipedia aç', 'denek randevu ekle', 'hava nasıl', 'arka plan işleri', 'kamera arka planını aç', 'hastam bayıldı', 'video için arka plan müziği öner', 'satürn kaç uydusu var', 'iptal edilen randevular', 'pazar günü hava nasıl']) { const x = await p.evaluate(t => jarvisRota.bul(t)?.r.id || '', t); ok('karışmamalı: ' + t, !x, x); }

  /* İzole tarayıcıda tamamen yapay deneme kayıtları. */
  const son = () => p.evaluate(() => items.filter(i => i.kind === 'task').at(-1) || {}), led = () => p.evaluate(() => store.get('ledger', []));
  await kos('2 lira market gideri ekle'); await kos('kira gideri ekle 5'); let L = await led(); ok('gider ekle', L.length >= 1 && L[0].type === 'gider' && +L[0].amt === 2 && /market/.test(L[0].desc), JSON.stringify(L));
  r = await kos('en büyük giderim ne'); ok('en büyük gider', /market|kira/i.test(r.t) && /TL/.test(r.t), r.t); const n0 = (await led()).length; r = await kos('son gideri sil'); ok('son gideri sil', (await led()).length === n0 - 1, r.t);
  r = await kos('cuma günü saat 11 e Denek randevu ekle'); let i = await son(); ok('“11 e” metne karışmaz', /T11:00/.test(i.due) && /^Denek/.test(i.text), JSON.stringify(i) + r.t);
  r = await kos('Denek randevusunu cumartesiye al'); i = await son(); ok('randevu cumartesiye taşındı, saat korundu', new Date(i.due).getDay() === 6 && /T11:00/.test(i.due), JSON.stringify(i) + r.t);
  r = await kos('Denek randevusunu pazartesi 15:30 a al'); i = await son(); ok('randevu gün+saat taşındı', new Date(i.due).getDay() === 1 && /T15:30/.test(i.due), JSON.stringify(i) + r.t);
  r = await kos('haftaya salı diş doktoru ekle'); i = await son(); { const d = new Date(i.due + 'T12:00'), b = new Date(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' }) + 'T12:00') /* sayfa Türkiye saatinde; UTC günü 00–03 arası geride kalıyordu */, pzt = new Date(b); pzt.setDate(b.getDate() + ((8 - b.getDay()) % 7 || 7)); const fark = Math.round((d - pzt) / 864e5); ok('haftaya salı = gelecek haftanın salısı', d.getDay() === 2 && fark >= 0 && fark < 7 && i.text === 'diş doktoru', JSON.stringify(i) + r.t); }
  await kos('alışveriş listesine ekmek yumurta peynir ekle'); let A = await p.evaluate(() => Object.values(store.get('lists', {})).flat().map(x => x.t)); ok('liste üç ayrı ürün', A.length === 3, JSON.stringify(A)); r = await kos('listeden ekmeği çıkar'); A = await p.evaluate(() => Object.values(store.get('lists', {})).flat().map(x => x.t)); ok('listeden ekmeği çıkar', A.length === 2 && !A.includes('ekmek'), JSON.stringify(A) + r.t);
  r = await kos('wikipedia skolyoz'); ok('wikipedia', /wikipedia\.org.*skolyoz/.test(r.op), r.t + r.op); r = await kos('googleda ara ucuz uçak bileti'); ok('googleda ara', /google\.com\/search\?q=ucuz/.test(r.op), r.t + r.op);
  r = await kos('kıble ne tarafta'); ok('kıble (Cizre ≈ 188°)', /18\d|19\d/.test(r.t) && /güney/.test(r.t), r.t); r = await kos('vazgeç'); ok('vazgeç', !/MODELE/.test(r.t) && r.t, r.t); r = await kos('yenilikler neler'); ok('yenilikler', r.t.includes(await p.evaluate(() => APP_V)), r.t);

  /* arka planlar */
  const wgl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl')); const durum = () => p.evaluate(() => jarvisArka.durum()), mod = () => p.evaluate(() => JSON.parse(localStorage.getItem('jarvisapp.set.bgMode') || '"ikili"'));
  ok('geçiş kapalıysa sahne dosyası açılışta yüklenmez', await p.evaluate(() => !window.jarvisSahneler));
  const sz = await p.evaluate(async () => { const S = await jarvisArka.yukle(); return { n: S.liste.length, tek: new Set(S.liste.map(x => x.id)).size, eksik: S.liste.flatMap(x => x.soz.split('|')).filter(w => !jarvisArka.SOZ.includes(w)) }; }); ok(`en az 10 yeni arka plan (${sz.n})`, sz.n >= 10 && sz.tek === sz.n && !sz.eksik.length, JSON.stringify(sz));
  if (!wgl) console.log('ATLANDI (bu test tarayıcısında WebGL yok): çizim kontrolleri');
  else {
    const dr = await p.evaluate(async () => { const out = [], c = document.createElement('canvas'); c.width = 96; c.height = 60; const g = c.getContext('webgl', { preserveDrawingBuffer: true }); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); for (const s of jarvisSahneler.liste) { const mk = (t, x) => { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); return h; }; const P = g.createProgram(), f = mk(g.FRAGMENT_SHADER, jarvisSahneler.kaynak(s)); g.attachShader(P, mk(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(P, f); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) { out.push([s.id, 'derlenmedi ' + g.getShaderInfoLog(f)]); continue; } g.useProgram(P); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.viewport(0, 0, 96, 60); const u = k => g.getUniformLocation(P, k); g.uniform2f(u('R'), 96, 60); g.uniform1f(u('K'), 1); g.uniform1f(u('S'), 0.1); const al = t => { g.uniform1f(u('T'), t); g.drawArrays(g.TRIANGLES, 0, 3); const x = new Uint8Array(96 * 60 * 4); g.readPixels(0, 0, 96, 60, g.RGBA, g.UNSIGNED_BYTE, x); return x; }; const a = al(20), z = al(23); let par = 0, fark = 0; for (let i = 0; i < a.length; i += 4) { par += a[i] + a[i + 1] + a[i + 2]; fark += Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]); } par /= 5760 * 3; fark /= 5760 * 3; if (par < 4 || par > 200 || fark < 0.3) out.push([s.id, `parlaklık ${par.toFixed(1)} hareket ${fark.toFixed(2)}`]); } return out; }); ok('bütün sahneler derlenir, boş değildir ve hareket eder', !dr.length, JSON.stringify(dr));
    r = await kos('hey Satürn arka planını değiştir', 3500); let a = await durum(); ok('“hey Satürn arka planını değiştir” → yeni sahne', /^sahne:/.test(await mod()) && a.calisiyor && a.kare > 0 && /Arka plan:/.test(r.t), JSON.stringify(a) + r.t);
    const gor = [a.secili]; for (let k = 0; k < 2; k++) { await kos('arka planını değiştir', 3000); gor.push((await durum()).secili); } ok('her söyleyişte farklı sahne', new Set(gor).size === 3, gor.join());
    await kos('önceki arka plan', 3000); ok('önceki arka plan', (await durum()).secili === gor[1]); for (const [t, id] of [['arka planı kara delik yap', 'karadelik'], ['arka plan kuzey ışıkları', 'kuzey'], ['neon şehir arka planı', 'neonsehir']]) { await kos(t, 3000); ok(t, (await durum()).secili === id, JSON.stringify(await durum())); }
    r = await kos('arka planlar', 2500); ok('galeri açılır', await p.evaluate(() => document.querySelectorAll('#arkaGal .ak').length) === sz.n + 2, r.t); await p.evaluate(() => document.querySelector('#arkaGal [data-id="retro"]').click()); await p.waitForTimeout(2500); ok('galeriden dokununca uygulanır', (await durum()).secili === 'retro'); await p.keyboard.press('Escape'); ok('Esc galeriyi kapatır', await p.evaluate(() => !document.getElementById('arkaGal')));
    await p.reload(); await p.waitForTimeout(6500); a = await durum(); ok('yeniden açılışta seçim korunur', a.secili === 'retro' && a.calisiyor, JSON.stringify(a));
    await p.evaluate(() => { window.__opens = []; }); await kos('arka planı eski haline getir', 1500); a = await durum(); ok('eski haline döner, çizim durur', await mod() === 'ikili' && !a.calisiyor, JSON.stringify(a));
    // 57.0.1: uygulama ve gerçek WebGL üzerinden. Tarayıcı profili fiziksel telefon değildir.
    await p.setViewportSize({width:390,height:844});
    await p.evaluate(()=>jarvisArka.sec('tutulma'));
    await p.waitForTimeout(850);
    const renk=await p.evaluate(()=>{
      const z=jarvisYerelCoz('arka plan rengini mor yap');
      return {sonuc:z.local,...jarvisArka.durum()};
    });
    ok('yeni sahne ve Türkçe renk komutu',renk.secili==='tutulma'&&renk.palet==='Mor'&&renk.kare>0,JSON.stringify(renk));
    await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(900);
    const sabit=await durum();await p.waitForTimeout(900);const tekrar=await durum();
    ok('hareket azaltılınca yeni kare çizilmez',sabit.sabit&&sabit.kare===tekrar.kare,JSON.stringify([sabit,tekrar]));
    await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForTimeout(1200);
    const hareket=await durum();
    ok('hareket kaldığı yerden devam eder',hareket.kare>tekrar.kare,JSON.stringify(hareket));
    await p.evaluate(()=>{document.getElementById('sahneAc').click();});
    await p.waitForSelector('#arkaGal .ak');
    const mobil=await p.evaluate(()=>{const g=document.getElementById('arkaGal');return {palet:g.querySelectorAll('.tints button').length,sahne:g.querySelectorAll('.ak').length,tasma:g.scrollWidth-g.clientWidth};});
    ok('390 piksel genişlikte 39 kart ve 11 renk taşmıyor',mobil.palet===11&&mobil.sahne===39&&mobil.tasma<2,JSON.stringify(mobil));
    await p.keyboard.press('Escape');await p.evaluate(()=>jarvisArka.sec('ikili'));
    await p.setViewportSize({width:1440,height:900});
  }
  // Canlı sağlayıcı çağrısı yapılmaz. Model listesi ve olumsuz durumlar taklit edilir.
  await p.route('https://generativelanguage.googleapis.com/**/models?*',r=>r.fulfill({json:{models:[
    {name:'models/gemini-3-pro-preview',supportedGenerationMethods:['generateContent']},
    {name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']},
    {name:'models/gemini-3-pro-image',supportedGenerationMethods:['generateContent']},
    {name:'models/gemini-3-pro',supportedGenerationMethods:['embedContent']}]}}));
  const model=await p.evaluate(async()=>{
    const btn=document.getElementById('akilTara'),s=document.getElementById('akilTercih');
    await btn.onclick();return {secili:s.value,adlar:[...s.options].map(o=>o.value),durum:document.getElementById('akilBilgi').textContent};
  });
  ok('gelişmiş model listesi metinle sınırlı ve ilk seçim otomatik',model.secili===''&&model.adlar.length===3&&model.adlar.includes('gemini-3-pro-preview')&&model.adlar.includes('gemini-3-flash'),JSON.stringify(model));
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' ; ')); await H.b.close();

  /* yazı kutusu: her ekranda kullanılabilir genişlik, üst üste binme yok */
  for (const v of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) { const M = await open({ reply: () => 'x', viewport: v, ctxOpts: { viewport: v } }); await M.p.waitForTimeout(4500); const o = await M.p.evaluate(() => { const g = e => e.getBoundingClientRect(), P = g(document.getElementById('prompt')), K = [...document.getElementById('composer').querySelectorAll('button')].filter(b => b.offsetWidth).map(b => [b.id, g(b)]), bolt = document.getElementById('satBolt'); if (bolt?.offsetWidth && !K.some(x => x[0] === 'satBolt')) K.push(['satBolt', g(bolt)]); const kes = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; return { w: Math.round(P.width), bin: K.filter(([, k]) => kes(P, k)).map(x => x[0]), dis: K.filter(([, k]) => k.right > innerWidth + 1 || k.left < -1).map(x => x[0]), tas: document.documentElement.scrollWidth - innerWidth }; }); ok(`yazı kutusu ${v.width}px (genişlik ${o.w})`, o.w >= Math.min(230, v.width * 0.6) && !o.bin.length && !o.dis.length && o.tas <= 0, JSON.stringify(o)); await M.b.close(); }
  console.log(`sonuç: ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü', e.message); process.exit(1); });
