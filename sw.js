'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-52.12';
const SHELL = ['./', 'app.js?v=52.12', 'plus.js?v=52.12', 'kaynak.js?v=52.12', 'hud.js?v=52.12', 'features.js?v=52.12', 'control.js?v=52.12', 'voices.js?v=52.12', 'social.js?v=52.12', 'agent.js?v=52.12', 'figure.js?v=52.12', 'sentinel.js?v=52.12', 'brain.js?v=52.12', 'pro.js?v=52.12', 'ultra.js?v=52.12', 'klinik.js?v=52.12', 'live.js?v=52.12', 'research.js?v=52.12', 'research2.js?v=52.12', 'markets.js?v=52.12', 'news.js?v=52.12', 'imagegen.js?v=52.12', 'visual.js?v=52.12', 'research3.js?v=52.12', 'klinik2.js?v=52.12', 'forecast.js?v=52.12', 'picks.js?v=52.12', 'expert.js?v=52.12', 'voice2.js?v=52.12', 'ultron.js?v=52.12', 'ultron-life.js?v=52.12', 'guardian.js?v=52.12', 'uretken.js?v=52.12', 'gunluk.js?v=52.12', 'pratik.js?v=52.12', 'izle.js?v=52.12', 'video.js?v=52.12', 'analiz.js?v=52.12', 'verim.js?v=52.12', 'ekler.js?v=52.12', 'ek26.js?v=52.12', 'ek27.js?v=52.12', 'ek28.js?v=52.12', 'ek29.js?v=52.12', 'yeni.js?v=52.12', 'entegre.js?v=52.12', 'yeni2.js?v=52.12', 'yeni3.js?v=52.12', 'kahin.js?v=52.12', 'proaktif.js?v=52.12', 'hizli.js?v=52.12', 'zeki.js?v=52.12', 'akil.js?v=52.12', 'deha.js?v=52.12', 'usta.js?v=52.12', 'bilim35.js?v=52.12', 'bilim.js?v=52.12', 'mimar.js?v=52.12', 'zihin.js?v=52.12', 'bilim2.js?v=52.12', 'karusel.js?v=52.12', 'oztest.js?v=52.12', 'irade.js?v=52.12', 'ek30.js?v=52.12', 'ek31.js?v=52.12', 'ek32.js?v=52.12', 'ek33.js?v=52.12', 'omega.js?v=52.12', 'gorev.js?v=52.12', 'algi.js?v=52.12', 'iletisim.js?v=52.12', 'cihaz.js?v=52.12', 'kesif.js?v=52.12', 'kasa.js?v=52.12', 'bagisiklik.js?v=52.12', 'insa.js?v=52.12', 'ustbilis.js?v=52.12', 'ongoru.js?v=52.12', 'cortex.js?v=52.12', 'chronos.js?v=52.12', 'evrim.js?v=52.12', 'aegis.js?v=52.12', 'hivemind.js?v=52.12', 'ruya.js?v=52.12', 'metabilis.js?v=52.12', 'nesil.js?v=52.12', 'yasam.js?v=52.12', 'kolay.js?v=52.12', 'ikiz.js?v=52.12', 'canli.js?v=52.12', 'benlik.js?v=52.12', 'orkestra.js?v=52.12', 'mucit.js?v=52.12', 'refleks.js?v=52.12', 'egemen.js?v=52.12', 'belge.js?v=52.12', 'platform.js?v=52.12', 'medya.js?v=52.12', 'zaman.js?v=52.12', 'komuta.js?v=52.12', 'bakim.js?v=52.12', 'otonomi.js?v=52.12', 'cekirdek.js?v=52.12', 'finans-core.js?v=52.12', 'finans.js?v=52.12', 'ustun.js?v=52.12', 'elsiz.js?v=52.12', 'hiper.js?v=52.12', 'nexus.js?v=52.12', 'harita.js?v=52.12', 'kure.js?v=52.12', 'beden.js?v=52.12', 'asistan.js?v=52.12', 'beden2.js?v=52.12', 'kontrol.js?v=52.12', 'claw.js?v=52.12', 'anatomi3d.js?v=52.12', 'gecit.js?v=52.12', 'ekip.js?v=52.12', 'piton.js?v=52.12', 'dunya.js?v=52.12', 'denetim.js?v=52.12', 'holoprism.js?v=52.12', 'gokyuzu.js?v=52.12', 'bilimhesap.js?v=52.12', 'odak.js?v=52.12', 'sade.js?v=52.12', 'sarki.js?v=52.12', 'eylem.js?v=52.12', 'anlam.js?v=52.12', 'py-isci.js', 'ikiz-boot.js?v=52.12', 'tamtarama.js?v=52.12', 'komutlar.js?v=52.12', 'kurtarma.js?v=52.12', 'niyet.js?v=52.12', 'ultron3d.js?v=52.12', 'beceri.js?v=52.12', 'soyleyis.js?v=52.12', 'butce.js?v=52.12', 'rehber.js?v=52.12', 'farkindalik.js?v=52.12', 'run28.html', 'kum.js', 'voice-engine.js?v=52.12', 'audiohub.js?v=52.12', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=52.12'];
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
        copy.text().then(t => { if (t.includes('.js?v=52.12"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
