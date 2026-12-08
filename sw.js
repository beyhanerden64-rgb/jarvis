'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-50.4';
const SHELL = ['./', 'app.js?v=50.4', 'plus.js?v=50.4', 'kaynak.js?v=50.4', 'hud.js?v=50.4', 'features.js?v=50.4', 'control.js?v=50.4', 'voices.js?v=50.4', 'social.js?v=50.4', 'agent.js?v=50.4', 'figure.js?v=50.4', 'sentinel.js?v=50.4', 'brain.js?v=50.4', 'pro.js?v=50.4', 'ultra.js?v=50.4', 'klinik.js?v=50.4', 'live.js?v=50.4', 'research.js?v=50.4', 'research2.js?v=50.4', 'markets.js?v=50.4', 'news.js?v=50.4', 'imagegen.js?v=50.4', 'visual.js?v=50.4', 'research3.js?v=50.4', 'klinik2.js?v=50.4', 'forecast.js?v=50.4', 'picks.js?v=50.4', 'expert.js?v=50.4', 'voice2.js?v=50.4', 'ultron.js?v=50.4', 'ultron-life.js?v=50.4', 'guardian.js?v=50.4', 'uretken.js?v=50.4', 'gunluk.js?v=50.4', 'pratik.js?v=50.4', 'izle.js?v=50.4', 'video.js?v=50.4', 'analiz.js?v=50.4', 'verim.js?v=50.4', 'ekler.js?v=50.4', 'ek26.js?v=50.4', 'ek27.js?v=50.4', 'ek28.js?v=50.4', 'ek29.js?v=50.4', 'yeni.js?v=50.4', 'entegre.js?v=50.4', 'yeni2.js?v=50.4', 'yeni3.js?v=50.4', 'kahin.js?v=50.4', 'proaktif.js?v=50.4', 'hizli.js?v=50.4', 'zeki.js?v=50.4', 'akil.js?v=50.4', 'deha.js?v=50.4', 'usta.js?v=50.4', 'bilim35.js?v=50.4', 'bilim.js?v=50.4', 'mimar.js?v=50.4', 'zihin.js?v=50.4', 'bilim2.js?v=50.4', 'karusel.js?v=50.4', 'oztest.js?v=50.4', 'irade.js?v=50.4', 'ek30.js?v=50.4', 'ek31.js?v=50.4', 'ek32.js?v=50.4', 'ek33.js?v=50.4', 'omega.js?v=50.4', 'gorev.js?v=50.4', 'algi.js?v=50.4', 'iletisim.js?v=50.4', 'cihaz.js?v=50.4', 'kesif.js?v=50.4', 'kasa.js?v=50.4', 'bagisiklik.js?v=50.4', 'insa.js?v=50.4', 'ustbilis.js?v=50.4', 'ongoru.js?v=50.4', 'cortex.js?v=50.4', 'chronos.js?v=50.4', 'evrim.js?v=50.4', 'aegis.js?v=50.4', 'hivemind.js?v=50.4', 'ruya.js?v=50.4', 'metabilis.js?v=50.4', 'nesil.js?v=50.4', 'yasam.js?v=50.4', 'kolay.js?v=50.4', 'ikiz.js?v=50.4', 'canli.js?v=50.4', 'benlik.js?v=50.4', 'orkestra.js?v=50.4', 'mucit.js?v=50.4', 'refleks.js?v=50.4', 'egemen.js?v=50.4', 'belge.js?v=50.4', 'platform.js?v=50.4', 'medya.js?v=50.4', 'zaman.js?v=50.4', 'komuta.js?v=50.4', 'bakim.js?v=50.4', 'otonomi.js?v=50.4', 'cekirdek.js?v=50.4', 'finans-core.js?v=50.4', 'finans.js?v=50.4', 'ustun.js?v=50.4', 'elsiz.js?v=50.4', 'hiper.js?v=50.4', 'nexus.js?v=50.4', 'harita.js?v=50.4', 'kure.js?v=50.4', 'beden.js?v=50.4', 'asistan.js?v=50.4', 'beden2.js?v=50.4', 'kontrol.js?v=50.4', 'claw.js?v=50.4', 'anatomi3d.js?v=50.4', 'gecit.js?v=50.4', 'ekip.js?v=50.4', 'piton.js?v=50.4', 'dunya.js?v=50.4', 'py-isci.js', 'ikiz-boot.js?v=50.4', 'tamtarama.js?v=50.4', 'komutlar.js?v=50.4', 'kurtarma.js?v=50.4', 'run28.html', 'kum.js', 'voice-engine.js?v=50.4', 'audiohub.js?v=50.4', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=50.4'];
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
        copy.text().then(t => { if (t.includes('.js?v=50.4"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
