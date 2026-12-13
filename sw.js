'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-52.22';
const SHELL = ['./', 'app.js?v=52.22', 'plus.js?v=52.22', 'kaynak.js?v=52.22', 'hud.js?v=52.22', 'features.js?v=52.22', 'control.js?v=52.22', 'voices.js?v=52.22', 'social.js?v=52.22', 'agent.js?v=52.22', 'figure.js?v=52.22', 'sentinel.js?v=52.22', 'brain.js?v=52.22', 'pro.js?v=52.22', 'ultra.js?v=52.22', 'klinik.js?v=52.22', 'live.js?v=52.22', 'research.js?v=52.22', 'research2.js?v=52.22', 'markets.js?v=52.22', 'news.js?v=52.22', 'imagegen.js?v=52.22', 'visual.js?v=52.22', 'research3.js?v=52.22', 'klinik2.js?v=52.22', 'forecast.js?v=52.22', 'picks.js?v=52.22', 'expert.js?v=52.22', 'voice2.js?v=52.22', 'ultron.js?v=52.22', 'ultron-life.js?v=52.22', 'guardian.js?v=52.22', 'uretken.js?v=52.22', 'gunluk.js?v=52.22', 'pratik.js?v=52.22', 'izle.js?v=52.22', 'video.js?v=52.22', 'analiz.js?v=52.22', 'verim.js?v=52.22', 'ekler.js?v=52.22', 'ek26.js?v=52.22', 'ek27.js?v=52.22', 'ek28.js?v=52.22', 'ek29.js?v=52.22', 'yeni.js?v=52.22', 'entegre.js?v=52.22', 'yeni2.js?v=52.22', 'yeni3.js?v=52.22', 'kahin.js?v=52.22', 'proaktif.js?v=52.22', 'hizli.js?v=52.22', 'zeki.js?v=52.22', 'akil.js?v=52.22', 'deha.js?v=52.22', 'usta.js?v=52.22', 'bilim35.js?v=52.22', 'bilim.js?v=52.22', 'mimar.js?v=52.22', 'zihin.js?v=52.22', 'bilim2.js?v=52.22', 'karusel.js?v=52.22', 'oztest.js?v=52.22', 'irade.js?v=52.22', 'ek30.js?v=52.22', 'ek31.js?v=52.22', 'ek32.js?v=52.22', 'ek33.js?v=52.22', 'omega.js?v=52.22', 'gorev.js?v=52.22', 'algi.js?v=52.22', 'iletisim.js?v=52.22', 'cihaz.js?v=52.22', 'kesif.js?v=52.22', 'kasa.js?v=52.22', 'bagisiklik.js?v=52.22', 'insa.js?v=52.22', 'ustbilis.js?v=52.22', 'ongoru.js?v=52.22', 'cortex.js?v=52.22', 'chronos.js?v=52.22', 'evrim.js?v=52.22', 'aegis.js?v=52.22', 'hivemind.js?v=52.22', 'ruya.js?v=52.22', 'metabilis.js?v=52.22', 'nesil.js?v=52.22', 'yasam.js?v=52.22', 'kolay.js?v=52.22', 'ikiz.js?v=52.22', 'canli.js?v=52.22', 'benlik.js?v=52.22', 'orkestra.js?v=52.22', 'mucit.js?v=52.22', 'refleks.js?v=52.22', 'egemen.js?v=52.22', 'belge.js?v=52.22', 'platform.js?v=52.22', 'medya.js?v=52.22', 'zaman.js?v=52.22', 'komuta.js?v=52.22', 'bakim.js?v=52.22', 'otonomi.js?v=52.22', 'cekirdek.js?v=52.22', 'finans-core.js?v=52.22', 'finans.js?v=52.22', 'ustun.js?v=52.22', 'elsiz.js?v=52.22', 'hiper.js?v=52.22', 'nexus.js?v=52.22', 'harita.js?v=52.22', 'kure.js?v=52.22', 'beden.js?v=52.22', 'asistan.js?v=52.22', 'beden2.js?v=52.22', 'kontrol.js?v=52.22', 'claw.js?v=52.22', 'anatomi3d.js?v=52.22', 'gecit.js?v=52.22', 'ekip.js?v=52.22', 'piton.js?v=52.22', 'dunya.js?v=52.22', 'denetim.js?v=52.22', 'holoprism.js?v=52.22', 'gokyuzu.js?v=52.22', 'bilimhesap.js?v=52.22', 'odak.js?v=52.22', 'sade.js?v=52.22', 'sarki.js?v=52.22', 'eylem.js?v=52.22', 'anlam.js?v=52.22', 'py-isci.js', 'ikiz-boot.js?v=52.22', 'tamtarama.js?v=52.22', 'komutlar.js?v=52.22', 'kurtarma.js?v=52.22', 'niyet.js?v=52.22', 'ultron3d.js?v=52.22', 'beceri.js?v=52.22', 'soyleyis.js?v=52.22', 'butce.js?v=52.22', 'rehber.js?v=52.22', 'farkindalik.js?v=52.22', 'ruh.js?v=52.22', 'superzeka.js?v=52.22', 'gelecek.js?v=52.22', 'run28.html', 'kum.js', 'voice-engine.js?v=52.22', 'audiohub.js?v=52.22', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=52.22'];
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
        copy.text().then(t => { if (t.includes('.js?v=52.22"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
