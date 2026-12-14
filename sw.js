'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-52.39';
const SHELL = ['./', 'app.js?v=52.39', 'plus.js?v=52.39', 'kaynak.js?v=52.39', 'hud.js?v=52.39', 'features.js?v=52.39', 'control.js?v=52.39', 'voices.js?v=52.39', 'social.js?v=52.39', 'agent.js?v=52.39', 'figure.js?v=52.39', 'sentinel.js?v=52.39', 'brain.js?v=52.39', 'pro.js?v=52.39', 'ultra.js?v=52.39', 'klinik.js?v=52.39', 'live.js?v=52.39', 'research.js?v=52.39', 'research2.js?v=52.39', 'markets.js?v=52.39', 'news.js?v=52.39', 'imagegen.js?v=52.39', 'visual.js?v=52.39', 'research3.js?v=52.39', 'klinik2.js?v=52.39', 'forecast.js?v=52.39', 'picks.js?v=52.39', 'expert.js?v=52.39', 'voice2.js?v=52.39', 'ultron.js?v=52.39', 'ultron-life.js?v=52.39', 'guardian.js?v=52.39', 'uretken.js?v=52.39', 'gunluk.js?v=52.39', 'pratik.js?v=52.39', 'izle.js?v=52.39', 'video.js?v=52.39', 'analiz.js?v=52.39', 'verim.js?v=52.39', 'ekler.js?v=52.39', 'ek26.js?v=52.39', 'ek27.js?v=52.39', 'ek28.js?v=52.39', 'ek29.js?v=52.39', 'yeni.js?v=52.39', 'entegre.js?v=52.39', 'yeni2.js?v=52.39', 'yeni3.js?v=52.39', 'kahin.js?v=52.39', 'proaktif.js?v=52.39', 'hizli.js?v=52.39', 'zeki.js?v=52.39', 'akil.js?v=52.39', 'deha.js?v=52.39', 'usta.js?v=52.39', 'bilim35.js?v=52.39', 'bilim.js?v=52.39', 'mimar.js?v=52.39', 'zihin.js?v=52.39', 'bilim2.js?v=52.39', 'karusel.js?v=52.39', 'oztest.js?v=52.39', 'irade.js?v=52.39', 'ek30.js?v=52.39', 'ek31.js?v=52.39', 'ek32.js?v=52.39', 'ek33.js?v=52.39', 'omega.js?v=52.39', 'gorev.js?v=52.39', 'algi.js?v=52.39', 'iletisim.js?v=52.39', 'cihaz.js?v=52.39', 'kesif.js?v=52.39', 'kasa.js?v=52.39', 'bagisiklik.js?v=52.39', 'insa.js?v=52.39', 'ustbilis.js?v=52.39', 'ongoru.js?v=52.39', 'cortex.js?v=52.39', 'chronos.js?v=52.39', 'evrim.js?v=52.39', 'aegis.js?v=52.39', 'hivemind.js?v=52.39', 'ruya.js?v=52.39', 'metabilis.js?v=52.39', 'nesil.js?v=52.39', 'yasam.js?v=52.39', 'kolay.js?v=52.39', 'ikiz.js?v=52.39', 'canli.js?v=52.39', 'benlik.js?v=52.39', 'orkestra.js?v=52.39', 'mucit.js?v=52.39', 'refleks.js?v=52.39', 'egemen.js?v=52.39', 'belge.js?v=52.39', 'platform.js?v=52.39', 'medya.js?v=52.39', 'zaman.js?v=52.39', 'komuta.js?v=52.39', 'bakim.js?v=52.39', 'otonomi.js?v=52.39', 'cekirdek.js?v=52.39', 'finans-core.js?v=52.39', 'finans.js?v=52.39', 'ustun.js?v=52.39', 'elsiz.js?v=52.39', 'hiper.js?v=52.39', 'nexus.js?v=52.39', 'harita.js?v=52.39', 'kure.js?v=52.39', 'beden.js?v=52.39', 'asistan.js?v=52.39', 'beden2.js?v=52.39', 'kontrol.js?v=52.39', 'claw.js?v=52.39', 'anatomi3d.js?v=52.39', 'gecit.js?v=52.39', 'ekip.js?v=52.39', 'piton.js?v=52.39', 'dunya.js?v=52.39', 'denetim.js?v=52.39', 'holoprism.js?v=52.39', 'gokyuzu.js?v=52.39', 'bilimhesap.js?v=52.39', 'odak.js?v=52.39', 'sade.js?v=52.39', 'sarki.js?v=52.39', 'eylem.js?v=52.39', 'anlam.js?v=52.39', 'py-isci.js', 'ikiz-boot.js?v=52.39', 'tamtarama.js?v=52.39', 'komutlar.js?v=52.39', 'kurtarma.js?v=52.39', 'niyet.js?v=52.39', 'ultron3d.js?v=52.39', 'beceri.js?v=52.39', 'soyleyis.js?v=52.39', 'butce.js?v=52.39', 'rehber.js?v=52.39', 'farkindalik.js?v=52.39', 'ruh.js?v=52.39', 'superzeka.js?v=52.39', 'gelecek.js?v=52.39', 'finans2.js?v=52.39', 'yerelses.js?v=52.39', 'sestrafik.js?v=52.39', 'run28.html', 'kum.js', 'voice-engine.js?v=52.39', 'audiohub.js?v=52.39', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=52.39', 'gunaydin.js?v=52.39', 'pilot.js?v=52.39', 'gelisim.js?v=52.39', 'tani.js?v=52.39'];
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
  /* 52.39: YEREL TÜRKÇE SES dosyaları (zerre/…: model, sözlük, motor) — bir kez inince kalıcı önbellekte; İNTERNETSİZ de çalışır.
     Sürüm değişiminde silinmez (ayrı önbellek); önce önbellek, arka planda güncelleme. */
  if (e.request.method === 'GET' && url.origin === location.origin && /\/zerre\//.test(url.pathname)) {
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
        copy.text().then(t => { if (t.includes('.js?v=52.39"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
