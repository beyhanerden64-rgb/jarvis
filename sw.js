'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-52.46';
const SHELL = ['./', 'app.js?v=52.46', 'plus.js?v=52.46', 'kaynak.js?v=52.46', 'hud.js?v=52.46', 'features.js?v=52.46', 'control.js?v=52.46', 'voices.js?v=52.46', 'social.js?v=52.46', 'agent.js?v=52.46', 'figure.js?v=52.46', 'sentinel.js?v=52.46', 'brain.js?v=52.46', 'pro.js?v=52.46', 'ultra.js?v=52.46', 'klinik.js?v=52.46', 'live.js?v=52.46', 'research.js?v=52.46', 'research2.js?v=52.46', 'markets.js?v=52.46', 'news.js?v=52.46', 'imagegen.js?v=52.46', 'visual.js?v=52.46', 'research3.js?v=52.46', 'klinik2.js?v=52.46', 'forecast.js?v=52.46', 'picks.js?v=52.46', 'expert.js?v=52.46', 'voice2.js?v=52.46', 'ultron.js?v=52.46', 'ultron-life.js?v=52.46', 'guardian.js?v=52.46', 'uretken.js?v=52.46', 'gunluk.js?v=52.46', 'pratik.js?v=52.46', 'izle.js?v=52.46', 'video.js?v=52.46', 'analiz.js?v=52.46', 'verim.js?v=52.46', 'ekler.js?v=52.46', 'ek26.js?v=52.46', 'ek27.js?v=52.46', 'ek28.js?v=52.46', 'ek29.js?v=52.46', 'yeni.js?v=52.46', 'entegre.js?v=52.46', 'yeni2.js?v=52.46', 'yeni3.js?v=52.46', 'kahin.js?v=52.46', 'proaktif.js?v=52.46', 'hizli.js?v=52.46', 'zeki.js?v=52.46', 'akil.js?v=52.46', 'deha.js?v=52.46', 'usta.js?v=52.46', 'bilim35.js?v=52.46', 'bilim.js?v=52.46', 'mimar.js?v=52.46', 'zihin.js?v=52.46', 'bilim2.js?v=52.46', 'karusel.js?v=52.46', 'oztest.js?v=52.46', 'irade.js?v=52.46', 'ek30.js?v=52.46', 'ek31.js?v=52.46', 'ek32.js?v=52.46', 'ek33.js?v=52.46', 'omega.js?v=52.46', 'gorev.js?v=52.46', 'algi.js?v=52.46', 'iletisim.js?v=52.46', 'cihaz.js?v=52.46', 'kesif.js?v=52.46', 'kasa.js?v=52.46', 'bagisiklik.js?v=52.46', 'insa.js?v=52.46', 'ustbilis.js?v=52.46', 'ongoru.js?v=52.46', 'cortex.js?v=52.46', 'chronos.js?v=52.46', 'evrim.js?v=52.46', 'aegis.js?v=52.46', 'hivemind.js?v=52.46', 'ruya.js?v=52.46', 'metabilis.js?v=52.46', 'nesil.js?v=52.46', 'yasam.js?v=52.46', 'kolay.js?v=52.46', 'ikiz.js?v=52.46', 'canli.js?v=52.46', 'benlik.js?v=52.46', 'orkestra.js?v=52.46', 'mucit.js?v=52.46', 'refleks.js?v=52.46', 'egemen.js?v=52.46', 'belge.js?v=52.46', 'platform.js?v=52.46', 'medya.js?v=52.46', 'zaman.js?v=52.46', 'komuta.js?v=52.46', 'bakim.js?v=52.46', 'otonomi.js?v=52.46', 'cekirdek.js?v=52.46', 'finans-core.js?v=52.46', 'finans.js?v=52.46', 'ustun.js?v=52.46', 'elsiz.js?v=52.46', 'hiper.js?v=52.46', 'nexus.js?v=52.46', 'harita.js?v=52.46', 'kure.js?v=52.46', 'beden.js?v=52.46', 'asistan.js?v=52.46', 'beden2.js?v=52.46', 'kontrol.js?v=52.46', 'claw.js?v=52.46', 'anatomi3d.js?v=52.46', 'gecit.js?v=52.46', 'ekip.js?v=52.46', 'piton.js?v=52.46', 'dunya.js?v=52.46', 'denetim.js?v=52.46', 'holoprism.js?v=52.46', 'gokyuzu.js?v=52.46', 'bilimhesap.js?v=52.46', 'odak.js?v=52.46', 'sade.js?v=52.46', 'sarki.js?v=52.46', 'eylem.js?v=52.46', 'anlam.js?v=52.46', 'py-isci.js', 'ikiz-boot.js?v=52.46', 'tamtarama.js?v=52.46', 'komutlar.js?v=52.46', 'kurtarma.js?v=52.46', 'niyet.js?v=52.46', 'ultron3d.js?v=52.46', 'beceri.js?v=52.46', 'soyleyis.js?v=52.46', 'butce.js?v=52.46', 'rehber.js?v=52.46', 'farkindalik.js?v=52.46', 'ruh.js?v=52.46', 'superzeka.js?v=52.46', 'gelecek.js?v=52.46', 'finans2.js?v=52.46', 'yerelses.js?v=52.46', 'sestrafik.js?v=52.46', 'run28.html', 'kum.js', 'voice-engine.js?v=52.46', 'audiohub.js?v=52.46', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=52.46', 'vad.js?v=52.46', 'denoise.js?v=52.46', 'ondevice.js?v=52.46', 'gunaydin.js?v=52.46', 'pilot.js?v=52.46', 'gelisim.js?v=52.46', 'tani.js?v=52.46', 'gozcu.js?v=52.46'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
// Kararlı sürüme dönüş (madde 50): bir önceki sürümün dosyaları telefonda SAKLANIR. Yeni sürüm sağlık kontrolünden kalırsa
// uygulama SW'ye “sabitle” der → sayfa ve dosyalar önceki sürümün önbelleğinden gelir. Yeni bir sürüm yüklenince sabitleme kalkar; 3 gün sonra da kendiliğinden kalkar.
const META = 'saturn-meta';
const metaGet = async k => { try { const r = await (await caches.open(META)).match('./__meta/' + k); return r ? await r.json() : null; } catch { return null; } };
const metaSet = async (k, v) => { const c = await caches.open(META); if (v == null) await c.delete('./__meta/' + k); else await c.put('./__meta/' + k, new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } })); };
const verOf = k => k.replace('jarvis-app-', '');
const vnum = v => verOf(v).split('.').map(Number).reduce((a, x, i) => a + (x || 0) / 1000 ** i, 0);
let PIN; // undefined: henüz okunmadı
const pinNow = async () => { if (PIN === undefined) { const p = await metaGet('pin'); PIN = p && Date.now() - p.t < 3 * 864e5 && await caches.has(p.cache) ? p.cache : null; } return PIN; };
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys(), cur = await metaGet('cur');
    let prev = cur && cur !== CACHE ? cur : await metaGet('prev');
    if (!prev || prev === CACHE || !keys.includes(prev)) prev = keys.filter(k => k.startsWith('jarvis-app-') && k !== CACHE).sort((a, b) => vnum(b) - vnum(a))[0] || null;
    await metaSet('cur', CACHE); await metaSet('prev', prev); await metaSet('pin', null); PIN = null;
    await Promise.all(keys.filter(k => k.startsWith('jarvis-app-') && k !== CACHE && k !== prev).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => {
  const d = e.data || {}, port = e.ports && e.ports[0], reply = x => { try { port && port.postMessage(x); } catch {} };
  if (d.type === 'surum') e.waitUntil((async () => { const prev = await metaGet('prev'); reply({ cur: verOf(CACHE), prev: prev && await caches.has(prev) ? verOf(prev) : null, pin: (await pinNow()) ? verOf(PIN) : null }); })());
  if (d.type === 'sabitle') e.waitUntil((async () => {
    const prev = await metaGet('prev');
    if (!prev || !(await caches.has(prev))) return reply({ ok: false, why: 'önceki sürüm bu cihazda saklı değil' });
    const r = await (await caches.open(prev)).match('./');
    if (!r || !(await r.text()).includes('.js?v=' + verOf(prev) + '"')) return reply({ ok: false, why: 'önceki sürümün sayfası eksik' });
    await metaSet('pin', { cache: prev, t: Date.now(), why: String(d.why || '').slice(0, 200) }); PIN = prev; reply({ ok: true, to: verOf(prev) });
  })());
  if (d.type === 'coz') e.waitUntil((async () => { await metaSet('pin', null); PIN = null; reply({ ok: true, cur: verOf(CACHE) }); })());
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  /* 52.46: YEREL TÜRKÇE SES dosyaları (zerre/…: model, sözlük, motor) — bir kez inince kalıcı önbellekte; İNTERNETSİZ de çalışır.
     Sürüm değişiminde silinmez (ayrı önbellek); önce önbellek, arka planda güncelleme. */
  if (e.request.method === 'GET' && url.origin === location.origin && /\/(zerre|vad)\//.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open('saturn-zerre-files'), key = url.pathname, hit = await c.match(key);
      const net = fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(key, r.clone()).catch(() => {}); return r; }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || new Response('', { status: 504 });
    })());
    return;
  }
  // “Paylaş → SATÜRN”: Android paylaşım menüsünden gelen metin/link/dosya önbelleğe yazılır, uygulama ?share=1 ile açılır
  if (e.request.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const f = await e.request.formData(), c = await caches.open('saturn-share');
        for (const k of await c.keys()) await c.delete(k);
        const meta = { title: String(f.get('title') || ''), text: String(f.get('text') || ''), url: String(f.get('url') || ''), t: Date.now(), files: [] };
        let i = 0;
        for (const file of f.getAll('files')) {
          if (!file || typeof file === 'string' || !file.size || file.size > 25e6 || i >= 10) continue;
          const k = 'f' + i++;
          await c.put('./__share/' + k, new Response(file, { headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-Name': encodeURIComponent(file.name || k) } }));
          meta.files.push(k);
        }
        await c.put('./__share/meta', new Response(JSON.stringify(meta), { headers: { 'Content-Type': 'application/json' } }));
      } catch {}
      return Response.redirect(new URL('./?share=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      if (url.searchParams.get('surum') === 'son') { await metaSet('pin', null); PIN = null; }
      const pin = await pinNow();
      if (pin) { const hit = await (await caches.open(pin)).match('./'); if (hit) return hit; }
      try {
        const r = await fetch(e.request), copy = r.clone();
        // yalnız BU sürümün sayfası bu sürümün önbelleğine yazılır (yeni sürüm sayfası eski önbelleği kirletmesin)
        copy.text().then(t => { if (t.includes('.js?v=52.46"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
        return r;
      } catch { return (await (await caches.open(CACHE)).match('./')) || (await caches.match('./')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const pin = await pinNow();
    if (pin) { const hit = await (await caches.open(pin)).match(e.request); if (hit) return hit; }
    return (await (await caches.open(CACHE)).match(e.request)) || fetch(e.request);
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
