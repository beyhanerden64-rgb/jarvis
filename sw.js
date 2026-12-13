'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-52.23';
const SHELL = ['./', 'app.js?v=52.23', 'plus.js?v=52.23', 'kaynak.js?v=52.23', 'hud.js?v=52.23', 'features.js?v=52.23', 'control.js?v=52.23', 'voices.js?v=52.23', 'social.js?v=52.23', 'agent.js?v=52.23', 'figure.js?v=52.23', 'sentinel.js?v=52.23', 'brain.js?v=52.23', 'pro.js?v=52.23', 'ultra.js?v=52.23', 'klinik.js?v=52.23', 'live.js?v=52.23', 'research.js?v=52.23', 'research2.js?v=52.23', 'markets.js?v=52.23', 'news.js?v=52.23', 'imagegen.js?v=52.23', 'visual.js?v=52.23', 'research3.js?v=52.23', 'klinik2.js?v=52.23', 'forecast.js?v=52.23', 'picks.js?v=52.23', 'expert.js?v=52.23', 'voice2.js?v=52.23', 'ultron.js?v=52.23', 'ultron-life.js?v=52.23', 'guardian.js?v=52.23', 'uretken.js?v=52.23', 'gunluk.js?v=52.23', 'pratik.js?v=52.23', 'izle.js?v=52.23', 'video.js?v=52.23', 'analiz.js?v=52.23', 'verim.js?v=52.23', 'ekler.js?v=52.23', 'ek26.js?v=52.23', 'ek27.js?v=52.23', 'ek28.js?v=52.23', 'ek29.js?v=52.23', 'yeni.js?v=52.23', 'entegre.js?v=52.23', 'yeni2.js?v=52.23', 'yeni3.js?v=52.23', 'kahin.js?v=52.23', 'proaktif.js?v=52.23', 'hizli.js?v=52.23', 'zeki.js?v=52.23', 'akil.js?v=52.23', 'deha.js?v=52.23', 'usta.js?v=52.23', 'bilim35.js?v=52.23', 'bilim.js?v=52.23', 'mimar.js?v=52.23', 'zihin.js?v=52.23', 'bilim2.js?v=52.23', 'karusel.js?v=52.23', 'oztest.js?v=52.23', 'irade.js?v=52.23', 'ek30.js?v=52.23', 'ek31.js?v=52.23', 'ek32.js?v=52.23', 'ek33.js?v=52.23', 'omega.js?v=52.23', 'gorev.js?v=52.23', 'algi.js?v=52.23', 'iletisim.js?v=52.23', 'cihaz.js?v=52.23', 'kesif.js?v=52.23', 'kasa.js?v=52.23', 'bagisiklik.js?v=52.23', 'insa.js?v=52.23', 'ustbilis.js?v=52.23', 'ongoru.js?v=52.23', 'cortex.js?v=52.23', 'chronos.js?v=52.23', 'evrim.js?v=52.23', 'aegis.js?v=52.23', 'hivemind.js?v=52.23', 'ruya.js?v=52.23', 'metabilis.js?v=52.23', 'nesil.js?v=52.23', 'yasam.js?v=52.23', 'kolay.js?v=52.23', 'ikiz.js?v=52.23', 'canli.js?v=52.23', 'benlik.js?v=52.23', 'orkestra.js?v=52.23', 'mucit.js?v=52.23', 'refleks.js?v=52.23', 'egemen.js?v=52.23', 'belge.js?v=52.23', 'platform.js?v=52.23', 'medya.js?v=52.23', 'zaman.js?v=52.23', 'komuta.js?v=52.23', 'bakim.js?v=52.23', 'otonomi.js?v=52.23', 'cekirdek.js?v=52.23', 'finans-core.js?v=52.23', 'finans.js?v=52.23', 'ustun.js?v=52.23', 'elsiz.js?v=52.23', 'hiper.js?v=52.23', 'nexus.js?v=52.23', 'harita.js?v=52.23', 'kure.js?v=52.23', 'beden.js?v=52.23', 'asistan.js?v=52.23', 'beden2.js?v=52.23', 'kontrol.js?v=52.23', 'claw.js?v=52.23', 'anatomi3d.js?v=52.23', 'gecit.js?v=52.23', 'ekip.js?v=52.23', 'piton.js?v=52.23', 'dunya.js?v=52.23', 'denetim.js?v=52.23', 'holoprism.js?v=52.23', 'gokyuzu.js?v=52.23', 'bilimhesap.js?v=52.23', 'odak.js?v=52.23', 'sade.js?v=52.23', 'sarki.js?v=52.23', 'eylem.js?v=52.23', 'anlam.js?v=52.23', 'py-isci.js', 'ikiz-boot.js?v=52.23', 'tamtarama.js?v=52.23', 'komutlar.js?v=52.23', 'kurtarma.js?v=52.23', 'niyet.js?v=52.23', 'ultron3d.js?v=52.23', 'beceri.js?v=52.23', 'soyleyis.js?v=52.23', 'butce.js?v=52.23', 'rehber.js?v=52.23', 'farkindalik.js?v=52.23', 'ruh.js?v=52.23', 'superzeka.js?v=52.23', 'gelecek.js?v=52.23', 'finans2.js?v=52.23', 'run28.html', 'kum.js', 'voice-engine.js?v=52.23', 'audiohub.js?v=52.23', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=52.23'];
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
        copy.text().then(t => { if (t.includes('.js?v=52.23"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
