'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-47.1';
const SHELL = ['./', 'app.js?v=47.1', 'plus.js?v=47.1', 'kaynak.js?v=47.1', 'hud.js?v=47.1', 'features.js?v=47.1', 'control.js?v=47.1', 'voices.js?v=47.1', 'social.js?v=47.1', 'agent.js?v=47.1', 'figure.js?v=47.1', 'sentinel.js?v=47.1', 'brain.js?v=47.1', 'pro.js?v=47.1', 'ultra.js?v=47.1', 'klinik.js?v=47.1', 'live.js?v=47.1', 'research.js?v=47.1', 'research2.js?v=47.1', 'markets.js?v=47.1', 'news.js?v=47.1', 'imagegen.js?v=47.1', 'visual.js?v=47.1', 'research3.js?v=47.1', 'klinik2.js?v=47.1', 'forecast.js?v=47.1', 'picks.js?v=47.1', 'expert.js?v=47.1', 'voice2.js?v=47.1', 'ultron.js?v=47.1', 'ultron-life.js?v=47.1', 'guardian.js?v=47.1', 'uretken.js?v=47.1', 'gunluk.js?v=47.1', 'pratik.js?v=47.1', 'izle.js?v=47.1', 'video.js?v=47.1', 'analiz.js?v=47.1', 'verim.js?v=47.1', 'ekler.js?v=47.1', 'ek26.js?v=47.1', 'ek27.js?v=47.1', 'ek28.js?v=47.1', 'ek29.js?v=47.1', 'yeni.js?v=47.1', 'entegre.js?v=47.1', 'yeni2.js?v=47.1', 'yeni3.js?v=47.1', 'kahin.js?v=47.1', 'proaktif.js?v=47.1', 'hizli.js?v=47.1', 'zeki.js?v=47.1', 'akil.js?v=47.1', 'deha.js?v=47.1', 'usta.js?v=47.1', 'bilim35.js?v=47.1', 'bilim.js?v=47.1', 'mimar.js?v=47.1', 'zihin.js?v=47.1', 'bilim2.js?v=47.1', 'karusel.js?v=47.1', 'oztest.js?v=47.1', 'irade.js?v=47.1', 'ek30.js?v=47.1', 'ek31.js?v=47.1', 'ek32.js?v=47.1', 'ek33.js?v=47.1', 'omega.js?v=47.1', 'gorev.js?v=47.1', 'algi.js?v=47.1', 'iletisim.js?v=47.1', 'cihaz.js?v=47.1', 'kesif.js?v=47.1', 'kasa.js?v=47.1', 'bagisiklik.js?v=47.1', 'insa.js?v=47.1', 'ustbilis.js?v=47.1', 'ongoru.js?v=47.1', 'cortex.js?v=47.1', 'chronos.js?v=47.1', 'evrim.js?v=47.1', 'aegis.js?v=47.1', 'hivemind.js?v=47.1', 'ruya.js?v=47.1', 'metabilis.js?v=47.1', 'nesil.js?v=47.1', 'yasam.js?v=47.1', 'kolay.js?v=47.1', 'ikiz.js?v=47.1', 'canli.js?v=47.1', 'benlik.js?v=47.1', 'orkestra.js?v=47.1', 'mucit.js?v=47.1', 'refleks.js?v=47.1', 'egemen.js?v=47.1', 'belge.js?v=47.1', 'platform.js?v=47.1', 'medya.js?v=47.1', 'zaman.js?v=47.1', 'komuta.js?v=47.1', 'bakim.js?v=47.1', 'otonomi.js?v=47.1', 'cekirdek.js?v=47.1', 'finans-core.js?v=47.1', 'finans.js?v=47.1', 'ikiz-boot.js?v=47.1', 'tamtarama.js?v=47.1', 'run28.html', 'kum.js', 'voice-engine.js?v=47.1', 'audiohub.js?v=47.1', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=47.1'];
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
        copy.text().then(t => { if (t.includes('.js?v=47.1"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
